import { createServer } from "http";
import app from "./app";
import initSocket from "./socket";
import config from "./config/env";

const port = Number(config.PORT) || 8000;
const socketPort = Number(config.SOCKET_PORT) || 5000;

app.listen(port, () => console.log("HTTP listening on " + port));

const httpServer = createServer(app);
initSocket(httpServer);

httpServer.listen(socketPort, () => {
    console.log("Socket.io listening on port " + socketPort);
});
