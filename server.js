const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
app.use(cors());
app.get("/", (_, res) => res.send("PumpBall backend OK"));

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

let history = [];

// Limit history size to keep free tier happy
const MAX_STROKES = 150000;

io.on("connection", (socket) => {
  console.log("client connected", socket.id);
  socket.emit("init", history);

  socket.on("draw", (stroke) => {
    history.push(stroke);
    if (history.length > MAX_STROKES) history = history.slice(-MAX_STROKES);
    socket.broadcast.emit("draw", stroke);
  });

  socket.on("disconnect", () => {
    console.log("client disconnected", socket.id);
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`PumpBall backend listening on :${PORT}`);
});
