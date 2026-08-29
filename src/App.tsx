/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { onAuthStateChanged, signOut as firebaseSignOut, signInAnonymously } from "firebase/auth";
import { auth } from "./lib/firebase";
import { UserProfile, WorkoutDay, WeeklyTemplate, SplitType } from "./types";
import { 
  getUserProfile, 
  saveUserProfile, 
  getAllWorkoutDays, 
  saveWorkoutDay, 
  getWeeklyTemplates,
  calculateStreak 
} from "./lib/firestoreHelpers";
import { Navbar, ActiveTab } from "./components/Navbar";
import { AuthModal } from "./components/AuthModal";
import { PRBanner } from "./components/PRBanner";
import { CalendarView } from "./components/CalendarView";
import { DayWorkoutLogger } from "./components/DayWorkoutLogger";
import { ExerciseHistoryView } from "./components/ExerciseHistoryView";
import { MeasurementsView } from "./components/MeasurementsView";
import { MonthlyReportView } from "./components/MonthlyReportView";
import { ProfileView } from "./components/ProfileView";

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<ActiveTab>('calendar');
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split("T")[0];
  });

  const [workoutDays, setWorkoutDays] = useState<Record<string, WorkoutDay>>({});
  const [weeklyTemplates, setWeeklyTemplates] = useState<WeeklyTemplate[]>([]);
  const [prModalData, setPrModalData] = useState<{
    exerciseName: string;
    type: 'maxWeight' | 'maxReps' | 'maxVolume';
    oldValue: number;
    newValue: number;
    unit: string;
  } | null>(null);

  // Auth Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        let profile = await getUserProfile(user.uid);
        if (!profile) {
          // Create default profile
          profile = {
            uid: user.uid,
            name: user.email ? user.email.split("@")[0] : "Iron Athlete",
            email: user.email || "guest@aigym.com",
            unitPreference: 'lbs',
            createdAt: new Date().toISOString(),
          };
          await saveUserProfile(profile);
        }
        setUserProfile(profile);

        // Load workout days
        const days = await getAllWorkoutDays(user.uid);
        setWorkoutDays(days);

        // Load templates
        const tmpls = await getWeeklyTemplates(user.uid);
        setWeeklyTemplates(tmpls);
      } else {
        setUserProfile(null);
        setWorkoutDays({});
      }
    });

    return () => unsubscribe();
  }, []);

  // Quick guest login or demo mode fallback
  const handleGuestLogin = async () => {
    try {
      await signInAnonymously(auth);
      setShowAuthModal(false);
    } catch (err: any) {
      console.error("Guest login error:", err);
      // Create a fallback local demo session if anonymous auth is disabled
      const demoUid = "demo-athlete-guest";
      const demoProfile: UserProfile = {
        uid: demoUid,
        name: "Demo Athlete",
        email: "guest@ironathlete.fit",
        unitPreference: "lbs",
        createdAt: new Date().toISOString(),
      };
      setCurrentUser({ uid: demoUid, email: demoProfile.email, isAnonymous: true });
      setUserProfile(demoProfile);
      setShowAuthModal(false);
    }
  };

  const handleSignOut = async () => {
    await firebaseSignOut(auth);
    setUserProfile(null);
    setWorkoutDays({});
  };

  // Save day helper
  const handleSaveDay = async (updatedDay: WorkoutDay) => {
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }
    await saveWorkoutDay(currentUser.uid, updatedDay);
    setWorkoutDays((prev) => ({
      ...prev,
      [updatedDay.dateId]: updatedDay,
    }));
  };

  // Apply template
  const handleApplyTemplateDay = async (dateId: string, split: SplitType) => {
    const existing = workoutDays[dateId] || {
      dateId,
      split,
      status: split === "Rest Day" ? "rest" : "completed",
      exercises: [],
    };
    const updated = { ...existing, split };
    await handleSaveDay(updated);
  };

  // Current day log object for selected date
  const currentWorkoutDay: WorkoutDay = workoutDays[selectedDate] || {
    dateId: selectedDate,
    split: "Chest + Biceps",
    status: "planned",
    exercises: [],
  };

  const streak = calculateStreak(workoutDays);
  const unit = userProfile?.unitPreference || 'lbs';

  return (
    <div className="min-h-screen bg-[#0A0A0A] carbon-bg text-zinc-100 font-sans selection:bg-[#FF6B00] selection:text-black flex flex-col">
      {/* Top Navbar */}
      <Navbar
        userProfile={userProfile}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        streak={streak}
        onOpenAuth={() => setShowAuthModal(true)}
        onSignOut={handleSignOut}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 pb-12">
        {!currentUser ? (
          /* Guest / Unauthenticated Landing Screen */
          <div className="p-8 md:p-12 glass-card-orange border border-[#FF6B00]/40 text-center space-y-6 shadow-[0_0_50px_rgba(255,107,0,0.2)] max-w-2xl mx-auto my-10">
            <div className="w-16 h-16 bg-[#FF6B00] text-black font-anton text-4xl flex items-center justify-center mx-auto transform skew-x-[-12deg] shadow-[0_0_25px_rgba(255,107,0,0.5)]">
              <span className="skew-x-[12deg]">M</span>
            </div>
            <div>
              <h2 className="text-4xl md:text-5xl font-anton uppercase tracking-wider text-white">
                BECOME AN <span className="text-[#FF6B00]">IRON ATHLETE</span>
              </h2>
              <p className="text-sm text-white/60 font-semibold leading-relaxed max-w-lg mx-auto mt-2">
                Plan your splits, log every set & rep, compare side-by-side with previous workouts, break Personal Records, and generate instant AI Coach reports.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-3">
              <button
                onClick={() => setShowAuthModal(true)}
                className="px-8 py-3.5 bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton text-lg uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_25px_rgba(255,107,0,0.4)] transition-all transform active:scale-95"
              >
                <span className="inline-block skew-x-[8deg]">SIGN IN / JOIN</span>
              </button>
              <button
                onClick={handleGuestLogin}
                className="px-8 py-3.5 bg-black/60 hover:bg-white/10 border border-white/20 text-white font-anton text-lg uppercase tracking-wider skew-x-[-8deg] transition-all"
              >
                <span className="inline-block skew-x-[8deg]">TRY DEMO MODE 🚀</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {activeTab === 'calendar' && (
              <CalendarView
                workoutDays={workoutDays}
                selectedDate={selectedDate}
                onSelectDate={(d) => setSelectedDate(d)}
                onOpenLoggerForDate={(d) => {
                  setSelectedDate(d);
                  setActiveTab('logger');
                }}
                unit={unit}
                weeklyTemplates={weeklyTemplates}
                onApplyTemplateDay={handleApplyTemplateDay}
              />
            )}

            {activeTab === 'logger' && (
              <DayWorkoutLogger
                uid={currentUser?.uid || null}
                dateId={selectedDate}
                workoutDay={currentWorkoutDay}
                onSaveDay={handleSaveDay}
                unit={unit}
                onPRTrigger={(prData) => setPrModalData(prData)}
                onSelectDate={(d) => setSelectedDate(d)}
              />
            )}

            {activeTab === 'history' && (
              <ExerciseHistoryView
                uid={currentUser?.uid || null}
                workoutDays={workoutDays}
                unit={unit}
              />
            )}

            {activeTab === 'measurements' && (
              <MeasurementsView
                uid={currentUser?.uid || null}
                unit={unit}
              />
            )}

            {activeTab === 'ai-report' && (
              <MonthlyReportView
                uid={currentUser?.uid || null}
                userProfile={userProfile}
                workoutDays={workoutDays}
                unit={unit}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                userProfile={userProfile}
                onUpdateProfile={(updated) => setUserProfile(updated)}
                uid={currentUser?.uid || null}
              />
            )}
          </>
        )}
      </main>

      {/* Bottom Micro-Bar Footer */}
      <footer className="h-8 bg-[#050505] border-t border-white/5 flex items-center px-6 justify-between text-[10px] uppercase tracking-[0.2em] text-white/30 font-mono">
        <div>System: Optimized • Server: US-EAST</div>
        <div className="flex gap-4">
          <span>Version 2.4.0-Grind</span>
          <span className="text-[#FF6B00]">Encrypted Session</span>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
        onDemoLogin={handleGuestLogin}
      />

      {/* PR Celebration Banner */}
      <PRBanner
        prData={prModalData}
        onClose={() => setPrModalData(null)}
      />
    </div>
  );
}
