import React, { useState, useEffect } from "react";
import { 
  Dumbbell, 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  Flame, 
  Sparkles, 
  Search, 
  AlertTriangle, 
  Moon, 
  Zap, 
  Smile, 
  ChevronDown, 
  ChevronUp,
  History,
  Trophy,
  Save,
  Calendar as CalendarIcon
} from "lucide-react";
import { 
  WorkoutDay, 
  WorkoutExercise, 
  WorkoutSet, 
  SplitType, 
  WorkoutStatus, 
  DailyNotes, 
  ExerciseItem, 
  MuscleGroup, 
  PreviousPerformance 
} from "../types";
import { 
  getPreviousPerformance, 
  checkAndSavePRs, 
  getUserExercises, 
  saveCustomExercise 
} from "../lib/firestoreHelpers";
import { motion, AnimatePresence } from "motion/react";

interface DayWorkoutLoggerProps {
  uid: string | null;
  dateId: string;
  workoutDay: WorkoutDay;
  onSaveDay: (updatedDay: WorkoutDay) => Promise<void>;
  unit: string;
  onPRTrigger: (prData: { exerciseName: string; type: 'maxWeight' | 'maxReps' | 'maxVolume'; oldValue: number; newValue: number; unit: string }) => void;
  onSelectDate: (dateId: string) => void;
}


const MUSCLE_GROUPS: MuscleGroup[] = [
  "Chest",
  "Back",
  "Legs",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Abs",
  "Cardio",
  "Full Body"
];

