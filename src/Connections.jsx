import React, { useEffect, useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import base_url, { errorMessage } from "./config";
import { addConnections } from "./connectionSlice";
import PersonRow from "./PersonRow";
import { ChatIcon } from "./Icons";

const Connections = () => {
  const dispatch = useDispatch();
  const connections = useSelector((store) => store.connection);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");

  const getConnections = async () => {
    setError("");
    setLoading(true);
    try {
      // Always refresh: someone may have accepted a request since last time.
      const res = await axios.get(base_url + "/user/connection");
      dispatch(addConnections(res.data));
    } catch (err) {
      setError(errorMessage(err, "Couldn't load your connections."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getConnections();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const q = query.trim().toLowerCase();
  const shown = (connections || []).filter(
    (c) =>
      !q ||
      `${c.first_name} ${c.last_name}`.toLowerCase().includes(q) ||
      (c.headline || "").toLowerCase().includes(q) ||
      (c.skills || []).some((s) => s.toLowerCase().includes(q)),
  );

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
        <div>
          <h1 className="text-2xl font-bold">Connections</h1>
          {connections && <p className="opacity-70 text-sm">{connections.length} in your network</p>}
        </div>
        {connections?.length > 3 && (
          <input
            type="search"
            className="input input-sm w-full sm:w-64"
            placeholder="Search name, headline or skill"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        )}
      </div>

      {loading && !connections ? (
        <div className="flex justify-center my-16">
          <span className="loading loading-spinner loading-md" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-4 my-12 text-center">
          <p className="text-error">{error}</p>
          <button className="btn btn-neutral" onClick={getConnections}>
            Try again
          </button>
        </div>
      ) : !connections || connections.length === 0 ? (
        <div className="flex flex-col items-center gap-3 my-12 text-center">
          <p className="text-lg font-medium">No connections yet.</p>
          <p className="opacity-70">Mark developers as Interested in Discover. When they accept, they show up here.</p>
          <Link to="/" className="btn btn-primary">
            Discover developers
          </Link>
        </div>
      ) : shown.length === 0 ? (
        <p className="text-center opacity-70 my-12">No connections match “{query}”.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((c) => (
            <PersonRow key={c._id} user={c}>
              <Link to={`/messages/${c._id}`} className="btn btn-primary btn-sm gap-1">
                <ChatIcon /> Message
              </Link>
              <Link to={`/user/${c._id}`} className="btn btn-ghost btn-sm">
                Profile
              </Link>
            </PersonRow>
          ))}
        </ul>
      )}
    </div>
  );
};

export default Connections;
