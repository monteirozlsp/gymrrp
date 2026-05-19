
-- 1. Security definer function to check admin without recursion
CREATE OR REPLACE FUNCTION public.is_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE((SELECT is_admin FROM public.profiles WHERE id = _user_id), false);
$$;

-- 2. Drop recursive policies
DROP POLICY IF EXISTS "Admins can update any profile" ON public.profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON public.profiles;
DROP POLICY IF EXISTS "Public profiles are viewable by everyone authenticated" ON public.profiles;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;
DROP POLICY IF EXISTS "override_public_read_profiles" ON public.profiles;

-- 3. Recreate clean policies using the security definer function
CREATE POLICY "Profiles are viewable by authenticated users"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

CREATE POLICY "Admins can update any profile"
ON public.profiles FOR UPDATE
TO authenticated
USING (public.is_admin(auth.uid()));

-- 4. Fix other tables that referenced profiles.is_admin directly (potential recursion source)
DROP POLICY IF EXISTS "Admins can manage coupons" ON public.coupons;
CREATE POLICY "Admins can manage coupons" ON public.coupons
FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage exercises" ON public.exercises;
CREATE POLICY "Admins can manage exercises" ON public.exercises
FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage quests" ON public.quests;
DROP POLICY IF EXISTS "Anyone can view active quests" ON public.quests;
CREATE POLICY "Admins can manage quests" ON public.quests
FOR ALL TO authenticated USING (public.is_admin(auth.uid()));
CREATE POLICY "Anyone can view active quests" ON public.quests
FOR SELECT TO authenticated
USING (status = 'Ativa' OR public.is_admin(auth.uid()));

DROP POLICY IF EXISTS "Admins can manage shop items" ON public.shop_items;
CREATE POLICY "Admins can manage shop items" ON public.shop_items
FOR ALL TO authenticated USING (public.is_admin(auth.uid()));

-- 5. Fix handle_new_user trigger to save hero_name from display_name metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, hero_name, avatar_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'display_name',
    COALESCE(NEW.raw_user_meta_data->>'display_name', 'Guerreiro da Consistência'),
    'https://api.dicebear.com/7.x/avataaars/svg?seed=' || COALESCE(NEW.raw_user_meta_data->>'display_name', NEW.id::text)
  )
  ON CONFLICT (id) DO UPDATE
  SET hero_name = COALESCE(EXCLUDED.hero_name, public.profiles.hero_name),
      display_name = COALESCE(EXCLUDED.display_name, public.profiles.display_name);
  RETURN NEW;
END;
$$;

-- Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
