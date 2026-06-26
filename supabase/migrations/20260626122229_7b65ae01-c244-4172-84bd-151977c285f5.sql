
-- Add CPF and email-required support to wallet_cards
ALTER TABLE public.wallet_cards ADD COLUMN IF NOT EXISTS customer_cpf text;

-- Unique CPF per establishment (only when CPF present)
CREATE UNIQUE INDEX IF NOT EXISTS wallet_cards_est_cpf_uniq
  ON public.wallet_cards (establishment_id, customer_cpf)
  WHERE customer_cpf IS NOT NULL;
