// Must match the values the backend accepts (models/user.js).
export const EXPERIENCE_OPTIONS = [
  { value: "", label: "Not specified" },
  { value: "student", label: "Student" },
  { value: "0-1", label: "Less than 1 year" },
  { value: "1-3", label: "1–3 years" },
  { value: "3-5", label: "3–5 years" },
  { value: "5+", label: "5+ years" },
];

export const experienceLabel = (value) =>
  EXPERIENCE_OPTIONS.find((o) => o.value === value && value)?.label || "";

export const GENDER_OPTIONS = [
  { value: "", label: "Prefer not to say" },
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "others", label: "Other" },
];

export const fullName = (user) =>
  [user?.first_name, user?.last_name].filter(Boolean).join(" ") || "Developer";

// Shown as quick filters until enough members have added their own skills.
export const STARTER_SKILLS = ["React", "React Native", "Node.js", "TypeScript", "Python", "Java"];
