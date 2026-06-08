
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
declare
  _role public.app_role;
  _requested text;
begin
  insert into public.profiles (id, name, tenant)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.raw_user_meta_data->>'tenant'
  );

  _requested := new.raw_user_meta_data->>'role';

  -- SUPER_ADMIN is NEVER granted from client metadata. Only the hardcoded
  -- staff allowlist receives it, regardless of what the signup payload sent.
  if new.email in ('admin@loopin.com', 'alexanderaraldi@gmail.com') then
    _role := 'SUPER_ADMIN';
  elsif _requested = 'ESTABLISHMENT' then
    _role := 'ESTABLISHMENT';
  else
    _role := 'ESTABLISHMENT';
  end if;

  insert into public.user_roles (user_id, role) values (new.id, _role);
  return new;
end;
$function$;

REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
