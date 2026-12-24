-- Every booking made on /book: requests ("pay later") and online card payments.
-- The CMS shows them by day and by class (app/admin/bookings).

CREATE TABLE "bookings" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "reference" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "item_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "start_date" DATE NOT NULL,
    "end_date" DATE NOT NULL,
    "start_time" TEXT,
    "duration_min" INTEGER,
    "guests" INTEGER NOT NULL,
    "unit_price" INTEGER NOT NULL,
    "total" INTEGER NOT NULL,
    "currency" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT NOT NULL DEFAULT '',
    "experience" TEXT NOT NULL DEFAULT '',
    "message" TEXT NOT NULL DEFAULT '',
    "payment" TEXT NOT NULL DEFAULT 'later',
    "status" TEXT NOT NULL DEFAULT 'new',
    "admin_note" TEXT NOT NULL DEFAULT '',
    "paid_at" TIMESTAMPTZ(6),
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "bookings_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "bookings_reference_key" ON "bookings"("reference");
CREATE INDEX "bookings_start_date_idx" ON "bookings"("start_date");
CREATE INDEX "bookings_item_id_start_date_idx" ON "bookings"("item_id", "start_date");
CREATE INDEX "bookings_status_created_at_idx" ON "bookings"("status", "created_at");

-- ---------- What Prisma can't describe ----------
ALTER TABLE "bookings"
  ADD CONSTRAINT "bookings_kind_check" CHECK (kind IN ('class', 'retreat')),
  ADD CONSTRAINT "bookings_status_check" CHECK (status IN ('awaiting_payment', 'new', 'confirmed', 'paid', 'cancelled')),
  ADD CONSTRAINT "bookings_payment_check" CHECK (payment IN ('later', 'online')),
  ADD CONSTRAINT "bookings_currency_check" CHECK (currency IN ('LKR', 'USD')),
  ADD CONSTRAINT "bookings_guests_check" CHECK (guests BETWEEN 1 AND 50),
  ADD CONSTRAINT "bookings_money_check" CHECK (unit_price >= 0 AND total >= 0),
  ADD CONSTRAINT "bookings_dates_check" CHECK (end_date >= start_date),
  ADD CONSTRAINT "bookings_time_check" CHECK (start_time IS NULL OR start_time ~ '^[0-2][0-9]:[0-5][0-9]$'),
  ADD CONSTRAINT "bookings_note_check" CHECK (char_length(admin_note) <= 2000);

CREATE TRIGGER touch BEFORE UPDATE ON public.bookings FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

-- Guest names and phone numbers: admins only (reading included). The website writes new
-- bookings with the Supabase secret key (service_role), which skips RLS.
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "admin only" ON public.bookings FOR ALL USING (public.is_admin()) WITH CHECK (public.is_admin());
REVOKE ALL ON public.bookings FROM anon, authenticated;
GRANT SELECT, UPDATE ON public.bookings TO authenticated;
GRANT ALL ON public.bookings TO service_role;
