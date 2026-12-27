import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { addUser, removeUser } from "./userSlice";
import base_url, { errorMessage } from "./config";

/** Logs into the shared demo account (reset to a fresh state each time). */
export const useDemoLogin = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const start = async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.post(base_url + "/demo-login", {});
      dispatch(removeUser()); // clear anything cached from a previous user
      dispatch(addUser(res.data));
      navigate("/");
    } catch (err) {
      setError(errorMessage(err, "The demo isn't available right now."));
    } finally {
      setLoading(false);
    }
  };

  return { start, loading, error };
};
