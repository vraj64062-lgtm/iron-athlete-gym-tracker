import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit 
} from "firebase/firestore";
import { db } from "./firebase";
import { 
  UserProfile, 
  WorkoutDay, 
  ExerciseItem, 
  PersonalRecord, 
  BodyMeasurement, 
  MonthlyReport, 
  WorkoutSet, 
  PreviousPerformance,
  WeeklyTemplate,
  MuscleGroup
} from "../types";
import { STARTER_EXERCISES } from "./starterExercises";

// USER PROFILE
export async function getUserProfile(uid: string): Promise<UserProfile | null> {
  try {
    const userRef = doc(db, "users", uid);
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    return null;
  } catch (err) {
    console.error("Error fetching user profile:", err);
    return null;
  }
}

export async function saveUserProfile(profile: UserProfile): Promise<void> {
  const userRef = doc(db, "users", profile.uid);
  await setDoc(userRef, profile, { merge: true });
}

// EXERCISES
export async function getUserExercises(uid: string): Promise<ExerciseItem[]> {
  try {
    const exercisesRef = collection(db, "users", uid, "exercises");
    const snap = await getDocs(exercisesRef);
    const customExercises: ExerciseItem[] = [];
    snap.forEach((docSnap) => {
      customExercises.push({ id: docSnap.id, ...docSnap.data() } as ExerciseItem);
    });
    // Combine starter exercises with custom ones
    const combined = [...STARTER_EXERCISES];
    customExercises.forEach((custom) => {
      if (!combined.some((e) => e.id === custom.id)) {
        combined.push(custom);
      }
    });
    return combined;
  } catch (err) {
    console.error("Error fetching user exercises:", err);
    return STARTER_EXERCISES;
  }
}

