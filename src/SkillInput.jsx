import React, { useState } from "react";

const MAX_SKILLS = 15;
const MAX_LENGTH = 30;
const SUGGESTIONS = [
  "JavaScript", "TypeScript", "React", "React Native", "Node.js", "Express",
  "MongoDB", "Next.js", "Redux", "Tailwind CSS", "Python", "Java", "SQL", "AWS", "Docker", "Git",
];

/** Type a skill and press Enter (or comma) to add it. Click × to remove. */
const SkillInput = ({ value, onChange, id }) => {
  const [text, setText] = useState("");
  const has = (s) => value.some((v) => v.toLowerCase() === s.toLowerCase());

  const add = (raw) => {
    const skill = raw.trim().replace(/,$/, "").slice(0, MAX_LENGTH);
    if (!skill || has(skill) || value.length >= MAX_SKILLS) return;
    onChange([...value, skill]);
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add(text);
      setText("");
    } else if (e.key === "Backspace" && !text && value.length) {
      onChange(value.slice(0, -1));
    }
  };

  const remove = (skill) => onChange(value.filter((v) => v !== skill));
  const suggestions = SUGGESTIONS.filter((s) => !has(s)).slice(0, 8);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((s) => (
          <span key={s} className="badge badge-primary gap-1 pr-1">
            {s}
            <button
              type="button"
              className="hover:opacity-70 px-1"
              aria-label={`Remove ${s}`}
              onClick={() => remove(s)}
            >
              ×
            </button>
          </span>
        ))}
      </div>
      <input
        id={id}
        type="text"
        className="input w-full"
        value={text}
        maxLength={MAX_LENGTH}
        disabled={value.length >= MAX_SKILLS}
        placeholder={value.length >= MAX_SKILLS ? `Up to ${MAX_SKILLS} skills` : "Type a skill, press Enter"}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={() => {
          add(text);
          setText("");
        }}
      />
      {suggestions.length > 0 && value.length < MAX_SKILLS && (
        <div className="flex flex-wrap gap-1 mt-2" aria-label="Suggested skills">
          {suggestions.map((s) => (
            <button key={s} type="button" className="badge badge-ghost badge-sm cursor-pointer" onClick={() => add(s)}>
              + {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillInput;
