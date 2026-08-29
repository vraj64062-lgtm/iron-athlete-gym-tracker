import React, { useState } from "react";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { auth } from "../lib/firebase";
import { saveUserProfile } from "../lib/firestoreHelpers";
import { Dumbbell, Mail, Lock, User, AlertCircle, CheckCircle, Chrome } from "lucide-react";

interface AuthModalProps {
  onClose?: () => void;
  isOpen: boolean;
  onDemoLogin?: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onDemoLogin }) => {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [unitPreference, setUnitPreference] = useState<'lbs' | 'kg'>("lbs");
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) {
          setError("Please enter your name");
          setLoading(false);
          return;
        }
        const userCred = await createUserWithEmailAndPassword(auth, email, password);
        await saveUserProfile({
          uid: userCred.user.uid,
          name: name.trim(),
          email: userCred.user.email || email,
          unitPreference,
          createdAt: new Date().toISOString(),
        });
        setMessage("Account created successfully!");
      } else {
        await signInWithEmailAndPassword(auth, email, password);
        setMessage("Logged in successfully!");
      }
      if (onClose) onClose();
    } catch (err: any) {
      console.error("Auth error:", err);
      if (err.code === "auth/operation-not-allowed") {
        setError("Email/Password sign-in is not enabled in Firebase Console. Enable 'Email/Password' under Firebase Auth > Sign-in method, or sign in with Google below!");
      } else if (err.code === "auth/user-not-found" || err.code === "auth/wrong-password" || err.code === "auth/invalid-credential") {
        setError("Invalid email or password");
      } else if (err.code === "auth/email-already-in-use") {
        setError("An account with this email already exists");
      } else if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters");
      } else {
        setError(err.message || "Authentication failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCred = await signInWithPopup(auth, provider);
      await saveUserProfile({
        uid: userCred.user.uid,
        name: userCred.user.displayName || userCred.user.email?.split("@")[0] || "Iron Athlete",
        email: userCred.user.email || "",
        unitPreference: 'lbs',
        createdAt: new Date().toISOString(),
      });
      if (onClose) onClose();
    } catch (err: any) {
      console.error("Google auth error:", err);
      if (err.code === "auth/operation-not-allowed") {
        setError("Google sign-in is disabled in Firebase Console. Please enable Google sign-in or use Demo Mode.");
      } else {
        setError(err.message || "Google sign-in failed");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!email.trim()) {
      setError("Enter your email address to reset password");
      return;
    }
    setError(null);
    setMessage(null);
    try {
      await sendPasswordResetEmail(auth, email);
      setMessage("Password reset email sent! Check your inbox.");
    } catch (err: any) {
      if (err.code === "auth/operation-not-allowed") {
        setError("Password reset requires Email/Password provider enabled in Firebase Console.");
      } else {
        setError(err.message || "Failed to send reset email");
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-md">
      <div className="relative w-full max-w-md p-6 glass-card-orange border-2 border-[#FF6B00] shadow-[0_0_50px_rgba(255,107,0,0.3)]">
        <div className="relative flex flex-col items-center mb-6 text-center">
          {onClose && (
            <button
              onClick={onClose}
              className="absolute -top-2 -right-2 text-white/50 hover:text-white p-1"
            >
              ✕
            </button>
          )}
          <div className="p-3 mb-2 bg-[#FF6B00]/20 text-[#FF6B00] border border-[#FF6B00]/50">
            <Dumbbell className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-anton tracking-wide uppercase text-white">
            {isSignUp ? "JOIN THE IRON SQUAD" : "LIFTER LOGIN"}
          </h2>
          <p className="text-xs text-white/60 font-mono tracking-wide mt-1">
            {isSignUp ? "Create your account to log workouts & track PRs" : "Sign in to access your workout logs & AI stats"}
          </p>
        </div>

        {error && (
          <div className="flex items-start gap-2 p-3 mb-4 text-xs font-bold bg-red-950/80 border border-red-500 text-red-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p>{error}</p>
            </div>
          </div>
        )}

        {message && (
          <div className="flex items-center gap-2 p-3 mb-4 text-xs font-bold bg-emerald-950/80 border border-emerald-500 text-emerald-300">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        {/* Quick Google Login & Demo Login */}
        <div className="space-y-2 mb-4">
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full py-2.5 bg-white hover:bg-zinc-200 text-black font-anton text-sm uppercase tracking-wider skew-x-[-8deg] flex items-center justify-center gap-2 transition-all shadow-md"
          >
            <Chrome className="w-4 h-4 skew-x-[8deg]" />
            <span className="skew-x-[8deg]">CONTINUE WITH GOOGLE</span>
          </button>

          {onDemoLogin && (
            <button
              type="button"
              onClick={() => {
                onDemoLogin();
                if (onClose) onClose();
              }}
              className="w-full py-2 bg-black/60 hover:bg-white/10 border border-white/20 text-white font-anton text-xs uppercase tracking-wider skew-x-[-8deg] flex items-center justify-center gap-2 transition-all"
            >
              <span className="skew-x-[8deg]">⚡ QUICK DEMO MODE (NO SIGNUP)</span>
            </button>
          )}
        </div>

        <div className="relative flex py-2 items-center mb-4">
          <div className="flex-grow border-t border-white/10"></div>
          <span className="flex-shrink mx-3 text-[10px] font-mono text-white/40 uppercase">OR EMAIL LOGIN</span>
          <div className="flex-grow border-t border-white/10"></div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">NAME / ATHLETE ALIAS</label>
              <div className="relative">
                <User className="absolute left-3 top-3 w-4 h-4 text-white/40" />
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Gym Freak"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-3 py-2 bg-black/80 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#FF6B00]"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-white/60 mb-1">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <input
                type="email"
                required
                placeholder="athlete@gym.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-black/80 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-white/60 mb-1">PASSWORD</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-white/40" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2 bg-black/80 border border-white/10 text-white placeholder-white/30 text-sm focus:outline-none focus:border-[#FF6B00]"
              />
            </div>
          </div>

          {isSignUp && (
            <div>
              <label className="block text-xs font-bold uppercase text-white/60 mb-1">PREFERRED WEIGHT UNIT</label>
              <div className="grid grid-cols-2 gap-2">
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
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#FF6B00] hover:bg-[#ff7b1a] disabled:opacity-50 text-black font-anton text-base tracking-wider uppercase skew-x-[-8deg] shadow-[0_0_20px_rgba(255,107,0,0.4)] transition-all text-sm"
          >
            <span className="skew-x-[8deg]">
              {loading ? "PROCESSING..." : isSignUp ? "CREATE ATHLETE ACCOUNT" : "SIGN IN & LOG WORKOUTS"}
            </span>
          </button>
        </form>

        <div className="mt-4 flex flex-col gap-2 text-center text-xs text-white/60">
          {!isSignUp && (
            <button
              onClick={handleResetPassword}
              className="text-[#FF6B00] hover:underline font-mono"
            >
              Forgot password? Reset via email
            </button>
          )}

          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
              setMessage(null);
            }}
            className="text-white hover:text-[#FF6B00] font-bold underline transition-colors"
          >
            {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Sign Up"}
          </button>
        </div>
      </div>
    </div>
  );
};
