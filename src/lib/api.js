const API_URL = (import.meta.env.VITE_API_URL || "https://portfolio-prb-1.onrender.com/api").replace(/\/$/, "");

export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      ...(options.body && !(options.body instanceof FormData) ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });
  if (response.status === 204) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.message || "The request could not be completed");
  return payload;
}

export function jsonBody(value) {
  return JSON.stringify(value);
}

export function imageUrlFor(imageId) {
  return imageId ? `${API_URL}/images/${encodeURIComponent(imageId)}` : "";
}

export function resumeUrlFor(view = false, uploadedAt = "") {
  const query = new URLSearchParams({
    [view ? "inline" : "download"]: "1",
    v: uploadedAt ? new Date(uploadedAt).getTime().toString() : "latest",
  });
  return `${API_URL}/profile/resume/file?${query.toString()}`;
}

export function themeSongUrlFor(uploadedAt = "") {
  const query = new URLSearchParams({
    v: uploadedAt ? new Date(uploadedAt).getTime().toString() : "latest",
  });
  return `${API_URL}/profile/theme-song?${query.toString()}`;
}
