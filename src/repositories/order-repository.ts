import { Prisma } from "@/generated/prisma/client";
import { getDb } from "@/lib/db/client";

export type WizardAnswerInput = {
  question: string;
  answer: unknown;
  stepIndex: number;
};

export type CheckoutDraftInput = {
  sessionId: string;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  packageId: string;
  packageName: string;
  amountPaise: number;
  recommendedPackageId?: string;
  eventId: string;
  answers: WizardAnswerInput[];
  source?: string;
};

type IdRow = {
  id: bigint | number | string;
};

type OrderNumberRow = {
  orderNumber: string;
};

export type AdminOrderRow = {
  id: string;
  orderNumber: string;
  fullName: string;
  email: string;
  phone: string;
  packageName: string;
  amountPaise: number;
  status: string;
  reportStatus: string;
  pdfUrl: string | null;
  deliveryStatus: string;
  emailStatus: string;
  whatsappStatus: string;
  createdAt: Date;
};

export type AdminStats = {
  todaysOrders: number;
  revenuePaise: number;
  pendingReports: number;
  completedReports: number;
};

export async function createCheckoutDraft(input: CheckoutDraftInput) {
  const db = getDb();

  return db.$transaction(async (tx) => {
    await tx.$executeRaw`
      INSERT INTO users (full_name, email, phone)
      VALUES (${input.fullName}, ${input.email}, ${input.phone})
      ON DUPLICATE KEY UPDATE
        full_name = VALUES(full_name),
        updated_at = CURRENT_TIMESTAMP
    `;

    const userRows = await tx.$queryRaw<IdRow[]>`
      SELECT CAST(id AS CHAR) AS id
      FROM users
      WHERE email = ${input.email} OR phone = ${input.phone}
      ORDER BY id ASC
      LIMIT 1
    `;
    const userId = BigInt(userRows[0]?.id ?? 0);

    await tx.$executeRaw`
      INSERT INTO customers (user_id, full_name, email, phone, city, source)
      VALUES (${userId}, ${input.fullName}, ${input.email}, ${input.phone}, ${input.city ?? null}, ${input.source ?? "wizard"})
      ON DUPLICATE KEY UPDATE
        user_id = VALUES(user_id),
        full_name = VALUES(full_name),
        city = VALUES(city),
        updated_at = CURRENT_TIMESTAMP
    `;

    const customerRows = await tx.$queryRaw<IdRow[]>`
      SELECT CAST(id AS CHAR) AS id
      FROM customers
      WHERE email = ${input.email} AND phone = ${input.phone}
      LIMIT 1
    `;
    const customerId = BigInt(customerRows[0]?.id ?? 0);
    const orderNumber = createOrderNumber();

    await tx.$executeRaw`
      INSERT INTO orders (
        order_number,
        customer_id,
        package_id,
        package_name,
        amount_paise,
        recommended_package_id,
        event_id
      ) VALUES (
        ${orderNumber},
        ${customerId},
        ${input.packageId},
        ${input.packageName},
        ${input.amountPaise},
        ${input.recommendedPackageId ?? null},
        ${input.eventId}
      )
    `;

    const orderRows = await tx.$queryRaw<IdRow[]>`
      SELECT LAST_INSERT_ID() AS id
    `;
    const orderId = BigInt(orderRows[0]?.id ?? 0);

    if (input.answers.length > 0) {
      await tx.$executeRaw`
        INSERT INTO wizard_answers (
          customer_id,
          order_id,
          session_id,
          question,
          answer,
          step_index
        ) VALUES ${Prisma.join(
          input.answers.map(
            (answer) => Prisma.sql`(
              ${customerId},
              ${orderId},
              ${input.sessionId},
              ${answer.question},
              ${JSON.stringify(answer.answer)},
              ${answer.stepIndex}
            )`,
          ),
        )}
      `;
    }

    await tx.$executeRaw`
      INSERT INTO reports (order_id)
      VALUES (${orderId})
    `;

    return {
      userId: userId.toString(),
      customerId: customerId.toString(),
      orderId: orderId.toString(),
      orderNumber,
    };
  });
}

export async function attachRazorpayPayment({
  orderId,
  customerId,
  userId,
  razorpayOrderId,
  amountPaise,
  receipt,
  eventId,
  metadata,
}: {
  orderId: bigint;
  customerId: bigint;
  userId: bigint;
  razorpayOrderId: string;
  amountPaise: number;
  receipt: string;
  eventId: string;
  metadata: Record<string, unknown>;
}) {
  const db = getDb();

  await db.$executeRaw`
    INSERT INTO payments (
      user_id,
      customer_id,
      order_id,
      razorpay_order_id,
      amount_paise,
      receipt,
      event_id,
      metadata
    ) VALUES (
      ${userId},
      ${customerId},
      ${orderId},
      ${razorpayOrderId},
      ${amountPaise},
      ${receipt},
      ${eventId},
      ${JSON.stringify(metadata)}
    )
  `;
}