export async function saveCustomExercise(uid: string, name: string, muscleGroup: MuscleGroup): Promise<ExerciseItem> {
  const exerciseId = name.toLowerCase().replace(/[^a-z0-9]/g, "-") + "-" + Date.now();
  const newEx: ExerciseItem = {
    id: exerciseId,
    name,
    muscleGroup,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
  const exRef = doc(db, "users", uid, "exercises", exerciseId);
  await setDoc(exRef, newEx);
  return newEx;
}

// WORKOUT DAYS
export async function getWorkoutDay(uid: string, dateId: string): Promise<WorkoutDay | null> {
  try {
    const dayRef = doc(db, "users", uid, "workoutDays", dateId);
    const snap = await getDoc(dayRef);
    if (snap.exists()) {
      return { dateId, ...snap.data() } as WorkoutDay;
    }
    return null;
  } catch (err) {
    console.error("Error fetching workout day:", err);
    return null;
  }
}

export async function saveWorkoutDay(uid: string, workoutDay: WorkoutDay): Promise<void> {
  const dayRef = doc(db, "users", uid, "workoutDays", workoutDay.dateId);
  const dataToSave = {
    ...workoutDay,
    updatedAt: new Date().toISOString(),
  };
  await setDoc(dayRef, dataToSave, { merge: true });
}

export async function getWorkoutDaysForMonth(uid: string, yearMonth: string): Promise<Record<string, WorkoutDay>> {
  try {
    const daysRef = collection(db, "users", uid, "workoutDays");
    // Get documents where dateId starts with YYYY-MM
    const snap = await getDocs(daysRef);
    const result: Record<string, WorkoutDay> = {};
    snap.forEach((docSnap) => {
      const data = docSnap.data() as WorkoutDay;
      const key = docSnap.id;
      if (key.startsWith(yearMonth)) {
        result[key] = { dateId: key, ...data };
      }
    });
    return result;
  } catch (err) {
    console.error("Error fetching monthly workout days:", err);
    return {};
  }
}

export async function getAllWorkoutDays(uid: string): Promise<Record<string, WorkoutDay>> {
  try {
    const daysRef = collection(db, "users", uid, "workoutDays");
    const snap = await getDocs(daysRef);
    const result: Record<string, WorkoutDay> = {};
    snap.forEach((docSnap) => {
      result[docSnap.id] = { dateId: docSnap.id, ...docSnap.data() } as WorkoutDay;
    });
    return result;
  } catch (err) {
    console.error("Error fetching all workout days:", err);
    return {};
  }
}

// PREVIOUS WORKOUT LOOKUP
export async function getPreviousPerformance(
  uid: string, 
  exerciseId: string, 
  beforeDateId: string
): Promise<PreviousPerformance | null> {
  try {
    const daysMap = await getAllWorkoutDays(uid);
    const sortedDates = Object.keys(daysMap)
      .filter((date) => date < beforeDateId)
      .sort((a, b) => b.localeCompare(a)); // Descending order

    for (const date of sortedDates) {
      const day = daysMap[date];
      if (day.status === "completed" && day.exercises) {
        const foundEx = day.exercises.find((e) => e.exerciseId === exerciseId);
        if (foundEx && foundEx.sets && foundEx.sets.length > 0) {
          const completedSets = foundEx.sets.filter((s) => s.completed && s.weight > 0 && s.reps > 0);
          if (completedSets.length > 0) {
            let maxWeight = 0;
            let maxReps = 0;
            let maxVolume = 0;

            completedSets.forEach((s) => {
              if (s.weight > maxWeight) maxWeight = s.weight;
              if (s.reps > maxReps) maxReps = s.reps;
              maxVolume += s.weight * s.reps;
            });

            return {
              dateId: date,
              sets: completedSets.map((s) => ({
                setNumber: s.setNumber,
                weight: s.weight,
                reps: s.reps,
              })),
              maxWeight,
              maxReps,
              maxVolume,
            };
          }
        }
      }
    }
    return null;
  } catch (err) {
    console.error("Error finding previous performance:", err);
    return null;
  }
}

// PERSONAL RECORDS (PRs)
export async function getPersonalRecords(uid: string): Promise<Record<string, PersonalRecord>> {
  try {
    const prsRef = collection(db, "users", uid, "personalRecords");
    const snap = await getDocs(prsRef);
    const result: Record<string, PersonalRecord> = {};
    snap.forEach((docSnap) => {
      result[docSnap.id] = docSnap.data() as PersonalRecord;
    });
    return result;
  } catch (err) {
    console.error("Error fetching personal records:", err);
    return {};
  }
}

export async function checkAndSavePRs(
  uid: string,
  exerciseId: string,
  exerciseName: string,
  muscleGroup: MuscleGroup,
  sets: WorkoutSet[],
  dateId: string
): Promise<{ brokenPRs: Array<{ type: 'maxWeight' | 'maxReps' | 'maxVolume'; oldValue: number; newValue: number }> }> {
  const brokenPRs: Array<{ type: 'maxWeight' | 'maxReps' | 'maxVolume'; oldValue: number; newValue: number }> = [];
  
  const completedSets = sets.filter((s) => s.completed && s.weight > 0 && s.reps > 0);
  if (completedSets.length === 0) return { brokenPRs };

  let currentSessionMaxWeight = 0;
  let currentSessionMaxReps = 0;
  let currentSessionTotalVolume = 0;

  completedSets.forEach((s) => {
    if (s.weight > currentSessionMaxWeight) currentSessionMaxWeight = s.weight;
    if (s.reps > currentSessionMaxReps) currentSessionMaxReps = s.reps;
    currentSessionTotalVolume += s.weight * s.reps;
  });

  const prRef = doc(db, "users", uid, "personalRecords", exerciseId);
  const snap = await getDoc(prRef);

  let existingPR: PersonalRecord = {
    exerciseId,
    exerciseName,
    muscleGroup,
    maxWeight: 0,
    maxReps: 0,
    maxVolume: 0,
    achievedAt: dateId,
  };

  if (snap.exists()) {
    existingPR = snap.data() as PersonalRecord;
  }

  let updated = false;

  if (currentSessionMaxWeight > (existingPR.maxWeight || 0)) {
    brokenPRs.push({ type: 'maxWeight', oldValue: existingPR.maxWeight || 0, newValue: currentSessionMaxWeight });
    existingPR.maxWeight = currentSessionMaxWeight;
    updated = true;
  }

  if (currentSessionMaxReps > (existingPR.maxReps || 0)) {
    brokenPRs.push({ type: 'maxReps', oldValue: existingPR.maxReps || 0, newValue: currentSessionMaxReps });
    existingPR.maxReps = currentSessionMaxReps;
    updated = true;
  }

  if (currentSessionTotalVolume > (existingPR.maxVolume || 0)) {
    brokenPRs.push({ type: 'maxVolume', oldValue: existingPR.maxVolume || 0, newValue: currentSessionTotalVolume });
    existingPR.maxVolume = currentSessionTotalVolume;
    updated = true;
  }

  if (updated) {
    existingPR.achievedAt = dateId;
    await setDoc(prRef, existingPR);
  }

  return { brokenPRs };
}

// Count real PRs whose achievedAt date falls within the given month (YYYY-MM)
export async function getPRsAchievedInMonth(uid: string, monthId: string): Promise<number> {
  try {
    const allPRs = await getPersonalRecords(uid);
    return Object.values(allPRs).filter((pr) => pr.achievedAt && pr.achievedAt.startsWith(monthId)).length;
  } catch (err) {
    console.error("Error counting PRs for month:", err);
    return 0;
  }
}

// BODY MEASUREMENTS
export async function getMeasurementsForMonth(uid: string, monthId: string): Promise<BodyMeasurement | null> {
  try {
    const measRef = doc(db, "users", uid, "measurements", monthId);
    const snap = await getDoc(measRef);
    if (snap.exists()) {
      return { monthId, ...snap.data() } as BodyMeasurement;
    }
    return null;
  } catch (err) {
    console.error("Error fetching measurement:", err);
    return null;
  }
}

export async function getAllMeasurements(uid: string): Promise<Record<string, BodyMeasurement>> {
  try {
    const measRef = collection(db, "users", uid, "measurements");
    const snap = await getDocs(measRef);
    const result: Record<string, BodyMeasurement> = {};
    snap.forEach((docSnap) => {
      result[docSnap.id] = { monthId: docSnap.id, ...docSnap.data() } as BodyMeasurement;
    });
    return result;
  } catch (err) {
    console.error("Error fetching all measurements:", err);
    return {};
  }
}

export async function saveMeasurement(uid: string, measurement: BodyMeasurement): Promise<void> {
  const measRef = doc(db, "users", uid, "measurements", measurement.monthId);
  await setDoc(measRef, { ...measurement, createdAt: new Date().toISOString() }, { merge: true });
}

// MONTHLY REPORTS
export async function getMonthlyReport(uid: string, monthId: string): Promise<MonthlyReport | null> {
  try {
    const reportRef = doc(db, "users", uid, "monthlyReports", monthId);
    const snap = await getDoc(reportRef);
    if (snap.exists()) {
      return { monthId, ...snap.data() } as MonthlyReport;
    }
    return null;
  } catch (err) {
    console.error("Error fetching monthly report:", err);
    return null;
  }
}

export async function saveMonthlyReport(uid: string, report: MonthlyReport): Promise<void> {
  const reportRef = doc(db, "users", uid, "monthlyReports", report.monthId);
  await setDoc(reportRef, { ...report, generatedAt: new Date().toISOString() }, { merge: true });
}

// WEEKLY TEMPLATES
export async function getWeeklyTemplates(uid: string): Promise<WeeklyTemplate[]> {
  try {
    const templatesRef = collection(db, "users", uid, "weeklyTemplates");
    const snap = await getDocs(templatesRef);
    const templates: WeeklyTemplate[] = [];
    snap.forEach((docSnap) => {
      templates.push({ id: docSnap.id, ...docSnap.data() } as WeeklyTemplate);
    });
    return templates;
  } catch (err) {
    console.error("Error fetching templates:", err);
    return [];
  }
}

export async function saveWeeklyTemplate(uid: string, template: WeeklyTemplate): Promise<void> {
  const tRef = doc(db, "users", uid, "weeklyTemplates", template.id);
  await setDoc(tRef, template);
}

// STREAK CALCULATION
export function calculateStreak(allWorkoutDays: Record<string, WorkoutDay>): { currentStreak: number; bestStreak: number } {
  const completedDates = Object.values(allWorkoutDays)
    .filter((d) => d.status === "completed")
    .map((d) => d.dateId)
    .sort((a, b) => b.localeCompare(a)); // Descending order (newest first)

  if (completedDates.length === 0) return { currentStreak: 0, bestStreak: 0 };

  const todayStr = new Date().toISOString().split("T")[0];
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterdayStr = yesterdayDate.toISOString().split("T")[0];

  let currentStreak = 0;
  let bestStreak = 0;
  let tempStreak = 0;

  // Check if today or yesterday was logged to hold the current streak
  let checkDate = new Date();
  if (!completedDates.includes(todayStr) && completedDates.includes(yesterdayStr)) {
    checkDate = yesterdayDate;
  }

  const checkStr = checkDate.toISOString().split("T")[0];

  if (completedDates.includes(checkStr)) {
    let curr = new Date(checkDate);
    while (true) {
      const formatted = curr.toISOString().split("T")[0];
      if (completedDates.includes(formatted)) {
        currentStreak++;
        curr.setDate(curr.getDate() - 1);
      } else {
        break;
      }
    }
  }

  // Calculate best overall streak across all history
  const sortedAsc = [...completedDates].sort((a, b) => a.localeCompare(b));
  let prevTime: number | null = null;

  sortedAsc.forEach((dStr) => {
    const dTime = new Date(dStr).getTime();
    if (prevTime === null) {
      tempStreak = 1;
    } else {
      const diffDays = Math.round((dTime - prevTime) / (1000 * 3600 * 24));
      if (diffDays === 1) {
        tempStreak++;
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
    }
    prevTime = dTime;
    if (tempStreak > bestStreak) bestStreak = tempStreak;
  });

  return { currentStreak, bestStreak };
}
