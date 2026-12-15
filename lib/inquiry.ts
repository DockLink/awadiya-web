/** Shared between the inquiry form (client) and its Server Action. No server-only code here. */

export const INQUIRY_FIELDS = ["name", "email", "phone", "interest", "dates", "people", "experience", "message"] as const;
export type InquiryField = (typeof INQUIRY_FIELDS)[number];
export type InquiryValues = Partial<Record<InquiryField, string>>;

export type InquiryState =
  | { status: "idle" }
  | { status: "invalid"; errors: Partial<Record<InquiryField, string>>; values: InquiryValues }
  | { status: "sent"; name: string }
  | { status: "failed"; values: InquiryValues; reason: string };

export const MAX_MESSAGE = 3000;

/** Answers for the "How many of you?" step. "5+" means a group. */
export const PEOPLE_OPTIONS = [
  { value: "1", label: "Just me" },
  { value: "2", label: "Two of us" },
  { value: "3", label: "Three" },
  { value: "4", label: "Four" },
  { value: "5+", label: "Five or more" },
] as const;

/** Answers for the "How would you describe your practice?" step. */
export const EXPERIENCE_OPTIONS = [
  { value: "New to yoga", hint: "Never tried, or only once or twice" },
  { value: "Practise sometimes", hint: "A class here and there" },
  { value: "Practise regularly", hint: "Yoga is part of my week" },
  { value: "Mixed group", hint: "We’re at different levels" },
] as const;

/** Answers for the "When are you thinking?" step. Anything else is typed in. */
export const WHEN_OPTIONS = ["In the next few days", "Within a month", "In a few months", "I’m flexible"] as const;

/** Same rules on the client (instant feedback) and the server (trusted). */
export function validateInquiry(v: InquiryValues, interests: readonly string[]) {
  const errors: Partial<Record<InquiryField, string>> = {};
  const name = v.name?.trim() ?? "";
  const email = v.email?.trim() ?? "";
  const phone = v.phone?.trim() ?? "";
  const message = v.message?.trim() ?? "";
  const people = v.people?.trim() ?? "";
  const experience = v.experience?.trim() ?? "";

  if (!name) errors.name = "Please tell us your name.";
  else if (name.length > 100) errors.name = "Please keep your name under 100 characters.";
  if (!phone) errors.phone = "Please add your phone or WhatsApp number so we can reply.";
  else if (phone.length > 40) errors.phone = "That number looks too long.";
  else if (!/^\+?[\d\s()./-]{6,}$/.test(phone) || phone.replace(/\D/g, "").length < 6) errors.phone = "That number doesn’t look right. Include your country code, e.g. +44 7700 900123.";
  if (email && (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 200)) errors.email = "That email address doesn’t look right.";
  if (!v.interest || !interests.includes(v.interest)) errors.interest = "Please choose what you’re interested in.";
  if ((v.dates?.trim() ?? "").length > 120) errors.dates = "Please keep this under 120 characters.";
  if (people && !/^\d{1,2}\+?$/.test(people)) errors.people = "Please choose how many of you are coming.";
  if (experience && !EXPERIENCE_OPTIONS.some((o) => o.value === experience)) errors.experience = "Please choose one of the options.";
  if (message.length > MAX_MESSAGE) errors.message = `Please keep your message under ${MAX_MESSAGE} characters.`;
  return errors;
}

/** Plain-text summary, used in the email and as the WhatsApp/email fallback. */
export function inquirySummary(v: InquiryValues) {
  return [
    `Name: ${v.name ?? ""}`,
    `Phone / WhatsApp: ${v.phone ?? ""}`,
    v.email ? `Email: ${v.email}` : null,
    `Interested in: ${v.interest ?? ""}`,
    v.dates ? `When: ${v.dates}` : null,
    v.people ? `Number of people: ${v.people}` : null,
    v.experience ? `Yoga experience: ${v.experience}` : null,
    v.message ? `\n${v.message}` : null,
  ]
    .filter((l): l is string => l !== null)
    .join("\n");
}
