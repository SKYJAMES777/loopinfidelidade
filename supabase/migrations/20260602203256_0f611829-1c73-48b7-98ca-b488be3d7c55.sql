
CREATE TABLE public.geofence_campaigns (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  establishment_id UUID NOT NULL,
  name TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  url TEXT,
  radius_m INTEGER NOT NULL DEFAULT 300 CHECK (radius_m > 0 AND radius_m <= 10000),
  cooldown_minutes INTEGER NOT NULL DEFAULT 240 CHECK (cooldown_minutes >= 0),
  enabled BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.geofence_campaigns TO authenticated;
GRANT ALL ON public.geofence_campaigns TO service_role;

ALTER TABLE public.geofence_campaigns ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners manage own geofence campaigns"
ON public.geofence_campaigns FOR ALL TO authenticated
USING (public.is_establishment_owner(establishment_id))
WITH CHECK (public.is_establishment_owner(establishment_id));

CREATE POLICY "Super admins view all geofence campaigns"
ON public.geofence_campaigns FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'SUPER_ADMIN'::app_role));

CREATE TRIGGER geofence_campaigns_set_updated_at
BEFORE UPDATE ON public.geofence_campaigns
FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE INDEX idx_geofence_campaigns_establishment ON public.geofence_campaigns(establishment_id) WHERE enabled = true;

CREATE TABLE public.geofence_triggers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  campaign_id UUID NOT NULL REFERENCES public.geofence_campaigns(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  establishment_id UUID NOT NULL,
  triggered_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  distance_m DOUBLE PRECISION
);

GRANT SELECT, INSERT ON public.geofence_triggers TO authenticated;
GRANT ALL ON public.geofence_triggers TO service_role;

ALTER TABLE public.geofence_triggers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users view own geofence triggers"
ON public.geofence_triggers FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "Establishment owners view own geofence triggers"
ON public.geofence_triggers FOR SELECT TO authenticated
USING (public.is_establishment_owner(establishment_id));

CREATE INDEX idx_geofence_triggers_user_campaign ON public.geofence_triggers(user_id, campaign_id, triggered_at DESC);
