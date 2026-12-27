import { combineReducers, configureStore } from "@reduxjs/toolkit";
import userReducer, { removeUser } from "./userSlice";
import feedReducer from "./feedSlice";
import connectionReducer from "./connectionSlice";
import requestReducer from "./RequestSlice";

const rootReducer = combineReducers({
  user: userReducer,
  feed: feedReducer,
  connection: connectionReducer,
  request: requestReducer,
});

// On logout, wipe everything (feed, connections, requests), so the next
// person who logs in on this browser never sees the previous user's data.
const appReducer = (state, action) =>
  rootReducer(action.type === removeUser.type ? undefined : state, action);

const appStore = configureStore({ reducer: appReducer });

export default appStore;
