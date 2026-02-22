// src/store/index.ts
import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage/session"; // Using sessionStorage here
import rootReducer from "./rootReducer"; // Import your combined rootReducer

const persistConfig = {
  key: "root", // The key to store the persisted state
  storage, // Use sessionStorage
  whitelist: ["auth", "chat", "search"], // Persist these reducers
  blacklist: ["theme"], // Do not persist the theme reducer
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer, // Use the persistedReducer here
});

export const persistor = persistStore(store); // Used for rehydration
export type RootState = ReturnType<typeof store.getState>;
