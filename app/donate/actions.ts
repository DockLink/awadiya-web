"use server";

import { headers } from "next/headers";
import { rateLimited } from "@/lib/mail";
import { publicClient } from "@/lib/supabase/public";
import { onepayConfigured } from "@/lib/payments/onepay";
import { donationItemId, startPayment } from "@/lib/payments/online-payments";
import { formatLkr } from "@/lib/format";
import { MAX_ONLINE_GIFT_LKR, validateDonor, type DonationState, type DonorValues } from "@/lib/donation";

/** "AV-D-7K3Q9XYZ": OnePay wants a reference of at least 10 characters. */
function makeReference() {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return `AV-D-${Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("")}`;
}

/**
 * Give to a campaign by card: checks the campaign and amount against Supabase (never the
 * browser), then starts a OnePay checkout. The gift is added to the campaign total only once
 * OnePay confirms it (lib/payments/online-payments.ts).
 */
export async function startDonation(input: { campaignId: string; amountLkr: number } & DonorValues): Promise<DonationState> {
  const values: DonorValues = { name: String(input.name ?? "").trim(), email: String(input.email ?? "").trim(), phone: String(input.phone ?? "").trim() };
  const errors = validateDonor(values);
  if (Object.keys(errors).length) return { status: "invalid", errors };

  if (!onepayConfigured()) return { status: "failed", reason: "Card payments aren’t available right now. You can give by bank transfer or on WhatsApp." };

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  if (rateLimited(`donate:${ip}`)) return { status: "failed", reason: "You’ve started several payments in a short time. Please try again in a few minutes." };

  const amount = Math.floor(Number(input.amountLkr));
  const campaignId = String(input.campaignId ?? "");
  if (!/^[0-9a-f-]{36}$/i.test(campaignId)) return { status: "failed", reason: "We couldn’t find that campaign. Please refresh the page." };

  try {
    // Campaigns and the smallest gift are public (the Donate page shows them): read them as the page does.
    const db = publicClient();
    const [{ data: campaign, error: campaignError }, { data: settings, error: settingsError }] = await Promise.all([
      db.from("donation_campaigns").select("id, title, status, published").eq("id", campaignId).maybeSingle(),
      db.from("donate_settings").select("min_gift_lkr").eq("id", 1).maybeSingle(),
    ]);
    // A database error is not "no such campaign": report it.
    if (campaignError || settingsError) throw campaignError ?? settingsError;
    if (!campaign || !campaign.published || campaign.status !== "active") {
      return { status: "failed", reason: "This campaign isn’t taking gifts right now. Please refresh the page." };
    }
    const min = Math.max(1, Number(settings?.min_gift_lkr ?? 100));
    if (!Number.isFinite(amount) || amount < min) return { status: "invalid", errors: { amount: `The smallest gift is ${formatLkr(min)}.` } };
    if (amount > MAX_ONLINE_GIFT_LKR) {
      return { status: "invalid", errors: { amount: `For gifts over ${formatLkr(MAX_ONLINE_GIFT_LKR)}, please give by bank transfer.` } };
    }

    const reference = makeReference();
    const url = await startPayment({
      reference,
      itemId: donationItemId(campaign.id),
      description: campaign.title,
      summary: [`Online gift: ${formatLkr(amount)} to "${campaign.title}"`, "", `Name: ${values.name}`, `Phone / WhatsApp: ${values.phone}`, `Email: ${values.email}`].join("\n"),
      guests: 1,
      total: amount,
      currency: "LKR",
      name: values.name,
      phone: values.phone,
      email: values.email,
      returnPath: "/donate/return",
    });
    return { status: "pay", url, reference };
  } catch (err) {
    console.error("[donate] online payment could not start", err);
    return { status: "failed", reason: "We couldn’t start the card payment just now. Nothing was charged. Try again in a minute, or give by bank transfer." };
  }
}
