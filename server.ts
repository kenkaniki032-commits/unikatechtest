import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  const PORT = 3000;

  // In-memory store for active chats
  // In a real app, use a database
  const activeChats = new Map();

  io.on("connection", (socket) => {
    console.log("A user connected:", socket.id);

    socket.on("join-chat", (userData) => {
      // userData: { name, email, whatsapp }
      const chatId = socket.id;
      activeChats.set(chatId, {
        id: chatId,
        user: userData,
        messages: [],
        status: 'active',
        lastMessageAt: new Date()
      });
      
      // Notify admins about new chat
      io.emit("new-chat-request", { chatId, user: userData });
      console.log("User joined chat:", userData);
    });

    socket.on("send-message", (data) => {
      // data: { chatId, text, sender: 'user' | 'admin' }
      const { chatId, text, sender } = data;
      const chat = activeChats.get(chatId);
      
      if (chat) {
        const message = {
          id: Date.now().toString(),
          text,
          sender,
          timestamp: new Date()
        };
        chat.messages.push(message);
        chat.lastMessageAt = new Date();
        
        // Broadcast to both user and admin
        io.to(chatId).emit("receive-message", message);
        // Also emit to all admins to update their lists
        io.emit("chat-updated", { chatId, message });
      }
    });

    socket.on("admin-join", (chatId) => {
      socket.join(chatId);
      const chat = activeChats.get(chatId);
      if (chat) {
        socket.emit("chat-history", chat.messages);
      }
    });

    socket.on("get-all-chats", () => {
      socket.emit("all-chats", Array.from(activeChats.values()));
    });

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.id);
      // We keep the chat in memory for a while or mark as inactive
    });
  });

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  app.get("/api/chats", (req, res) => {
    res.json(Array.from(activeChats.values()));
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
