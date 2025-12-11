import { supabase } from "../lib/supabaseClient.js";

/**
 * Sanitize string to prevent XSS attacks
 * Escapes HTML special characters
 */
export function sanitizeHTML(str) {
  if (typeof str !== 'string') return '';
  
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

/**
 * Validate and sanitize user input
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  // Remove any script tags and dangerous content
  return input
    .trim()
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+\s*=/gi, '');
}

/**
 * Check if user is authenticated and verify their session
 */
export async function verifyAuth() {
  try {
    // Check localStorage
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      return { authenticated: false, user: null, error: "Not logged in" };
    }

    // Verify session with Supabase
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    
    if (sessionError || !session) {
      localStorage.removeItem("user");
      return { authenticated: false, user: null, error: "Invalid session" };
    }

    // Verify user data matches session
    const user = JSON.parse(userStr);
    if (user.id !== session.user.id) {
      localStorage.removeItem("user");
      return { authenticated: false, user: null, error: "Session mismatch" };
    }

    // Double-check user exists in database
    const { data: userRow, error: userError } = await supabase
      .from("user_login")
      .select("*")
      .eq("id", user.id)
      .eq("role", user.role)
      .maybeSingle();

    if (userError || !userRow) {
      localStorage.removeItem("user");
      return { authenticated: false, user: null, error: "User not found" };
    }

    return { authenticated: true, user: userRow, error: null };
  } catch (error) {
    localStorage.removeItem("user");
    return { authenticated: false, user: null, error: "Authentication error" };
  }
}

/**
 * Check if user has admin role
 */
export async function verifyAdmin() {
  const authResult = await verifyAuth();
  
  if (!authResult.authenticated) {
    return { isAdmin: false, user: null, error: authResult.error };
  }

  if (authResult.user.role !== 'admin') {
    return { isAdmin: false, user: authResult.user, error: "Admin access required" };
  }

  return { isAdmin: true, user: authResult.user, error: null };
}

/**
 * Validate email format
 */
export function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate password strength
 */
export function validatePassword(password) {
  if (!password || password.length < 8) {
    return { valid: false, message: "Password must be at least 8 characters" };
  }
  return { valid: true, message: null };
}

/**
 * Sanitize and validate form data
 */
export function sanitizeFormData(formData) {
  const sanitized = {};
  for (const [key, value] of Object.entries(formData)) {
    if (typeof value === 'string') {
      sanitized[key] = sanitizeInput(value);
    } else {
      sanitized[key] = value;
    }
  }
  return sanitized;
}

