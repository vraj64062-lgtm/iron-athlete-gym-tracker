import React, { useState, useEffect } from "react";
import { 
  User, 
  Mail, 
  Key, 
  Settings, 
  Dumbbell, 
  CheckCircle2, 
  Save, 
  Plus, 
  Trash2, 
  Layers 
} from "lucide-react";
import { UserProfile, WeeklyTemplate, SplitType } from "../types";
import { saveUserProfile, getWeeklyTemplates, saveWeeklyTemplate } from "../lib/firestoreHelpers";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../lib/firebase";

interface ProfileViewProps {
  userProfile: UserProfile | null;
  onUpdateProfile: (updated: UserProfile) => void;
  uid: string | null;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  userProfile,
  onUpdateProfile,
  uid,
}) => {
  const [name, setName] = useState(userProfile?.name || "");
  const [unitPreference, setUnitPreference] = useState<'lbs' | 'kg'>(userProfile?.unitPreference || 'lbs');
  const [templates, setTemplates] = useState<WeeklyTemplate[]>([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const [newTemplateName, setNewTemplateName] = useState("");

  useEffect(() => {
    if (userProfile) {
      setName(userProfile.name);
      setUnitPreference(userProfile.unitPreference || 'lbs');
    }
  }, [userProfile]);

  useEffect(() => {
    if (uid) {
      getWeeklyTemplates(uid).then(setTemplates);
    }
  }, [uid]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userProfile) return;
    setSaving(true);
    setMessage(null);

    const updated: UserProfile = {
      ...userProfile,
      name,
      unitPreference,
    };

    try {
      await saveUserProfile(updated);
      onUpdateProfile(updated);
      setMessage("Profile settings updated successfully!");
      setTimeout(() => setMessage(null), 3000);
    } catch (err: any) {
      console.error("Save profile error:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleResetPassword = async () => {
    if (!userProfile?.email) return;
    try {
      await sendPasswordResetEmail(auth, userProfile.email);
      setMessage(`Password reset email sent to ${userProfile.email}`);
    } catch (err: any) {
      console.error("Reset error:", err);
    }
  };

  const handleCreateDefaultTemplate = async () => {
    if (!uid) return;
    const templateName = newTemplateName.trim() || "Push Pull Legs 6-Day Split";
    const newT: WeeklyTemplate = {
      id: `tmpl-${Date.now()}`,
      name: templateName,
      days: {
        "MON": { split: "Push", exercises: [{ exerciseId: "bench-press", name: "Barbell Bench Press", muscleGroup: "Chest" }] },
        "TUE": { split: "Pull", exercises: [{ exerciseId: "deadlift", name: "Barbell Deadlift", muscleGroup: "Back" }] },
        "WED": { split: "Legs", exercises: [{ exerciseId: "squat", name: "Barbell Back Squat", muscleGroup: "Legs" }] },
        "THU": { split: "Push", exercises: [{ exerciseId: "overhead-press", name: "Barbell Overhead Press", muscleGroup: "Shoulders" }] },
        "FRI": { split: "Pull", exercises: [{ exerciseId: "barbell-row", name: "Barbell Bent-Over Row", muscleGroup: "Back" }] },
        "SAT": { split: "Legs", exercises: [{ exerciseId: "romanian-deadlift", name: "Romanian Deadlift", muscleGroup: "Legs" }] },
        "SUN": { split: "Rest Day", exercises: [] },
      },
    };

    await saveWeeklyTemplate(uid, newT);
    setTemplates((prev) => [...prev, newT]);
    setNewTemplateName("");
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] shadow-2xl">
        <span className="text-[10px] font-black uppercase text-[#FF6B00] tracking-[0.2em]">
          ATHLETE ACCOUNT & PREFERENCES
        </span>
        <h2 className="text-3xl font-anton text-white uppercase tracking-wide mt-0.5">
          USER PROFILE & TEMPLATES
        </h2>
      </div>

      {message && (
        <div className="p-3 bg-emerald-950/80 border border-emerald-500 text-emerald-300 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      {/* Profile Settings Form */}
      <div className="p-6 glass-card border-t-2 border-t-[#FF6B00]">
        <form onSubmit={handleSaveProfile} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-white/60 mb-1">
              ATHLETE ALIAS / NAME
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white text-sm focus:outline-none focus:border-[#FF6B00]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/60 mb-1">
              EMAIL ADDRESS
            </label>
            <input
              type="email"
              disabled
              value={userProfile?.email || ""}
              className="w-full px-3 py-2 bg-black/40 border border-white/5 text-white/40 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/60 mb-1">
              PREFERRED WEIGHT UNIT
            </label>
            <div className="grid grid-cols-2 gap-3 max-w-xs">
              <button
                type="button"
                onClick={() => setUnitPreference('lbs')}
                className={`py-2 text-xs font-anton uppercase tracking-wider transition-all skew-x-[-8deg] ${
                  unitPreference === 'lbs'
                    ? 'bg-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.4)]'
                    : 'bg-black/60 border border-white/10 text-white/50 hover:text-white'
                }`}
              >
                <span className="skew-x-[8deg]">POUNDS (LBS)</span>
              </button>
              <button
                type="button"
                onClick={() => setUnitPreference('kg')}
                className={`py-2 text-xs font-anton uppercase tracking-wider transition-all skew-x-[-8deg] ${
                  unitPreference === 'kg'
                    ? 'bg-[#FF6B00] text-black shadow-[0_0_15px_rgba(255,107,0,0.4)]'
                    : 'bg-black/60 border border-white/10 text-white/50 hover:text-white'
                }`}
              >
                <span className="skew-x-[8deg]">KILOGRAMS (KG)</span>
              </button>
            </div>
          </div>

          <div className="pt-4 flex items-center justify-between border-t border-white/10">
            <button
              type="button"
              onClick={handleResetPassword}
              className="text-xs font-mono font-bold text-[#FF6B00] hover:underline uppercase"
            >
              SEND PASSWORD RESET EMAIL
            </button>

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#FF6B00] hover:bg-[#ff7b1a] disabled:opacity-50 text-black font-anton text-sm uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4 skew-x-[8deg]" />
              <span className="skew-x-[8deg]">{saving ? "SAVING..." : "SAVE PROFILE"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Weekly Templates Manager */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] space-y-4">
        <h3 className="text-xl font-anton text-white uppercase tracking-wider flex items-center gap-2">
          <Layers className="w-5 h-5 text-[#FF6B00]" />
          REUSABLE WEEKLY TEMPLATES ({templates.length})
        </h3>

        <div className="flex gap-2">
          <input
            type="text"
            placeholder="Template name (e.g. 4-Day Upper Lower Split)..."
            value={newTemplateName}
            onChange={(e) => setNewTemplateName(e.target.value)}
            className="flex-1 px-3 py-2 bg-black/80 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF6B00]"
          />
          <button
            onClick={handleCreateDefaultTemplate}
            className="px-5 py-2 bg-[#FF6B00] hover:bg-[#ff7b1a] text-black font-anton text-xs uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_15px_rgba(255,107,0,0.4)] transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4 skew-x-[8deg]" />
            <span className="skew-x-[8deg]">CREATE TEMPLATE</span>
          </button>
        </div>

        <div className="space-y-3 pt-2">
          {templates.map((t) => (
            <div key={t.id} className="p-4 bg-black/60 border border-white/10 space-y-2">
              <h4 className="text-sm font-anton text-[#FF6B00] uppercase tracking-wide">{t.name}</h4>
              <div className="flex flex-wrap gap-2 text-[10px] font-mono text-white/60">
                {Object.keys(t.days).map((dayKey) => (
                  <span key={dayKey} className="px-2 py-0.5 bg-white/5 border border-white/10">
                    <strong className="text-white">{dayKey}:</strong> {t.days[dayKey].split}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
