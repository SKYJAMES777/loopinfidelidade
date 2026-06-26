-- BILL-001: expand subscription status enum values
ALTER TABLE public.subscriptions DROP CONSTRAINT IF EXISTS subscriptions_status_check;

-- Migrate legacy values
UPDATE public.subscriptions SET status = 'pending' WHERE status = 'past_due';
UPDATE public.subscriptions SET status = 'cancelled' WHERE status = 'canceled';

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_status_check
  CHECK (status IN ('trial','active','pending','suspended','cancelled'));
