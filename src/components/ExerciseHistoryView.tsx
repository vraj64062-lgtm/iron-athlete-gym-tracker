import React, { useState, useEffect } from "react";
import { 
  LineChart as LineChartIcon, 
  Search, 
  Trophy, 
  Flame, 
  Calendar, 
  Dumbbell, 
  TrendingUp, 
  BarChart2 
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from "recharts";
import { WorkoutDay, ExerciseItem, MuscleGroup, PersonalRecord } from "../types";
import { getUserExercises, getPersonalRecords } from "../lib/firestoreHelpers";

interface ExerciseHistoryViewProps {
  uid: string | null;
  workoutDays: Record<string, WorkoutDay>;
  unit: string;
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

export const ExerciseHistoryView: React.FC<ExerciseHistoryViewProps> = ({
  uid,
  workoutDays,
  unit,
}) => {
  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [selectedExerciseId, setSelectedExerciseId] = useState<string>("bench-press");
  const [muscleFilter, setMuscleFilter] = useState<MuscleGroup | 'All'>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [prs, setPRs] = useState<Record<string, PersonalRecord>>({});

  useEffect(() => {
    if (uid) {
      getUserExercises(uid).then(setExercises);
      getPersonalRecords(uid).then(setPRs);
    }
  }, [uid]);

  const filteredExercises = exercises.filter((ex) => {
    const matchesSearch = ex.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMuscle = muscleFilter === "All" || ex.muscleGroup === muscleFilter;
    return matchesSearch && matchesMuscle;
  });

  const activeExercise = exercises.find((e) => e.id === selectedExerciseId) || exercises[0];

  // Extract history timeline data for activeExercise from workoutDays
  const historyData: Array<{
    date: string;
    maxWeight: number;
    maxReps: number;
    totalVolume: number;
    sets: Array<{ weight: number; reps: number }>;
  }> = [];

  const sortedDates = Object.keys(workoutDays).sort((a, b) => a.localeCompare(b));

  sortedDates.forEach((dateStr) => {
    const day = workoutDays[dateStr];
    if (day.status === "completed" && day.exercises) {
      const matchEx = day.exercises.find((e) => e.exerciseId === selectedExerciseId);
      if (matchEx && matchEx.sets) {
        const completedSets = matchEx.sets.filter((s) => s.completed && s.weight > 0 && s.reps > 0);
        if (completedSets.length > 0) {
          let maxWeight = 0;
          let maxReps = 0;
          let totalVolume = 0;

          completedSets.forEach((s) => {
            if (s.weight > maxWeight) maxWeight = s.weight;
            if (s.reps > maxReps) maxReps = s.reps;
            totalVolume += s.weight * s.reps;
          });

          historyData.push({
            date: dateStr,
            maxWeight,
            maxReps,
            totalVolume,
            sets: completedSets.map((s) => ({ weight: s.weight, reps: s.reps })),
          });
        }
      }
    }
  });

  const activePR = prs[selectedExerciseId];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Exercise Picker Card */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] shadow-2xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <span className="text-[10px] font-black uppercase text-[#FF6B00] tracking-[0.2em]">
              PERFORMANCE ANALYTICS
            </span>
            <h2 className="text-3xl font-anton text-white uppercase tracking-wide mt-0.5">
              EXERCISE HISTORY TIMELINE
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-white/40" />
              <input
                type="text"
                placeholder="Find exercise..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>
        </div>

        {/* Muscle Filter Chips */}
        <div className="flex flex-wrap gap-1.5 mt-4">
          <button
            onClick={() => setMuscleFilter('All')}
            className={`px-3 py-1 text-xs font-extrabold uppercase tracking-wider border transition-all ${
              muscleFilter === 'All'
                ? "bg-[#FF6B00] border-[#FF6B00] text-black font-anton shadow-[0_0_10px_rgba(255,107,0,0.4)]"
                : "bg-black/50 border-white/10 text-white/60 hover:text-white"
            }`}
          >
            ALL
          </button>
          {MUSCLE_GROUPS.map((mg) => (
            <button
              key={mg}
              onClick={() => setMuscleFilter(mg)}
              className={`px-3 py-1 text-xs font-extrabold uppercase tracking-wider border transition-all ${
                muscleFilter === mg
                  ? "bg-[#FF6B00] border-[#FF6B00] text-black font-anton shadow-[0_0_10px_rgba(255,107,0,0.4)]"
                  : "bg-black/50 border-white/10 text-white/60 hover:text-white"
              }`}
            >
              {mg}
            </button>
          ))}
        </div>

        {/* Exercise Dropdown selector */}
        <div className="mt-4">
          <select
            value={selectedExerciseId}
            onChange={(e) => setSelectedExerciseId(e.target.value)}
            className="w-full p-3 bg-black/80 border border-white/15 text-white font-anton text-lg uppercase focus:outline-none focus:border-[#FF6B00]"
          >
            {filteredExercises.map((ex) => (
              <option key={ex.id} value={ex.id} className="bg-zinc-950 text-white">
                {ex.name} ({ex.muscleGroup})
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeExercise && (
        <>
          {/* PR Stats Badges */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 glass-card border-l-2 border-l-[#FF6B00] flex items-center gap-4">
              <div className="p-3 bg-[#FF6B00]/20 border border-[#FF6B00]/40 text-[#FF6B00]">
                <Trophy className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">ALL-TIME MAX WEIGHT PR</p>
                <p className="text-3xl font-anton text-white">
                  {activePR?.maxWeight || 0} <span className="text-xs font-normal text-white/50">{unit}</span>
                </p>
                <p className="text-[10px] text-white/40 font-mono">Achieved: {activePR?.achievedAt || 'N/A'}</p>
              </div>
            </div>

            <div className="p-4 glass-card border-l-2 border-l-amber-400 flex items-center gap-4">
              <div className="p-3 bg-amber-400/20 border border-amber-400/40 text-amber-400">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">ALL-TIME MAX REPS PR</p>
                <p className="text-3xl font-anton text-amber-400">
                  {activePR?.maxReps || 0} <span className="text-xs font-normal text-white/50">REPS</span>
                </p>
                <p className="text-[10px] text-white/40 font-mono">Achieved: {activePR?.achievedAt || 'N/A'}</p>
              </div>
            </div>

            <div className="p-4 glass-card border-l-2 border-l-emerald-400 flex items-center gap-4">
              <div className="p-3 bg-emerald-400/20 border border-emerald-400/40 text-emerald-400">
                <TrendingUp className="w-6 h-6" />
              </div>
              <div>
                <p className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">ALL-TIME MAX SESSION VOLUME</p>
                <p className="text-3xl font-anton text-emerald-400">
                  {(activePR?.maxVolume || 0).toLocaleString()} <span className="text-xs font-normal text-white/50">{unit}</span>
                </p>
                <p className="text-[10px] text-white/40 font-mono">Achieved: {activePR?.achievedAt || 'N/A'}</p>
              </div>
            </div>
          </div>

          {/* Recharts Charts */}
          {historyData.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Max Weight Chart */}
              <div className="p-6 glass-card border-t-2 border-t-[#FF6B00]">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-anton text-white uppercase tracking-wider flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-[#FF6B00]" />
                    MAX WEIGHT PROGRESSION ({unit})
                  </h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
                      <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#0A0A0A", borderColor: "#FF6B00", color: "#fff" }}
                        formatter={(val: any) => [`${val} ${unit}`, 'Max Weight']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="maxWeight" 
                        stroke="#FF6B00" 
                        strokeWidth={3} 
                        dot={{ fill: "#FF6B00", r: 4 }} 
                        activeDot={{ r: 7, fill: "#ff7b1a" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Volume Progression Chart */}
              <div className="p-6 glass-card border-t-2 border-t-amber-400">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-anton text-white uppercase tracking-wider flex items-center gap-2">
                    <BarChart2 className="w-5 h-5 text-amber-400" />
                    TOTAL VOLUME PROGRESSION ({unit})
                  </h3>
                </div>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={historyData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                      <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
                      <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 10 }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#0A0A0A", borderColor: "#f59e0b", color: "#fff" }}
                        formatter={(val: any) => [`${val} ${unit}`, 'Volume']}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="totalVolume" 
                        stroke="#f59e0b" 
                        strokeWidth={3} 
                        dot={{ fill: "#f59e0b", r: 4 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-12 text-center glass-card border-dashed border-white/15">
              <Dumbbell className="w-12 h-12 text-white/30 mx-auto mb-3" />
              <h4 className="text-xl font-anton text-white/70 uppercase">NO LOGGED HISTORY YET FOR THIS EXERCISE</h4>
              <p className="text-xs text-white/40 max-w-sm mx-auto mt-1 font-mono">
                Log completed sets for "{activeExercise.name}" in the Workout Logger to view progression charts here!
              </p>
            </div>
          )}

          {/* Historical Logs List */}
          {historyData.length > 0 && (
            <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] space-y-3">
              <h3 className="text-xl font-anton text-white uppercase tracking-wider mb-2">
                PAST SESSIONS LOG ({historyData.length})
              </h3>
              <div className="space-y-2">
                {historyData.map((session, idx) => (
                  <div
                    key={`${session.date}-${idx}`}
                    className="p-4 bg-black/60 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-3"
                  >
                    <div>
                      <span className="text-xs font-bold text-[#FF6B00] uppercase font-mono tracking-wider">
                        {session.date}
                      </span>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {session.sets.map((s, sIdx) => (
                          <span
                            key={sIdx}
                            className="px-2 py-0.5 bg-white/5 text-white/80 border border-white/10 text-xs font-mono"
                          >
                            Set {sIdx + 1}: <strong className="text-[#FF6B00]">{s.weight} {unit}</strong> × {s.reps} reps
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="text-right text-xs font-mono">
                      <p className="text-white/60">
                        Max Weight: <strong className="text-white font-bold">{session.maxWeight} {unit}</strong>
                      </p>
                      <p className="text-white/60">
                        Session Vol: <strong className="text-[#FF6B00] font-bold">{session.totalVolume.toLocaleString()} {unit}</strong>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
