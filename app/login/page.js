"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, register, requestPasswordReset } from "../lib/auth";
import { useApp } from "../providers";

export default function Login() {
  const router = useRouter();
  const { refreshUser } = useApp();
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [ownerName, setOwnerName] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

async function submit(e) {
  e.preventDefault();
  setMsg("");
  if (!email || !password) return setMsg("Enter your email and password.");
  if (mode === "signup" && !ownerName.trim()) return setMsg("Enter a display name.");
  setBusy(true);
  try {
    let data;
    if (mode === "signup") data = await register(ownerName.trim(), email, password);
    else data = await login(email, password);

    refreshUser();

    const role = data?.user?.role || JSON.parse(localStorage.getItem("kiritopaws_user") || "{}").role;
    router.push(role === "Admin" ? "/admin" : "/");
  } catch (err) {
    setMsg(err.message || "Something went wrong.");
  } finally {
    setBusy(false);
  }
}
  async function forgot() {
    if (!email) return setMsg("Enter your email above, then tap Forgot password.");
    setBusy(true);
    try {
      await requestPasswordReset(email);
      setMsg("If that email has an account, a reset link is on its way.");
    } catch (err) {
      setMsg(err.message || "Could not send the email.");
    } finally {
      setBusy(false);
    }
  }
  const box = "w-full border border-purple-200 rounded-xl px-3 py-2 text-black mb-3 bg-purple-50 outline-none focus:border-purple-400";

  return (
    <main className="max-w-sm mx-auto mt-10 px-4">
      <div className="bg-white p-6 rounded-2xl shadow-sm">
        <h1 className="text-xl font-bold text-black mb-4">
          {mode === "login" ? "Login" : "Create your account"}
        </h1>
        <form onSubmit={submit}>
        {mode === "signup" && (
          <input
            className={box}
            placeholder="Display name (for example your pet's name)"
            value={ownerName}
            onChange={(e) => setOwnerName(e.target.value)}
          />
        )}
        <input className={box} type="email" autoComplete="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <input
          className={box}
          type="password"
          placeholder="Password (6+ characters)"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          disabled={busy}
          className="w-full bg-purple-700 text-white py-2.5 rounded-full font-medium disabled:opacity-60"
        >
          {busy ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
        </button>
        </form>
        {mode === "login" && (
          <button type="button" onClick={forgot} disabled={busy} className="mt-3 text-sm text-purple-700 underline">
            Forgot password?
          </button>
        )}
        {msg && <p className="mt-3 text-sm text-black">{msg}</p>}
        <p
          className="mt-4 text-sm text-purple-700 cursor-pointer"
          onClick={() => setMode(mode === "login" ? "signup" : "login")}
        >
          {mode === "login" ? "New here? Create an account" : "Have an account? Login"}
        </p>
      </div>
    </main>
  );
}