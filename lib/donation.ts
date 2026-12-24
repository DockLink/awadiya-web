/** Online gifts on /donate: shared by the Donate dialog (client) and its Server Action. No server-only code here. */

/** Bigger gifts go by bank transfer. */
export const MAX_ONLINE_GIFT_LKR = 5_000_000;

export type DonorValues = { name: string; email: string; phone: string };
export type DonorField = keyof DonorValues | "amount";

export type DonationState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<DonorField, string>> }
  /** Payment started: the browser goes to OnePay's page. */
  | { status: "pay"; url: string; reference: string }
  | { status: "failed"; reason: string };

/** OnePay needs a name, an email (the receipt goes there) and a phone number. */
export function validateDonor(v: DonorValues) {
  const errors: Partial<Record<DonorField, string>> = {};
  const name = v.name.trim();
  const phone = v.phone.trim();
  const email = v.email.trim();
  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > 100) errors.name = "Please keep your name under 100 characters.";
  if (!email) errors.email = "Please add your email: your receipt goes there.";
  else if (email.length > 200 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) errors.email = "That email address doesn’t look right.";
  if (!phone) errors.phone = "Please add your phone number.";
  else if (phone.length > 40 || !/^\+?[\d\s()./-]{6,}$/.test(phone) || phone.replace(/\D/g, "").length < 6)
    errors.phone = "That number doesn’t look right. Include your country code, e.g. +94 77 123 4567.";
  return errors;
}
