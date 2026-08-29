import React, { useState, useEffect } from "react";
import { 
  Ruler, 
  Save, 
  Image as ImageIcon, 
  TrendingUp, 
  Calendar as CalendarIcon, 
  Scale, 
  CheckCircle2 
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
import { BodyMeasurement } from "../types";
import { getAllMeasurements, saveMeasurement } from "../lib/firestoreHelpers";

interface MeasurementsViewProps {
  uid: string | null;
  unit: string;
}

export const MeasurementsView: React.FC<MeasurementsViewProps> = ({ uid, unit }) => {
  const [allMeasurements, setAllMeasurements] = useState<Record<string, BodyMeasurement>>({});
  const [selectedMonth, setSelectedMonth] = useState<string>(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  });

  const [formData, setFormData] = useState<Partial<BodyMeasurement>>({});
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (uid) {
      getAllMeasurements(uid).then((measMap) => {
        setAllMeasurements(measMap);
        if (measMap[selectedMonth]) {
          setFormData(measMap[selectedMonth]);
        } else {
          setFormData({});
        }
      });
    }
  }, [uid, selectedMonth]);

  const handleInputChange = (key: keyof BodyMeasurement, value: any) => {
    setFormData((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid) return;
    setSaving(true);
    setSaveSuccess(false);

    const updatedMeas: BodyMeasurement = {
      monthId: selectedMonth,
      bodyWeight: formData.bodyWeight ? parseFloat(String(formData.bodyWeight)) : undefined,
      chest: formData.chest ? parseFloat(String(formData.chest)) : undefined,
      waist: formData.waist ? parseFloat(String(formData.waist)) : undefined,
      arms: formData.arms ? parseFloat(String(formData.arms)) : undefined,
      shoulders: formData.shoulders ? parseFloat(String(formData.shoulders)) : undefined,
      thighs: formData.thighs ? parseFloat(String(formData.thighs)) : undefined,
      bodyFatPercent: formData.bodyFatPercent ? parseFloat(String(formData.bodyFatPercent)) : undefined,
      photoUrl: formData.photoUrl || "",
    };

    try {
      await saveMeasurement(uid, updatedMeas);
      setAllMeasurements((prev) => ({ ...prev, [selectedMonth]: updatedMeas }));
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      console.error("Error saving measurement:", err);
    } finally {
      setSaving(false);
    }
  };

  // Format historical chart data
  const chartData = Object.keys(allMeasurements)
    .sort((a, b) => a.localeCompare(a))
    .map((mId) => ({
      month: mId,
      bodyWeight: allMeasurements[mId].bodyWeight || null,
      bodyFatPercent: allMeasurements[mId].bodyFatPercent || null,
      arms: allMeasurements[mId].arms || null,
      chest: allMeasurements[mId].chest || null,
      waist: allMeasurements[mId].waist || null,
    }));

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header & Month Selector */}
      <div className="p-6 glass-card border-l-4 border-l-[#FF6B00] shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-black uppercase text-[#FF6B00] tracking-[0.2em]">
            BODY METRICS TRACKER
          </span>
          <h2 className="text-3xl font-anton text-white uppercase tracking-wide mt-0.5">
            MONTHLY MEASUREMENTS & PHOTOS
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-xs font-bold text-white/50 uppercase">MONTH:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-black/60 border border-white/10 text-[#FF6B00] font-mono font-bold text-sm px-3 py-1.5 focus:outline-none focus:border-[#FF6B00]"
          />
        </div>
      </div>

      {/* Form Card */}
      <div className="p-6 glass-card border-t-2 border-t-[#FF6B00]">
        <form onSubmit={handleSave} className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                BODY WEIGHT ({unit})
              </label>
              <input
                type="number"
                step="0.1"
                placeholder={`e.g. 185 ${unit}`}
                value={formData.bodyWeight || ""}
                onChange={(e) => handleInputChange("bodyWeight", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                BODY FAT (%)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="e.g. 15.5%"
                value={formData.bodyFatPercent || ""}
                onChange={(e) => handleInputChange("bodyFatPercent", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                CHEST
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="inches / cm"
                value={formData.chest || ""}
                onChange={(e) => handleInputChange("chest", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                WAIST
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="inches / cm"
                value={formData.waist || ""}
                onChange={(e) => handleInputChange("waist", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                ARMS / BICEPS
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="inches / cm"
                value={formData.arms || ""}
                onChange={(e) => handleInputChange("arms", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                SHOULDERS
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="inches / cm"
                value={formData.shoulders || ""}
                onChange={(e) => handleInputChange("shoulders", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                THIGHS / LEGS
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="inches / cm"
                value={formData.thighs || ""}
                onChange={(e) => handleInputChange("thighs", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">
                PROGRESS PHOTO URL
              </label>
              <input
                type="text"
                placeholder="https://..."
                value={formData.photoUrl || ""}
                onChange={(e) => handleInputChange("photoUrl", e.target.value)}
                className="w-full px-3 py-2 bg-black/80 border border-white/10 text-white text-xs focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          {/* Photo Preview if URL exists */}
          {formData.photoUrl && (
            <div className="p-4 bg-black/60 border border-white/10">
              <span className="block text-xs font-bold text-white/50 uppercase mb-2">
                PROGRESS PHOTO PREVIEW ({selectedMonth})
              </span>
              <img
                src={formData.photoUrl}
                alt="Progress preview"
                className="max-h-64 object-cover border border-white/10"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {saveSuccess && (
              <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-400 uppercase">
                <CheckCircle2 className="w-4 h-4" /> MEASUREMENTS SAVED FOR {selectedMonth}!
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="ml-auto px-6 py-2.5 bg-[#FF6B00] hover:bg-[#ff7b1a] disabled:opacity-50 text-black font-anton text-sm uppercase tracking-wider skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-all flex items-center gap-2"
            >
              <Save className="w-4 h-4 skew-x-[8deg]" />
              <span className="skew-x-[8deg]">
                {saving ? "SAVING..." : `SAVE MEASUREMENTS FOR ${selectedMonth}`}
              </span>
            </button>
          </div>
        </form>
      </div>

      {/* Recharts Body Weight Trend Chart */}
      {chartData.length > 0 && (
        <div className="p-6 glass-card border-l-4 border-l-[#FF6B00]">
          <h3 className="text-xl font-anton text-white uppercase tracking-wider mb-4 flex items-center gap-2">
            <Scale className="w-5 h-5 text-[#FF6B00]" />
            BODY WEIGHT TREND OVER TIME ({unit})
          </h3>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.08)" />
                <XAxis dataKey="month" stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} />
                <YAxis stroke="rgba(255,255,255,0.4)" tick={{ fontSize: 11 }} domain={['auto', 'auto']} />
                <Tooltip
                  contentStyle={{ backgroundColor: "#0A0A0A", borderColor: "#FF6B00", color: "#fff" }}
                  formatter={(val: any) => [`${val} ${unit}`, 'Weight']}
                />
                <Line
                  type="monotone"
                  dataKey="bodyWeight"
                  stroke="#FF6B00"
                  strokeWidth={3}
                  dot={{ fill: "#FF6B00", r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
