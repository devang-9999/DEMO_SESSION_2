/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import Navbar from "@/components/Navbar/Navbar";
import { useSelector } from "react-redux";

export default function Home() {
const token = useSelector((state: any) => state.auth.token);

  const logout = () => {
    localStorage.removeItem("token");
  };

  return (
    <>
      <Navbar token={token} logout={logout} />
    </>
  );
}
