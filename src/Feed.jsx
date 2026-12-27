import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import base_url, { errorMessage } from "./config";
import { addfeed, skipfeed } from "./feedSlice";
import UserCard from "./userCard";
import BrowseGrid from "./BrowseGrid";

// Enough to show everyone at once in "Browse all" for an app this size.
const BATCH = 50;
const VIEW_KEY = "dw.feedView";
import { STARTER_SKILLS } from "./constants";
import { SearchIcon } from "./Icons";

const Feed = () => {
  const dispatch = useDispatch();
  const feed = useSelector((store) => store.feed);
  const user = useSelector((store) => store.user);
  const [skill, setSkill] = useState("");
  const [query, setQuery] = useState("");
  const [popular, setPopular] = useState(STARTER_SKILLS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // For the "N developers left" count.
  const [total, setTotal] = useState(0);
  const [batchSize, setBatchSize] = useState(0);
  const loadingRef = useRef(false);
  // "cards" = one at a time, "grid" = browse all. Remembered between visits.
  const [view, setView] = useState(() => (localStorage.getItem(VIEW_KEY) === "grid" ? "grid" : "cards"));
  const changeView = (next) => {
    setView(next);
    localStorage.setItem(VIEW_KEY, next);
  };

  const load = async (forSkill = skill) => {
    if (loadingRef.current) return;
    loadingRef.current = true;
    setError("");
    setLoading(true);
    try {
      const params = { limit: BATCH, ...(forSkill ? { skill: forSkill } : {}) };
      const res = await axios.get(base_url + "/feed", { params });
      dispatch(addfeed(res.data));
      setBatchSize(res.data.length);
      setTotal(Number(res.headers["x-total-count"]) || res.data.length);
    } catch (err) {
      setError(errorMessage(err, "Couldn't load developers."));
    } finally {
      loadingRef.current = false;
      setLoading(false);
    }
  };

  useEffect(() => {
    load("");
    axios
      .get(base_url + "/skills/popular")
      .then((res) => {
        const merged = [...res.data];
        STARTER_SKILLS.forEach((s) => {
          if (!merged.some((m) => m.toLowerCase() === s.toLowerCase())) merged.push(s);
        });
        setPopular(merged.slice(0, 10));
      })
      .catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const remaining = Math.max(total - (batchSize - (feed?.length || 0)), feed?.length || 0);

  // This batch is done but there are more people: fetch the next batch.
  useEffect(() => {
    if (feed && feed.length === 0 && remaining > 0 && !loading && !error) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [feed?.length]);

  const applySkill = (next) => {
    setSkill(next);
    setQuery(next);
    load(next);
  };

  const onSearch = (e) => {
    e.preventDefault();
    applySkill(query.trim());
  };

  const profileIsBare = user && !user.headline && !(user.skills?.length > 0);

  return (
    <div className={`${view === "grid" ? "max-w-5xl" : "max-w-3xl"} mx-auto px-4 py-6`}>
      {profileIsBare && (
        <div role="status" className="alert alert-soft mb-5 flex flex-wrap justify-between">
          <span>Add a headline and skills so other developers know what you do.</span>
          <Link to="/profile/view" className="btn btn-sm btn-primary">
            Complete profile
          </Link>
        </div>
      )}

      <section aria-label="Filter by skill" className="mb-6">
        <form onSubmit={onSearch} className="join w-full">
          <label className="input join-item w-full">
            <SearchIcon className="opacity-60" />
            <input
              type="search"
              placeholder="Filter by a skill, e.g. React Native"
              value={query}
              maxLength={30}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
          <button type="submit" className="btn btn-primary join-item">
            Filter
          </button>
        </form>
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            type="button"
            className={`badge cursor-pointer ${skill === "" ? "badge-primary" : "badge-outline"}`}
            onClick={() => applySkill("")}
          >
            Everyone
          </button>
          {popular.map((s) => (
            <button
              key={s}
              type="button"
              className={`badge cursor-pointer ${skill.toLowerCase() === s.toLowerCase() ? "badge-primary" : "badge-outline"}`}
              onClick={() => applySkill(s)}
            >
              {s}
            </button>
          ))}
        </div>
      </section>

      {loading && !feed?.length ? (
        <div className="flex justify-center my-16">
          <span className="loading loading-spinner loading-md" aria-label="Loading developers" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-4 my-12 text-center">
          <p className="text-error">{error}</p>
          <button className="btn btn-neutral" onClick={() => load()}>
            Try again
          </button>
        </div>
      ) : !feed || feed.length === 0 ? (
        <div className="flex flex-col items-center gap-3 my-12 text-center">
          <p className="text-lg font-medium">
            {skill ? `No new developers with “${skill}” right now.` : "You're all caught up."}
          </p>
          <p className="opacity-70">
            {skill ? "Try another skill, or see everyone." : "Check back later as more developers join."}
          </p>
          <div className="flex gap-2">
            {skill && (
              <button className="btn btn-primary" onClick={() => applySkill("")}>
                Show everyone
              </button>
            )}
            <Link to="/user/connection" className="btn btn-ghost">
              Your connections
            </Link>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 w-full">
            <p className="text-sm opacity-70" aria-live="polite">
              {remaining} {remaining === 1 ? "developer" : "developers"} to discover
              {skill ? ` with “${skill}”` : ""}
            </p>
            <div role="group" aria-label="Choose a view" className="join">
              <button
                type="button"
                className={`btn btn-sm join-item ${view === "cards" ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={view === "cards"}
                onClick={() => changeView("cards")}
              >
                One at a time
              </button>
              <button
                type="button"
                className={`btn btn-sm join-item ${view === "grid" ? "btn-primary" : "btn-ghost"}`}
                aria-pressed={view === "grid"}
                onClick={() => changeView("grid")}
              >
                Browse all
              </button>
            </div>
          </div>

          {view === "grid" ? (
            <>
              <BrowseGrid users={feed} />
              {remaining > feed.length && (
                <p className="text-sm opacity-70">
                  Showing {feed.length} of {remaining}. Connect with some to see more, or filter by a skill.
                </p>
              )}
            </>
          ) : (
            <UserCard
              key={feed[0]._id}
              flag={false}
              data={feed[0]}
              onSkip={feed.length > 1 ? () => dispatch(skipfeed()) : undefined}
            />
          )}
        </div>
      )}
    </div>
  );
};

export default Feed;
