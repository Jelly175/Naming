import "server-only";
import { z } from "zod";

function numberFromEnv(name: string, defaultValue: number, min = 1, max = 100) {
  return z
    .string()
    .optional()
    .transform((value, context) => {
      if (!value) {
        return defaultValue;
      }

      const parsed = Number(value);

      if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
        context.addIssue({
          code: "custom",
          message: `${name} must be an integer between ${min} and ${max}.`,
        });

        return z.NEVER;
      }

      return parsed;
    });
}

const serverEnvSchema = z.object({
  NODE_ENV: z
    .enum(["development", "test", "production"])
    .default("development"),
  DATABASE_URL: z
    .string()
    .optional()
    .refine(
      (value) =>
        !value || value.startsWith("mysql://") || value.startsWith("mariadb://"),
      "DATABASE_URL must start with mysql:// or mariadb://.",
    ),
  DB_POOL_CONNECTION_LIMIT: numberFromEnv("DB_POOL_CONNECTION_LIMIT", 10, 1, 50),
  DB_POOL_ACQUIRE_TIMEOUT_MS: numberFromEnv(
    "DB_POOL_ACQUIRE_TIMEOUT_MS",
    10_000,
    1_000,
    60_000,
  ),
  DB_CONNECT_TIMEOUT_MS: numberFromEnv(
    "DB_CONNECT_TIMEOUT_MS",
    10_000,
    1_000,
    60_000,
  ),
  DB_IDLE_TIMEOUT_MS: numberFromEnv("DB_IDLE_TIMEOUT_MS", 60_000, 5_000, 600_000),
  DB_SSL: z
    .enum(["true", "false"])
    .optional()
    .transform((value) => value === "true"),
  NEXT_PUBLIC_APP_URL: z.string().url().default("http://localhost:3000"),
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_ID: z.string().optional().default(""),
  RAZORPAY_KEY_SECRET: z.string().optional().default(""),
  RAZORPAY_WEBHOOK_SECRET: z.string().optional().default(""),
  NEXT_PUBLIC_META_PIXEL_ID: z.string().optional().default(""),
  META_ACCESS_TOKEN: z.string().optional().default(""),
  META_PIXEL_ID: z.string().optional().default(""),
  NEXT_PUBLIC_GA_MEASUREMENT_ID: z.string().optional().default(""),
  NEXT_PUBLIC_GTM_ID: z.string().optional().default(""),
  SMTP_HOST: z.string().optional().default(""),
  SMTP_PORT: z.coerce.number().int().positive().optional().default(465),
  SMTP_USER: z.string().optional().default(""),
  SMTP_PASS: z.string().optional().default(""),
  SMTP_FROM: z.string().email().optional().or(z.literal("")).default(""),
  WHATSAPP_API_URL: z.string().url().optional().or(z.literal("")).default(""),
  WHATSAPP_API_TOKEN: z.string().optional().default(""),
  WHATSAPP_BUSINESS_PHONE: z.string().optional().default(""),
  ADMIN_EMAIL: z.string().email().optional().or(z.literal("")).default(""),
  ADMIN_PASSWORD: z.string().optional().default(""),
  ADMIN_SESSION_SECRET: z.string().optional().default(""),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cachedServerEnv: ServerEnv | undefined;

export function getServerEnv() {
  if (cachedServerEnv) {
    return cachedServerEnv;
  }

  const parsed = serverEnvSchema.safeParse(process.env);

  if (!parsed.success) {
    const message = parsed.error.issues
      .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid server environment variables:\n${message}`);
  }

  cachedServerEnv = parsed.data;
  return cachedServerEnv;
}

export function requireDatabaseUrl() {
  const env = getServerEnv();

  if (!env.DATABASE_URL) {
    throw new Error("DATABASE_URL is required for database-backed operations.");
  }

  return env.DATABASE_URL;
}

export function requireRazorpayEnv() {
  const env = getServerEnv();

  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials are not configured.");
  }

  return {
    keyId: env.RAZORPAY_KEY_ID,
    keySecret: env.RAZORPAY_KEY_SECRET,
  };
}
