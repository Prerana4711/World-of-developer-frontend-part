import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import base_url, { errorMessage } from "./config";
import Avatar from "./Avatar";
import { fullName } from "./constants";
import { timeAgo } from "./time";

const Messages = () => {
  const [conversations, setConversations] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // bump to retry after an error

  // Load now and every 15 seconds, so new messages show up in the list.
  useEffect(() => {
    let cancelled = false;
    const load = () =>
      axios
        .get(base_url + "/chat")
        .then((res) => {
          if (cancelled) return;
          setConversations(res.data);
          setError("");
        })
        .catch((err) => !cancelled && setError(errorMessage(err, "Couldn't load your messages.")));
    load();
    const t = setInterval(() => !document.hidden && load(), 15000);
    return () => {
      cancelled = true;
      clearInterval(t);
    };
  }, [attempt]);

  const load = () => setAttempt((n) => n + 1);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      {error ? (
        <div className="flex flex-col items-center gap-4 my-12 text-center">
          <p className="text-error">{error}</p>
          <button className="btn btn-neutral" onClick={load}>
            Try again
          </button>
        </div>
      ) : !conversations ? (
        <div className="flex justify-center my-16">
          <span className="loading loading-spinner loading-md" />
        </div>
      ) : conversations.length === 0 ? (
        <div className="flex flex-col items-center gap-3 my-12 text-center">
          <p className="text-lg font-medium">No conversations yet.</p>
          <p className="opacity-70">Open one of your connections and send them a message.</p>
          <Link to="/user/connection" className="btn btn-primary">
            Your connections
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {conversations.map(({ user, lastMessage, unread }) => (
            <li key={user._id}>
              <Link
                to={`/messages/${user._id}`}
                className={`flex items-center gap-4 rounded-2xl border p-4 hover:bg-base-300 transition-colors ${
                  unread ? "border-primary/50 bg-base-200" : "border-base-300 bg-base-200"
                }`}
              >
                <Avatar user={user} className="w-12 h-12 rounded-full" />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <p className={`truncate ${unread ? "font-bold" : "font-semibold"}`}>{fullName(user)}</p>
                    <span className="text-xs opacity-60 shrink-0">{timeAgo(lastMessage.createdAt)}</span>
                  </div>
                  <p className={`text-sm truncate ${unread ? "" : "opacity-70"}`}>
                    {lastMessage.fromMe && <span className="opacity-70">You: </span>}
                    {lastMessage.text}
                  </p>
                </div>
                {unread > 0 && <span className="badge badge-secondary badge-sm">{unread}</span>}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Messages;
