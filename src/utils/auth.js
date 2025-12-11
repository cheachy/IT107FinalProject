import { supabase } from "../lib/supabaseClient.js";

// From your auth.js
export async function signIn(email, password, expectedRole) { // 'expectedRole' is the role the user should be
  // 1. Authenticate with Supabase Auth (Success)
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (authError) {
    return { data: null, error: { message: "Invalid email or password." } };
  }

  // 2. Fetch the profile data (RLS allows fetching by ID)
  const { data: userRow, error: userError } = await supabase
    .from("user_login")
    .select("id, email, role, first_name, last_name, nick_name") // Fetch all necessary profile data
    .eq("id", authData.user.id)
    .single();

  if (userError || !userRow) {
    // This handles RLS failure or profile missing
    console.error("Profile fetch failed:", userError);
    return { data: null, error: { message: "Profile data missing or RLS blocked access." } };
  }

  // 3. CRITICAL: Check the role AFTER fetching the data
  // This comparison is done in JavaScript, avoiding the PostgreSQL ENUM crash.
  if (userRow.role.toLowerCase() !== expectedRole.toLowerCase()) {
    return { data: null, error: { message: `Login failed: You do not have the ${expectedRole} role.` } };
  }
  
  // 4. Successful login for the expected role
  localStorage.setItem("user", JSON.stringify(userRow));
  return { data: userRow, error: null };
}

export async function signUp(email, password, role, first_name, last_name, nick_name) {
    
    // 1. Call the official Supabase Auth Sign Up method.
    // This uses the public Anon Key.
    const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        
        // 2. CRITICAL: Pass the extra profile data using the options.data object.
        // The PostgreSQL trigger will read this raw metadata after the user is created.
        options: {
            data: {
                role: role,
                first_name: first_name,
                last_name: last_name,
                nick_name: nick_name
            }
        }
    });

    if (authError) {
        // Return any error from the Auth service (e.g., email already registered)
        return { data: null, error: { message: authError.message } };
    }
    
    // Return the successful Auth data.
    return { data: authData, error: null };
}


export async function signOut() {
  const {error} = await supabase.auth.signOut();

  if(error){
    console.error("Error signing out:", error.message);
    return {error};
  }

  localStorage.removeItem("user");

  return {error: null};
}