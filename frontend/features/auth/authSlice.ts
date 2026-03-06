import { createSlice } from "@reduxjs/toolkit";
import {
  loginThunk,
  signupThunk,
  fetchUsers,
  fetchCurrentUser,
} from "./authThunks";
import { deleteCookie } from "cookies-next";
import { AuthState } from "./authTypes";

const initialState: AuthState = {
  userId: null,
  token: null,
  currentUser: null,
  users: [],

  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,

  reducers: {
    logout(state) {
      state.userId = null;
      state.token = null;

      deleteCookie("token");
    },
  },

  extraReducers: (builder) => {
    builder

      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
      })

      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.access_token;
        state.userId = action.payload.userId;
      })

      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      .addCase(signupThunk.pending, (state) => {
        state.loading = true;
      })

      .addCase(signupThunk.fulfilled, (state) => {
        state.loading = false;
      })

      .addCase(signupThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })
      .addCase(fetchUsers.fulfilled, (state, action) => {
        state.users = action.payload.data;
      })

      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.currentUser = action.payload;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
