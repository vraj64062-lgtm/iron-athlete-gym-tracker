import "dotenv/config";
import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // AI Monthly Insights endpoint powered by Gemini API
  app.post("/api/ai-insights", async (req, res) => {
    try {
      const { summaryStats, bodyPartProgress, exerciseProgress, userName, monthId } = req.body;

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
        // Fallback response if GEMINI_API_KEY is not configured yet
        return res.json({
          insights: `### ⚡ AI COACH MONTHLY REPORT FOR ${monthId}\n\n**GREAT EFFORT, ${userName || 'LIFTER'}!**\n\nYou logged **${summaryStats?.totalWorkouts || 0} workouts** with a total volume of **${(summaryStats?.totalVolume || 0).toLocaleString()} lbs/kg** across **${summaryStats?.prsAchieved || 0} Personal Records**!\n\n*To unlock deep Gemini AI analysis with plateau detection and weight progression advice, ensure your GEMINI_API_KEY is set in AI Studio secrets.*`
        });
      }

      const ai = new GoogleGenAI({ apiKey });

      const prompt = `You are a high-energy, experienced, hard-hitting gym strength coach. 
Analyze the following real monthly workout data for athlete "${userName || 'Lifter'}" for the month of ${monthId}.

DATA SUMMARY:
- Total Workouts Logged: ${summaryStats?.totalWorkouts || 0}
- Attendance Rate: ${summaryStats?.attendanceRate || 0}%
- Total Training Volume: ${(summaryStats?.totalVolume || 0).toLocaleString()} lbs/kg
- Total Sets Completed: ${summaryStats?.totalSets || 0}
- Total Reps: ${summaryStats?.totalReps || 0}
- New Personal Records (PRs) Broken: ${summaryStats?.prsAchieved || 0}

MUSCLE GROUP BREAKDOWN (Sets & Volume):
${JSON.stringify(bodyPartProgress || {}, null, 2)}

EXERCISE PROGRESSION (Start of Month vs End of Month):
${JSON.stringify(exerciseProgress || [], null, 2)}

INSTRUCTIONS FOR YOUR RESPONSE:
Write a high-energy, motivating, and actionable monthly summary in Markdown format.
Include these exact sections with clear markdown headers:

### 1. 🔥 Monthly Highs & Major Wins
Highlight their total volume, attendance rate, and top PR achievements. Praise their consistency or call them out if attendance was low.

### 2. 💪 Muscle Group Gains & Gaps
Point out which muscle groups got the most attention and volume, and which muscle groups were neglected or need more focus next month.

### 3. 📈 Exercise Progressions & Plateaus
Identify exercises with strong improvement deltas. Flag any exercise that plateaued (less than 3% improvement or stagnant weight) and recommend specific form tweaks or set/rep progression strategies.

### 4. ⚡ Next Month Strategy & Weight Progression
Give 2-3 specific, numerical recommendations for weight or rep target increases for key exercises next month. If total volume or workout frequency was extremely high, mention whether a deload week is recommended.

TONE: Energetic, direct, motivational "gym freak" coach persona. Use bullet points and bold highlights. Keep it strictly focused on the provided numbers without inventing false metrics.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
      });

      const text = response.text || "No insights generated.";
      res.json({ insights: text });
    } catch (err: any) {
      console.error("Error generating AI insights:", err);
      res.status(500).json({
        error: "Failed to generate AI insights",
        message: err.message || "Internal server error"
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
