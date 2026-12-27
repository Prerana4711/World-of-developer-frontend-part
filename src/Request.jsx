import axios from "axios";
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import base_url, { errorMessage } from "./config";
import { addRequests, removeRequest } from "./RequestSlice";
import { removeConnections } from "./connectionSlice";
import PersonRow from "./PersonRow";
import { refreshSummary } from "./useSummary";
import { fullName } from "./constants";
import { timeAgo } from "./time";

const Request = () => {
  const dispatch = useDispatch();
  const received = useSelector((store) => store.request);
  const [tab, setTab] = useState("received");
  const [sent, setSent] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = async () => {
    setError("");
    setLoading(true);
    try {
      const [r, s] = await Promise.all([
        axios.get(base_url + "/user/requests/recieved"),
        axios.get(base_url + "/user/requests/sent"),
      ]);
      dispatch(addRequests(r.data));
      setSent(s.data);
    } catch (err) {
      setError(errorMessage(err, "Couldn't load your requests."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const review = async (status, request) => {
    setBusyId(request._id);
    try {
      await axios.post(`${base_url}/request/review/${status}/${request._id}`, {});
      dispatch(removeRequest(request._id));
      if (status === "accepted") {
        dispatch(removeConnections()); // reload the connections list next time
        toast.success(`You're now connected with ${fullName(request.fromuserId)}`);
      }
      refreshSummary();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const withdraw = async (request) => {
    setBusyId(request._id);
    try {
      await axios.delete(`${base_url}/request/${request._id}`);
      setSent((list) => list.filter((r) => r._id !== request._id));
      toast.success("Request withdrawn");
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  const list = tab === "received" ? received : sent;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-4">Requests</h1>

      <div role="tablist" className="tabs tabs-box w-fit mb-6">
        <button
          role="tab"
          aria-selected={tab === "received"}
          className={`tab gap-2 ${tab === "received" ? "tab-active" : ""}`}
          onClick={() => setTab("received")}
        >
          Received
          {received.length > 0 && <span className="badge badge-secondary badge-sm">{received.length}</span>}
        </button>
        <button
          role="tab"
          aria-selected={tab === "sent"}
          className={`tab gap-2 ${tab === "sent" ? "tab-active" : ""}`}
          onClick={() => setTab("sent")}
        >
          Sent
          {sent.length > 0 && <span className="badge badge-ghost badge-sm">{sent.length}</span>}
        </button>
      </div>

      {loading && list.length === 0 ? (
        <div className="flex justify-center my-16">
          <span className="loading loading-spinner loading-md" />
        </div>
      ) : error ? (
        <div className="flex flex-col items-center gap-4 my-12 text-center">
          <p className="text-error">{error}</p>
          <button className="btn btn-neutral" onClick={load}>
            Try again
          </button>
        </div>
      ) : list.length === 0 ? (
        <div className="flex flex-col items-center gap-3 my-12 text-center">
          <p className="text-lg font-medium">
            {tab === "received" ? "No pending requests." : "No requests waiting for an answer."}
          </p>
          <Link to="/" className="btn btn-ghost">
            Discover developers
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {list.map((r) => {
            const person = tab === "received" ? r.fromuserId : r.touserId;
            return (
              <PersonRow
                key={r._id}
                user={person}
                subtitle={`${tab === "received" ? "Sent you a request" : "You sent a request"} ${timeAgo(r.createdAt)}`}
              >
                {tab === "received" ? (
                  <>
                    <button
                      className="btn btn-outline btn-sm"
                      disabled={busyId === r._id}
                      onClick={() => review("rejected", r)}
                    >
                      Decline
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={busyId === r._id}
                      onClick={() => review("accepted", r)}
                    >
                      Accept
                    </button>
                  </>
                ) : (
                  <button className="btn btn-ghost btn-sm" disabled={busyId === r._id} onClick={() => withdraw(r)}>
                    Withdraw
                  </button>
                )}
              </PersonRow>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Request;
