/**
 * Auth Service
 *
 * Authentication service using Supabase.
 * Handles login, logout, and session management.
 */

import supabase, { isDemoMode } from "../lib/supabase.js";

class AuthService {
  constructor() {
    this._user = null;
    this._session = null;
  }

  /**
   * Login with email and password.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user: object|null, session: object|null, error: Error|null}>}
   */
  async login(email, password) {
    try {
      // Demo mode: if Supabase is not configured, allow any login
      // In demo mode, the first user gets admin role for testing
      if (isDemoMode) {
        const fakeUser = { id: "demo-user", email, role: "admin" };
        const fakeSession = { access_token: "demo-token", user: fakeUser };
        this._user = fakeUser;
        this._session = fakeSession;
        return { user: fakeUser, session: fakeSession, error: null };
      }

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { user: null, session: null, error };
      }

      this._user = data.user;
      this._session = data.session;
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      return { user: null, session: null, error: err };
    }
  }

  /**
   * Logout current user.
   * @returns {Promise<{error: Error|null}>}
   */
  async logout() {
    try {
      const { error } = await supabase.auth.signOut();
      this._user = null;
      this._session = null;
      return { error };
    } catch (err) {
      return { error: err };
    }
  }

  /**
   * Get the current session from Supabase.
   * @returns {{ user: object|null, session: object|null }}
   */
  async getSession() {
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        return { user: null, session: null };
      }
      this._user = data.session?.user || null;
      this._session = data.session || null;
      return { user: this._user, session: this._session };
    } catch {
      return { user: null, session: null };
    }
  }

  /**
   * Register a new user with email and password.
   * @param {string} email
   * @param {string} password
   * @returns {Promise<{user: object|null, session: object|null, error: Error|null}>}
   */
  async register(email, password) {
    try {
      // Demo mode: simulate registration
      // In demo mode, all registered users get admin role for testing
      if (isDemoMode) {
        const fakeUser = { id: "demo-user-" + Date.now(), email, role: "admin" };
        const fakeSession = { access_token: "demo-token", user: fakeUser };
        this._user = fakeUser;
        this._session = fakeSession;
        return { user: fakeUser, session: fakeSession, error: null };
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        return { user: null, session: null, error };
      }

      this._user = data.user;
      this._session = data.session;
      return { user: data.user, session: data.session, error: null };
    } catch (err) {
      return { user: null, session: null, error: err };
    }
  }

  /**
   * Create profile row if not exists.
   * @param {string} userId
   * @param {string} email
   * @returns {Promise<{success: boolean, error: Error|null}>}
   */
  async createProfileIfMissing(userId, email) {
    try {
      if (isDemoMode) {
        return { success: true, error: null };
      }

      const { error } = await supabase
        .from("profiles")
        .select("id")
        .eq("id", userId)
        .single();

      if (error && error.code === "PGRST116") {
        // Not found — insert
        const { error: insertError } = await supabase.from("profiles").insert({
          id: userId,
          email,
          display_name: email,
        });

        if (insertError) {
          return { success: false, error: insertError };
        }
        return { success: true, error: null };
      }

      if (error) {
        return { success: false, error };
      }

      return { success: true, error: null };
    } catch (err) {
      return { success: false, error: err };
    }
  }

  /**
   * Check if a user is currently authenticated.
   * @returns {boolean}
   */
  isAuthenticated() {
    return this._user !== null && this._session !== null;
  }
}

// Singleton instance
const authService = new AuthService();
export default authService;
