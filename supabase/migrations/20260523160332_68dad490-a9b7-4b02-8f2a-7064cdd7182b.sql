-- Promote alexanderaraldi@gmail.com to SUPER_ADMIN and reset password
-- Update existing role
UPDATE public.user_roles
SET role = 'SUPER_ADMIN'
WHERE user_id = 'd892380b-b39a-4495-bb48-c8d9569c051c';

-- Reset password for alexanderaraldi@gmail.com
UPDATE auth.users
SET encrypted_password = crypt('@Lex300886', gen_salt('bf')),
    email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
WHERE id = 'd892380b-b39a-4495-bb48-c8d9569c051c';

-- Update trigger to also auto-assign SUPER_ADMIN to alexanderaraldi@gmail.com on signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  _role public.app_role;
begin
  insert into public.profiles (id, name, tenant)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'tenant'
  );

  begin
    _role := (new.raw_user_meta_data->>'role')::public.app_role;
  exception when others then
    _role := null;
  end;

  -- Force SUPER_ADMIN for known admin emails regardless of metadata
  if new.email in ('admin@loopin.com', 'alexanderaraldi@gmail.com') then
    _role := 'SUPER_ADMIN';
  end if;

  if _role is null then
    _role := 'ESTABLISHMENT';
  end if;

  insert into public.user_roles (user_id, role) values (new.id, _role);
  return new;
end;
$function$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();