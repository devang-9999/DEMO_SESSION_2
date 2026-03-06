import { combineReducers } from "@reduxjs/toolkit";
import authReducer from "@/features/auth/authSlice";
import messageReducer from "@/features/message/messageSlice";

const rootReducer = combineReducers({
  authenticator: authReducer,
  messenger: messageReducer,
});

export default rootReducer;
