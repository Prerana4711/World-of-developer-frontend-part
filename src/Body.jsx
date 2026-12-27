import React, { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { Toaster } from "sonner";
import Navbar from "./Navbar";
import Footer from "./Footer";
import { addUser } from "./userSlice";
import base_url, { errorMessage } from "./config";

const Body = () => {
  const dispatch = useDispatch();
  const user = useSelector((store) => store.user);
  // Wait until we know whether the visitor is logged in before showing a page.
  const [checking, setChecking] = useState(!user);
  const [serverError, setServerError] = useState("");

  const checkSession = async () => {
    setServerError("");
    setChecking(true);
    try {
      const res = await axios.get(base_url + "/profile/view");
      dispatch(addUser(res.data));
    } catch (err) {
      // 401 just means "not logged in": the routes show the landing or login page.
      if (err.response?.status !== 401) setServerError(errorMessage(err));
    } finally {
      setChecking(false);
    }
  };

  useEffect(() => {
    if (!user) checkSession();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Toaster position="top-center" richColors closeButton />
      <Navbar />
      <main className="flex-1 w-full">
        {checking ? (
          <div className="flex justify-center my-16">
            <span className="loading loading-spinner loading-md" aria-label="Loading" />
          </div>
        ) : serverError ? (
          <div className="flex flex-col items-center gap-4 my-12 px-4 text-center">
            <p className="text-error">{serverError}</p>
            <button className="btn btn-neutral" onClick={checkSession}>
              Try again
            </button>
          </div>
        ) : (
          <Outlet />
        )}
      </main>
      <Footer />
    </>
  );
};

export default Body;
