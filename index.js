
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { Server } from 'socket.io';
import http from 'http';

import Message from './models/Message.model.js';
import authRoutes from './routes/Auth.routes.js';
import messageRoutes from './routes/Message.routes.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());



// ✅ HTTP server banaya (socket ke liye)
const server = http.createServer(app);

// ✅ Socket.io setup
const io = new Server(server, {
    cors: {
        origin: "http://localhost:5173", // sirf port tak rakhna, /chatPage mat likh
        methods: ["GET", "POST"],
    }
});

// ✅ Socket logic
io.on("connection", (socket) => {

    // 🟢 Jab client naya message bheje
    socket.on("sendMessage", async (data) => {
        try {
            // DB me save karo
            const newMsg = new Message({
                content: data.content,
                author: data.author, // frontend se author bhejna zaroori hai
            });
            await newMsg.save();

            // ✅ Sab clients ko bhej do
            io.emit("receiveMessage", newMsg);
        } catch (err) {
            console.error("Error saving message:", err);
        }
    });

    socket.on("disconnect", () => {
        console.log("User disconnected: ", socket.id);
    });
});

app.set("io", io);

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);

app.get('/', (req, res) => {
    res.send('server is running here....');
});

// ✅ DB connection + Server listen
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("mongodb connected...");
        server.listen(process.env.PORT, () => {   // <-- app.listen ❌, server.listen ✅
            console.log(`server is running at: ${process.env.PORT}`);
        });
    })
    .catch(err => {
        console.error(`mongodb connection failed: ${err}`);
    });

