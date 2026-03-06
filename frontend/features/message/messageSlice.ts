import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { MessageState, Message } from "./messageTypes";
import { fetchMessagesThunk } from "./messageThunk";

const initialState: MessageState = {
  messages: [],
  loading: false,
  error: null,
};

const messageSlice = createSlice({
  name: "messages",
  initialState,

  reducers: {

    setMessages(state, action: PayloadAction<Message[]>) {
      state.messages = action.payload;
    },

    addMessage(state, action: PayloadAction<Message>) {
      state.messages.push(action.payload);
    },

    clearMessages(state) {
      state.messages = [];
    },

  },

  extraReducers: (builder) => {
    builder

      .addCase(fetchMessagesThunk.pending, (state) => {
        state.loading = true;
      })

      .addCase(fetchMessagesThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.messages = action.payload;
      })

      .addCase(fetchMessagesThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

  },
});

export const { setMessages, addMessage, clearMessages } = messageSlice.actions;

export default messageSlice.reducer;