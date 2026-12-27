import React from "react";
import { useSelector } from "react-redux";
import { Link, NavLink } from "react-router-dom";
import { useLogout } from "./useLogout";
import { useSummary } from "./useSummary";
import Avatar from "./Avatar";
import { fullName } from "./constants";

const Count = ({ n, label }) =>
  n > 0 ? (
    <span className="badge badge-secondary badge-sm" aria-label={`${n} ${label}`}>
      {n > 99 ? "99+" : n}
    </span>
  ) : null;

const navClass = ({ isActive }) => `btn btn-ghost btn-sm gap-2 ${isActive ? "btn-active" : ""}`;

const Navbar = () => {
  const user = useSelector((store) => store.user);
  const logout = useLogout();
  const { pendingRequests, unreadMessages } = useSummary(Boolean(user));

  // Close the open dropdown after picking an item.
  const closeMenu = () => document.activeElement?.blur();

  const links = [
    { to: "/", label: "Discover", end: true },
    { to: "/user/connection", label: "Connections" },
    { to: "/user/requests/recieved", label: "Requests", count: pendingRequests, countLabel: "pending requests" },
    { to: "/messages", label: "Messages", count: unreadMessages, countLabel: "unread messages" },
  ];

  return (
    <header className="navbar bg-base-300 border-b border-base-content/10 px-3 sm:px-6 gap-2">
      <div className="flex-1">
        <Link className="btn btn-ghost text-lg font-bold px-2" to="/">
          👩🏻‍💻 DeveloperWorld
        </Link>
      </div>

      {user ? (
        <>
          <nav className="hidden lg:flex items-center gap-1" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={navClass}>
                {l.label}
                <Count n={l.count} label={l.countLabel} />
              </NavLink>
            ))}
          </nav>

          <div className="dropdown dropdown-end">
            <div
              tabIndex={0}
              role="button"
              aria-label="Open menu"
              className="btn btn-ghost btn-circle avatar indicator"
            >
              {pendingRequests + unreadMessages > 0 && (
                <span className="indicator-item badge badge-secondary badge-xs lg:hidden" />
              )}
              <Avatar user={user} className="w-9 h-9 rounded-full" textClass="text-xs" />
            </div>
            <ul
              tabIndex={-1}
              className="menu dropdown-content bg-base-200 rounded-box z-20 mt-3 w-56 p-2 shadow-lg border border-base-300"
              onClick={closeMenu}
            >
              <li className="menu-title truncate">{fullName(user)}</li>
              {links.map((l) => (
                <li key={l.to} className="lg:hidden">
                  <Link to={l.to} className="justify-between">
                    {l.label}
                    <Count n={l.count} label={l.countLabel} />
                  </Link>
                </li>
              ))}
              <li>
                <Link to="/profile/view">Edit profile</Link>
              </li>
              <li>
                <Link to={`/user/${user._id}`}>My public profile</Link>
              </li>
              <li>
                <Link to="/settings">Settings</Link>
              </li>
              <li>
                <button onClick={logout}>Log out</button>
              </li>
            </ul>
          </div>
        </>
      ) : (
        <div className="flex gap-2">
          <Link to="/login" state={{ mode: "login" }} className="btn btn-ghost btn-sm">
            Log in
          </Link>
          <Link to="/login" state={{ mode: "signup" }} className="btn btn-primary btn-sm">
            Sign up
          </Link>
        </div>
      )}
    </header>
  );
};

export default Navbar;
