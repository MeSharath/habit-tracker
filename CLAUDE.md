# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

RR Quest is a gamified bodyweight fitness companion web app based on the r/bodyweightfitness Recommended Routine (RR). It provides daily workout "quests" with progression tracking, XP/levels, streaks, and badges.

**Target user**: Single beginner user with only a pull-up bar and yoga mat.
**Program**: 24-week (6-phase) progression from foundation exercises to first pull-up and beyond.

## Key Constraints

- Equipment: Pull-up bar + yoga mat only
- V1 scope: No social features, nutrition tracking, or wearable integration
- Progression rule: 3×5-8 reps; advance when hitting 8 reps with good form (RIR ≥2) for 2 consecutive sessions
- Deload weeks: 16 and 24 (reduce sets to ~66%)

## Architecture (Planned)

**Tech Stack** (suggested):
- Frontend: Next.js/React with Tailwind CSS
- Backend: Next.js API routes or separate Node backend
- Database: SQL or NoSQL for user profiles, workout sessions, badges

**Core Data Flow**:
1. `program.json` (or `sample-roadmap.json`) defines all phases, exercises, progressions, warmups, stretches
2. Program Engine resolves user's current state → today's concrete workout
3. Session logging triggers progression evaluation and gamification updates

**Key API Endpoints**:
- `GET /api/today` - Returns resolved daily workout based on user state + program definition
- `POST /api/session` - Saves workout log, evaluates progression, updates XP/badges/streak
- `GET /api/history` - Past sessions and adherence data

**Key Pages**:
- `/today` - Primary daily quest view (warm-up → main block → mobility → complete)
- `/onboarding` - Equipment confirmation, baseline tests
- `/profile` - XP, level, badges, progress overview

## Program Data Structure

The `sample-roadmap.json` is the canonical program definition containing:
- `program_meta`: Duration, progression rules, deload weeks
- `exercise_families`: Pull, push, squat, hinge, core progressions with IDs
- `warmup_templates` / `stretch_templates`: Reusable blocks
- `phases[]`: 6 phases, each with `weekly_template` defining day_1 through day_7

Exercise references use `family` (e.g., "pull") + `progression_role` or specific `variant` IDs.

## Implementation Priorities

1. **Program Engine**: Given user state (phase/week/day + progression indices), resolve to concrete workout
2. **Session Logging**: Capture sets/reps/time, evaluate progression rules, update user state
3. **Gamification**: XP per set (1 XP) + daily completion bonus (5-10 XP), streak tracking, badge conditions
4. **UI**: Mobile-first, frictionless logging (default to prescribed values with +/- adjustments)

## Important Logic

**Progression Evaluation** (per exercise family):
- Track rolling window of last 2-3 exposures
- Advance: Hit upper rep bound (8) across all sets with RIR ≥2, twice consecutively → move to next progression at 3×5
- Regress: Fail lower bound (5) twice consecutively → reduce difficulty or sets

**Day Advancement**:
- Only advance day index when user completes at least the main block
- Do NOT auto-skip weeks if user misses days

**Deload Behavior** (weeks 16, 24):
- Apply `sets_multiplier: 0.66` to strength exercises
- Maintain or slightly reduce difficulty
