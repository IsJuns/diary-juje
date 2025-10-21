/*
  # Create mood history table with user authentication

  1. New Tables
    - `mood_history`
      - `id` (uuid, primary key)
      - `user_id` (uuid, foreign key to auth.users)
      - `text` (text) - diary text
      - `mood` (text) - detected mood (bahagia, sedih, marah, stress)
      - `confidence` (integer) - confidence percentage
      - `probabilities` (jsonb) - mood probabilities
      - `tokens` (text[]) - analyzed tokens
      - `suggestions` (text) - mood suggestions
      - `created_at` (timestamptz)
      
  2. Security
    - Enable RLS on `mood_history` table
    - Add policy for authenticated users to insert their own data
    - Add policy for authenticated users to read their own data
    - Add policy for authenticated users to delete their own data
*/

CREATE TABLE IF NOT EXISTS mood_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  text text NOT NULL,
  mood text NOT NULL,
  confidence integer NOT NULL,
  probabilities jsonb DEFAULT '{}'::jsonb,
  tokens text[] DEFAULT ARRAY[]::text[],
  suggestions text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE mood_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can insert own mood history"
  ON mood_history
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can read own mood history"
  ON mood_history
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own mood history"
  ON mood_history
  FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS mood_history_user_id_idx ON mood_history(user_id);
CREATE INDEX IF NOT EXISTS mood_history_created_at_idx ON mood_history(created_at DESC);