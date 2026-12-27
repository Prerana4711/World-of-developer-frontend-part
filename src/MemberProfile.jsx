import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { toast } from "sonner";
import base_url, { errorMessage } from "./config";
import Avatar from "./Avatar";
import ConfirmDialog from "./ConfirmDialog";
import { fullName } from "./constants";
import { LinkList, MetaLine, SkillList } from "./ProfileDetails";
import { memberSince } from "./time";
import { removeConnections } from "./connectionSlice";
import { removefeed } from "./feedSlice";
import { refreshSummary } from "./useSummary";
import { ChatIcon } from "./Icons";

const MemberProfile = () => {
  const { userId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);

  const load = async () => {
    setError("");
    try {
      const res = await axios.get(`${base_url}/user/profile/${userId}`);
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err, "Couldn't load this profile."));
    }
  };

  useEffect(() => {
    setData(null);
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // Run an action, then reload the profile so the buttons match the new state.
  const act = async (fn, success) => {
    setBusy(true);
    try {
      await fn();
      if (success) toast.success(success);
      await load();
      refreshSummary();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 my-12 px-4 text-center">
        <p className="text-error">{error}</p>
        <button className="btn btn-ghost" onClick={() => navigate(-1)}>
          Go back
        </button>
      </div>
    );
  }
  if (!data) {
    return (
      <div className="flex justify-center my-16">
        <span className="loading loading-spinner loading-md" />
      </div>
    );
  }

  const { user, status, requestId, connectionCount } = data;
  const name = fullName(user);

  const actions = {
    self: (
      <Link to="/profile/view" className="btn btn-primary">
        Edit profile
      </Link>
    ),
    none: (
      <button
        className="btn btn-primary"
        disabled={busy}
        onClick={() =>
          act(async () => {
            await axios.post(`${base_url}/request/send/interested/${user._id}`, {});
            dispatch(removefeed(user._id));
          }, `Request sent to ${name}`)
        }
      >
        Connect
      </button>
    ),
    sent: (
      <>
        <span className="badge badge-ghost self-center">Request sent</span>
        <button
          className="btn btn-ghost"
          disabled={busy}
          onClick={() => act(() => axios.delete(`${base_url}/request/${requestId}`), "Request withdrawn")}
        >
          Withdraw
        </button>
      </>
    ),
    received: (
      <>
        <button
          className="btn btn-outline"
          disabled={busy}
          onClick={() => act(() => axios.post(`${base_url}/request/review/rejected/${requestId}`, {}))}
        >
          Decline
        </button>
        <button
          className="btn btn-primary"
          disabled={busy}
          onClick={() =>
            act(async () => {
              await axios.post(`${base_url}/request/review/accepted/${requestId}`, {});
              dispatch(removeConnections());
            }, `You're now connected with ${name}`)
          }
        >
          Accept request
        </button>
      </>
    ),
    connected: (
      <>
        <Link to={`/messages/${user._id}`} className="btn btn-primary gap-2">
          <ChatIcon /> Message
        </Link>
        <button className="btn btn-ghost" disabled={busy} onClick={() => setConfirmRemove(true)}>
          Remove connection
        </button>
      </>
    ),
    closed: <span className="badge badge-ghost self-center">You've already passed on each other</span>,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <button className="btn btn-ghost btn-sm mb-4" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <article className="rounded-2xl border border-base-300 bg-base-200 overflow-hidden">
        <div className="h-24 bg-linear-to-r from-primary/30 via-secondary/20 to-accent/20" />
        <div className="px-6 pb-6 -mt-12 flex flex-col items-center text-center gap-3">
          <Avatar
            user={user}
            className="w-28 h-28 rounded-full ring-4 ring-base-200"
            textClass="text-3xl"
          />
          <div>
            <h1 className="text-2xl font-bold">
              {name}
              {user.isDemo && <span className="badge badge-neutral badge-sm ml-2 align-middle">Sample profile</span>}
            </h1>
            {user.headline && <p className="text-primary font-medium mt-1">{user.headline}</p>}
          </div>
          <MetaLine user={user} />
          <p className="text-sm opacity-60">
            {connectionCount} {connectionCount === 1 ? "connection" : "connections"} · {memberSince(user.createdAt)}
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-2">{actions[status]}</div>
        </div>

        {(user.bio || user.skills?.length > 0 || Object.values(user.links || {}).some(Boolean)) && (
          <div className="border-t border-base-300 px-6 py-6 flex flex-col gap-6">
            {user.bio && (
              <section>
                <h2 className="text-sm font-semibold uppercase tracking-wide opacity-60 mb-2">About</h2>
                <p className="whitespace-pre-line">{user.bio}</p>
              </section>
            )}
            {user.skills?.length > 0 && (
              <section>
                <h2 className="text-sm font-semibold uppercase tracking-wide opacity-60 mb-2">Skills</h2>
                <SkillList skills={user.skills} align="start" />
              </section>
            )}
            <LinkList links={user.links} align="start" className="-ml-3" />
          </div>
        )}
      </article>

      <ConfirmDialog
        open={confirmRemove}
        title={`Remove ${name}?`}
        confirmLabel="Remove"
        danger
        busy={busy}
        onCancel={() => setConfirmRemove(false)}
        onConfirm={() =>
          act(async () => {
            await axios.delete(`${base_url}/user/connection/${user._id}`);
            dispatch(removeConnections());
            setConfirmRemove(false);
          }, "Connection removed")
        }
      >
        You'll no longer be connected or able to message each other. Your past messages are kept.
      </ConfirmDialog>
    </div>
  );
};

export default MemberProfile;
