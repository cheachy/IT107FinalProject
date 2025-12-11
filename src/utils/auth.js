import { supabase } from "../lib/supabaseClient.js";

// Authenticate and return profile. Do NOT store tokens or sensitive data here.
export async function signIn(email, password, expectedRole) {
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    return { data: null, error: { message: "Invalid email or password." } };
  }

  const userId = authData?.user?.id;
  if (!userId) return { data: null, error: { message: "Authentication failed." } };

  const { data: userRow, error: userError } = await supabase
    .from("user_login")
    .select("id, email, role, first_name, last_name, nick_name")
    .eq("id", userId)
    .single();

  if (userError || !userRow) {
    console.error("Profile fetch failed:", userError);
    return { data: null, error: { message: "Profile data missing or RLS blocked access." } };
  }

  if (expectedRole && userRow.role && userRow.role.toLowerCase() !== expectedRole.toLowerCase()) {
    return { data: null, error: { message: `Login failed: You do not have the ${expectedRole} role.` } };
  }

  // Return profile to caller. Do not persist auth tokens in localStorage here.
  return { data: userRow, error: null };
}

export async function signUp(email, password, role, first_name, last_name, nick_name) {
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        role,
        first_name,
        last_name,
        nick_name,
      },
    },
  });

  if (authError) {
    return { data: null, error: { message: authError.message } };
  }

  return { data: authData, error: null };
}

export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) {
    console.error("Error signing out:", error.message);
    return { error };
  }

  try {
    localStorage.removeItem("user");
  } catch (e) {
    // ignore
  }

  return { error: null };
}

// Helper: Fetch the current authenticated user's profile from DB.
// This derives identity from Supabase auth (not from localStorage) and returns null if not authenticated.
export async function getCurrentUserProfile() {
  const { data: authState, error: authErr } = await supabase.auth.getUser();
  if (authErr || !authState?.user) return null;

  const userId = authState.user.id;
  const { data: profile, error } = await supabase
    .from("user_login")
    .select("id, email, role, first_name, last_name, nick_name")
    .eq("id", userId)
    .single();

  if (error || !profile) return null;
  return profile;
}