import jwt from 'jsonwebtoken';

import { Server } from 'socket.io';

const socketServer = (io: Server) => {
    io.on('connection', async (socket) => {
        let query = socket.handshake.query;
        if (query.auth) {
            const userData: any = jwt.decode(query.auth as string);
            if (userData?.id) {
                socket.data.userId = userData.id;
                await global.redis.set(userData.id, socket.id);
            }
        }

        socket.on('disconnect', async () => {
            const userId = socket.data.userId;
            if (userId) {
                const storedSocketId = await global.redis.get(userId);
                if (storedSocketId === socket.id) {
                    await global.redis.del(userId);
                }
            }
        });
    });
};

export default socketServer;
