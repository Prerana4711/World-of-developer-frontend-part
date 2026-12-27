import React, { useEffect, useRef, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import base_url, { errorMessage } from "./config";
import Avatar from "./Avatar";
import { fullName } from "./constants";
import { messageTime } from "./time";
import { refreshSummary } from "./useSummary";

const POLL_MS = 4000;

const Chat = () => {
  const { userId } = useParams();
  const [other, setOther] = useState(null);
  const [connected, setConnected] = useState(true);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const bottomRef = useRef(null);
  const lastAt = useRef(null);

  // Add messages we don't have yet, keeping time order.
  const merge = (incoming) => {
    if (!incoming.length) return;
    setMessages((prev) => {
      const ids = new Set(prev.map((m) => m._id));
      const next = [...prev, ...incoming.filter((m) => !ids.has(m._id))];
      lastAt.current = next.length ? next[next.length - 1].createdAt : lastAt.current;
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    setMessages([]);
    setLoaded(false);
    setError("");
    lastAt.current = null;

    const fetchMessages = async (initial) => {
      try {
        const res = await axios.get(`${base_url}/chat/${userId}`, {
          params: !initial && lastAt.current ? { after: lastAt.current } : {},
        });
        if (cancelled) return;
        setOther(res.data.user);
        setConnected(res.data.connected);
        merge(res.data.messages);
        if (initial || res.data.messages.length) refreshSummary();
      } catch (err) {
        if (!cancelled && initial) setError(errorMessage(err, "Couldn't open this chat."));
      } finally {
        if (!cancelled && initial) setLoaded(true);
      }
    };

    fetchMessages(true);
    const timer = setInterval(() => !document.hidden && fetchMessages(false), POLL_MS);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [userId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  const send = async (e) => {
    e?.preventDefault();
    const body = text.trim();
    if (!body || sending) return;
    setSending(true);
    setSendError("");
    try {
      const res = await axios.post(`${base_url}/chat/${userId}`, { text: body });
      merge([res.data]);
      setText("");
    } catch (err) {
      setSendError(errorMessage(err, "Message not sent."));
    } finally {
      setSending(false);
    }
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  };

  if (error) {
    return (
      <div className="flex flex-col items-center gap-4 my-12 px-4 text-center">
        <p className="text-error">{error}</p>
        <Link to="/messages" className="btn btn-ghost">
          Back to messages
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-6 flex flex-col h-[calc(100vh-9rem)] min-h-[28rem]">
      <div className="flex items-center gap-3 pb-4 border-b border-base-300">
        <Link to="/messages" className="btn btn-ghost btn-sm btn-square" aria-label="Back to messages">
          ←
        </Link>
        {other && (
          <Link to={`/user/${other._id}`} className="flex items-center gap-3 min-w-0 group">
            <Avatar user={other} className="w-10 h-10 rounded-full" textClass="text-sm" />
            <div className="min-w-0">
              <p className="font-semibold truncate group-hover:underline">{fullName(other)}</p>
              {other.headline && <p className="text-xs opacity-70 truncate">{other.headline}</p>}
            </div>
          </Link>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4" aria-live="polite">
        {!loaded ? (
          <div className="flex justify-center my-16">
            <span className="loading loading-spinner loading-md" />
          </div>
        ) : messages.length === 0 ? (
          <p className="text-center opacity-60 my-12">
            {connected ? `Say hello to ${other?.first_name || "your connection"} 👋` : "No messages."}
          </p>
        ) : (
          messages.map((m) => (
            <div key={m._id} className={`chat ${m.fromMe ? "chat-end" : "chat-start"}`}>
              <div
                className={`chat-bubble whitespace-pre-wrap break-words ${m.fromMe ? "chat-bubble-primary" : ""}`}
              >
                {m.text}
              </div>
              <div className="chat-footer opacity-50 text-xs mt-0.5">{messageTime(m.createdAt)}</div>
            </div>
          ))
        )}
        <div ref={bottomRef} />
      </div>

      {connected ? (
        <form onSubmit={send} className="pt-3 border-t border-base-300">
          <div className="flex gap-2 items-end">
            <textarea
              className="textarea flex-1 resize-none"
              rows={2}
              maxLength={1000}
              placeholder="Write a message… (Enter to send, Shift+Enter for a new line)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={onKeyDown}
              aria-label="Message"
            />
            <button type="submit" className="btn btn-primary" disabled={!text.trim() || sending}>
              Send
            </button>
          </div>
          {sendError && <p className="text-error text-sm mt-1">{sendError}</p>}
        </form>
      ) : (
        <p className="pt-3 border-t border-base-300 text-center text-sm opacity-70">
          You're no longer connected, so you can't send new messages.
        </p>
      )}
    </div>
  );
};

export default Chat;
