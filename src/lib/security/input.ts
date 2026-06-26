import { z } from "zod";

const invisibleCharacters = /[\u0000-\u001F\u007F]/g;

export function sanitizeText(value: string, maxLength = 240) {
  return value
    .replace(invisibleCharacters, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLength);
}

export const emailSchema = z
  .string()
  .email()
  .max(190)
  .transform((value) => value.toLowerCase().trim());

export const phoneSchema = z
  .string()
  .min(8)
  .max(20)
  .regex(/^[+()\-\s0-9]+$/, "Enter a valid phone number.")
  .transform((value) => sanitizeText(value, 20));

export const safeTextSchema = (maxLength = 240) =>
  z
    .string()
    .max(maxLength)
    .transform((value) => sanitizeText(value, maxLength));

export function getClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim();
  }

  return headers.get("x-real-ip") ?? undefined;
}