export const DayWorkoutLogger: React.FC<DayWorkoutLoggerProps> = ({
  uid,
  dateId,
  workoutDay,
  onSaveDay,
  unit,
  onPRTrigger,
  onSelectDate,
}) => {
  const [currentDay, setCurrentDay] = useState<WorkoutDay>(workoutDay);
  const [previousPerformances, setPreviousPerformances] = useState<Record<string, PreviousPerformance | null>>({});
  const [showAddModal, setShowAddModal] = useState(false);
  const [exerciseLibrary, setExerciseLibrary] = useState<ExerciseItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMuscleFilter, setSelectedMuscleFilter] = useState<MuscleGroup | 'All'>('All');
  const [showNotesDrawer, setShowNotesDrawer] = useState(false);
  const [customName, setCustomName] = useState("");
  const [customMuscle, setCustomMuscle] = useState<MuscleGroup>("Chest");
  const [isSaving, setIsSaving] = useState(false);

  // Sync state when props change
  useEffect(() => {
    setCurrentDay(workoutDay);
  }, [workoutDay, dateId]);

  // Fetch exercise library
  useEffect(() => {
    if (uid) {
      getUserExercises(uid).then(setExerciseLibrary);
    }
  }, [uid]);

  // Load previous performances for exercises present in current workout
  useEffect(() => {
    if (!uid || !currentDay.exercises) return;

    currentDay.exercises.forEach((ex) => {
      if (!previousPerformances[ex.exerciseId]) {
        getPreviousPerformance(uid, ex.exerciseId, dateId).then((perf) => {
          setPreviousPerformances((prev) => ({ ...prev, [ex.exerciseId]: perf }));
        });
      }
    });
  }, [uid, currentDay.exercises, dateId]);

  // Auto save day updates
  const updateAndSaveDay = async (updated: WorkoutDay) => {
    setCurrentDay(updated);
    setIsSaving(true);
    try {
      await onSaveDay(updated);
    } finally {
      setIsSaving(false);
    }
  };

   // Parse the current split string ("Chest + Shoulders") back into a list of muscle groups
  const selectedMuscles: MuscleGroup[] = (currentDay.split || "")
    .split("+")
    .map((s) => s.trim())
    .filter((s): s is MuscleGroup => (MUSCLE_GROUPS as string[]).includes(s));

  // Toggle a single muscle group on/off and rebuild the split string from whatever is selected
  const handleToggleMuscle = (muscle: MuscleGroup) => {
    const isSelected = selectedMuscles.includes(muscle);
    const next = isSelected
      ? selectedMuscles.filter((m) => m !== muscle)
      : [...selectedMuscles, muscle];

    const newSplit = next.join(" + ");
    const updated: WorkoutDay = {
      ...currentDay,
      split: newSplit,
      status: next.length > 0 && currentDay.status === "planned" ? "completed" : currentDay.status,
    };
    updateAndSaveDay(updated);
  };

  // Change status
  const handleStatusChange = (status: WorkoutStatus) => {
    updateAndSaveDay({ ...currentDay, status });
  };

  // Update Daily Notes
  const handleNotesChange = (key: keyof DailyNotes, value: any) => {
    const updatedNotes: DailyNotes = {
      ...(currentDay.dailyNotes || {}),
      [key]: value,
    };
    updateAndSaveDay({ ...currentDay, dailyNotes: updatedNotes });
  };

  // Add exercise to current workout
  const handleAddExerciseToWorkout = (exercise: ExerciseItem) => {
    const newWorkoutEx: WorkoutExercise = {
      exerciseId: exercise.id,
      name: exercise.name,
      muscleGroup: exercise.muscleGroup,
      sets: [
        { id: `set-1-${Date.now()}`, setNumber: 1, weight: 0, reps: 0, completed: false },
        { id: `set-2-${Date.now()}`, setNumber: 2, weight: 0, reps: 0, completed: false },
        { id: `set-3-${Date.now()}`, setNumber: 3, weight: 0, reps: 0, completed: false },
      ],
    };

    const updatedExercises = [...(currentDay.exercises || []), newWorkoutEx];
    const updatedDay = { 
      ...currentDay, 
      exercises: updatedExercises,
      status: currentDay.status === 'planned' ? 'completed' as WorkoutStatus : currentDay.status 
    };

    updateAndSaveDay(updatedDay);
    setShowAddModal(false);
  };

  // Create & Add Custom Exercise
  const handleCreateCustom = async () => {
    if (!uid || !customName.trim()) return;
    const newEx = await saveCustomExercise(uid, customName.trim(), customMuscle);
    setExerciseLibrary((prev) => [...prev, newEx]);
    handleAddExerciseToWorkout(newEx);
    setCustomName("");
  };

  // Reorder exercises
  const handleMoveExercise = (index: number, direction: 'up' | 'down') => {
    const exercises = [...(currentDay.exercises || [])];
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= exercises.length) return;

    const temp = exercises[index];
    exercises[index] = exercises[targetIndex];
    exercises[targetIndex] = temp;

    updateAndSaveDay({ ...currentDay, exercises });
  };

  // Remove exercise
  const handleRemoveExercise = (index: number) => {
    const exercises = [...(currentDay.exercises || [])];
    exercises.splice(index, 1);
    updateAndSaveDay({ ...currentDay, exercises });
  };

  // Set operations
  const handleAddSet = (exIndex: number) => {
    const exercises = [...(currentDay.exercises || [])];
    const targetEx = { ...exercises[exIndex] };
    const lastSet = targetEx.sets[targetEx.sets.length - 1];

    const newSet: WorkoutSet = {
      id: `set-${targetEx.sets.length + 1}-${Date.now()}`,
      setNumber: targetEx.sets.length + 1,
      weight: lastSet ? lastSet.weight : 0,
      reps: lastSet ? lastSet.reps : 0,
      completed: false,
    };

    targetEx.sets = [...targetEx.sets, newSet];
    exercises[exIndex] = targetEx;
    updateAndSaveDay({ ...currentDay, exercises });
  };

  const handleRemoveSet = (exIndex: number, setIndex: number) => {
    const exercises = [...(currentDay.exercises || [])];
    const targetEx = { ...exercises[exIndex] };
    targetEx.sets.splice(setIndex, 1);
    // Renumber remaining sets
    targetEx.sets = targetEx.sets.map((s, idx) => ({ ...s, setNumber: idx + 1 }));
    exercises[exIndex] = targetEx;
    updateAndSaveDay({ ...currentDay, exercises });
  };

  const handleUpdateSet = async (exIndex: number, setIndex: number, field: keyof WorkoutSet, value: any) => {
    const exercises = [...(currentDay.exercises || [])];
    const targetEx = { ...exercises[exIndex] };
    const updatedSets = [...targetEx.sets];
    const setObj = { ...updatedSets[setIndex], [field]: value };

    updatedSets[setIndex] = setObj;
    targetEx.sets = updatedSets;
    exercises[exIndex] = targetEx;

    const updatedDay = { ...currentDay, exercises };
    await updateAndSaveDay(updatedDay);

    // If completed set, run PR check!
    if (field === 'completed' && value === true && uid) {
      const prResult = await checkAndSavePRs(
        uid,
        targetEx.exerciseId,
        targetEx.name,
        targetEx.muscleGroup,
        updatedSets,
        dateId
      );

      if (prResult.brokenPRs.length > 0) {
        const topPR = prResult.brokenPRs[0];
        onPRTrigger({
          exerciseName: targetEx.name,
          type: topPR.type,
          oldValue: topPR.oldValue,
          newValue: topPR.newValue,
          unit,
        });
      }
    }
  };

  // Adjust weight or reps
  const handleAdjustSetValue = (exIndex: number, setIndex: number, field: 'weight' | 'reps', delta: number) => {
    const exercises = [...(currentDay.exercises || [])];
    const currentVal = Number(exercises[exIndex].sets[setIndex][field]) || 0;
    const newVal = Math.max(0, currentVal + delta);
    handleUpdateSet(exIndex, setIndex, field, newVal);
  };

  const filteredLibrary = exerciseLibrary.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesMuscle = selectedMuscleFilter === 'All' || ex.muscleGroup === selectedMuscleFilter;
    return matchesSearch && matchesMuscle;
  });

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Header & Split Selector */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] rounded-none shadow-2xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black tracking-[0.2em] text-[#FF6B00] uppercase">
                WORKOUT LOG FOR
              </span>
              <input
                type="date"
                value={dateId}
                onChange={(e) => onSelectDate(e.target.value)}
                className="bg-black/60 border border-white/10 text-[#FF6B00] font-mono font-bold text-xs px-2 py-1 focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
            <h2 className="text-3xl md:text-4xl font-anton text-white uppercase tracking-wide mt-1">
              {currentDay.split || "UNASSIGNED SPLIT"}
            </h2>
          </div>

          {/* Status buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => handleStatusChange("completed")}
              className={`px-3 py-1.5 text-xs font-black uppercase transition-all ${
                currentDay.status === "completed"
                  ? "bg-emerald-500 text-black shadow-[0_0_10px_rgba(16,185,129,0.8)] font-anton"
                  : "bg-black/60 text-white/50 border border-white/10 hover:text-white"
              }`}
            >
              🟢 COMPLETED
            </button>
            <button
  onClick={() => handleStatusChange("planned")}
  className={`px-3 py-1.5 text-xs font-black uppercase transition-all ${
    currentDay.status === "planned"
      ? "bg-sky-400 text-black shadow-[0_0_10px_rgba(56,189,248,0.8)] font-anton"
      : "bg-black/60 text-white/50 border border-white/10 hover:text-white"
  }`}
>
  🔵 PLANNED
</button>
<button
              onClick={() => handleStatusChange("rest")}
              className={`px-3 py-1.5 text-xs font-black uppercase transition-all ${
                currentDay.status === "rest"
                  ? "bg-amber-400 text-black shadow-[0_0_10px_rgba(251,191,36,0.8)] font-anton"
                  : "bg-black/60 text-white/50 border border-white/10 hover:text-white"
              }`}
            >
           
              🟡 REST
            </button>
            <button
              onClick={() => handleStatusChange("missed")}
              className={`px-3 py-1.5 text-xs font-black uppercase transition-all ${
                currentDay.status === "missed"
                  ? "bg-red-500 text-white shadow-[0_0_10px_rgba(239,68,68,0.8)] font-anton"
                  : "bg-black/60 text-white/50 border border-white/10 hover:text-white"
              }`}
            >
              🔴 MISSED
            </button>

            <button
              onClick={() => handleStatusChange("completed")}
              disabled={isSaving}
              className="bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton px-5 py-2 text-base uppercase tracking-wider skew-x-[-10deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-transform hover:scale-105 active:scale-95 ml-2"
            >
              <span className="inline-block skew-x-[10deg]">
                {isSaving ? "SAVING..." : "FINISH WORKOUT ⚡"}
              </span>
            </button>
          </div>
        </div>

                {/* Split selection chips — pick any combination of muscle groups */}
        <div className="mt-4">
          <label className="block text-[10px] font-black uppercase text-white/40 tracking-[0.2em] mb-2">
            BUILD TODAY'S SPLIT — TAP ANY COMBO
          </label>
          <div className="flex flex-wrap gap-2">
            {MUSCLE_GROUPS.map((muscle) => {
              const isSelected = selectedMuscles.includes(muscle);
              return (
                <button
                  key={muscle}
                  onClick={() => handleToggleMuscle(muscle)}
                  className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border transition-all ${
                    isSelected
                      ? "bg-[#FF6B00] border-[#FF6B00] text-black font-anton shadow-[0_0_12px_rgba(255,107,0,0.4)]"
                      : "bg-black/50 border-white/10 text-white/60 hover:text-white hover:border-white/30"
                  }`}
                >
                  {isSelected ? "✓ " : ""}{muscle}
                </button>
              );
            })}
          </div>
          {selectedMuscles.length === 0 && (
            <p className="text-[10px] text-white/30 mt-2 uppercase tracking-wider">
              No muscle groups selected yet — tap one or more above (e.g. Chest + Shoulders)
            </p>
          )}
        </div>
      </div>
      {/* Daily Notes Accordion Drawer */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden">
        <button
          onClick={() => setShowNotesDrawer(!showNotesDrawer)}
          className="w-full p-4 flex items-center justify-between text-left hover:bg-zinc-800/50 transition-colors"
        >
          <div className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-amber-400" />
            <span className="text-sm font-black text-white uppercase tracking-wider font-mono">
              DAILY RECOVERY & NOTES LOG
            </span>
            {currentDay.dailyNotes?.injury && (
              <span className="px-2 py-0.5 bg-red-950 text-red-400 border border-red-600/60 rounded text-[10px] font-extrabold uppercase animate-pulse">
                INJURY FLAG ⚠️
              </span>
            )}
          </div>
          {showNotesDrawer ? <ChevronUp className="w-5 h-5 text-zinc-400" /> : <ChevronDown className="w-5 h-5 text-zinc-400" />}
        </button>

        {showNotesDrawer && (
          <div className="p-4 border-t border-zinc-800 grid grid-cols-1 sm:grid-cols-2 gap-4 bg-zinc-950/50">
            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                ENERGY LEVEL (1 - 10): <strong className="text-amber-400">{currentDay.dailyNotes?.energy || 7}</strong>
              </label>
              <input
                type="range"
                min="1"
                max="10"
                value={currentDay.dailyNotes?.energy || 7}
                onChange={(e) => handleNotesChange("energy", parseInt(e.target.value))}
                className="w-full accent-red-600"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">
                SLEEP HOURS: <strong className="text-amber-400">{currentDay.dailyNotes?.sleepHours || 8} hrs</strong>
              </label>
              <input
                type="number"
                min="0"
                max="24"
                value={currentDay.dailyNotes?.sleepHours || 8}
                onChange={(e) => handleNotesChange("sleepHours", parseFloat(e.target.value))}
                className="w-full px-3 py-1.5 bg-zinc-900 border border-zinc-800 rounded text-white text-sm focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">MOOD</label>
              <div className="flex gap-2">
                {(['great', 'good', 'okay', 'tired', 'exhausted'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => handleNotesChange("mood", m)}
                    className={`px-2.5 py-1 text-[11px] font-extrabold uppercase rounded border ${
                      currentDay.dailyNotes?.mood === m
                        ? "bg-amber-500 border-amber-400 text-black font-black"
                        : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-white"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="flex items-center gap-2 text-xs font-bold text-zinc-300 uppercase cursor-pointer mb-1">
                <input
                  type="checkbox"
                  checked={!!currentDay.dailyNotes?.injury}
                  onChange={(e) => handleNotesChange("injury", e.target.checked)}
                  className="w-4 h-4 accent-red-600 rounded"
                />
                INJURY / DISCOMFORT FLAG
              </label>
              {currentDay.dailyNotes?.injury && (
                <input
                  type="text"
                  placeholder="Describe pain or injury..."
                  value={currentDay.dailyNotes?.injuryNotes || ""}
                  onChange={(e) => handleNotesChange("injuryNotes", e.target.value)}
                  className="w-full px-3 py-1.5 bg-zinc-900 border border-red-900 text-red-300 text-xs rounded mt-1 focus:outline-none"
                />
              )}
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-zinc-400 uppercase mb-1">GENERAL WORKOUT NOTES</label>
              <textarea
                rows={2}
                placeholder="Felt strong on bench press, pre-workout kicked in well..."
                value={currentDay.dailyNotes?.notes || ""}
                onChange={(e) => handleNotesChange("notes", e.target.value)}
                className="w-full p-2 bg-zinc-900 border border-zinc-800 rounded text-white text-xs focus:outline-none focus:border-red-500"
              />
            </div>
          </div>
        )}
      </div>

      {/* Exercises List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-red-500" />
            EXERCISES LOGGED ({currentDay.exercises?.length || 0})
          </h3>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-lg shadow-md shadow-red-600/30 transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            ADD EXERCISE
          </button>
        </div>

        {(!currentDay.exercises || currentDay.exercises.length === 0) ? (
          <div className="p-12 text-center bg-zinc-900/50 border border-dashed border-zinc-800 rounded-2xl">
            <Dumbbell className="w-12 h-12 text-zinc-600 mx-auto mb-3" />
            <h4 className="text-lg font-black text-zinc-300 uppercase">NO EXERCISES IN TODAY'S LOG</h4>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1 mb-4">
              Click the button below to add exercises from the library and start logging your sets!
            </p>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-lg shadow-red-600/30 transition-all inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              ADD FIRST EXERCISE
            </button>
          </div>
        ) : (
          currentDay.exercises.map((ex, exIndex) => {
            const prevPerf = previousPerformances[ex.exerciseId];

            return (
              <div
                key={`${ex.exerciseId}-${exIndex}`}
                className="p-5 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl transition-all"
              >
                {/* Exercise Header */}
                <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b border-zinc-800">
                  <div className="flex items-center gap-3">
                    <span className="w-7 h-7 flex items-center justify-center bg-red-600/20 border border-red-500/40 text-red-400 text-xs font-black font-mono rounded-lg">
                      #{exIndex + 1}
                    </span>
                    <div>
                      <h4 className="text-lg font-black text-white uppercase tracking-wide">
                        {ex.name}
                      </h4>
                      <span className="px-2 py-0.5 text-[10px] font-black uppercase bg-zinc-950 text-zinc-400 rounded border border-zinc-800">
                        {ex.muscleGroup}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleMoveExercise(exIndex, 'up')}
                      disabled={exIndex === 0}
                      className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                      title="Move Up"
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleMoveExercise(exIndex, 'down')}
                      disabled={exIndex === (currentDay.exercises?.length || 0) - 1}
                      className="p-1.5 text-zinc-400 hover:text-white disabled:opacity-30"
                      title="Move Down"
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleRemoveExercise(exIndex)}
                      className="p-1.5 text-red-400 hover:text-red-300"
                      title="Remove Exercise"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* SIDE-BY-SIDE PREVIOUS WORKOUT COMPARISON ("BEAT LAST TIME") */}
                {prevPerf ? (
                  <div className="mb-4 p-3 bg-zinc-950 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 text-amber-400 font-extrabold uppercase">
                      <History className="w-4 h-4 text-amber-400 shrink-0" />
                      <span>BEAT LAST TIME ({prevPerf.dateId}):</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 font-mono text-zinc-300">
                      <span>Max Wt: <strong className="text-white font-black">{prevPerf.maxWeight} {unit}</strong></span>
                      <span>Max Reps: <strong className="text-white font-black">{prevPerf.maxReps}</strong></span>
                      <span>Max Vol: <strong className="text-amber-400 font-black">{prevPerf.maxVolume.toLocaleString()} {unit}</strong></span>
                    </div>
                  </div>
                ) : (
                  <div className="mb-4 p-2 bg-zinc-950/60 border border-zinc-800/80 rounded-lg text-[11px] text-zinc-500 font-semibold italic">
                    First time logging this exercise! Set your baseline today. 🚀
                  </div>
                )}

                {/* Sets Table */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs font-mono">
                    <thead>
                      <tr className="border-b border-zinc-800 text-zinc-500 uppercase tracking-wider text-[10px]">
                        <th className="py-2 px-2">SET</th>
                        <th className="py-2 px-2">WEIGHT ({unit})</th>
                        <th className="py-2 px-2">REPS</th>
                        <th className="py-2 px-2 text-center">DONE</th>
                        <th className="py-2 px-2 text-right">ACTION</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800/60">
                      {ex.sets.map((setObj, setIndex) => (
                        <tr key={setObj.id || setIndex} className="hover:bg-zinc-950/40">
                          <td className="py-2 px-2 font-black text-red-500 text-sm">
                            #{setObj.setNumber}
                          </td>

                          {/* Weight Inputs + Quick buttons */}
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleAdjustSetValue(exIndex, setIndex, 'weight', -5)}
                                className="px-1.5 py-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded text-[10px] font-bold text-zinc-400"
                              >
                                -5
                              </button>
                              <input
                                type="number"
                                step="2.5"
                                value={setObj.weight || ""}
                                onChange={(e) => handleUpdateSet(exIndex, setIndex, 'weight', parseFloat(e.target.value) || 0)}
                                className="w-16 px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded text-center text-white font-bold text-sm focus:outline-none focus:border-red-500"
                              />
                              <button
                                onClick={() => handleAdjustSetValue(exIndex, setIndex, 'weight', 5)}
                                className="px-1.5 py-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded text-[10px] font-bold text-zinc-400"
                              >
                                +5
                              </button>
                            </div>
                          </td>

                          {/* Reps Inputs + Quick buttons */}
                          <td className="py-2 px-2">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleAdjustSetValue(exIndex, setIndex, 'reps', -1)}
                                className="px-1.5 py-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded text-[10px] font-bold text-zinc-400"
                              >
                                -1
                              </button>
                              <input
                                type="number"
                                value={setObj.reps || ""}
                                onChange={(e) => handleUpdateSet(exIndex, setIndex, 'reps', parseInt(e.target.value) || 0)}
                                className="w-14 px-2 py-1.5 bg-zinc-950 border border-zinc-800 rounded text-center text-white font-bold text-sm focus:outline-none focus:border-red-500"
                              />
                              <button
                                onClick={() => handleAdjustSetValue(exIndex, setIndex, 'reps', 1)}
                                className="px-1.5 py-1 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 rounded text-[10px] font-bold text-zinc-400"
                              >
                                +1
                              </button>
                            </div>
                          </td>

                          {/* Checkmark Complete Toggle */}
                          <td className="py-2 px-2 text-center">
                            <button
                              onClick={() => handleUpdateSet(exIndex, setIndex, 'completed', !setObj.completed)}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all mx-auto ${
                                setObj.completed
                                  ? "bg-emerald-600 text-white shadow-[0_0_12px_rgba(16,185,129,0.8)]"
                                  : "bg-zinc-950 border border-zinc-800 text-zinc-600 hover:text-zinc-400"
                              }`}
                            >
                              <Check className="w-5 h-5 stroke-[3]" />
                            </button>
                          </td>

                          {/* Delete set */}
                          <td className="py-2 px-2 text-right">
                            <button
                              onClick={() => handleRemoveSet(exIndex, setIndex)}
                              className="text-zinc-600 hover:text-red-400 p-1"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <button
                    onClick={() => handleAddSet(exIndex)}
                    className="px-3 py-1.5 bg-zinc-950 hover:bg-zinc-800 border border-zinc-800 text-xs font-black uppercase text-zinc-300 hover:text-white rounded-lg transition-all flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5 text-red-500" />
                    ADD SET
                  </button>

                  <span className="text-[11px] font-mono text-zinc-500 font-bold">
                    EXERCISE VOLUME:{" "}
                    <strong className="text-amber-400">
                      {ex.sets
                        .filter((s) => s.completed)
                        .reduce((sum, s) => sum + (s.weight * s.reps), 0)
                        .toLocaleString()}{" "}
                      {unit}
                    </strong>
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ADD EXERCISE MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <div className="relative w-full max-w-2xl p-6 bg-zinc-900 border border-zinc-800 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800 mb-4">
              <h3 className="text-xl font-black text-white uppercase tracking-wider font-mono flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-red-500" />
                EXERCISE LIBRARY
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-zinc-400 hover:text-white text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {/* Search and Filters */}
            <div className="space-y-3 mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                <input
                  type="text"
                  placeholder="Search exercise (e.g. Bench Press, Squat...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white text-sm focus:outline-none focus:border-red-500"
                />
              </div>

              {/* Muscle Group Chips */}
              <div className="flex flex-wrap gap-1.5 overflow-x-auto pb-1">
                <button
                  onClick={() => setSelectedMuscleFilter('All')}
                  className={`px-2.5 py-1 text-xs font-black uppercase rounded-lg border ${
                    selectedMuscleFilter === 'All'
                      ? "bg-red-600 border-red-500 text-white"
                      : "bg-zinc-950 border-zinc-800 text-zinc-400"
                  }`}
                >
                  ALL
                </button>
                {MUSCLE_GROUPS.map((mg) => (
                  <button
                    key={mg}
                    onClick={() => setSelectedMuscleFilter(mg)}
                    className={`px-2.5 py-1 text-xs font-black uppercase rounded-lg border ${
                      selectedMuscleFilter === mg
                        ? "bg-red-600 border-red-500 text-white"
                        : "bg-zinc-950 border-zinc-800 text-zinc-400"
                    }`}
                  >
                    {mg}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise List */}
            <div className="flex-1 overflow-y-auto space-y-2 pr-1 scrollbar-thin">
              {filteredLibrary.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleAddExerciseToWorkout(item)}
                  className="p-3 bg-zinc-950 hover:bg-zinc-800/80 border border-zinc-800/80 hover:border-red-600/50 rounded-xl cursor-pointer transition-all flex items-center justify-between group"
                >
                  <div>
                    <h5 className="text-sm font-black text-white group-hover:text-red-400 transition-colors uppercase">
                      {item.name}
                    </h5>
                    <span className="text-[10px] font-bold text-zinc-500 uppercase">
                      {item.muscleGroup}
                    </span>
                  </div>
                  <button className="px-3 py-1 bg-red-600/20 text-red-400 border border-red-600/40 rounded-lg text-xs font-extrabold uppercase group-hover:bg-red-600 group-hover:text-white transition-all">
                    + ADD
                  </button>
                </div>
              ))}
            </div>

            {/* Inline Custom Exercise Creator */}
            <div className="mt-4 pt-4 border-t border-zinc-800 flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                placeholder="Custom Exercise Name..."
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                className="flex-1 px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none focus:border-red-500"
              />
              <select
                value={customMuscle}
                onChange={(e) => setCustomMuscle(e.target.value as MuscleGroup)}
                className="px-3 py-2 bg-zinc-950 border border-zinc-800 rounded-xl text-white text-xs focus:outline-none"
              >
                {MUSCLE_GROUPS.map((mg) => (
                  <option key={mg} value={mg}>{mg}</option>
                ))}
              </select>
              <button
                onClick={handleCreateCustom}
                disabled={!customName.trim()}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-40 text-white font-black text-xs uppercase tracking-wider rounded-xl transition-all"
              >
                CREATE & ADD
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
