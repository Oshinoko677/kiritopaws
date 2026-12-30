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
    if (!email) return setMsg("Enter your email above, then select “Forgot password?”");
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
  const label = "store-label mb-4";
  const box = "store-input";

  return (
    <main className="store-shell store-directory store-form-page">
      <div className="store-panel p-6">
        <h1 className="store-panel-title mb-5">
          {mode === "login" ? "Log in" : "Create your account"}
        </h1>
        <form onSubmit={submit}>
        {mode === "signup" && (
          <label className={label}>
            Display name
            <input className={box} autoComplete="nickname" placeholder="For example your pet's name" value={ownerName} onChange={(e) => setOwnerName(e.target.value)} />
          </label>
        )}
        <label className={label}>
          Email
          <input className={box} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className={label}>
          Password
          <input
            className={box}
            type="password"
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            placeholder={mode === "signup" ? "6 or more characters" : ""}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        <button
          type="submit"
          disabled={busy}
          className="store-button w-full"
        >
          {busy ? "Please wait..." : mode === "login" ? "Log in" : "Sign up"}
        </button>
        </form>
        {mode === "login" && (
          <button type="button" onClick={forgot} disabled={busy} className="mt-3 text-sm text-purple-700 underline">
            Forgot password?
          </button>
        )}
        {msg && <p role="alert" className="mt-3 text-sm">{msg}</p>}
        <button
          type="button"
          className="mt-4 block text-sm text-purple-700 underline"
          onClick={() => {
            setMode(mode === "login" ? "signup" : "login");
            setMsg("");
          }}
        >
          {mode === "login" ? "New here? Create an account" : "Have an account? Log in"}
        </button>
      </div>
    </main>
  );
}