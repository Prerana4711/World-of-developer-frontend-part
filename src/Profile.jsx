import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import axios from "axios";
import { toast } from "sonner";
import { Link, useLocation, useNavigate } from "react-router-dom";
import validator from "./validators";
import UserCard from "./userCard";
import PhotoPicker from "./PhotoPicker";
import SkillInput from "./SkillInput";
import base_url, { errorMessage } from "./config";
import { addUser } from "./userSlice";
import { deletePhoto, photoSrc, uploadPhoto } from "./photo";
import { EXPERIENCE_OPTIONS, GENDER_OPTIONS } from "./constants";

const isLink = (value, host) => {
  if (!value) return true;
  if (!validator.isURL(value, { protocols: ["http", "https"], require_protocol: true })) return false;
  if (!host) return true;
  const h = new URL(value).hostname.replace(/^www\./, "");
  return h === host || h.endsWith("." + host);
};

const Field = ({ label, htmlFor, hint, children }) => (
  <div className="flex flex-col gap-1">
    <label className="label text-sm font-medium" htmlFor={htmlFor}>
      {label}
    </label>
    {children}
    {hint && <span className="text-xs opacity-60">{hint}</span>}
  </div>
);

const Profile = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [welcome] = useState(Boolean(location.state?.welcome));

  // Only fill the form when a different user loads, so a photo upload
  // doesn't wipe text that's typed but not saved yet.
  const userId = user?._id;
  useEffect(() => {
    if (!user) return;
    setForm({
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      headline: user.headline || "",
      experience: user.experience || "",
      location: user.location || "",
      age: user.age ? String(user.age) : "",
      gender: user.gender || "",
      bio: user.bio || "",
      skills: user.skills || [],
      github: user.links?.github || "",
      linkedin: user.links?.linkedin || "",
      website: user.links?.website || "",
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Messages handed over from sign-up.
  useEffect(() => {
    if (location.state?.photoError) toast.error(location.state.photoError);
    if (location.state) navigate(location.pathname, { replace: true, state: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!user || !form) {
    return (
      <div className="flex justify-center my-16">
        <span className="loading loading-spinner loading-md" />
      </div>
    );
  }

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const first = form.first_name.trim();
    const last = form.last_name.trim();
    if (first.length < 3 || first.length > 50) return "First name needs 3 to 50 characters";
    if (last.length < 3 || last.length > 50) return "Last name needs 3 to 50 characters";
    if (form.headline.length > 80) return "Headline can be at most 80 characters";
    if (form.location.length > 60) return "Location can be at most 60 characters";
    if (form.age && (!/^\d+$/.test(form.age) || Number(form.age) < 1 || Number(form.age) > 120)) {
      return "Please enter a valid age (1-120)";
    }
    if (form.bio.length > 300) return "Bio can be at most 300 characters";
    if (!isLink(form.github.trim(), "github.com")) return "GitHub link must be a github.com URL starting with https://";
    if (!isLink(form.linkedin.trim(), "linkedin.com")) return "LinkedIn link must be a linkedin.com URL starting with https://";
    if (!isLink(form.website.trim())) return "Website must be a full link starting with https://";
    return "";
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const problem = validate();
    setError(problem);
    if (problem) return;

    setSaving(true);
    try {
      const res = await axios.patch(base_url + "/profile/edit", {
        first_name: form.first_name.trim(),
        last_name: form.last_name.trim(),
        headline: form.headline.trim(),
        experience: form.experience,
        location: form.location.trim(),
        age: form.age ? Number(form.age) : "",
        gender: form.gender,
        bio: form.bio.trim(),
        skills: form.skills,
        links: {
          github: form.github.trim(),
          linkedin: form.linkedin.trim(),
          website: form.website.trim(),
        },
      });
      dispatch(addUser(res.data));
      toast.success("Profile saved");
    } catch (err) {
      const message = errorMessage(err, "Couldn't save your profile");
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  const handlePhoto = async (blob) => {
    setPhotoBusy(true);
    try {
      dispatch(addUser(await uploadPhoto(blob)));
      toast.success("Photo updated");
    } catch (err) {
      throw new Error(errorMessage(err, "Couldn't upload the photo"));
    } finally {
      setPhotoBusy(false);
    }
  };

  const handleRemovePhoto = async () => {
    setPhotoBusy(true);
    try {
      dispatch(addUser(await deletePhoto()));
      toast.success("Photo removed");
    } catch (err) {
      toast.error(errorMessage(err, "Couldn't remove the photo"));
    } finally {
      setPhotoBusy(false);
    }
  };

  const preview = {
    ...user,
    first_name: form.first_name,
    last_name: form.last_name,
    headline: form.headline,
    experience: form.experience,
    location: form.location,
    age: form.age,
    gender: form.gender,
    bio: form.bio,
    skills: form.skills,
    links: { github: form.github, linkedin: form.linkedin, website: form.website },
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-2 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Edit profile</h1>
          <p className="opacity-70 text-sm">This is what other developers see in their feed.</p>
        </div>
        <Link to={`/user/${user._id}`} className="btn btn-ghost btn-sm">
          View my public profile
        </Link>
      </div>

      {welcome && (
        <div role="status" className="alert alert-info alert-soft mb-6">
          <span>
            Welcome to DeveloperWorld! Add a headline and a few skills so people know what you work on.
          </span>
        </div>
      )}

      <div className="grid md:grid-cols-[1fr_minmax(0,24rem)] gap-8 items-start">
        <form onSubmit={handleSave} noValidate className="flex flex-col gap-6">
          <section className="rounded-2xl border border-base-300 bg-base-200 p-5 flex flex-col gap-4">
            <h2 className="font-semibold">About you</h2>
            <PhotoPicker
              user={user}
              currentSrc={user.photourl ? photoSrc(user.photourl) : null}
              onPick={handlePhoto}
              onRemove={handleRemovePhoto}
              busy={photoBusy || saving}
            />
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="First name" htmlFor="p-first">
                <input id="p-first" className="input w-full" value={form.first_name} onChange={set("first_name")} />
              </Field>
              <Field label="Last name" htmlFor="p-last">
                <input id="p-last" className="input w-full" value={form.last_name} onChange={set("last_name")} />
              </Field>
            </div>
            <Field label="Headline" htmlFor="p-headline" hint="e.g. React Native Developer at Sonet Microsystems">
              <input
                id="p-headline"
                className="input w-full"
                maxLength={80}
                placeholder="What do you do?"
                value={form.headline}
                onChange={set("headline")}
              />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Experience" htmlFor="p-exp">
                <select id="p-exp" className="select w-full" value={form.experience} onChange={set("experience")}>
                  {EXPERIENCE_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="City" htmlFor="p-location">
                <input
                  id="p-location"
                  className="input w-full"
                  maxLength={60}
                  placeholder="e.g. Noida"
                  value={form.location}
                  onChange={set("location")}
                />
              </Field>
              <Field label="Age" htmlFor="p-age">
                <input
                  id="p-age"
                  className="input w-full"
                  inputMode="numeric"
                  placeholder="Optional"
                  value={form.age}
                  onChange={set("age")}
                />
              </Field>
              <Field label="Gender" htmlFor="p-gender">
                <select id="p-gender" className="select w-full" value={form.gender} onChange={set("gender")}>
                  {GENDER_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Bio" htmlFor="p-bio" hint={`${form.bio.length}/300`}>
              <textarea
                id="p-bio"
                className="textarea w-full"
                rows={3}
                maxLength={300}
                placeholder="A line or two about you and what you're building"
                value={form.bio}
                onChange={set("bio")}
              />
            </Field>
          </section>

          <section className="rounded-2xl border border-base-300 bg-base-200 p-5 flex flex-col gap-4">
            <h2 className="font-semibold">Skills</h2>
            <SkillInput id="p-skills" value={form.skills} onChange={(skills) => setForm((f) => ({ ...f, skills }))} />
          </section>

          <section className="rounded-2xl border border-base-300 bg-base-200 p-5 flex flex-col gap-4">
            <h2 className="font-semibold">Links</h2>
            <Field label="GitHub" htmlFor="p-github">
              <input
                id="p-github"
                type="url"
                className="input w-full"
                placeholder="https://github.com/username"
                value={form.github}
                onChange={set("github")}
              />
            </Field>
            <Field label="LinkedIn" htmlFor="p-linkedin">
              <input
                id="p-linkedin"
                type="url"
                className="input w-full"
                placeholder="https://www.linkedin.com/in/username"
                value={form.linkedin}
                onChange={set("linkedin")}
              />
            </Field>
            <Field label="Website or portfolio" htmlFor="p-website">
              <input
                id="p-website"
                type="url"
                className="input w-full"
                placeholder="https://"
                value={form.website}
                onChange={set("website")}
              />
            </Field>
          </section>

          {error && (
            <p className="text-error text-sm" role="alert">
              {error}
            </p>
          )}
          <div className="flex gap-3">
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving…" : "Save profile"}
            </button>
            <Link to="/" className="btn btn-ghost">
              Back to feed
            </Link>
          </div>
        </form>

        <aside className="md:sticky md:top-6">
          <p className="text-sm opacity-70 mb-2 text-center">Live preview</p>
          <UserCard flag={true} data={preview} />
        </aside>
      </div>
    </div>
  );
};

export default Profile;
