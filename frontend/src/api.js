const API_BASE = "/api";

function getToken() {
  return localStorage.getItem("tb_token") || "";
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = { ...(options.headers || {}) };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  if (!(options.body instanceof FormData) && !headers["Content-Type"]) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  login: (email, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload) =>
    request("/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request("/auth/me"),
  listJobs: (mine = false) => request(`/jobs?mine=${mine}`),
  createJob: (payload) =>
    request("/jobs", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateJob: (jobId, payload) =>
    request(`/jobs/${jobId}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  listReferrals: (jobId = "") =>
    request(jobId ? `/referrals?job_id=${encodeURIComponent(jobId)}` : "/referrals"),
  submitReferral: (formData) =>
    request("/referrals", {
      method: "POST",
      body: formData,
    }),
  resetDemo: () =>
    request("/demo/reset", {
      method: "POST",
    }),
};
