export type MuscleGroup = 
  | 'Chest'
  | 'Back'
  | 'Legs'
  | 'Shoulders'
  | 'Biceps'
  | 'Triceps'
  | 'Abs'
  | 'Cardio'
  | 'Full Body';

export type SplitType = string;

export interface ExerciseItem {
  id: string;
  name: string;
  muscleGroup: MuscleGroup;
  isCustom?: boolean;
  createdAt?: string;
}

export interface WorkoutSet {
  id: string;
  setNumber: number;
  weight: number; // in user preferred unit
  reps: number;
  completed: boolean;
  notes?: string;
  isPR?: boolean;
  prType?: 'weight' | 'reps' | 'volume';
}

export interface WorkoutExercise {
  exerciseId: string;
  name: string;
  muscleGroup: MuscleGroup;
  sets: WorkoutSet[];
  notes?: string;
}

export interface DailyNotes {
  energy?: number; // 1 to 10
  sleepHours?: number;
  mood?: 'great' | 'good' | 'okay' | 'tired' | 'exhausted';
  notes?: string;
  injury?: boolean;
  injuryNotes?: string;
}

export type WorkoutStatus = 'completed' | 'missed' | 'rest' | 'planned';

export interface WorkoutDay {
  dateId: string; // YYYY-MM-DD
  split: SplitType;
  status: WorkoutStatus;
  dailyNotes?: DailyNotes;
  exercises: WorkoutExercise[];
  updatedAt?: string;
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: MuscleGroup;
  maxWeight: number;
  maxReps: number;
  maxVolume: number; // weight * reps * sets
  achievedAt: string; // ISO or YYYY-MM-DD
}

export interface BodyMeasurement {
  monthId: string; // YYYY-MM
  bodyWeight?: number;
  chest?: number;
  waist?: number;
  arms?: number;
  shoulders?: number;
  thighs?: number;
  bodyFatPercent?: number;
  photoUrl?: string;
  createdAt?: string;
}

export interface MonthlyReport {
  monthId: string; // YYYY-MM
  summaryStats: {
    totalWorkouts: number;
    totalExercises: number;
    totalSets: number;
    totalReps: number;
    totalVolume: number;
    attendanceRate: number; // percentage
    prsAchieved: number;
  };
  bodyPartProgress: Record<string, { totalSets: number; totalVolume: number; improvementPercent: number }>;
  exerciseProgress: Array<{
    exerciseId: string;
    name: string;
    muscleGroup: string;
    startAvgWeight: number;
    endAvgWeight: number;
    deltaPercent: number;
  }>;
  aiInsights?: string;
  generatedAt?: string;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  unitPreference: 'lbs' | 'kg';
  createdAt: string;
}

export interface WeeklyTemplate {
  id: string;
  name: string;
  days: Record<string, { split: SplitType; exercises: Array<{ exerciseId: string; name: string; muscleGroup: MuscleGroup }> }>;
}

export interface PreviousPerformance {
  dateId: string;
  sets: Array<{ setNumber: number; weight: number; reps: number }>;
  maxWeight: number;
  maxReps: number;
  maxVolume: number;
}