export async function markPaymentCaptured({
  razorpayOrderId,
  razorpayPaymentId,
  signature,
}: {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  signature?: string;
}) {
  const db = getDb();

  await db.$transaction(async (tx) => {
    await tx.$executeRaw`
      UPDATE payments
      SET
        razorpay_payment_id = ${razorpayPaymentId},
        razorpay_signature = ${signature ?? null},
        status = 'CAPTURED',
        paid_at = CURRENT_TIMESTAMP
      WHERE razorpay_order_id = ${razorpayOrderId}
    `;

    await tx.$executeRaw`
      UPDATE orders o
      INNER JOIN payments p ON p.order_id = o.id
      SET
        o.status = 'PAID',
        o.report_status = 'WRITING'
      WHERE p.razorpay_order_id = ${razorpayOrderId}
    `;
  });
}

export async function markPaymentFailed(razorpayOrderId: string) {
  const db = getDb();

  await db.$executeRaw`
    UPDATE payments
    SET status = 'FAILED'
    WHERE razorpay_order_id = ${razorpayOrderId}
  `;
}

export async function getOrderNumberByRazorpayOrderId(razorpayOrderId: string) {
  const db = getDb();
  const rows = await db.$queryRaw<OrderNumberRow[]>`
    SELECT o.order_number AS orderNumber
    FROM orders o
    INNER JOIN payments p ON p.order_id = o.id
    WHERE p.razorpay_order_id = ${razorpayOrderId}
    LIMIT 1
  `;

  return rows[0]?.orderNumber;
}

export async function getAdminStats(): Promise<AdminStats> {
  const db = getDb();
  const rows = await db.$queryRaw<
    Array<{
      todaysOrders: bigint | number;
      revenuePaise: bigint | number | null;
      pendingReports: bigint | number;
      completedReports: bigint | number;
    }>
  >`
    SELECT
      (SELECT COUNT(*) FROM orders WHERE DATE(created_at) = CURRENT_DATE) AS todaysOrders,
      (SELECT COALESCE(SUM(amount_paise), 0) FROM orders WHERE status IN ('PAID', 'IN_PROGRESS', 'COMPLETED')) AS revenuePaise,
      (SELECT COUNT(*) FROM orders WHERE report_status IN ('NOT_STARTED', 'WRITING', 'REVISION_REQUESTED')) AS pendingReports,
      (SELECT COUNT(*) FROM orders WHERE report_status IN ('READY', 'DELIVERED')) AS completedReports
  `;
  const row = rows[0];

  return {
    todaysOrders: Number(row?.todaysOrders ?? 0),
    revenuePaise: Number(row?.revenuePaise ?? 0),
    pendingReports: Number(row?.pendingReports ?? 0),
    completedReports: Number(row?.completedReports ?? 0),
  };
}

export async function getRecentAdminOrders(limit = 25) {
  const db = getDb();

  return db.$queryRaw<AdminOrderRow[]>`
    SELECT
      CAST(o.id AS CHAR) AS id,
      o.order_number AS orderNumber,
      c.full_name AS fullName,
      c.email,
      c.phone,
      o.package_name AS packageName,
      o.amount_paise AS amountPaise,
      o.status,
      o.report_status AS reportStatus,
      o.pdf_url AS pdfUrl,
      o.delivery_status AS deliveryStatus,
      o.email_status AS emailStatus,
      o.whatsapp_status AS whatsappStatus,
      o.created_at AS createdAt
    FROM orders o
    INNER JOIN customers c ON c.id = o.customer_id
    ORDER BY o.created_at DESC
    LIMIT ${limit}
  `;
}

export async function updateOrderStatus({
  orderId,
  status,
  reportStatus,
  pdfUrl,
}: {
  orderId: bigint;
  status?: string;
  reportStatus?: string;
  pdfUrl?: string;
}) {
  const db = getDb();

  await db.$executeRaw`
    UPDATE orders
    SET
      status = COALESCE(${status ?? null}, status),
      report_status = COALESCE(${reportStatus ?? null}, report_status),
      pdf_url = COALESCE(${pdfUrl ?? null}, pdf_url)
    WHERE id = ${orderId}
  `;
}

function createOrderNumber() {
  const date = new Date();
  const ymd = date.toISOString().slice(0, 10).replace(/-/g, "");
  const suffix = Math.random().toString(36).slice(2, 8).toUpperCase();

  return `FBN-${ymd}-${suffix}`;
}
