-- Online card payments for Ella classes (OnePay). See lib/payments/.

CREATE TABLE "online_payments" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "guests" INTEGER NOT NULL,
    "amount" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'LKR',
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'created',
    "provider_txn_id" TEXT,
    "paid_at" TIMESTAMPTZ(6),
    "raw_create" JSONB,
    "raw_status" JSONB,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "online_payments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "payment_events" (
    "id" BIGSERIAL NOT NULL,
    "provider" TEXT NOT NULL DEFAULT 'onepay',
    "kind" TEXT NOT NULL,
    "payload" JSONB NOT NULL,
    "received_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "payment_events_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "online_payments_reference_key" ON "online_payments"("reference");
CREATE UNIQUE INDEX "online_payments_provider_txn_id_key" ON "online_payments"("provider_txn_id");
CREATE INDEX "online_payments_status_created_at_idx" ON "online_payments"("status", "created_at");

-- ---------- What Prisma can't describe ----------
ALTER TABLE "online_payments"
  ADD CONSTRAINT "online_payments_status_check" CHECK (status IN ('created', 'paid', 'failed')),
  ADD CONSTRAINT "online_payments_guests_check" CHECK (guests BETWEEN 1 AND 50),
  ADD CONSTRAINT "online_payments_amount_check" CHECK (amount ~ '^[0-9]+\.[0-9]{2}$');

CREATE TRIGGER touch BEFORE UPDATE ON public.online_payments FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Guest names, emails and payments: server only (Supabase secret key). RLS on with no policies
-- means the public and logged-in API roles see nothing.
ALTER TABLE public.online_payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.online_payments, public.payment_events FROM anon, authenticated;
REVOKE ALL ON SEQUENCE public.payment_events_id_seq FROM anon, authenticated;
GRANT ALL ON public.online_payments, public.payment_events TO service_role;
GRANT USAGE, SELECT ON SEQUENCE public.payment_events_id_seq TO service_role;
