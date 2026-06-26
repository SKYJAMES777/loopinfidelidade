
-- 1. Private schema (not exposed by PostgREST)
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA private TO authenticated, service_role;

-- 2. Recreate helpers inside private schema
CREATE OR REPLACE FUNCTION private.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION private.is_establishment_owner(_establishment_id uuid)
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

REVOKE ALL ON FUNCTION private.has_role(uuid, public.app_role) FROM PUBLIC;
REVOKE ALL ON FUNCTION private.is_establishment_owner(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.has_role(uuid, public.app_role) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION private.is_establishment_owner(uuid) TO authenticated, service_role;

-- 3. Recreate policies referencing the new private functions
-- profiles
DROP POLICY IF EXISTS "Super admins can view all profiles" ON public.profiles;
CREATE POLICY "Super admins can view all profiles" ON public.profiles
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

DROP POLICY IF EXISTS "Super admins can update all profiles" ON public.profiles;
CREATE POLICY "Super admins can update all profiles" ON public.profiles
  FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- user_roles
DROP POLICY IF EXISTS "Super admins can view all roles" ON public.user_roles;
CREATE POLICY "Super admins can view all roles" ON public.user_roles
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

DROP POLICY IF EXISTS "Super admins manage roles" ON public.user_roles;
CREATE POLICY "Super admins manage roles" ON public.user_roles
  FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- establishments
DROP POLICY IF EXISTS "Super admins view all establishments" ON public.establishments;
CREATE POLICY "Super admins view all establishments" ON public.establishments
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

DROP POLICY IF EXISTS "Super admins update all establishments" ON public.establishments;
CREATE POLICY "Super admins update all establishments" ON public.establishments
  FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- wallet_cards
DROP POLICY IF EXISTS "Establishment owners manage own cards" ON public.wallet_cards;
CREATE POLICY "Establishment owners manage own cards" ON public.wallet_cards
  FOR ALL TO authenticated
  USING (private.is_establishment_owner(establishment_id))
  WITH CHECK (private.is_establishment_owner(establishment_id));

DROP POLICY IF EXISTS "Super admins view all cards" ON public.wallet_cards;
CREATE POLICY "Super admins view all cards" ON public.wallet_cards
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- point_transactions
DROP POLICY IF EXISTS "Super admins view all transactions" ON public.point_transactions;
CREATE POLICY "Super admins view all transactions" ON public.point_transactions
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

DROP POLICY IF EXISTS "Establishment owners view own transactions" ON public.point_transactions;
CREATE POLICY "Establishment owners view own transactions" ON public.point_transactions
  FOR SELECT TO authenticated
  USING (private.is_establishment_owner(establishment_id));

DROP POLICY IF EXISTS "Establishment owners insert valid transactions" ON public.point_transactions;
CREATE POLICY "Establishment owners insert valid transactions" ON public.point_transactions
  FOR INSERT TO authenticated
  WITH CHECK (
    private.is_establishment_owner(establishment_id)
    AND created_by = auth.uid()
    AND amount > 0
    AND amount <= 10000
    AND type = ANY (ARRAY['EARN'::public.point_tx_type, 'REDEEM'::public.point_tx_type, 'ADJUST'::public.point_tx_type])
  );

-- qr_codes
DROP POLICY IF EXISTS "Establishment owners manage own qr codes" ON public.qr_codes;
CREATE POLICY "Establishment owners manage own qr codes" ON public.qr_codes
  FOR ALL TO authenticated
  USING (private.is_establishment_owner(establishment_id))
  WITH CHECK (private.is_establishment_owner(establishment_id));

DROP POLICY IF EXISTS "Super admins view all qr codes" ON public.qr_codes;
CREATE POLICY "Super admins view all qr codes" ON public.qr_codes
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- push_subscriptions
DROP POLICY IF EXISTS "Super admins view all push subscriptions" ON public.push_subscriptions;
CREATE POLICY "Super admins view all push subscriptions" ON public.push_subscriptions
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- geofence_campaigns
DROP POLICY IF EXISTS "Owners manage own geofence campaigns" ON public.geofence_campaigns;
CREATE POLICY "Owners manage own geofence campaigns" ON public.geofence_campaigns
  FOR ALL TO authenticated
  USING (private.is_establishment_owner(establishment_id))
  WITH CHECK (private.is_establishment_owner(establishment_id));

DROP POLICY IF EXISTS "Super admins view all geofence campaigns" ON public.geofence_campaigns;
CREATE POLICY "Super admins view all geofence campaigns" ON public.geofence_campaigns
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- geofence_triggers
DROP POLICY IF EXISTS "Establishment owners view own geofence triggers" ON public.geofence_triggers;
CREATE POLICY "Establishment owners view own geofence triggers" ON public.geofence_triggers
  FOR SELECT TO authenticated
  USING (private.is_establishment_owner(establishment_id));

-- plans
DROP POLICY IF EXISTS "Super admins manage plans" ON public.plans;
CREATE POLICY "Super admins manage plans" ON public.plans
  FOR ALL TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- subscriptions
DROP POLICY IF EXISTS "Super admins view all subscriptions" ON public.subscriptions;
CREATE POLICY "Super admins view all subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

DROP POLICY IF EXISTS "Super admins update all subscriptions" ON public.subscriptions;
CREATE POLICY "Super admins update all subscriptions" ON public.subscriptions
  FOR UPDATE TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- invoices
DROP POLICY IF EXISTS "Super admins view all invoices" ON public.invoices;
CREATE POLICY "Super admins view all invoices" ON public.invoices
  FOR SELECT TO authenticated
  USING (private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- 4. Drop the public-schema copies (no longer exposed via API)
DROP FUNCTION IF EXISTS public.has_role(uuid, public.app_role);
DROP FUNCTION IF EXISTS public.is_establishment_owner(uuid);
