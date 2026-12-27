import { useEffect, useState } from "react";
import axios from "axios";
import { useLocation } from "react-router-dom";
import base_url from "./config";

const EVENT = "summary:refresh";
const EMPTY = { pendingRequests: 0, unreadMessages: 0 };

/** Ask the navbar to re-check its badge counts (after accepting a request, etc.). */
export const refreshSummary = () => window.dispatchEvent(new Event(EVENT));

/**
 * Pending-request and unread-message counts for the navbar. Refreshes on
 * every page change, when asked, and every 30 seconds while the tab is open.
 */
export const useSummary = (enabled) => {
  const location = useLocation();
  const [summary, setSummary] = useState(EMPTY);

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    const load = () => {
      if (document.hidden) return;
      axios
        .get(base_url + "/user/summary")
        .then((res) => !cancelled && setSummary(res.data))
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener(EVENT, load);
    document.addEventListener("visibilitychange", load);
    return () => {
      cancelled = true;
      clearInterval(timer);
      window.removeEventListener(EVENT, load);
      document.removeEventListener("visibilitychange", load);
    };
  }, [enabled, location.pathname]);

  // Logged out: no badges (and none left over from the last user).
  return enabled ? summary : EMPTY;
};
