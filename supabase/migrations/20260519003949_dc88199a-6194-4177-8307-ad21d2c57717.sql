-- Add new columns to profiles
ALTER TABLE public.profiles 
ADD COLUMN IF NOT EXISTS quests JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS total_workouts INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_workout_date TIMESTAMP WITH TIME ZONE;

-- Create a storage bucket for quest proofs (water bottles, etc.)
INSERT INTO storage.buckets (id, name, public) 
VALUES ('quest-proofs', 'quest-proofs', true)
ON CONFLICT (id) DO NOTHING;

-- Policies for quest-proofs
CREATE POLICY "Quest proofs are publicly accessible" 
ON storage.objects FOR SELECT 
USING (bucket_id = 'quest-proofs');

CREATE POLICY "Users can upload their own quest proofs" 
ON storage.objects FOR INSERT 
WITH CHECK (bucket_id = 'quest-proofs' AND auth.uid()::text = (storage.foldername(name))[1]);
