/** "just now", "5 min ago", "3 h ago", "yesterday", "4 days ago". */
export const timeAgo = (date) => {
  const s = Math.max(0, (Date.now() - new Date(date).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "yesterday" : `${d} days ago`;
};

/** Time of day for chat bubbles, with the date when it isn't today. */
export const messageTime = (date) => {
  const d = new Date(date);
  const time = d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  return d.toDateString() === new Date().toDateString()
    ? time
    : `${d.toLocaleDateString([], { day: "numeric", month: "short" })}, ${time}`;
};

/** "Member since March 2026". */
export const memberSince = (date) =>
  date ? `Member since ${new Date(date).toLocaleDateString([], { month: "long", year: "numeric" })}` : "";
