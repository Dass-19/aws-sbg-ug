/**
 * Hackathon API Client connecting to FastAPI backend.
 */
// En AWS la SPA y la API comparten origen (CloudFront enruta /api/* a la Lambda), asi que
// el build de produccion usa rutas relativas si no se define VITE_API_BASE_URL.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? '' : 'http://localhost:8000');

async function fetchWithAuth(endpoint, options = {}, token = null) {
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    let errorDetail = 'Error en la petición al servidor';
    try {
      const errorData = await response.json();
      errorDetail = errorData.detail || errorData.message || errorDetail;
    } catch {
      // use default
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export const hackathonApi = {
  // Auth & Profile
  syncUser: (token) => fetchWithAuth('/api/v1/auth/sync', { method: 'POST' }, token),
  getMyProfile: (token) => fetchWithAuth('/api/v1/auth/me', { method: 'GET' }, token),
  updateProfile: (data, token) => fetchWithAuth('/api/v1/auth/me', { method: 'PATCH', body: JSON.stringify(data) }, token),

  // Teams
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

  // Evaluations (Judges)
  getStats: (token) => fetchWithAuth('/api/v1/evaluations/stats', { method: 'GET' }, token),
  getCriteria: () => fetchWithAuth('/api/v1/evaluations/criteria', { method: 'GET' }),
  submitScore: (data, token) => fetchWithAuth('/api/v1/evaluations/score', { method: 'POST', body: JSON.stringify(data) }, token),
  getPodium: (token) => fetchWithAuth('/api/v1/evaluations/podium', { method: 'GET' }, token),
};
