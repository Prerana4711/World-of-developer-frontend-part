import axios from "axios";
import React, { useState } from "react";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import base_url, { errorMessage } from "./config";
import { removefeed } from "./feedSlice";
import Avatar from "./Avatar";
import { fullName } from "./constants";
import { LinkList, MetaLine, SkillList } from "./ProfileDetails";

/**
 * A developer's card. In the feed it has Ignore / Interested (and Skip, if onSkip is given);
 * with flag={true} it's a read-only preview (used on the Edit profile page).
 */
const UserCard = ({ data, flag, photoSrc, onSkip }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const sendRequest = async (status) => {
    setBusy(true);
    setError("");
    try {
      await axios.post(`${base_url}/request/send/${status}/${data._id}`, {});
      dispatch(removefeed(data._id));
    } catch (err) {
      // Already handled earlier (e.g. from another tab): just move on.
      if (err.response?.status === 409) dispatch(removefeed(data._id));
      else setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <article className="card bg-base-200 border border-base-300 w-full max-w-sm rounded-2xl shadow-sm">
      <figure className="relative p-6 pb-0">
        <Avatar
          user={data}
          src={photoSrc}
          className="w-full aspect-square rounded-2xl"
          textClass="text-7xl"
        />
        {data?.isDemo && (
          <span className="badge badge-neutral badge-sm absolute top-8 left-8">Sample profile</span>
        )}
      </figure>
      <div className="card-body items-center text-center gap-3">
        <div>
          <h2 className="card-title justify-center text-xl">{fullName(data)}</h2>
          {data?.headline && <p className="text-primary font-medium mt-0.5">{data.headline}</p>}
        </div>
        <MetaLine user={data} />
        {data?.bio && <p className="opacity-90">{data.bio}</p>}
        <SkillList skills={data?.skills} />
        <LinkList links={data?.links} />

        {error && <p className="text-error text-sm">{error}</p>}

        {!flag && (
          <>
            <div className="card-actions justify-center mt-1 w-full">
              <button
                className="btn btn-outline flex-1"
                disabled={busy}
                onClick={() => sendRequest("ignored")}
              >
                Ignore
              </button>
              <button
                className="btn btn-primary flex-1"
                disabled={busy}
                onClick={() => sendRequest("interested")}
              >
                Interested
              </button>
            </div>
            <div className="flex items-center gap-3 text-sm">
              {onSkip && (
                <>
                  <button
                    type="button"
                    className="link link-hover opacity-75"
                    disabled={busy}
                    onClick={onSkip}
                    title="Decide later: they move to the back of the queue"
                  >
                    Skip for now
                  </button>
                  <span className="opacity-40" aria-hidden="true">·</span>
                </>
              )}
              <Link to={`/user/${data._id}`} className="link link-hover opacity-75">
                View full profile
              </Link>
            </div>
          </>
        )}
      </div>
    </article>
  );
};

export default UserCard;
