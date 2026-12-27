import { createSlice } from "@reduxjs/toolkit";

const feedSlice = createSlice({
  name: "feed",
  initialState: null,
  reducers: {
    addfeed: (state, action) => action.payload,
    // Ignore / Interested / Connect: this person leaves the feed for good.
    removefeed: (state, action) => {
      if (!state) return state;
      return state.filter((r) => r._id !== action.payload);
    },
    // Skip: move the first person to the back of the queue, undecided.
    skipfeed: (state) => {
      if (!state || state.length < 2) return state;
      const [first, ...rest] = state;
      return [...rest, first];
    },
  },
});

export default feedSlice.reducer;
export const { addfeed, removefeed, skipfeed } = feedSlice.actions;
