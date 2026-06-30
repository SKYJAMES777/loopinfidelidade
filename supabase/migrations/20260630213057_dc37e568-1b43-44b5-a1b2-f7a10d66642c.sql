ALTER TABLE public.wallet_cards
  ADD COLUMN IF NOT EXISTS public_token uuid NOT NULL DEFAULT gen_random_uuid();

CREATE UNIQUE INDEX IF NOT EXISTS wallet_cards_public_token_key
  ON public.wallet_cards(public_token);