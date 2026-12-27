import React from "react";
import { experienceLabel } from "./constants";
import { BriefcaseIcon, GitHubIcon, GlobeIcon, LinkedInIcon, PinIcon } from "./Icons";

/** Experience, location, age/gender in one quiet line. */
export const MetaLine = ({ user, className = "" }) => {
  const exp = experienceLabel(user?.experience);
  const personal = [user?.age, user?.gender === "others" ? "Other" : user?.gender]
    .filter(Boolean)
    .join(" · ");
  if (!exp && !user?.location && !personal) return null;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-sm opacity-75 ${className}`}>
      {exp && (
        <span className="flex items-center gap-1">
          <BriefcaseIcon /> {exp}
        </span>
      )}
      {user?.location && (
        <span className="flex items-center gap-1">
          <PinIcon /> {user.location}
        </span>
      )}
      {personal && <span className="capitalize">{personal}</span>}
    </div>
  );
};

/** Skill tags. */
export const SkillList = ({ skills, align = "center", className = "" }) => {
  if (!skills?.length) return null;
  return (
    <ul
      className={`flex flex-wrap gap-2 ${align === "start" ? "justify-start" : "justify-center"} ${className}`}
      aria-label="Skills"
    >
      {skills.map((s) => (
        <li key={s} className="badge badge-outline">
          {s}
        </li>
      ))}
    </ul>
  );
};

const LINKS = [
  { key: "github", label: "GitHub", Icon: GitHubIcon },
  { key: "linkedin", label: "LinkedIn", Icon: LinkedInIcon },
  { key: "website", label: "Website", Icon: GlobeIcon },
];

/** GitHub / LinkedIn / website buttons. Opens in a new tab. */
export const LinkList = ({ links, align = "center", className = "" }) => {
  const present = LINKS.filter(({ key }) => links?.[key]);
  if (!present.length) return null;
  return (
    <div className={`flex flex-wrap gap-2 ${align === "start" ? "justify-start" : "justify-center"} ${className}`}>
      {present.map((l) => (
        <a
          key={l.key}
          href={links[l.key]}
          target="_blank"
          rel="noopener noreferrer nofollow"
          className="btn btn-sm btn-ghost gap-1"
        >
          <l.Icon /> {l.label}
        </a>
      ))}
    </div>
  );
};
