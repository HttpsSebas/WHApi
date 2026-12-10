import {
  blockUserService,
  unblockUserService,
  updateUser,
  updateUserStatus,
} from "../../services/user.service.js";
import {
  findPrivateChat,
  getChatIdsWhereUserIsNotBlocked,
} from "../../services/chat.service.js";

import { validateUserUpdate } from "../../middlewares/http/user.middleware.js";
import { getChatIds } from "../../services/chat.service.js";

export function blockUserEvent(socket, io) {
  socket.on("user:block", async (data, callback) => {
    try {
      // Validate userID is not the actual user
      if (socket.data.user.id === data.userId || !data.userId) {
        return callback({ ok: false, error: "User ID is invalid" });
      }

      // Block user
      const payload = await blockUserService({
        userId: socket.data.user.id,
        blockedUserId: data.userId,
      });

      // Verify if both users have a private chat
      const privateChat = await findPrivateChat({
        userId: socket.data.user.id,
        otherUserId: data.userId,
      });

      // Leave private chat so client can't receive messages
      if (privateChat) {
        io.in(`user:${socket.data.user.id}`).socketsLeave(
          `chat:${privateChat.chatId}`,
        );
      }
      io.to(`user:${socket.data.user.id}`).emit("user:blocked", payload);
      callback({ ok: true, payload });
    } catch (e) {
      socket.emit("user:block:error", e.message);
      callback({ ok: false, error: e.message });
    }
  });
}

export function unblockUserEvent(socket, io) {
  socket.on("user:unblock", async (data, callback) => {
    try {
      // Validate userID is not the actual user
      if (socket.data.user.id === data.userId || !data.userId) {
        return callback({ ok: false, error: "User ID is invalid" });
      }

      // Unblock user
      const payload = await unblockUserService({
        userId: socket.data.user.id,
        blockedUserId: data.userId,
      });

      const privateChat = await findPrivateChat({
        userId: socket.data.user.id,
        otherUserId: data.userId,
      });

      if (privateChat) {
        io.in(`user:${socket.data.user.id}`).socketsJoin(
          `chat:${privateChat.chatId}`,
        );
        io.in(`user:${data.userId}`).socketsJoin(`chat:${privateChat.chatId}`);
      }

      io.to(`user:${data.userId}`).emit("user:unblocked", payload);
      io.to(`user:${socket.data.user.id}`).emit("user:unblocked", payload);
      return callback({ ok: true, payload });
    } catch (e) {
      socket.emit("user:error", e.message);
      return callback({ ok: false, error: e.message });
    }
  });
}

export function updateUserEvent(socket, io) {
  socket.on("user:update", async (data) => {
    try {
      // Validate updated user data
      await validateUserUpdate({ data: data.user });

      // Update user
      const payload = await updateUser({
        userId: socket.data.user.id,
        user: data.user,
      });

      // Update user in socket
      socket.data.user = payload;

      // Emit updated user
      io.to(`user:${socket.data.user.id}`).emit("user:updated", payload);
    } catch (e) {
      socket.emit("user:error", e.message);
    }
  });
}

export function disconnectUserEvent(socket, io) {
  socket.on("disconnect", async () => {
    const { id } = socket.data.user;

    // Get all sockets in user room

    // Clear socket user
    socket.data.user = null;

    // If there's only one socket in user room, user is offline
    setTimeout(async () => {
      console.log("desconectado");
      const sockets = await io.in(`user:${id}`).fetchSockets();
      if (sockets.length < 1) {
        await updateUserStatus({
          userId: id,
          status: false,
          lastSeenAt: new Date(),
        });
        const chats = await getChatIds({ userId: id });
        for (const chat of chats) {
          io.to(`chat:${chat.chatId}`).emit("user:offline", {
            userId: id,
            lastSeenAt: new Date(),
          });
        }
        io.emit("user:offline", { userId: id, lastSeenAt: new Date() });
      }
    }, 3000);
  });
}

export async function connectUserEvent(socket, io) {
  const { id } = socket.data.user;
  // Join user room

  socket.join(`user:${id}`);

  const chats = await getChatIdsWhereUserIsNotBlocked({ userId: id });

  console.log("[connectUserEvent] chatsNotBlocked: ", chats);

  for (const chat of chats) {
    socket.join(`chat:${chat.id}`);
  }

  for (const chat of chats) {
    io.to(`chat:${chat.id}`).emit("user:online", { userId: id });
  }

  await updateUserStatus({ userId: id, status: true });

  io.emit("user:online", { userId: id });
}
