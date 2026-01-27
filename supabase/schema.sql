-- RR Quest Supabase Schema
-- Run this in the Supabase SQL Editor to set up your database

-- Enable UUID extension (usually enabled by default)
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- User Profiles table (extends Supabase Auth users)
CREATE TABLE IF NOT EXISTS user_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,

  -- Program position
  current_phase_id TEXT NOT NULL DEFAULT 'phase_1',
  current_week INTEGER NOT NULL DEFAULT 1,
  current_day_of_week INTEGER NOT NULL DEFAULT 1,

  -- Progression indices (0-based)
  pull_progression_index INTEGER NOT NULL DEFAULT 0,
  push_progression_index INTEGER NOT NULL DEFAULT 0,
  squat_progression_index INTEGER NOT NULL DEFAULT 0,
  hinge_progression_index INTEGER NOT NULL DEFAULT 0,
  core_anti_ext_index INTEGER NOT NULL DEFAULT 0,
  core_flexion_index INTEGER NOT NULL DEFAULT 0,

  -- Gamification
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_count INTEGER NOT NULL DEFAULT 0,
  last_completed_date TIMESTAMPTZ,

  -- Onboarding
  equipment JSONB NOT NULL DEFAULT '{"bar": true, "mat": true}',
  baseline_tests JSONB,
  onboarding_complete BOOLEAN NOT NULL DEFAULT false,

  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Workout Sessions table
CREATE TABLE IF NOT EXISTS workout_sessions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  date TIMESTAMPTZ NOT NULL,
  phase_id TEXT NOT NULL,
  week INTEGER NOT NULL,
  day_of_week INTEGER NOT NULL,
  day_type TEXT NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT false,
  payload JSONB NOT NULL, -- Array of exercise data
  xp_earned INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Exercise Exposures table (for progression tracking)
CREATE TABLE IF NOT EXISTS exercise_exposures (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  exercise_family TEXT NOT NULL,
  date TIMESTAMPTZ NOT NULL,
  sets INTEGER NOT NULL,
  min_reps INTEGER NOT NULL,
  max_reps INTEGER NOT NULL,
  all_sets_at_max BOOLEAN NOT NULL,
  rir INTEGER,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Badges table
CREATE TABLE IF NOT EXISTS badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT UNIQUE NOT NULL,
  description TEXT NOT NULL,
  condition_type TEXT NOT NULL,
  condition_config JSONB NOT NULL,
  icon TEXT
);

-- User Badges junction table
CREATE TABLE IF NOT EXISTS user_badges (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

  UNIQUE(user_id, badge_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_workout_sessions_user_date ON workout_sessions(user_id, date);
CREATE INDEX IF NOT EXISTS idx_exercise_exposures_user_family_date ON exercise_exposures(user_id, exercise_family, date);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_badges_user_id ON user_badges(user_id);

-- Row Level Security (RLS) policies
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE exercise_exposures ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- Users can only access their own profile
CREATE POLICY "Users can view own profile" ON user_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile" ON user_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only access their own workout sessions
CREATE POLICY "Users can view own sessions" ON workout_sessions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own sessions" ON workout_sessions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can only access their own exercise exposures
CREATE POLICY "Users can view own exposures" ON exercise_exposures
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own exposures" ON exercise_exposures
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Users can view all badges (public)
CREATE POLICY "Anyone can view badges" ON badges
  FOR SELECT USING (true);

-- Users can only access their own earned badges
CREATE POLICY "Users can view own badges" ON user_badges
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own badges" ON user_badges
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Function to auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (user_id)
  VALUES (NEW.id);
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for user_profiles updated_at
DROP TRIGGER IF EXISTS update_user_profiles_updated_at ON user_profiles;
CREATE TRIGGER update_user_profiles_updated_at
  BEFORE UPDATE ON user_profiles
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
