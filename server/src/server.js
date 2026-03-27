import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import http from "http";
import { Server } from "socket.io";
import prisma from "../PrismaClient.js";

import userRoutes from "./routers/user.route.js";
import groupRoutes from "./routers/group.route.js";
import messageRoutes from "./routers/message.route.js";

const app = express();
const server = http.createServer(app);

/** ---------------- SOCKET.IO ---------------- **/
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    credentials: true,
  },
});

// make io accessible everywhere (controllers)
export { io };

io.on("connection", (socket) => {
  console.log("🟢 User connected:", socket.id);

  /** -------- JOIN GROUP -------- **/
  socket.on("joinGroup", (groupId) => {
    socket.join(groupId);
    console.log(`User ${socket.id} joined group ${groupId}`);
  });

  /** -------- LEAVE GROUP (IMPORTANT FIX) -------- **/
  socket.on("leaveGroup", (groupId) => {
    socket.leave(groupId);
    console.log(`User ${socket.id} left group ${groupId}`);
  });

  /** -------- OPTIONAL: typing indicator -------- **/
  socket.on("typing", ({ groupId, user }) => {
    socket.to(groupId).emit("typing", user);
  });

  socket.on("stopTyping", ({ groupId }) => {
    socket.to(groupId).emit("stopTyping");
  });

  /** -------- DISCONNECT -------- **/
  socket.on("disconnect", () => {
    console.log("🔴 User disconnected:", socket.id);
  });
});

/** ---------------- MIDDLEWARES ---------------- **/
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(cookieParser());

/** ---------------- ROUTES ---------------- **/
app.use("/api/users", userRoutes);
app.use("/api/groups", groupRoutes);
app.use("/api/messages", messageRoutes);

/** ---------------- START SERVER ---------------- **/
server.listen(4000, () => {
  console.log("🚀 Server running on port 4000");
});