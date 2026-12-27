import axios from "axios";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removeUser } from "./userSlice";
import base_url from "./config";

/** Logs out on the server, clears all app data, and goes to the login page. */
export const useLogout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  return async () => {
    try {
      await axios.post(base_url + "/logout", {});
    } catch (err) {
      // Even if the server can't be reached, log out on this device.
      console.warn("Logout request failed:", err.message);
    }
    dispatch(removeUser());
    navigate("/login");
  };
};
