-- Seed badges into the badges table
-- Run this after schema.sql

INSERT INTO badges (name, description, condition_type, condition_config, icon) VALUES
  ('First Quest', 'Complete your first workout', 'streak', '{"days": 1}', '🏅'),
  ('Week Warrior', 'Complete 7 days in a row', 'streak', '{"days": 7}', '🔥'),
  ('Two Week Streak', 'Complete 14 days in a row', 'streak', '{"days": 14}', '⚡'),
  ('Month Master', 'Complete 30 days in a row', 'streak', '{"days": 30}', '👑'),
  ('Foundation Complete', 'Complete Phase 1 (weeks 1-4)', 'week_complete', '{"week": 4}', '🎯'),
  ('Building Strength', 'Complete Phase 2 (weeks 5-8)', 'week_complete', '{"week": 8}', '💪'),
  ('Intermediate', 'Complete Phase 3 (weeks 9-12)', 'week_complete', '{"week": 12}', '🌟'),
  ('Advanced Beginner', 'Complete Phase 4 (weeks 13-16)', 'week_complete', '{"week": 16}', '🚀'),
  ('First Pull-up!', 'Complete your first full pull-up', 'first_pullup', '{}', '🏆'),
  ('Century Club', 'Earn 100 XP', 'xp_milestone', '{"xp": 100}', '💯'),
  ('XP Champion', 'Earn 500 XP', 'xp_milestone', '{"xp": 500}', '⭐'),
  ('XP Master', 'Earn 1000 XP', 'xp_milestone', '{"xp": 1000}', '🌠'),
  ('Program Graduate', 'Complete the entire 24-week program', 'week_complete', '{"week": 24}', '🎓')
ON CONFLICT (name) DO UPDATE SET
  description = EXCLUDED.description,
  condition_type = EXCLUDED.condition_type,
  condition_config = EXCLUDED.condition_config,
  icon = EXCLUDED.icon;
