"use client";
import { useEffect, useState } from "react";
import Link from "../components/StoreLink";
import { supabase } from "../lib/supabase";

const box = "store-input";

export default function ResetPassword() {
  const [status, setStatus] = useState("checking"); // checking | ready | invalid | done
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    // An expired or used link comes back with an error in the address
    const failed = window.location.hash.includes("error=");
    // getSession waits until Supabase has read the token from the email link
    supabase.auth.getSession().then(({ data }) => setStatus(!failed && data.session ? "ready" : "invalid"));
  }, []);

  async function submit(e) {
    e.preventDefault();
    if (password.length < 6) return setMsg("Use at least 6 characters.");
    if (password !== confirm) return setMsg("The passwords do not match.");
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setMsg(error.message);
    setStatus("done");
  }

  return (
    <main className="store-shell store-directory store-form-page">
      <div className="store-panel p-6">
        <h1 className="store-panel-title mb-5">Set a new password</h1>
        {status === "checking" && <p>Checking your link...</p>}
        {status === "invalid" && (
          <p>This link is invalid or has expired. <Link href="/login" className="text-purple-700 underline">Request a new one</Link>.</p>
        )}
        {status === "done" && (
          <p>Password updated. <Link href="/" className="text-purple-700 underline">Continue</Link></p>
        )}
        {status === "ready" && (
          <form onSubmit={submit}>
            <label className="store-label mb-4">New password
              <input className={box} type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>
            <label className="store-label mb-4">Repeat new password
              <input className={box} type="password" autoComplete="new-password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </label>
            <button disabled={busy} className="store-button w-full">
              {busy ? "Please wait..." : "Save password"}
            </button>
            {msg && <p role="alert" className="mt-3 text-sm">{msg}</p>}
          </form>
        )}
      </div>
    </main>
  );
}
