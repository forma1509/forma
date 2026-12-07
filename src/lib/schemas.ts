import { z } from "zod";

export const bdPhoneRegex = /^(?:\+?88)?01[3-9]\d{8}$/;

export function normalizeBdPhone(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (digits.startsWith("8801") && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
}

export const trackOrderSchema = z.object({
  orderCode: z
    .string()
    .trim()
    .min(4, "অর্ডার কোড দিন / Enter your order code")
    .max(30),
  phone: z
    .string()
    .trim()
    .transform((v) => normalizeBdPhone(v))
    .refine((v) => /^01[3-9]\d{8}$/.test(v), {
      message: "সঠিক ১১ ডিজিটের মোবাইল নম্বর দিন (01XXXXXXXXX)",
    }),
});

export const contactInquirySchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z
    .string()
    .trim()
    .transform((v) => normalizeBdPhone(v))
    .refine((v) => /^01[3-9]\d{8}$/.test(v), {
      message: "Valid BD phone number required (01XXXXXXXXX)",
    }),
  businessName: z.string().trim().max(120).optional().default(""),
  message: z.string().trim().min(5).max(1500),
});
