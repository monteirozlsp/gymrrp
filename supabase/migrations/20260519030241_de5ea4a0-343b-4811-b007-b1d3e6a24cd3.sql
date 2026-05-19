-- Create Exercises table
CREATE TABLE IF NOT EXISTS public.exercises (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    primary_muscle_group TEXT NOT NULL,
    secondary_muscle_group TEXT,
    equipment TEXT,
    icon_name TEXT,
    substitution_ids UUID[] DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create Quests table
CREATE TABLE IF NOT EXISTS public.quests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    description TEXT,
    type TEXT NOT NULL CHECK (type IN ('Diária', 'Semanal', 'Épica')),
    status TEXT NOT NULL DEFAULT 'Rascunho' CHECK (status IN ('Rascunho', 'Ativa', 'Arquivada')),
    trigger_condition JSONB, -- e.g., {"type": "workout_count", "target": 3, "muscle": "Chest"}
    xp_reward INTEGER DEFAULT 0,
    fitcoin_reward INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create Shop Items table
CREATE TABLE IF NOT EXISTS public.shop_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    category TEXT NOT NULL CHECK (category IN ('Tema', 'Avatar', 'Emblema', 'Cupom')),
    price_fitcoins INTEGER NOT NULL,
    image_url TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Create Coupons table (for partner rewards)
CREATE TABLE IF NOT EXISTS public.coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    item_id UUID REFERENCES public.shop_items(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    is_redeemed BOOLEAN DEFAULT false,
    redeemed_by UUID REFERENCES auth.users(id),
    redeemed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.exercises ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.quests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shop_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coupons ENABLE ROW LEVEL SECURITY;

-- Select policies (Publicly viewable by authenticated users for app use)
CREATE POLICY "Anyone can view exercises" ON public.exercises FOR SELECT TO authenticated USING (true);
CREATE POLICY "Anyone can view active quests" ON public.quests FOR SELECT TO authenticated USING (status = 'Ativa' OR (SELECT is_admin FROM profiles WHERE id = auth.uid()));
CREATE POLICY "Anyone can view shop items" ON public.shop_items FOR SELECT TO authenticated USING (true);

-- Admin only policies (Write access)
CREATE POLICY "Admins can manage exercises" ON public.exercises FOR ALL TO authenticated 
    USING ((SELECT is_admin FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can manage quests" ON public.quests FOR ALL TO authenticated 
    USING ((SELECT is_admin FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can manage shop items" ON public.shop_items FOR ALL TO authenticated 
    USING ((SELECT is_admin FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Admins can manage coupons" ON public.coupons FOR ALL TO authenticated 
    USING ((SELECT is_admin FROM profiles WHERE id = auth.uid()));

-- Add trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_exercises_updated_at BEFORE UPDATE ON public.exercises FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
CREATE TRIGGER update_quests_updated_at BEFORE UPDATE ON public.quests FOR EACH ROW EXECUTE PROCEDURE update_updated_at_column();
