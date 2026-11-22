/**
 * Hackathon API Client connecting to FastAPI backend.
 */
import { auth } from './firebase';

// En AWS la SPA y la API comparten origen (CloudFront enruta /api/* a la Lambda), asi que
// el build de produccion usa rutas relativas si no se define VITE_API_BASE_URL.
const DEV_API_BASE =
  typeof window !== 'undefined' && window.location?.hostname
    ? `http://${window.location.hostname}:8000`
    : 'http://localhost:8000';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '' : DEV_API_BASE);

async function resolveBearerToken(token, forceRefresh = false) {
  if (!token) return null;
  if (typeof token === 'string' && token.startsWith('dev:')) return token;
  if (auth?.currentUser) {
    try {
      return await auth.currentUser.getIdToken(forceRefresh);
    } catch {
      return forceRefresh ? null : token;
    }
  }
  return token;
}

async function fetchWithAuth(endpoint, options = {}, token = null, retriedAuth = false) {
  const { headers: customHeaders, ...fetchOptions } = options;
  const headers = {
    'Content-Type': 'application/json',
    ...(customHeaders || {}),
  };

  const activeToken = await resolveBearerToken(token, false);
  if (activeToken) {
    headers['Authorization'] = `Bearer ${activeToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...fetchOptions,
    headers,
  });

  if (
    response.status === 401 &&
    !retriedAuth &&
    token &&
    !String(token).startsWith('dev:') &&
    auth?.currentUser
  ) {
    const refreshed = await resolveBearerToken(token, true);
    if (refreshed && refreshed !== activeToken) {
      return fetchWithAuth(endpoint, options, refreshed, true);
    }
  }

  if (!response.ok) {
    let errorDetail = 'Error en la petición al servidor';
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorData.message || errorDetail;
    } catch {
      // use default
    }
    const error = new Error(errorDetail);
    error.status = response.status;
    throw error;
  }

  return response.json();
}

export const hackathonApi = {
  // Auth & Profile
  syncUser: (token) => fetchWithAuth('/api/v1/auth/sync', { method: 'POST' }, token),
  getMyProfile: (token) => fetchWithAuth('/api/v1/auth/me', { method: 'GET' }, token),
  updateProfile: (data, token) => fetchWithAuth('/api/v1/auth/me', { method: 'PATCH', body: JSON.stringify(data) }, token),

  // Teams
  getRegistrationStatus: () => fetchWithAuth('/api/v1/teams/registration-status', { method: 'GET' }),
  getMyTeam: (token) => fetchWithAuth('/api/v1/teams/my', { method: 'GET' }, token),
  createTeam: (name, token) => fetchWithAuth('/api/v1/teams', { method: 'POST', body: JSON.stringify({ name }) }, token),
  joinTeam: (invite_code, token) => fetchWithAuth('/api/v1/teams/join', { method: 'POST', body: JSON.stringify({ invite_code }) }, token),

  // Challenge
  getChallenge: (token) => fetchWithAuth('/api/v1/challenge', { method: 'GET' }, token),

  // Submissions
  getMySubmission: (token) => fetchWithAuth('/api/v1/submissions/my', { method: 'GET' }, token),
  saveSubmission: (data, token) => fetchWithAuth('/api/v1/submissions/my', { method: 'PUT', body: JSON.stringify(data) }, token),
  listSubmissions: (token) => fetchWithAuth('/api/v1/submissions/all', { method: 'GET' }, token),

  // Check-in (Organizers)
  scanCheckin: (qr_hash, token) => fetchWithAuth('/api/v1/checkin/scan', { method: 'POST', body: JSON.stringify({ qr_hash }) }, token),
  searchParticipants: (query, token) => fetchWithAuth(`/api/v1/checkin/search?q=${encodeURIComponent(query)}`, { method: 'GET' }, token),
  getRegisteredParticipants: (token, { page = 1, pageSize = 10, q = '' } = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });
    if (q && q.trim()) params.set('q', q.trim());
    return fetchWithAuth(`/api/v1/checkin/registered?${params.toString()}`, { method: 'GET' }, token);
  },

  // Evaluations (Judges & Organizers)
  getStats: (token) => fetchWithAuth('/api/v1/evaluations/stats', { method: 'GET' }, token),
  getCriteria: (token) => fetchWithAuth('/api/v1/evaluations/criteria', { method: 'GET' }, token),
  submitScoresBatch: (submissionId, data, token) =>
    fetchWithAuth(
      `/api/v1/evaluations/submissions/${submissionId}/scores`,
      { method: 'PUT', body: JSON.stringify(data) },
      token
    ),
  getPodium: (token) => fetchWithAuth('/api/v1/evaluations/podium', { method: 'GET' }, token),
  getJudgesStatus: (token, { page = 1, pageSize = 10 } = {}) =>
    fetchWithAuth(
      `/api/v1/evaluations/judges/status?page=${encodeURIComponent(page)}&page_size=${encodeURIComponent(pageSize)}`,
      { method: 'GET' },
      token
    ),
};
