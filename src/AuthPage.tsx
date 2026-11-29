import React, { useState } from "react";

interface AuthPageProps {
  onLogin?: (email: string, password: string) => void;
  onRegister?: (email: string, password: string) => void;
}

export default function AuthPage({
  onLogin,
  onRegister,
}: AuthPageProps) {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      if (password.length < 8) {
        setError("Password must have at least 8 characters.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      onRegister?.(email, password);
    } else {
      onLogin?.(email, password);
    }
  }

  return (
    <div className="min-h-screen bg-[#080b12] flex items-center justify-center px-4 text-white">

      <div className="w-full max-w-md">

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold">
            nexora<span className="text-blue-500">-ai</span>
          </h1>
          <p className="text-gray-400 mt-3">
            Your AI workspace starts here.
          </p>
        </div>

        <div className="bg-[#111722] border border-white/10 rounded-2xl p-8 shadow-2xl">

          <div className="flex bg-[#080d16] rounded-xl p-1 mb-8">

            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`w-1/2 py-3 rounded-lg ${
                mode === "login"
                  ? "bg-blue-600 text-white"
                  : "text-gray-400"
              }`}
            >
              Login
            </button>

            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`w-1/2 py-3 rounded-lg ${
                mode === "register"
                  ? "bg-blue-600 text-white"
                  : "text-gray-400"
              }`}
            >
              Create Account
            </button>

          </div>

          <h2 className="text-2xl font-bold mb-2">
            {mode === "login"
              ? "Welcome back"
              : "Create your account"}
          </h2>

          <p className="text-gray-400 text-sm mb-7">
            {mode === "login"
              ? "Sign in to continue to Nexora AI."
              : "Join Nexora AI and explore the future."}
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm mb-2">
                Email address
              </label>

              <input
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-[#080d16] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full bg-[#080d16] border border-white/10 rounded-xl px-4 py-3 pr-20 outline-none focus:border-blue-500"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-3 text-blue-400 text-sm"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {mode === "register" && (
              <div>
                <label className="block text-sm mb-2">
                  Confirm password
                </label>

                <input
                  type="password"
                  placeholder="Confirm your password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="w-full bg-[#080d16] border border-white/10 rounded-xl px-4 py-3 outline-none focus:border-blue-500"
                />
              </div>
            )}

            {error && (
              <p className="text-red-400 text-sm">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full bg-blue-600 hover:bg-blue-500 rounded-xl py-3 font-semibold transition"
            >
              {mode === "login"
                ? "Sign In"
                : "Create Account"}
            </button>

          </form>

          <div className="mt-7 text-center text-sm text-gray-400">

            {mode === "login"
              ? "Don't have an account?"
              : "Already have an account?"}

            <button
              type="button"
              onClick={() =>
                setMode(mode === "login" ? "register" : "login")
              }
              className="text-blue-400 ml-2"
            >
              {mode === "login" ? "Sign Up" : "Login"}
            </button>

          </div>

        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          © 2026 Nexora AI. All rights reserved.
        </p>

      </div>
    </div>
  );
}
