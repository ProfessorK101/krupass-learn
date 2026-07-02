/**
 * HTTP Client
 *
 * Reusable HTTP client for future backend communication.
 * Currently a placeholder — does not connect to any server.
 *
 * In the future, this will be the single point of configuration for:
 * - Authentication headers (JWT tokens)
 * - Request/response interceptors
 * - Error handling
 * - Request retries
 * - Timeout handling
 */

import appConfig from "../config/appConfig.js";

const BASE_URL = appConfig.api.baseUrl;
const TIMEOUT = appConfig.api.timeout;

/**
 * Internal request handler.
 * @param {string} method - HTTP method
 * @param {string} endpoint - API endpoint path (e.g. "/users")
 * @param {object|null} body - Request body (for POST/PUT)
 * @param {object} options - Additional fetch options
 * @returns {Promise<object>} Response data
 */
async function request(method, endpoint, body = null, options = {}) {
  const url = `${BASE_URL}${endpoint}`;

  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };

  const config = {
    method,
    headers,
    signal: AbortSignal.timeout(TIMEOUT),
    ...(body ? { body: JSON.stringify(body) } : {}),
    ...options,
  };

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: response.statusText }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    if (error.name === "TimeoutError") {
      throw new Error(`Request timed out after ${TIMEOUT}ms`);
    }
    throw new Error(error.message || "Request failed");
  }
}

/**
 * HTTP Client instance with convenience methods.
 */
const httpClient = {
  /**
   * GET request
   * @param {string} endpoint
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  get: (endpoint, options = {}) => request("GET", endpoint, null, options),

  /**
   * POST request
   * @param {string} endpoint
   * @param {object} body
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  post: (endpoint, body, options = {}) => request("POST", endpoint, body, options),

  /**
   * PUT request
   * @param {string} endpoint
   * @param {object} body
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  put: (endpoint, body, options = {}) => request("PUT", endpoint, body, options),

  /**
   * DELETE request
   * @param {string} endpoint
   * @param {object} [options]
   * @returns {Promise<object>}
   */
  delete: (endpoint, options = {}) => request("DELETE", endpoint, null, options),
};

export default httpClient;