import { useState } from "react";
import { Zap, ArrowRight, UserPlus, LogIn } from "lucide-react";
import { api } from "../api/client.js";
import { Button } from "./ui/button.jsx";
import { Input } from "./ui/input.jsx";
import { cn } from "../lib/utils.js";
import ThemeToggle from "./ThemeToggle.jsx";

export default function LoginScreen({ onLogin, onNotify }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!email.trim() || !password) return;
    if (mode === "register" && !name.trim()) return;
    setBusy(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
      };
      const session =
        mode === "register"
          ? await api.register(payload)
          : await api.login({ email: payload.email, password: payload.password });
      onLogin(session);
    } catch (err) {
      onNotify(err.message, "error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center p-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>
      <div className="glass w-full max-w-md p-6">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-500 text-white">
            <Zap size={16} strokeWidth={1.5} />
          </span>
          <span className="text-base font-medium tracking-tight text-zinc-100">Briefly</span>
        </div>

        <h1 className="mt-6 text-lg font-medium tracking-tight text-zinc-100">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-0.5 text-sm text-zinc-500">
          {mode === "login"
            ? "Sign in to track your meeting follow-through."
            : "Accounts are protected with a password."}
        </p>

        <div className="mt-5 flex gap-1 rounded-lg border border-zinc-800 bg-zinc-900/60 p-1">
          {[
            { id: "login", label: "Sign in", icon: LogIn },
            { id: "register", label: "Create account", icon: UserPlus },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setMode(t.id)}
                className={cn(
                  "flex flex-1 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition-colors",
                  mode === t.id
                    ? "bg-zinc-100 font-medium text-zinc-950"
                    : "text-zinc-500 hover:text-zinc-200",
                )}
              >
                <Icon size={14} strokeWidth={1.5} />
                {t.label}
              </button>
            );
          })}
        </div>

        <form onSubmit={submit} className="mt-4 space-y-3">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300">Full name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ada Lovelace"
                autoFocus
              />
            </div>
          )}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              required
              autoFocus={mode === "login"}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-300">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              required
              minLength={6}
            />
          </div>
          <Button type="submit" variant="primary" className="w-full" disabled={busy}>
            {busy
              ? "Please wait…"
              : mode === "login"
                ? "Sign in"
                : "Create account"}{" "}
            <ArrowRight size={16} strokeWidth={1.5} />
          </Button>
        </form>
      </div>
    </div>
  );
}
