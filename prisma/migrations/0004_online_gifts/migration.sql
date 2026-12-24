-- Online gifts on /donate (OnePay). Once OnePay confirms a gift, the website's server
-- (Supabase secret key, service_role) records it in `donations` so the campaign total updates
-- (lib/payments/online-payments.ts). It checks the reference first, so it needs SELECT too.
GRANT SELECT, INSERT ON public.donations TO service_role;
