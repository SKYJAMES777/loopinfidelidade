ALTER TABLE public.establishments
  ADD COLUMN IF NOT EXISTS logo_url text,
  ADD COLUMN IF NOT EXISTS fantasy_name text,
  ADD COLUMN IF NOT EXISTS legal_name text,
  ADD COLUMN IF NOT EXISTS cnpj text,
  ADD COLUMN IF NOT EXISTS whatsapp text,
  ADD COLUMN IF NOT EXISTS phone text,
  ADD COLUMN IF NOT EXISTS email text,
  ADD COLUMN IF NOT EXISTS city text,
  ADD COLUMN IF NOT EXISTS state text,
  ADD COLUMN IF NOT EXISTS cep text,
  ADD COLUMN IF NOT EXISTS preferences jsonb NOT NULL DEFAULT jsonb_build_object(
    'program_name', 'Programa Fidelidade',
    'currency_name', 'Pontos',
    'points_per_visit', 10,
    'points_per_purchase', 1,
    'tiers', jsonb_build_object('bronze', 1, 'silver', 5, 'gold', 10, 'diamond', 20),
    'language', 'pt-BR',
    'theme', 'dark'
  );