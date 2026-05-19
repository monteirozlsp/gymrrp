-- Drop the restrictive select policy if it exists (using a slightly safer way to ensure we match the name or just add a new one)
-- The existing one is "Users can view their own profile" which uses (auth.uid() = id)

-- Allow all authenticated users to view profiles (needed for ranking)
CREATE POLICY "Public profiles are viewable by everyone authenticated" ON public.profiles
FOR SELECT TO authenticated USING (true);

-- We keep the admin policies as they are more specific, though the "true" policy covers SELECT.
-- But it's better to be explicit about visibility.
