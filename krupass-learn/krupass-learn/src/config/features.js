/**
 * Feature Flags
 *
 * Centralized feature flag definitions.
 * Controls which features are visible and accessible in the application.
 *
 * Usage:
 *   import { isFeatureEnabled } from "./features.js";
 *   if (isFeatureEnabled("AI_ENABLED")) { ... }
 */

import appConfig from "./appConfig.js";

/**
 * All available feature flags.
 * These can be toggled without deploying new code (when backed by a server).
 * For now, they are static values from appConfig.
 */
export const FEATURES = {
  /** AI-powered features: smart summaries, quiz generation, content recommendations */
  AI_ENABLED: appConfig.featureFlags.AI_ENABLED,

  /** User authentication and account management */
  LOGIN_ENABLED: appConfig.featureFlags.LOGIN_ENABLED,

  /** Full-text search across all learning content */
  SEARCH_ENABLED: appConfig.featureFlags.SEARCH_ENABLED,

  /** Admin panel and content management tools */
  ADMIN_ENABLED: appConfig.featureFlags.ADMIN_ENABLED,

  /** Interactive quiz functionality */
  QUIZ_ENABLED: appConfig.featureFlags.QUIZ_ENABLED,

  /** Event tracking and usage analytics */
  ANALYTICS_ENABLED: appConfig.featureFlags.ANALYTICS_ENABLED,
};

/**
 * Check if a specific feature is enabled.
 * @param {string} featureName - Key from FEATURES object (e.g. "AI_ENABLED")
 * @returns {boolean}
 */
export function isFeatureEnabled(featureName) {
  if (!(featureName in FEATURES)) {
    console.warn(`Feature flag "${featureName}" is not defined.`);
    return false;
  }
  return FEATURES[featureName];
}

export default FEATURES;