import React, { useState } from "react";
import { photoSrc } from "./photo";
import { fullName } from "./constants";

// A steady colour per person, so the same initials always look the same.
const colorFor = (name) => {
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 360;
  return `hsl(${h} 42% 38%)`;
};

const initialsOf = (user) =>
  [user?.first_name, user?.last_name]
    .filter(Boolean)
    .map((p) => p[0].toUpperCase())
    .join("")
    .slice(0, 2) || "?";

/**
 * The user's photo, or their initials on a coloured background when they
 * have none (or it fails to load).
 */
const Avatar = ({ user, src, className = "w-10 h-10 rounded-full", textClass = "text-sm" }) => {
  const url = src || (user?.photourl ? photoSrc(user.photourl) : null);
  const [failedUrl, setFailedUrl] = useState(null);
  const name = fullName(user);

  if (url && failedUrl !== url) {
    return (
      <img
        src={url}
        alt={name}
        className={`${className} object-cover shrink-0`}
        onError={() => setFailedUrl(url)}
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={name}
      className={`${className} ${textClass} shrink-0 flex items-center justify-center font-semibold text-white select-none`}
      style={{ background: colorFor(name) }}
    >
      {initialsOf(user)}
    </div>
  );
};

export default Avatar;
