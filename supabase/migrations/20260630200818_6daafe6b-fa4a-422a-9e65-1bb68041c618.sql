ALTER TABLE public.wallet_cards
  ADD COLUMN IF NOT EXISTS customer_birth_date date,
  ADD COLUMN IF NOT EXISTS customer_notes text;