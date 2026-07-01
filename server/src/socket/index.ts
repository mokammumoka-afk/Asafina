import { Server, Socket } from 'socket.io';
import { supabaseAdmin } from '../config/supabase';
import { User } from '../models';

let io: Server;

export const initSocket = (server: Server) => {
  io = server;

  io.on('connection', async (socket: Socket) => {
    const token = socket.handshake.auth?.token;

    if (token) {
      try {
        const { data: { user: supabaseUser }, error } = await supabaseAdmin.auth.getUser(token);
        if (!error && supabaseUser) {
          const user = await User.findOne({ supabaseUid: supabaseUser.id });
          if (user) {
            socket.join(`user_${user._id}`);
            if (['super_admin', 'admin', 'staff'].includes(user.role)) {
              socket.join('admin_room');
            }
            socket.emit('connected', { userId: user._id.toString() });
          }
        }
      } catch {
        // unauthenticated socket — still allow connection
      }
    }
  });
};

export const getIO = () => {
  if (!io) throw new Error('Socket.io not initialized');
  return io;
};
