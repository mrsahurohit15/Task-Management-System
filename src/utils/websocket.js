const { Server } = require("socket.io");
const { verifyToken } = require("./jwt");

const initializeWebSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: '*',
            methods: ['GET', 'POST'],
        },
    });

    io.use((socket, next) => {
        const token = socket.handshake.auth.token;

        if (!token) {
            return next(new Error('Authentication required'));
        }

        const decoded = verifyToken(token);

        if (!decoded) {
            return next(new Error('Invalid token'));
        }

        socket.userId = decoded.userId;
        socket.userRole = decoded.role;
        next();
    });

    io.on('connection', (socket) => {
        console.log(`User connected: ${socket.userId}`);

        socket.join(`user:${socket.userId}`);

        socket.on('disconnect', () => {
            console.log(`User disconnected: ${socket.userId}`);
        });
    });

    return io;
};

module.exports = { initializeWebSocket }