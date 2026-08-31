/**
 * Authentication API types.
 *
 * These types mirror the backend authentication DTOs.
 */

/**
 * POST /api/v1/auth/register
 */
export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
}

/**
 * POST /api/v1/auth/register
 */
export interface RegisterResponse {
  id: number;
  name: string;
  email: string;
}

/**
 * POST /api/v1/auth/login
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * POST /api/v1/auth/login
 */
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}

/**
 * POST /api/v1/auth/refresh
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * POST /api/v1/auth/refresh
 */
export interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
}
