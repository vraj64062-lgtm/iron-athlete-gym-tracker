import React, { useState, useEffect } from "react";
import { 
  Bot, 
  Sparkles, 
  Dumbbell, 
  Trophy, 
  Flame, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  Calendar as CalendarIcon, 
  Zap,
  RefreshCw
} from "lucide-react";
import { WorkoutDay, UserProfile, MonthlyReport, MuscleGroup } from "../types";
import { getMonthlyReport, saveMonthlyReport, getPRsAchievedInMonth } from "../lib/firestoreHelpers";

// Compute total sets/volume per muscle group for any given month string (YYYY-MM)
function computeBodyPartVolumeForMonth(
  workoutDays: Record<string, WorkoutDay>,
  monthId: string
): Record<string, { totalSets: number; totalVolume: number }> {
  const monthDays = (Object.values(workoutDays) as WorkoutDay[]).filter(
    (d) => d.dateId.startsWith(monthId) && d.status === "completed"
  );
  const bodyPartMap: Record<string, { totalSets: number; totalVolume: number }> = {};

  monthDays.forEach((day) => {
    if (!day.exercises) return;
    day.exercises.forEach((ex) => {
      if (!bodyPartMap[ex.muscleGroup]) {
        bodyPartMap[ex.muscleGroup] = { totalSets: 0, totalVolume: 0 };
      }
      if (!ex.sets) return;
      ex.sets.forEach((s) => {
        if (s.completed && s.weight > 0 && s.reps > 0) {
          bodyPartMap[ex.muscleGroup].totalSets++;
          bodyPartMap[ex.muscleGroup].totalVolume += s.weight * s.reps;
        }
      });
    });
  });

  return bodyPartMap;
}

