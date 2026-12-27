import React from "react";
import { Link } from "react-router-dom";
import Avatar from "./Avatar";
import { experienceLabel, fullName } from "./constants";

/** One person in a list: photo, name, headline, a few skills, and actions on the right. */
const PersonRow = ({ user, subtitle, children }) => {
  const meta = [experienceLabel(user?.experience), user?.location].filter(Boolean).join(" · ");
  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border border-base-300 bg-base-200 p-4">
      <Link to={`/user/${user._id}`} className="flex items-center gap-4 min-w-0 flex-1 group">
        <Avatar user={user} className="w-14 h-14 rounded-full" textClass="text-lg" />
        <div className="min-w-0">
          <p className="font-semibold group-hover:underline truncate">
            {fullName(user)}
            {user.isDemo && <span className="badge badge-neutral badge-xs ml-2 align-middle">Sample</span>}
          </p>
          {user.headline && <p className="text-sm text-primary truncate">{user.headline}</p>}
          {subtitle ? (
            <p className="text-sm opacity-70 truncate">{subtitle}</p>
          ) : (
            meta && <p className="text-sm opacity-70 truncate">{meta}</p>
          )}
          {user.skills?.length > 0 && (
            <p className="text-xs opacity-60 truncate mt-0.5">{user.skills.slice(0, 5).join(" · ")}</p>
          )}
        </div>
      </Link>
      {children && <div className="flex gap-2 sm:justify-end shrink-0">{children}</div>}
    </li>
  );
};

export default PersonRow;
