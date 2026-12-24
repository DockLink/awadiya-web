-- Places per class and per retreat date.
--
-- Ella: every class on every day takes at most `class_capacity` people (25 to start with).
-- Retreats: a date takes at most `max_participants` people; empty uses the retreat type's
-- `group_size_max` ("Maximum participants" in the CMS); both empty means no limit.
-- The site counts the places already booked with booked_places() below.

ALTER TABLE "ella_settings" ADD COLUMN "class_capacity" INTEGER NOT NULL DEFAULT 25;
ALTER TABLE "retreat_dates" ADD COLUMN "max_participants" INTEGER;

-- ---------- What Prisma can't describe ----------
ALTER TABLE "ella_settings" ADD CONSTRAINT "ella_settings_class_capacity_check" CHECK (class_capacity BETWEEN 1 AND 500);
ALTER TABLE "retreat_dates" ADD CONSTRAINT "retreat_dates_max_participants_check" CHECK (max_participants IS NULL OR max_participants BETWEEN 1 AND 500);

-- Places taken per booked item and day, from `from_date` on, for the public booking pages.
-- Reads the private bookings table but returns only counts (no names or contact details).
-- Counted: requests and confirmed or paid bookings; an online booking still waiting for its
-- card payment holds its places for one hour. Cancelled bookings free their places.
CREATE OR REPLACE FUNCTION public.booked_places(from_date date)
RETURNS TABLE (item_id text, start_date date, places bigint)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT b.item_id, b.start_date, sum(b.guests)::bigint
  FROM public.bookings b
  WHERE b.start_date >= from_date
    AND (b.status IN ('new', 'confirmed', 'paid')
         OR (b.status = 'awaiting_payment' AND b.created_at > now() - interval '1 hour'))
  GROUP BY b.item_id, b.start_date
$$;

REVOKE ALL ON FUNCTION public.booked_places(date) FROM public;
GRANT EXECUTE ON FUNCTION public.booked_places(date) TO anon, authenticated, service_role;
