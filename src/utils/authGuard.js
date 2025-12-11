import { verifyAuth, verifyAdmin } from "./security.js";

/**
 * Protect admin pages - redirects to login if not admin
 */
export async function protectAdminPage() {
  const result = await verifyAdmin();
  
  if (!result.isAdmin) {
    // Clear any invalid session
    if (result.user && result.user.role !== 'admin') {
      alert("Access denied. Admin privileges required.");
    }
    window.location.href = "index.html";
    return false;
  }
  
  return true;
}

/**
 * Protect user pages - redirects to login if not authenticated
 */
export async function protectUserPage() {
  const result = await verifyAuth();
  
  if (!result.authenticated) {
    window.location.href = "index.html";
    return false;
  }
  
  return true;
}

/**
 * Check if current page requires authentication
 * Returns user if authenticated, null otherwise
 */
export async function requireAuth() {
  const result = await verifyAuth();
  return result.authenticated ? result.user : null;
}

