import React from "react";
import { Link } from "react-router-dom";
import UserCard from "./userCard";
import { useDemoLogin } from "./useDemoLogin";
import { ChatIcon, SearchIcon, UsersIcon } from "./Icons";

const PREVIEW = {
  first_name: "Aarav",
  last_name: "Mehta",
  headline: "React Native Developer",
  experience: "3-5",
  location: "Bengaluru",
  bio: "Shipping cross-platform apps for fintech. Big on smooth animations and offline-first design.",
  skills: ["React Native", "TypeScript", "Redux", "Firebase"],
  isDemo: true,
};

const FEATURES = [
  {
    Icon: SearchIcon,
    title: "Discover by skill",
    text: "Browse developer profiles one at a time and filter the feed by the stack you care about.",
  },
  {
    Icon: UsersIcon,
    title: "Connect with intent",
    text: "Send a request when someone looks interesting. They accept, and you're connected.",
  },
  {
    Icon: ChatIcon,
    title: "Talk it through",
    text: "Message your connections directly to plan a project, pair up, or just swap notes.",
  },
];

const Landing = () => {
  const demo = useDemoLogin();

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6">
      <section className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-center py-12 lg:py-20">
        <div>
          <p className="badge badge-outline mb-5">For developers who want to build together</p>
          <h1 className="text-4xl sm:text-5xl font-bold leading-tight tracking-tight">
            Find developers <span className="text-primary">worth building with.</span>
          </h1>
          <p className="mt-5 text-lg opacity-80 max-w-xl">
            DeveloperWorld is a small network for developers. Show your skills, discover people
            who work with the same stack, connect, and start a conversation.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button className="btn btn-primary btn-lg" onClick={demo.start} disabled={demo.loading}>
              {demo.loading ? <span className="loading loading-spinner loading-sm" /> : null}
              Try the demo
            </button>
            <Link to="/login" state={{ mode: "signup" }} className="btn btn-outline btn-lg">
              Create an account
            </Link>
          </div>
          <p className="mt-3 text-sm opacity-70">
            The demo logs you into a shared sample account. No sign-up needed.{" "}
            <Link to="/login" className="link">
              Already a member? Log in
            </Link>
          </p>
          {demo.error && (
            <p className="mt-3 text-error text-sm" role="alert">
              {demo.error}
            </p>
          )}
        </div>
        <div className="flex justify-center lg:justify-end" aria-hidden="true">
          <div className="pointer-events-none select-none w-full max-w-sm">
            <UserCard data={PREVIEW} flag={true} />
          </div>
        </div>
      </section>

      <section className="grid sm:grid-cols-3 gap-4 pb-16" aria-label="Features">
        {FEATURES.map((f) => (
          <div key={f.title} className="rounded-2xl border border-base-300 bg-base-200 p-6">
            <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-primary/15 text-primary mb-4">
              <f.Icon width={20} height={20} />
            </span>
            <h2 className="font-semibold text-lg">{f.title}</h2>
            <p className="mt-1 opacity-75">{f.text}</p>
          </div>
        ))}
      </section>
    </div>
  );
};

export default Landing;
