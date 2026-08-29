import { ExerciseItem } from "../types";

export const STARTER_EXERCISES: ExerciseItem[] = [
  // CHEST
  { id: "bench-press", name: "Barbell Bench Press", muscleGroup: "Chest" },
  { id: "incline-bench-press", name: "Incline Barbell Bench Press", muscleGroup: "Chest" },
  { id: "incline-db-press", name: "Incline Dumbbell Press", muscleGroup: "Chest" },
  { id: "flat-db-press", name: "Flat Dumbbell Press", muscleGroup: "Chest" },
  { id: "cable-flyes", name: "Cable Chest Flyes", muscleGroup: "Chest" },
  { id: "pec-deck", name: "Pec Deck Machine Flyes", muscleGroup: "Chest" },
  { id: "chest-dips", name: "Chest Dips", muscleGroup: "Chest" },
  { id: "push-ups", name: "Push-Ups", muscleGroup: "Chest" },

  // BACK
  { id: "deadlift", name: "Barbell Deadlift", muscleGroup: "Back" },
  { id: "barbell-row", name: "Barbell Bent-Over Row", muscleGroup: "Back" },
  { id: "lat-pulldown", name: "Lat Pulldown", muscleGroup: "Back" },
  { id: "seated-cable-row", name: "Seated Cable Row", muscleGroup: "Back" },
  { id: "pull-ups", name: "Pull-Ups / Chin-Ups", muscleGroup: "Back" },
  { id: "t-bar-row", name: "T-Bar Row", muscleGroup: "Back" },
  { id: "db-single-arm-row", name: "Single-Arm Dumbbell Row", muscleGroup: "Back" },
  { id: "face-pulls", name: "Cable Face Pulls", muscleGroup: "Back" },

  // LEGS
  { id: "squat", name: "Barbell Back Squat", muscleGroup: "Legs" },
  { id: "front-squat", name: "Barbell Front Squat", muscleGroup: "Legs" },
  { id: "romanian-deadlift", name: "Romanian Deadlift (RDL)", muscleGroup: "Legs" },
  { id: "leg-press", name: "Leg Press", muscleGroup: "Legs" },
  { id: "bulgarian-split-squat", name: "Bulgarian Split Squat", muscleGroup: "Legs" },
  { id: "leg-extension", name: "Leg Extension Machine", muscleGroup: "Legs" },
  { id: "lying-leg-curl", name: "Lying Leg Curl Machine", muscleGroup: "Legs" },
  { id: "standing-calf-raise", name: "Standing Calf Raises", muscleGroup: "Legs" },

  // SHOULDERS
  { id: "overhead-press", name: "Barbell Overhead Press (OHP)", muscleGroup: "Shoulders" },
  { id: "db-shoulder-press", name: "Dumbbell Shoulder Press", muscleGroup: "Shoulders" },
  { id: "lateral-raises", name: "Dumbbell Lateral Raises", muscleGroup: "Shoulders" },
  { id: "cable-lateral-raises", name: "Cable Lateral Raises", muscleGroup: "Shoulders" },
  { id: "front-raises", name: "Dumbbell Front Raises", muscleGroup: "Shoulders" },
  { id: "reverse-pec-deck", name: "Reverse Pec Deck (Rear Delt)", muscleGroup: "Shoulders" },
  { id: "arnold-press", name: "Arnold Press", muscleGroup: "Shoulders" },

  // BICEPS
  { id: "barbell-curl", name: "Barbell Biceps Curl", muscleGroup: "Biceps" },
  { id: "hammer-curl", name: "Dumbbell Hammer Curl", muscleGroup: "Biceps" },
  { id: "preacher-curl", name: "EZ-Bar Preacher Curl", muscleGroup: "Biceps" },
  { id: "incline-db-curl", name: "Incline Dumbbell Curl", muscleGroup: "Biceps" },
  { id: "cable-rope-curl", name: "Cable Rope Biceps Curl", muscleGroup: "Biceps" },
  { id: "concentration-curl", name: "Concentration Curl", muscleGroup: "Biceps" },

  // TRICEPS
  { id: "skullcrushers", name: "EZ-Bar Skullcrushers", muscleGroup: "Triceps" },
  { id: "tricep-rope-pushdown", name: "Cable Triceps Rope Pushdown", muscleGroup: "Triceps" },
  { id: "overhead-db-extension", name: "Overhead Dumbbell Extension", muscleGroup: "Triceps" },
  { id: "close-grip-bench", name: "Close-Grip Barbell Bench Press", muscleGroup: "Triceps" },
  { id: "tricep-dips", name: "Triceps Bench Dips", muscleGroup: "Triceps" },

  // ABS
  { id: "hanging-leg-raises", name: "Hanging Leg / Knee Raises", muscleGroup: "Abs" },
  { id: "ab-wheel", name: "Ab Wheel Rollout", muscleGroup: "Abs" },
  { id: "cable-crunch", name: "Kneeling Cable Crunch", muscleGroup: "Abs" },
  { id: "plank", name: "Weighted Plank", muscleGroup: "Abs" },
];
