// searchSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface SearchState {
  history: string[];
}

const initialState: SearchState = {
  history: [],
};

const searchSlice = createSlice({
  name: "search",
  initialState,
  reducers: {
    addSearchTerm: (state, action: PayloadAction<string>) => {
      const term = action.payload.trim();
      if (term && !state.history.includes(term)) {
        state.history = [term, ...state.history].slice(0, 5); // Keep the most recent 5 search terms
      }
    },
    clearSearchHistory: (state) => {
      state.history = [];
    },
  },
});

export const { addSearchTerm, clearSearchHistory } = searchSlice.actions;
export default searchSlice.reducer;
