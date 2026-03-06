/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef, useState } from "react";
import "./chat.css";

import { Avatar, Button } from "@mui/material";

import { getSocket } from "@/lib/socket";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { addMessage, clearMessages, setMessages } from "@/features/message/messageSlice";
import { fetchUsers } from "@/features/auth/authThunks";

type User = {
  id: string;
  username: string;
  profilePic?: string | null;
  isOnline?: boolean;
};

export default function ChatPage() {
  const dispatch = useAppDispatch();

  const currentUser = useAppSelector(
    (state) => state.authenticator.currentUser,
  );

  const messages = useAppSelector((state) => state.messenger.messages);

  const [users, setUsers] = useState<User[]>([]);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messageText, setMessageText] = useState("");
  const [typingUser, setTypingUser] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const me = currentUser?.userid;
  const targetUser = selectedUser?.id;

  const roomId = me && targetUser ? [me, targetUser].sort().join("_") : null;


  useEffect(() => {
    if (!currentUser) return;

    dispatch(fetchUsers({ page: 1, limit: 50 }))
      .unwrap()
      .then((res: any) => {
        setUsers(
          res.data
            .filter((u: any) => u.userid !== currentUser.userid)
            .map((u: any) => ({
              id: u.userid,
              username: u.username,
              isOnline: u.isOnline,
            })),
        );
      });
  }, [currentUser]);

  /* socket connect */

  useEffect(() => {
    if (!me) return;

    const socket = getSocket();

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, [me]);

  /* online status */

  useEffect(() => {
    const socket = getSocket();

    socket.on("userOnline", ({ userId }: any) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isOnline: true } : u)),
      );
    });

    socket.on("userOffline", ({ userId }: any) => {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isOnline: false } : u)),
      );
    });

    return () => {
      socket.off("userOnline");
      socket.off("userOffline");
    };
  }, []);

  /* fetch messages */

  useEffect(() => {
    if (!roomId) return;

    const socket = getSocket();

    dispatch(clearMessages());

    socket.emit("joinRoom", roomId);
    socket.emit("fetchMessages", roomId);

    socket.on("getMessages", (msgs: any[]) => dispatch(setMessages(msgs)));

    socket.on("newMessage", (msg: any) => dispatch(addMessage(msg)));

    return () => {
      socket.emit("leaveRoom", roomId);
      socket.off("getMessages");
      socket.off("newMessage");
    };
  }, [roomId]);

  /* typing */

  useEffect(() => {
    const socket = getSocket();

    socket.on("userTyping", () => {
      setTypingUser(true);

      setTimeout(() => {
        setTypingUser(false);
      }, 1500);
    });

    return () => {
      socket.off("userTyping");
    };
  }, []);

  /* auto scroll */

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  /* send message */

  const sendMessage = () => {
    if (!messageText.trim() || !roomId) return;

    getSocket().emit("sendMessage", {
      roomId,
      text: messageText,
      receiverId: targetUser,
    });

    setMessageText("");
  };

  return (
    <div className="dashboard-chat">
      <div className="sidebar">
        <div className="sidebar-header">Users</div>

        <div className="user-list">
          {users.map((user) => (
            <div
              key={user.id}
              className={`user-item ${
                selectedUser?.id === user.id ? "active" : ""
              }`}
              onClick={() => setSelectedUser(user)}
            >
              <Avatar>{user.username[0]}</Avatar>

              <div style={{ flex: 1 }}>{user.username}</div>

              {user.isOnline && <div className="online-dot" />}
            </div>
          ))}
        </div>
      </div>

      <div className="chat-container">
        <div className="chat-header">
          {selectedUser ? selectedUser.username : "Select a user"}
        </div>

        <div className="chat-messages">
          {messages.map((msg: any) => {
            const isMe = msg.senderId === me;

            return (
              <div key={msg.id} className={`message ${isMe ? "me" : "other"}`}>
                {msg.message}

                <div className="msg-time">
                  {new Date(msg.createdAt).toLocaleTimeString([], {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </div>
              </div>
            );
          })}

          {typingUser && <div className="typing">Typing...</div>}

          <div ref={messagesEndRef} />
        </div>

        {selectedUser && (
          <div className="chat-input">
            <input
              value={messageText}
              placeholder="Type message..."
              onChange={(e) => {
                setMessageText(e.target.value);
                getSocket().emit("typing", { roomId });
              }}
              onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            />

            <Button variant="contained" onClick={sendMessage}>
              Send
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
