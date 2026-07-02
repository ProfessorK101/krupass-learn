/**
 * Auth Service
 *
 * Authentication service using Supabase.
 * Handles login, logout, and session management.
 */

import supabase from "../../lib/supabase.js";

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
