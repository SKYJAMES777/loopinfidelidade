
CREATE TABLE public.customer_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  establishment_id UUID NOT NULL REFERENCES public.establishments(id) ON DELETE CASCADE,
  card_id UUID NOT NULL REFERENCES public.wallet_cards(id) ON DELETE CASCADE,
  source TEXT NOT NULL DEFAULT 'MANUAL',
  note TEXT,
  created_by UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_customer_visits_card ON public.customer_visits(card_id, created_at DESC);
CREATE INDEX idx_customer_visits_est ON public.customer_visits(establishment_id, created_at DESC);

GRANT SELECT, INSERT ON public.customer_visits TO authenticated;
GRANT ALL ON public.customer_visits TO service_role;

ALTER TABLE public.customer_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Owners read own customer visits"
  ON public.customer_visits FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.establishments e
      WHERE e.id = customer_visits.establishment_id AND e.owner_id = auth.uid()
    )
    OR private.has_role(auth.uid(), 'SUPER_ADMIN'::public.app_role)
  );

CREATE POLICY "Owners insert own customer visits"
  ON public.customer_visits FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.establishments e
      WHERE e.id = customer_visits.establishment_id AND e.owner_id = auth.uid()
    )
  );
