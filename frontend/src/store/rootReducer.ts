// src/store/rootReducer.ts
import { combineReducers } from "redux";
import authReducer from "./authSlice";
import themeReducer from "./themeSlice"; // Add more reducers if needed
import chatReducer from "./chatSlice";
import searchReducer from "./searchSlice";

const rootReducer = combineReducers({
  auth: authReducer,
  theme: themeReducer,
  chat: chatReducer,
  search: searchReducer, // ⬅️ Add here
});

export default rootReducer;
