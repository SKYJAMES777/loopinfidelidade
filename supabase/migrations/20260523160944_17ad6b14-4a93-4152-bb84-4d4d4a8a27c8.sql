
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS enabled boolean NOT NULL DEFAULT true;

-- Allow super admins to update any profile (e.g. toggle enabled)
DROP POLICY IF EXISTS "Super admins can update all profiles" ON public.profiles;
CREATE POLICY "Super admins can update all profiles"
  ON public.profiles
  FOR UPDATE
  TO authenticated
  USING (public.has_role(auth.uid(), 'SUPER_ADMIN'))
  WITH CHECK (public.has_role(auth.uid(), 'SUPER_ADMIN'));
