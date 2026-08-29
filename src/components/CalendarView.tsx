import React, { useState } from "react";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Dumbbell, 
  Flame, 
  Trophy, 
  Plus, 
  Zap,
  CheckCircle2,
  XCircle,
  PauseCircle,
  Circle
} from "lucide-react";
import { WorkoutDay, WorkoutStatus, WeeklyTemplate, SplitType } from "../types";
import { motion } from "motion/react";

interface CalendarViewProps {
  workoutDays: Record<string, WorkoutDay>;
  selectedDate: string;
  onSelectDate: (dateId: string) => void;
  onOpenLoggerForDate: (dateId: string) => void;
  unit: string;
  weeklyTemplates: WeeklyTemplate[];
  onApplyTemplateDay: (dateId: string, split: SplitType) => void;
}

export const CalendarView: React.FC<CalendarViewProps> = ({
  workoutDays,
  selectedDate,
  onSelectDate,
  onOpenLoggerForDate,
  unit,
  weeklyTemplates,
  onApplyTemplateDay
}) => {
  const todayStr = new Date().toISOString().split("T")[0];
  const [currentYearMonth, setCurrentYearMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const [year, month] = currentYearMonth.split("-").map(Number);
  const dateObj = new Date(year, month - 1, 1);
  const monthName = dateObj.toLocaleString("default", { month: "long" }).toUpperCase();

  // Navigation helpers
  const handlePrevMonth = () => {
    let newYear = year;
    let newMonth = month - 1;
    if (newMonth < 1) {
      newMonth = 12;
      newYear--;
    }
    setCurrentYearMonth(`${newYear}-${String(newMonth).padStart(2, "0")}`);
  };

  const handleNextMonth = () => {
    let newYear = year;
    let newMonth = month + 1;
    if (newMonth > 12) {
      newMonth = 1;
      newYear++;
    }
    setCurrentYearMonth(`${newYear}-${String(newMonth).padStart(2, "0")}`);
  };

  // Calendar Grid generation
  const daysInMonth = new Date(year, month, 0).getDate();
  const firstDayOfWeek = new Date(year, month - 1, 1).getDay(); // 0 = Sun

  const daysArray = [];
  // Padding for previous month
  for (let i = 0; i < firstDayOfWeek; i++) {
    daysArray.push(null);
  }
  // Actual month days
  for (let dayNum = 1; dayNum <= daysInMonth; dayNum++) {
    const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(dayNum).padStart(2, "0")}`;
    daysArray.push(dateStr);
  }

  // Monthly stats calculations
  const monthDays = (Object.values(workoutDays) as WorkoutDay[]).filter((d) => d.dateId.startsWith(currentYearMonth));
  const completedCount = monthDays.filter((d) => d.status === "completed").length;
  const missedCount = monthDays.filter((d) => d.status === "missed").length;
  const restCount = monthDays.filter((d) => d.status === "rest").length;

  let totalMonthVolume = 0;
  let totalSets = 0;

  monthDays.forEach((day) => {
    if (day.status === "completed" && day.exercises) {
      day.exercises.forEach((ex) => {
        if (ex.sets) {
          ex.sets.forEach((s) => {
            if (s.completed && s.weight > 0 && s.reps > 0) {
              totalMonthVolume += s.weight * s.reps;
              totalSets++;
            }
          });
        }
      });
    }
  });

  const passedDaysInMonth = monthDays.length > 0 ? monthDays.length : 1;
  const attendanceRate = Math.round((completedCount / (completedCount + missedCount || 1)) * 100);

  const selectedDayLog = workoutDays[selectedDate];

  return (
    <div className="space-y-6">
      {/* Monthly Stats Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 glass-card border-l-4 border-l-emerald-500 rounded-none">
          <div className="flex items-center justify-between text-white/50 mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">WORKOUTS LOGGED</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-3xl font-anton text-white">
            {completedCount} <span className="text-xs text-white/40 font-sans font-normal">SESSIONS</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono mt-1">
            {missedCount} MISSED • {restCount} REST
          </p>
        </div>

        <div className="p-4 glass-card border-l-4 border-l-[#FF6B00] rounded-none">
          <div className="flex items-center justify-between text-white/50 mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">ATTENDANCE RATE</span>
            <Flame className="w-4 h-4 text-[#FF6B00]" />
          </div>
          <div className="text-3xl font-anton text-[#FF6B00] pr-glow">
            {attendanceRate}%
          </div>
          <div className="w-full bg-white/10 h-1.5 mt-2 overflow-hidden">
            <div 
              className="bg-[#FF6B00] h-full transition-all duration-500 shadow-[0_0_10px_#FF6B00]" 
              style={{ width: `${Math.min(attendanceRate, 100)}%` }} 
            />
          </div>
        </div>

        <div className="p-4 glass-card border-l-4 border-l-amber-400 rounded-none">
          <div className="flex items-center justify-between text-white/50 mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">MONTHLY VOLUME</span>
            <Zap className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-3xl font-anton text-amber-400">
            {totalMonthVolume.toLocaleString()} <span className="text-xs font-sans font-normal text-white/40">{unit}</span>
          </div>
          <p className="text-[10px] text-white/40 font-mono mt-1">
            {totalSets} COMPLETED SETS
          </p>
        </div>

        <div className="p-4 glass-card border-l-4 border-l-white/30 rounded-none">
          <div className="flex items-center justify-between text-white/50 mb-1">
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">CURRENT MONTH</span>
            <CalendarIcon className="w-4 h-4 text-white/60" />
          </div>
          <div className="text-2xl font-anton text-white uppercase">
            {monthName} {year}
          </div>
          <button
            onClick={() => {
              const d = new Date();
              setCurrentYearMonth(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
              onSelectDate(todayStr);
            }}
            className="text-[10px] font-bold text-[#FF6B00] hover:underline uppercase mt-1 inline-block tracking-wider"
          >
            JUMP TO TODAY
          </button>
        </div>
      </div>

      {/* Calendar Card */}
      <div className="p-5 md:p-6 glass-card rounded-none border-t-2 border-t-[#FF6B00]/40">
        {/* Header Month Switcher */}
        <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <button
              onClick={handlePrevMonth}
              className="p-2 bg-black/60 border border-white/10 hover:border-[#FF6B00] text-white/80 hover:text-white transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-2xl md:text-3xl font-anton tracking-wider text-white uppercase leading-none">
              {monthName} <span className="text-[#FF6B00]">{year}</span>
            </h2>
            <button
              onClick={handleNextMonth}
              className="p-2 bg-black/60 border border-white/10 hover:border-[#FF6B00] text-white/80 hover:text-white transition-all"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Legend */}
          <div className="hidden sm:flex items-center gap-4 text-xs font-bold text-white/50 uppercase tracking-widest">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></span> Completed</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></span> Missed</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></span> Rest Day</span>
          </div>
        </div>

        {/* Days of Week Header */}
        <div className="grid grid-cols-7 gap-1 md:gap-2 mb-3 text-center">
          {["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"].map((dayLabel) => (
            <div key={dayLabel} className="text-xs font-black text-white/40 tracking-widest font-mono">
              {dayLabel}
            </div>
          ))}
        </div>

        {/* Calendar Day Grid */}
        <div className="grid grid-cols-7 gap-1.5 md:gap-2">
          {daysArray.map((dateStr, index) => {
            if (!dateStr) {
              return <div key={`empty-${index}`} className="h-16 md:h-20 bg-white/[0.01] border border-white/5" />;
            }

            const dayNum = parseInt(dateStr.split("-")[2], 10);
            const dayLog = workoutDays[dateStr];
            const isToday = dateStr === todayStr;
            const isSelected = dateStr === selectedDate;

            let statusDot = null;
            if (dayLog) {
              if (dayLog.status === "completed") {
                statusDot = <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.9)]" />;
              } else if (dayLog.status === "missed") {
                statusDot = <span className="w-2.5 h-2.5 rounded-full bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.9)]" />;
              } else if (dayLog.status === "rest") {
                statusDot = <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.9)]" />;
              }       
               else if (dayLog.status === "planned") {
                statusDot = <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.9)]" />;
            }
            }

            return (
              <motion.div
                key={dateStr}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onSelectDate(dateStr);
                }}
                className={`relative h-16 md:h-20 p-2 cursor-pointer border transition-all flex flex-col justify-between ${
                  isSelected
                    ? "bg-[#FF6B00]/20 border-[#FF6B00] shadow-[0_0_20px_rgba(255,107,0,0.4)]"
                    : isToday
                    ? "bg-white/10 border-amber-400/80"
                    : "bg-white/5 border-white/10 hover:border-[#FF6B00]/50 hover:bg-white/10"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`text-xs md:text-sm font-bold font-mono ${
                      isToday ? "text-amber-400 font-black" : isSelected ? "text-[#FF6B00] font-black" : "text-white/80"
                    }`}
                  >
                    {dayNum}
                  </span>
                  {statusDot}
                </div>

                {/* Split text snippet */}
                {dayLog?.split && (
                  <div className="truncate text-[10px] font-black uppercase text-white/60 tracking-tight">
                    {dayLog.split}
                  </div>
                )}

                {isToday && (
                  <span className="absolute bottom-1 right-1 text-[8px] font-black uppercase text-black bg-amber-400 px-1 font-mono">
                    TODAY
                  </span>
                )}
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Action Card */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-[#FF6B00]">
              SELECTED DATE
            </span>
            {selectedDate === todayStr && (
              <span className="px-2 py-0.5 text-[10px] font-bold bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/40 uppercase font-mono">
                TODAY
              </span>
            )}
          </div>
          <h3 className="text-3xl font-anton text-white uppercase tracking-wide mt-0.5">
            {selectedDate}
          </h3>
          <p className="text-xs font-semibold text-white/50 mt-1">
            {selectedDayLog?.split 
              ? `Split: ${selectedDayLog.split} • Status: ${selectedDayLog.status.toUpperCase()} (${selectedDayLog.exercises?.length || 0} exercises)`
              : "No workout logged for this date yet."}
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => onOpenLoggerForDate(selectedDate)}
            className="flex-1 md:flex-initial px-8 py-3 bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton text-base uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-transform hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
          >
            <Dumbbell className="w-5 h-5 skew-x-[8deg]" />
            <span className="skew-x-[8deg] inline-block">
              {selectedDayLog ? "EDIT / LOG WORKOUT" : "START WORKOUT FOR THIS DATE"}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
