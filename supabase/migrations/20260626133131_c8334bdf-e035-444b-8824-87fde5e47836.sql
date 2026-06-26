
-- ============== REWARDS ==============
CREATE TABLE public.rewards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  image_url text,
  cost_points integer NOT NULL CHECK (cost_points > 0 AND cost_points <= 1000000),
  validity_days integer NOT NULL DEFAULT 30 CHECK (validity_days > 0 AND validity_days <= 3650),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX rewards_establishment_idx ON public.rewards(establishment_id, active);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.rewards TO authenticated;
GRANT SELECT ON public.rewards TO anon; -- landing pública do cliente lista as recompensas via server fn (service role); manter restritivo p/ Data API
GRANT ALL ON public.rewards TO service_role;

ALTER TABLE public.rewards ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rewards_owner_select" ON public.rewards FOR SELECT TO authenticated
  USING (private.is_establishment_owner(establishment_id));
CREATE POLICY "rewards_owner_write" ON public.rewards FOR ALL TO authenticated
  USING (private.is_establishment_owner(establishment_id))
  WITH CHECK (private.is_establishment_owner(establishment_id));

-- ============== VOUCHERS ==============
CREATE TABLE public.vouchers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  card_id uuid NOT NULL REFERENCES public.wallet_cards(id) ON DELETE CASCADE,
  reward_id uuid NOT NULL REFERENCES public.rewards(id) ON DELETE RESTRICT,
  reward_name_snapshot text NOT NULL,
  cost_points integer NOT NULL CHECK (cost_points > 0),
  status text NOT NULL DEFAULT 'AVAILABLE'
    CHECK (status IN ('AVAILABLE','USED','EXPIRED','CANCELED')),
  issued_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  used_at timestamptz,
  used_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX vouchers_card_idx ON public.vouchers(card_id, status);
CREATE INDEX vouchers_establishment_idx ON public.vouchers(establishment_id, status);
CREATE INDEX vouchers_expires_idx ON public.vouchers(expires_at) WHERE status = 'AVAILABLE';

GRANT SELECT ON public.vouchers TO authenticated;
GRANT ALL ON public.vouchers TO service_role;

ALTER TABLE public.vouchers ENABLE ROW LEVEL SECURITY;

-- Estabelecimento vê todos os vouchers dele.
CREATE POLICY "vouchers_owner_select" ON public.vouchers FOR SELECT TO authenticated
  USING (private.is_establishment_owner(establishment_id));

-- Escritas só via service role (server functions) -> nada de INSERT/UPDATE/DELETE no cliente.

-- ============== VOUCHER REDEMPTIONS (audit) ==============
CREATE TABLE public.voucher_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  voucher_id uuid NOT NULL REFERENCES public.vouchers(id) ON DELETE CASCADE,
  establishment_id uuid NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  card_id uuid NOT NULL REFERENCES public.wallet_cards(id) ON DELETE CASCADE,
  redeemed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  redeemed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX voucher_redemptions_est_idx ON public.voucher_redemptions(establishment_id, redeemed_at DESC);

GRANT SELECT ON public.voucher_redemptions TO authenticated;
GRANT ALL ON public.voucher_redemptions TO service_role;

ALTER TABLE public.voucher_redemptions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "voucher_redemptions_owner_select" ON public.voucher_redemptions FOR SELECT TO authenticated
  USING (private.is_establishment_owner(establishment_id));

-- updated_at triggers
CREATE TRIGGER rewards_set_updated_at BEFORE UPDATE ON public.rewards
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER vouchers_set_updated_at BEFORE UPDATE ON public.vouchers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
