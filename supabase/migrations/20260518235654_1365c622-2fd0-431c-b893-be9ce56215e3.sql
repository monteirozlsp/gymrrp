ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS hero_name TEXT DEFAULT 'Guerreiro da Consistência',
ADD COLUMN IF NOT EXISTS avatar_url TEXT;