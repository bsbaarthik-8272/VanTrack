/**
 * User profile model.
 *
 * Corresponds to UserProfileResponse from the backend:
 * GET /api/v1/auth/profile
 * PUT /api/v1/auth/profile
 */
export interface UserProfile {
  id: number;
  name: string;
  email: string;
  currency: string;
  timezone: string;
  monthlyBudget: number;
  notificationsEnabled: boolean;
  createdAt: string;
}
