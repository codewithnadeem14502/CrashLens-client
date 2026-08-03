import { apiClient } from "../../../shared/api/client";

export async function registerOrganization(input) {
  const { data } = await apiClient.post("/auth/organizations", {
    organizationName: input.organizationName,
    admin: {
      name: input.name,
      email: input.email,
      password: input.password,
    },
  });

  return data;
}

export async function login(input) {
  const { data } = await apiClient.post("/auth/login", input);
  return data;
}

// Credential-less entry into the shared read-only demo workspace. Returns
// the same payload shape as login(), so persistSession() handles it
// unchanged. Answers 404 on deployments where DEMO_LOGIN_ENABLED is off,
// and 503 until the demo org has been provisioned.
export async function demoLogin() {
  const { data } = await apiClient.post("/auth/demo-login");
  return data;
}

// Change-password, not a reset: `currentPassword` is the proof of identity
// (auth-service verifies it against the stored hash), which is why this can
// stay on the gateway's public auth allowlist without being an
// account-takeover primitive. Sending exactly
// { email, currentPassword, newPassword } - the Joi schema rejects
// anything else.
export async function updatePassword(input) {
  const { data } = await apiClient.patch("/auth/update-password", {
    email: input.email,
    currentPassword: input.currentPassword,
    newPassword: input.newPassword,
  });
  return data;
}

export async function getOrganization(organizationId) {
  const { data } = await apiClient.get(`/auth/organizations/${organizationId}`);
  return data?.data?.organization ?? data?.organization ?? data?.data ?? null;
}

// Rotating refresh: auth-service issues a brand-new refreshToken alongside
// the accessToken on every call and revokes the one that was spent, so the
// caller must persist both returned values, not just the accessToken.
export async function refreshAccessToken(refreshToken) {
  const { data } = await apiClient.post("/auth/refresh-token", { refreshToken });
  return data?.data ?? data;
}

// Best-effort: revokes the refresh token server-side so it can't be reused.
// Identified purely by the refresh token in the body, no access token/auth
// header needed - safe to call even if the access token already expired.
export async function logout(refreshToken) {
  const { data } = await apiClient.post("/auth/logout", { refreshToken });
  return data;
}