// Get the YYYY-MM string for the month immediately before the given one
function getPreviousMonthId(monthId: string): string {
  const [year, month] = monthId.split("-").map(Number);
  const d = new Date(year, month - 1, 1); // monthId's month is 1-indexed, JS Date months are 0-indexed
  d.setMonth(d.getMonth() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

interface MonthlyReportViewProps {
  uid: string | null;
  userProfile: UserProfile | null;
  workoutDays: Record<string, WorkoutDay>;
  unit: string;
}

export const MonthlyReportView: React.FC<MonthlyReportViewProps> = ({
  uid,
  userProfile,
  workoutDays,
  unit,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const [report, setReport] = useState<MonthlyReport | null>(null);
  const [aiInsightsText, setAiInsightsText] = useState<string>("");
  const [loadingAI, setLoadingAI] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Compute monthly report from workoutDays data
  useEffect(() => {
    const monthDays = (Object.values(workoutDays) as WorkoutDay[]).filter((d) => d.dateId.startsWith(selectedMonth));
    const completedDays = monthDays.filter((d) => d.status === "completed");

    let totalExercisesCount = 0;
    let totalSetsCount = 0;
    let totalRepsCount = 0;
    let totalVolumeCount = 0;

    const bodyPartMap: Record<string, { totalSets: number; totalVolume: number }> = {};
    const exerciseHistoryMap: Record<string, { name: string; muscleGroup: string; sessions: Array<{ date: string; avgWeight: number }> }> = {};

    completedDays.forEach((day) => {
      if (day.exercises) {
        day.exercises.forEach((ex) => {
          totalExercisesCount++;
          if (!bodyPartMap[ex.muscleGroup]) {
            bodyPartMap[ex.muscleGroup] = { totalSets: 0, totalVolume: 0 };
          }

          let sessionTotalWeight = 0;
          let sessionSetCount = 0;

          if (ex.sets) {
            ex.sets.forEach((s) => {
              if (s.completed && s.weight > 0 && s.reps > 0) {
                totalSetsCount++;
                totalRepsCount += s.reps;
                const vol = s.weight * s.reps;
                totalVolumeCount += vol;

                bodyPartMap[ex.muscleGroup].totalSets++;
                bodyPartMap[ex.muscleGroup].totalVolume += vol;

                sessionTotalWeight += s.weight;
                sessionSetCount++;
              }
            });
          }

          if (sessionSetCount > 0) {
            const avgWeight = sessionTotalWeight / sessionSetCount;
            if (!exerciseHistoryMap[ex.exerciseId]) {
              exerciseHistoryMap[ex.exerciseId] = {
                name: ex.name,
                muscleGroup: ex.muscleGroup,
                sessions: [],
              };
            }
            exerciseHistoryMap[ex.exerciseId].sessions.push({ date: day.dateId, avgWeight });
          }
        });
      }
    });

    // Compute exercise progression start vs end
    const exerciseProgressList: MonthlyReport['exerciseProgress'] = [];
    Object.keys(exerciseHistoryMap).forEach((exId) => {
      const item = exerciseHistoryMap[exId];
      item.sessions.sort((a, b) => a.date.localeCompare(b.date));
      const first = item.sessions[0];
      const last = item.sessions[item.sessions.length - 1];

      const startAvgWeight = Math.round(first.avgWeight);
      const endAvgWeight = Math.round(last.avgWeight);
      const deltaPercent = startAvgWeight > 0 ? Math.round(((endAvgWeight - startAvgWeight) / startAvgWeight) * 100) : 0;

      exerciseProgressList.push({
        exerciseId: exId,
        name: item.name,
        muscleGroup: item.muscleGroup,
        startAvgWeight,
        endAvgWeight,
        deltaPercent,
      });
    });

    // Real month-over-month improvement %: compare this month's volume per
    // muscle group against the previous month's volume for that same group.
    const previousMonthId = getPreviousMonthId(selectedMonth);
    const previousBodyPartMap = computeBodyPartVolumeForMonth(workoutDays, previousMonthId);

    const bodyPartProgress: MonthlyReport['bodyPartProgress'] = {};
    Object.keys(bodyPartMap).forEach((mg) => {
      const currentVolume = bodyPartMap[mg].totalVolume;
      const prevVolume = previousBodyPartMap[mg]?.totalVolume || 0;

      let improvementPercent: number;
      if (prevVolume > 0) {
        // Standard % change vs last month, clamped to a sane display range
        improvementPercent = Math.max(-100, Math.min(999, Math.round(((currentVolume - prevVolume) / prevVolume) * 100)));
      } else {
        // No data last month to compare against — can't claim an improvement %
        improvementPercent = 0;
      }

      bodyPartProgress[mg] = {
        totalSets: bodyPartMap[mg].totalSets,
        totalVolume: currentVolume,
        improvementPercent,
      };
    });

    // Build the base report synchronously, then patch in the real PR count once fetched.
    const baseReport: MonthlyReport = {
      monthId: selectedMonth,
      summaryStats: {
        totalWorkouts: completedDays.length,
        totalExercises: totalExercisesCount,
        totalSets: totalSetsCount,
        totalReps: totalRepsCount,
        totalVolume: totalVolumeCount,
        attendanceRate: Math.round((completedDays.length / (monthDays.length || 1)) * 100),
        prsAchieved: 0, // filled in below with a real count
      },
      bodyPartProgress,
      exerciseProgress: exerciseProgressList,
    };

    setReport(baseReport);

    if (uid) {
      // Real PR count: how many exercises have their current best (achievedAt) in this month
      getPRsAchievedInMonth(uid, selectedMonth).then((realPrCount) => {
        setReport((prev) =>
          prev
            ? { ...prev, summaryStats: { ...prev.summaryStats, prsAchieved: realPrCount } }
            : prev
        );
      });

      // Fetch saved report from Firestore if exists
      getMonthlyReport(uid, selectedMonth).then((saved) => {
        if (saved && saved.aiInsights) {
          setAiInsightsText(saved.aiInsights);
        } else {
          setAiInsightsText("");
        }
      });
    }
  }, [selectedMonth, workoutDays, uid]);

  // Request Gemini AI Insights
  const handleGenerateAI = async () => {
    if (!report) return;
    setLoadingAI(true);
    setAiError(null);

    try {
      const res = await fetch("/api/ai-insights", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          summaryStats: report.summaryStats,
          bodyPartProgress: report.bodyPartProgress,
          exerciseProgress: report.exerciseProgress,
          userName: userProfile?.name || "Athlete",
          monthId: selectedMonth,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Failed to generate AI insights");
      }

      setAiInsightsText(data.insights);

      // Save to Firestore
      if (uid) {
        await saveMonthlyReport(uid, {
          ...report,
          aiInsights: data.insights,
        });
      }
    } catch (err: any) {
      console.error("AI report error:", err);
      setAiError(err.message || "Failed to contact AI Coach server");
    } finally {
      setLoadingAI(false);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header & Month Switcher */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase text-[#FF6B00] tracking-[0.2em] flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#FF6B00]" />
            AI-POWERED PROGRESS REPORT
          </span>
          <h2 className="text-3xl font-anton text-white uppercase tracking-wide mt-0.5">
            MONTHLY PERFORMANCE AUDIT
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-white/50 uppercase">AUDIT MONTH:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-black/60 border border-white/10 text-[#FF6B00] font-mono font-bold text-sm px-3 py-1.5 focus:outline-none focus:border-[#FF6B00]"
          />
        </div>
      </div>

      {/* Summary Stat Cards */}
      {report && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-4 glass-card border-l-2 border-l-[#FF6B00]">
            <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">TOTAL WORKOUTS</span>
            <p className="text-3xl font-anton text-white mt-1">
              {report.summaryStats.totalWorkouts} <span className="text-xs font-normal text-white/50">SESSIONS</span>
            </p>
            <span className="text-[10px] text-emerald-400 font-bold uppercase mt-1 inline-block">
              {report.summaryStats.attendanceRate}% ATTENDANCE
            </span>
          </div>

          <div className="p-4 glass-card border-l-2 border-l-amber-400">
            <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">TOTAL VOLUME LOGGED</span>
            <p className="text-3xl font-anton text-amber-400 mt-1">
              {report.summaryStats.totalVolume.toLocaleString()} <span className="text-xs font-normal text-white/50">{unit}</span>
            </p>
            <span className="text-[10px] text-white/40 font-mono mt-1 inline-block">
              {report.summaryStats.totalSets} SETS • {report.summaryStats.totalReps} REPS
            </span>
          </div>

          <div className="p-4 glass-card border-l-2 border-l-emerald-400">
            <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">NEW PRs BROKEN</span>
            <p className="text-3xl font-anton text-emerald-400 mt-1 flex items-center gap-1">
              <Flame className="w-6 h-6 text-[#FF6B00] fill-[#FF6B00]" />
              {report.summaryStats.prsAchieved}
            </p>
            <span className="text-[10px] text-white/40 font-mono mt-1 inline-block">
              PERSONAL RECORDS
            </span>
          </div>

          <div className="p-4 glass-card border-l-2 border-l-cyan-400">
            <span className="text-[10px] font-black uppercase text-white/40 tracking-[0.2em]">TOTAL EXERCISES</span>
            <p className="text-3xl font-anton text-cyan-400 mt-1">
              {report.summaryStats.totalExercises}
            </p>
            <span className="text-[10px] text-white/40 font-mono mt-1 inline-block">
              MOVEMENT VARIATIONS
            </span>
          </div>
        </div>
      )}

      {/* Muscle Group Breakdown Bars */}
      {report && Object.keys(report.bodyPartProgress).length > 0 && (
        <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] space-y-4">
          <h3 className="text-xl font-anton text-white uppercase tracking-wider flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-[#FF6B00]" />
            MUSCLE GROUP VOLUME & INTENSITY DISTRIBUTION
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.keys(report.bodyPartProgress).map((mg) => {
              const data = report.bodyPartProgress[mg];
              return (
                <div key={mg} className="p-3 bg-black/60 border border-white/10">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-xs font-anton uppercase text-white tracking-wider flex items-center gap-2">
                      {mg}
                      {data.improvementPercent !== 0 && (
                        <span className={`text-[10px] font-mono font-black ${data.improvementPercent > 0 ? "text-emerald-400" : "text-red-400"}`}>
                          {data.improvementPercent > 0 ? `▲ +${data.improvementPercent}%` : `▼ ${data.improvementPercent}%`}
                        </span>
                      )}
                    </span>
                    <span className="text-xs font-mono text-[#FF6B00] font-bold">
                      {data.totalVolume.toLocaleString()} {unit} ({data.totalSets} sets)
                    </span>
                  </div>
                  <div className="w-full bg-white/10 h-2 rounded-none overflow-hidden">
                    <div
                      className="bg-[#FF6B00] h-full transition-all duration-500 shadow-[0_0_8px_rgba(255,107,0,0.8)]"
                      style={{ width: `${Math.min(100, Math.max(10, (data.totalVolume / 5000) * 100))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Exercise First vs Last Comparison Table */}
      {report && report.exerciseProgress.length > 0 && (
        <div className="p-6 glass-card border-l-4 border-l-emerald-400 space-y-3">
          <h3 className="text-xl font-anton text-white uppercase tracking-wider flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-400" />
            START OF MONTH VS END OF MONTH EXERCISE PROGRESSION
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-white/10 text-white/40 uppercase tracking-wider">
                  <th className="py-2 px-2">EXERCISE</th>
                  <th className="py-2 px-2">MUSCLE</th>
                  <th className="py-2 px-2">START AVG</th>
                  <th className="py-2 px-2">END AVG</th>
                  <th className="py-2 px-2 text-right">PROGRESS DELTA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {report.exerciseProgress.map((item) => (
                  <tr key={item.exerciseId} className="hover:bg-white/[0.02]">
                    <td className="py-2.5 px-2 font-anton text-white text-sm uppercase">{item.name}</td>
                    <td className="py-2.5 px-2 text-white/50 uppercase">{item.muscleGroup}</td>
                    <td className="py-2.5 px-2 text-white/70">{item.startAvgWeight} {unit}</td>
                    <td className="py-2.5 px-2 font-bold text-white">{item.endAvgWeight} {unit}</td>
                    <td className="py-2.5 px-2 text-right font-black">
                      <span className={item.deltaPercent >= 0 ? "text-emerald-400" : "text-red-400"}>
                        {item.deltaPercent >= 0 ? `+${item.deltaPercent}%` : `${item.deltaPercent}%`}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* GEMINI AI COACH INSIGHTS SECTION */}
      <div className="p-6 glass-card-orange border-2 border-[#FF6B00]/60 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#FF6B00]/30">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#FF6B00]/20 border border-[#FF6B00]/50 text-[#FF6B00]">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-2xl font-anton text-white uppercase tracking-wider flex items-center gap-2">
                GEMINI AI COACH INSIGHTS
              </h3>
              <p className="text-xs text-white/60 font-mono">
                Personalized strength analysis, plateau warnings & weight progression targets
              </p>
            </div>
          </div>

          <button
            onClick={handleGenerateAI}
            disabled={loadingAI}
            className="px-6 py-2.5 bg-[#FF6B00] hover:bg-[#ff7b1a] disabled:opacity-50 text-black font-anton text-sm uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.5)] transition-all flex items-center gap-2 justify-center"
          >
            {loadingAI ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-black skew-x-[8deg]" />
                <span className="skew-x-[8deg]">ANALYZING DATA...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-black skew-x-[8deg]" />
                <span className="skew-x-[8deg]">
                  {aiInsightsText ? "RE-GENERATE AI REPORT" : "GENERATE AI REPORT"}
                </span>
              </>
            )}
          </button>
        </div>

        {aiError && (
          <div className="p-3 bg-red-950/80 border border-red-500 text-red-300 text-xs font-bold flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{aiError}</span>
          </div>
        )}

        {aiInsightsText ? (
          <div className="p-5 bg-black/80 border border-white/10 text-white/90 text-sm leading-relaxed whitespace-pre-line font-sans border-l-4 border-l-[#FF6B00]">
            {aiInsightsText}
          </div>
        ) : (
          <div className="p-8 text-center bg-black/40 border border-dashed border-white/10">
            <Bot className="w-10 h-10 text-[#FF6B00]/50 mx-auto mb-2" />
            <p className="text-xs text-white/60 font-bold uppercase font-mono">
              CLICK THE BUTTON ABOVE TO GENERATE YOUR MONTHLY AI STRENGTH REPORT!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
