// socket.js
let io;

module.exports = {
    setSocketIO: (ioInstance) => {
        io = ioInstance;
    },
    getSocketIO: () => io,
};