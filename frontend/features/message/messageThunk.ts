/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/api";

export const fetchMessagesThunk = createAsyncThunk(
  "messages/fetchMessages",
  async (roomId: string, { rejectWithValue }) => {
    try {
      const res = await api.get(`/messages/${roomId}`);
      return res.data;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.message || "Failed");
    }
  }
);