import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

interface ChatState {
  history: ChatMessage[];
}

const initialState: ChatState = {
  history: [],
};

const chatSlice = createSlice({
  name: "chat",
  initialState,
  reducers: {
    addMessage: (state, action: PayloadAction<ChatMessage>) => {
      state.history.push(action.payload);
    },
    clearChat: (state) => {
      state.history = [];
    },
  },
});

export const { addMessage, clearChat } = chatSlice.actions;
export default chatSlice.reducer;
