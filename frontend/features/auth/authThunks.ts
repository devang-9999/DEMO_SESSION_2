/* eslint-disable @typescript-eslint/no-explicit-any */
import { createAsyncThunk } from "@reduxjs/toolkit";
import { api } from "@/lib/api";
import { LoginPayload, SignupPayload } from "./authTypes";
import { setCookie } from "cookies-next";

export const signupThunk = createAsyncThunk(
  "auth/signup",
  async (data: SignupPayload, thunkAPI) => {
    try {
      const response = await api.post("/auth/signup", data);
      return response.data;
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data || "Signup failed");
    }
  },
);

export const loginThunk = createAsyncThunk(
  "auth/login",
  async (data: LoginPayload, thunkAPI) => {
    try {
      const response = await api.post("/auth/login", data);
      const { access_token, userId } = response.data;
      setCookie("token", access_token, {
        maxAge: 60 * 60 * 24,
      });

      return {
        access_token,
        userId,
      };
    } catch (error: any) {
      return thunkAPI.rejectWithValue(error.response?.data || "Login failed");
    }
  },
);


export const fetchUsers = createAsyncThunk(
  "auth/fetchUsers",
  async ({ page, limit }: { page: number; limit: number }) => {
    const res = await api.get(`/users?page=${page}&limit=${limit}`);
    return res.data;
  }
);


export const fetchCurrentUser = createAsyncThunk(
  "auth/fetchCurrentUser",
  async (userid: string) => {
    const res = await api.get(`/users/${userid}`);
    return res.data;
  }
);