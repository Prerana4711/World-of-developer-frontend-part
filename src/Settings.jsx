import React, { useState } from "react";
import axios from "axios";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import validator from "./validators";
import base_url, { errorMessage } from "./config";
import { removeUser } from "./userSlice";
import ConfirmDialog from "./ConfirmDialog";

const Settings = () => {
  const user = useSelector((store) => store.user);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isDemo = Boolean(user?.isDemo);

  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [repeat, setRepeat] = useState("");
  const [pwError, setPwError] = useState("");
  const [pwBusy, setPwBusy] = useState(false);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);

  const changePassword = async (e) => {
    e.preventDefault();
    setPwError("");
    if (!current || !next) return setPwError("Fill in both passwords");
    if (!validator.isStrongPassword(next)) {
      return setPwError("New password needs 8+ characters with an uppercase letter, a lowercase letter, a number and a symbol");
    }
    if (next !== repeat) return setPwError("The new passwords don't match");
    setPwBusy(true);
    try {
      await axios.patch(base_url + "/profile/password", { currentPassword: current, newPassword: next });
      setCurrent("");
      setNext("");
      setRepeat("");
      toast.success("Password changed");
    } catch (err) {
      setPwError(errorMessage(err, "Couldn't change the password"));
    } finally {
      setPwBusy(false);
    }
  };

  const deleteAccount = async () => {
    setDeleteError("");
    if (!deletePassword) return setDeleteError("Enter your password to confirm");
    setDeleteBusy(true);
    try {
      await axios.delete(base_url + "/profile", { data: { password: deletePassword } });
      dispatch(removeUser());
      toast.success("Your account was deleted");
      navigate("/", { replace: true });
    } catch (err) {
      setDeleteError(errorMessage(err, "Couldn't delete the account"));
    } finally {
      setDeleteBusy(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8 flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="opacity-70 text-sm">Signed in as {user?.email}</p>
      </div>

      {isDemo && (
        <div role="status" className="alert alert-warning alert-soft">
          <span>You're using the shared demo account, so password and account changes are turned off.</span>
        </div>
      )}

      <section className="rounded-2xl border border-base-300 bg-base-200 p-5">
        <h2 className="font-semibold mb-4">Change password</h2>
        <form onSubmit={changePassword} noValidate className="flex flex-col gap-3 max-w-sm">
          <label className="label text-sm" htmlFor="s-current">Current password</label>
          <input id="s-current" type="password" autoComplete="current-password" className="input w-full"
            value={current} onChange={(e) => setCurrent(e.target.value)} disabled={isDemo} />
          <label className="label text-sm" htmlFor="s-new">New password</label>
          <input id="s-new" type="password" autoComplete="new-password" className="input w-full"
            value={next} onChange={(e) => setNext(e.target.value)} disabled={isDemo} />
          <label className="label text-sm" htmlFor="s-repeat">Repeat new password</label>
          <input id="s-repeat" type="password" autoComplete="new-password" className="input w-full"
            value={repeat} onChange={(e) => setRepeat(e.target.value)} disabled={isDemo} />
          {pwError && <p className="text-error text-sm" role="alert">{pwError}</p>}
          <button type="submit" className="btn btn-primary w-fit" disabled={isDemo || pwBusy}>
            {pwBusy ? "Saving…" : "Change password"}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-error/40 bg-base-200 p-5">
        <h2 className="font-semibold text-error">Delete account</h2>
        <p className="opacity-80 mt-1 mb-4 text-sm">
          This permanently deletes your profile, photo, connections, requests and messages. It can't be undone.
        </p>
        <button className="btn btn-error btn-outline" disabled={isDemo} onClick={() => setDeleteOpen(true)}>
          Delete my account
        </button>
      </section>

      <ConfirmDialog
        open={deleteOpen}
        title="Delete your account?"
        confirmLabel="Delete forever"
        danger
        busy={deleteBusy}
        onCancel={() => {
          setDeleteOpen(false);
          setDeletePassword("");
          setDeleteError("");
        }}
        onConfirm={deleteAccount}
      >
        <p className="mb-3">Everything is removed for good. Enter your password to confirm.</p>
        <input
          type="password"
          autoComplete="current-password"
          className="input w-full"
          placeholder="Password"
          aria-label="Password"
          value={deletePassword}
          onChange={(e) => setDeletePassword(e.target.value)}
        />
        {deleteError && <p className="text-error text-sm mt-2" role="alert">{deleteError}</p>}
      </ConfirmDialog>
    </div>
  );
};

export default Settings;
