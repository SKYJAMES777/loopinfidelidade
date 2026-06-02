
-- =========================================================
-- establishments
-- =========================================================
CREATE TABLE public.establishments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  slug text UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_establishments_owner ON public.establishments(owner_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.establishments TO authenticated;
GRANT ALL ON public.establishments TO service_role;

ALTER TABLE public.establishments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage own establishments"
  ON public.establishments FOR ALL TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

CREATE POLICY "Super admins view all establishments"
  ON public.establishments FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'));

CREATE POLICY "Super admins update all establishments"
  ON public.establishments FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'))
  WITH CHECK (public.has_role(auth.uid(), 'SUPER_ADMIN'));

CREATE TRIGGER establishments_set_updated_at
  BEFORE UPDATE ON public.establishments
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Helper (criada após a tabela existir)
CREATE OR REPLACE FUNCTION public.is_establishment_owner(_establishment_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.establishments
    WHERE id = _establishment_id AND owner_id = auth.uid()
  )
$$;

-- =========================================================
-- wallet_cards
-- =========================================================
CREATE TABLE public.wallet_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  customer_name text NOT NULL,
  customer_phone text,
  customer_email text,
  points integer NOT NULL DEFAULT 0,
  tier text,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_wallet_cards_establishment ON public.wallet_cards(establishment_id);
CREATE UNIQUE INDEX idx_wallet_cards_phone_per_est
  ON public.wallet_cards(establishment_id, customer_phone)
  WHERE customer_phone IS NOT NULL;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.wallet_cards TO authenticated;
GRANT ALL ON public.wallet_cards TO service_role;

ALTER TABLE public.wallet_cards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Establishment owners manage own cards"
  ON public.wallet_cards FOR ALL TO authenticated
  USING (public.is_establishment_owner(establishment_id))
  WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY "Super admins view all cards"
  ON public.wallet_cards FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'));

CREATE TRIGGER wallet_cards_set_updated_at
  BEFORE UPDATE ON public.wallet_cards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- =========================================================
-- point_transactions
-- =========================================================
CREATE TYPE public.point_tx_type AS ENUM ('EARN', 'REDEEM', 'ADJUST');

CREATE TABLE public.point_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  card_id uuid NOT NULL REFERENCES public.wallet_cards(id) ON DELETE CASCADE,
  type public.point_tx_type NOT NULL,
  amount integer NOT NULL,
  note text,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_point_tx_establishment ON public.point_transactions(establishment_id);
CREATE INDEX idx_point_tx_card ON public.point_transactions(card_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.point_transactions TO authenticated;
GRANT ALL ON public.point_transactions TO service_role;

ALTER TABLE public.point_transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Establishment owners manage own transactions"
  ON public.point_transactions FOR ALL TO authenticated
  USING (public.is_establishment_owner(establishment_id))
  WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY "Super admins view all transactions"
  ON public.point_transactions FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'));

-- =========================================================
-- qr_codes
-- =========================================================
CREATE TYPE public.qr_code_type AS ENUM ('STORE', 'CUSTOMER');

CREATE TABLE public.qr_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  card_id uuid REFERENCES public.wallet_cards(id) ON DELETE CASCADE,
  type public.qr_code_type NOT NULL,
  code text NOT NULL UNIQUE,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX idx_qr_codes_establishment ON public.qr_codes(establishment_id);
CREATE INDEX idx_qr_codes_card ON public.qr_codes(card_id);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.qr_codes TO authenticated;
GRANT ALL ON public.qr_codes TO service_role;

ALTER TABLE public.qr_codes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Establishment owners manage own qr codes"
  ON public.qr_codes FOR ALL TO authenticated
  USING (public.is_establishment_owner(establishment_id))
  WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY "Super admins view all qr codes"
  ON public.qr_codes FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'));

CREATE TRIGGER qr_codes_set_updated_at
  BEFORE UPDATE ON public.qr_codes
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
