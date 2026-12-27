import React, { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import base_url, { errorMessage } from "./config";
import { removefeed } from "./feedSlice";
import Avatar from "./Avatar";
import { experienceLabel, fullName } from "./constants";

const Tile = ({ user }) => {
  const dispatch = useDispatch();
  const [busy, setBusy] = useState(false);
  const meta = [experienceLabel(user.experience), user.location].filter(Boolean).join(" · ");
  const skills = user.skills || [];

  const connect = async () => {
    setBusy(true);
    try {
      await axios.post(`${base_url}/request/send/interested/${user._id}`, {});
      toast.success(`Request sent to ${fullName(user)}`);
      dispatch(removefeed(user._id));
    } catch (err) {
      if (err.response?.status === 409) dispatch(removefeed(user._id));
      else toast.error(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <li className="rounded-2xl border border-base-300 bg-base-200 p-5 flex flex-col items-center text-center gap-2">
      <Link to={`/user/${user._id}`} className="flex flex-col items-center gap-2 group">
        <Avatar user={user} className="w-20 h-20 rounded-full" textClass="text-2xl" />
        <p className="font-semibold group-hover:underline">{fullName(user)}</p>
      </Link>
      {user.isDemo && <span className="badge badge-neutral badge-xs">Sample profile</span>}
      {user.headline && <p className="text-sm text-primary line-clamp-2">{user.headline}</p>}
      {meta && <p className="text-xs opacity-70">{meta}</p>}
      {skills.length > 0 && (
        <ul className="flex flex-wrap justify-center gap-1" aria-label="Skills">
          {skills.slice(0, 4).map((s) => (
            <li key={s} className="badge badge-outline badge-sm">
              {s}
            </li>
          ))}
          {skills.length > 4 && <li className="badge badge-ghost badge-sm">+{skills.length - 4}</li>}
        </ul>
      )}
      <div className="flex gap-2 mt-auto pt-2 w-full">
        <Link to={`/user/${user._id}`} className="btn btn-ghost btn-sm flex-1">
          Profile
        </Link>
        <button className="btn btn-primary btn-sm flex-1" disabled={busy} onClick={connect}>
          Connect
        </button>
      </div>
    </li>
  );
};

/** Everyone in the current feed at once, as a grid of compact cards. */
const BrowseGrid = ({ users }) => (
  <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 w-full">
    {users.map((u) => (
      <Tile key={u._id} user={u} />
    ))}
  </ul>
);

export default BrowseGrid;
