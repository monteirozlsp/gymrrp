ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT false;

-- Create a policy to allow users to view if they are admin
CREATE POLICY "Admins can view all profiles" ON public.profiles
FOR SELECT USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = true));

-- Create a policy to allow admins to update any profile
CREATE POLICY "Admins can update any profile" ON public.profiles
FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = true));