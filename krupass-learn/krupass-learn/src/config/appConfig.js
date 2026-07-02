/**
 * App Configuration
 *
 * Centralized application configuration.
 * All environment-specific values should be defined here.
 * In the future, these can be overridden via environment variables
 * or a configuration API endpoint.
 */

const appConfig = {
  /** Application display name */
  appName: "KruPass",

  /** Current semantic version */
  appVersion: "1.0.0",

  /** Runtime environment */
  environment: "development", // "development" | "staging" | "production"

  /** Feature flags — controls UI visibility and behavior */
  featureFlags: {
    AI_ENABLED: false,
    LOGIN_ENABLED: false,
    SEARCH_ENABLED: true,
    ADMIN_ENABLED: true,
    QUIZ_ENABLED: false,
    ANALYTICS_ENABLED: true,
  },

  /** Future backend API configuration */
  api: {
    baseUrl: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api",
    timeout: 10000, // request timeout in milliseconds
  },
};

export default appConfig;