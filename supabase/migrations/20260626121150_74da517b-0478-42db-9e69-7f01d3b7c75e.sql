
-- 1. invoices: remove client INSERT
DROP POLICY IF EXISTS "Owners insert own invoices" ON public.invoices;

-- 2. subscriptions: SELECT only for owners; remove the catch-all ALL policy
DROP POLICY IF EXISTS "Owners manage own subscription" ON public.subscriptions;
CREATE POLICY "Owners view own subscription"
  ON public.subscriptions FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- 3. point_transactions: split ALL into bounded INSERT + owner SELECT
DROP POLICY IF EXISTS "Establishment owners manage own transactions" ON public.point_transactions;

CREATE POLICY "Establishment owners view own transactions"
  ON public.point_transactions FOR SELECT
  TO authenticated
  USING (public.is_establishment_owner(establishment_id));

CREATE POLICY "Establishment owners insert valid transactions"
  ON public.point_transactions FOR INSERT
  TO authenticated
  WITH CHECK (
    public.is_establishment_owner(establishment_id)
    AND created_by = auth.uid()
    AND amount > 0
    AND amount <= 10000
    AND type IN ('EARN','REDEEM','ADJUST')
  );

-- 4. user_roles: explicit deny for client writes (only service_role / SUPER_ADMIN may modify)
CREATE POLICY "Super admins manage roles"
  ON public.user_roles FOR ALL
  TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role));

-- 5. Lock down SECURITY DEFINER functions that should not be callable by users.
-- Trigger-only functions: revoke from everyone except postgres/service_role.
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.set_updated_at() FROM PUBLIC, anon, authenticated;

-- RLS helper functions: only needed by authenticated for policy evaluation.
REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

REVOKE ALL ON FUNCTION public.is_establishment_owner(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_establishment_owner(uuid) TO authenticated;
