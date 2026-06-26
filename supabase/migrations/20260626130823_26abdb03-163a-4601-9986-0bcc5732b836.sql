ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS whatsapp_addon boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS trial_ends_at timestamptz;

ALTER TABLE public.invoices
  ADD COLUMN IF NOT EXISTS whatsapp_addon boolean NOT NULL DEFAULT false;

-- Normalize legacy payment methods to the new SaaS recurring values.
UPDATE public.subscriptions SET payment_method = 'pix_auto' WHERE payment_method = 'pix';
UPDATE public.invoices SET payment_method = 'pix_auto' WHERE payment_method = 'pix';

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_status_check') THEN
    ALTER TABLE public.subscriptions DROP CONSTRAINT subscriptions_status_check;
  END IF;
END $$;

ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_status_check
  CHECK (status IN ('trial','active','past_due','canceled'));

ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_payment_method_check;
ALTER TABLE public.subscriptions
  ADD CONSTRAINT subscriptions_payment_method_check
  CHECK (payment_method IS NULL OR payment_method IN ('card','pix_auto'));