import React from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { Provider, useSelector } from "react-redux";
import appStore from "./appstore";
import Body from "./Body";
import Landing from "./Landing";
import Login from "./Login";
import Profile from "./Profile";
import Feed from "./Feed";
import Connections from "./Connections";
import Request from "./Request";
import MemberProfile from "./MemberProfile";
import Messages from "./Messages";
import Chat from "./Chat";
import Settings from "./Settings";

// "/" is the landing page for visitors and the feed for members.
const Home = () => {
  const user = useSelector((store) => store.user);
  return user ? <Feed /> : <Landing />;
};

// Pages that need a login send visitors to the login page, then back here.
const RequireUser = ({ children }) => {
  const user = useSelector((store) => store.user);
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return children;
};

const member = (element) => <RequireUser>{element}</RequireUser>;

const App = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Provider store={appStore}>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Body />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="profile/view" element={member(<Profile />)} />
              <Route path="user/connection" element={member(<Connections />)} />
              <Route path="user/requests/recieved" element={member(<Request />)} />
              <Route path="user/:userId" element={member(<MemberProfile />)} />
              <Route path="messages" element={member(<Messages />)} />
              <Route path="messages/:userId" element={member(<Chat />)} />
              <Route path="settings" element={member(<Settings />)} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </Provider>
    </div>
  );
};

export default App;
