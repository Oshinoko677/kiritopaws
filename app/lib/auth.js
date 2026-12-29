import { supabase, run } from "./supabase";

const USER_KEY = "kiritopaws_user";

export function getUser() {
  if (typeof window === "undefined") return null;
  try { return JSON.parse(localStorage.getItem(USER_KEY)); } catch { return null; }
}

export const isLoggedIn = () => !!getUser();

// Copies the Supabase session and role into the cache the pages read
export async function syncUser() {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    localStorage.removeItem(USER_KEY);
    return null;
  }
  const p = await run(supabase.from("profiles").select("*").eq("id", data.session.user.id).single());
  const user = { id: p.id, ownerName: p.owner_name, email: p.email, role: p.role };
  localStorage.setItem(USER_KEY, JSON.stringify(user));
  return user;
}

export async function login(email, password) {
  await run(supabase.auth.signInWithPassword({ email, password }));
  return { user: await syncUser() };
}

export async function register(ownerName, email, password) {
  const data = await run(supabase.auth.signUp({ email, password, options: { data: { owner_name: ownerName } } }));
  if (!data.session) throw new Error("Account created. Check your email to confirm, then log in.");
  return { user: await syncUser() };
}

export function logout() {
  localStorage.removeItem(USER_KEY);
  supabase.auth.signOut();
}

export async function requestPasswordReset(email) {
  await run(supabase.auth.resetPasswordForEmail(email, { redirectTo: window.location.origin + "/reset-password" }));
}
