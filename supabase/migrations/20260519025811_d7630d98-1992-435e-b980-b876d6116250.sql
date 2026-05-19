-- Ensure everyone authenticated can see profiles for the ranking
DROP POLICY IF EXISTS "Public profiles are viewable by everyone authenticated" ON public.profiles;
CREATE POLICY "Public profiles are viewable by everyone authenticated" 
ON public.profiles 
FOR SELECT 
TO authenticated 
USING (true);

-- Also ensure the "view their own profile" doesn't restrict others if it exists
-- The "true" policy for authenticated users above is sufficient and should take precedence.
