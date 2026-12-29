-- Retreat prices in USD or LKR.
--
-- A retreat type has one currency (USD to start with, as every price so far). A date may set its
-- own currency together with its own price; empty uses the retreat type's. The price columns keep
-- their old name `price_usd`: they hold the amount in whichever currency is chosen.

ALTER TABLE "retreat_programs" ADD COLUMN "currency" TEXT NOT NULL DEFAULT 'USD';
ALTER TABLE "retreat_dates" ADD COLUMN "currency" TEXT;

-- ---------- What Prisma can't describe ----------
ALTER TABLE "retreat_programs" ADD CONSTRAINT "retreat_programs_currency_check" CHECK (currency IN ('USD', 'LKR'));
ALTER TABLE "retreat_dates" ADD CONSTRAINT "retreat_dates_currency_check" CHECK (currency IS NULL OR currency IN ('USD', 'LKR'));
