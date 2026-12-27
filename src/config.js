import axios from "axios";

// The app talks to the backend through "/api" on its own domain:
// - locally, Vite forwards /api to http://localhost:3000 (vite.config.js)
// - on Vercel, vercel.json forwards /api to the deployed backend
// Keeping the API on the same domain makes the login cookie first-party,
// so it works in every browser (including Safari and incognito).
// Set VITE_API_URL only if you want to call a backend URL directly.
const base_url = import.meta.env.VITE_API_URL || "/api";

axios.defaults.withCredentials = true;
// Don't leave the UI on "Loading..." forever if the server never answers.
axios.defaults.timeout = 20000;

/** Turns an axios error into a message we can show on screen. */
export const errorMessage = (err, fallback = "Something went wrong. Please try again.") => {
  if (err?.code === "ECONNABORTED") return "The server took too long to respond. Please try again.";
  if (!err?.response) return "Can't reach the server. Check your connection and try again.";
  const data = err.response.data;
  if (typeof data === "string" && data.trim()) return data;
  return data?.message || fallback;
};

export default base_url;
