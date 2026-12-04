import redisClient from "../redis-client.js";

export async function getMessagesCache(chatId) {
  try {
    const key = `chat:${Number(chatId)}:messages`;
    const messages = await redisClient.hGetAll(key);
    return Object.entries(messages).map(([_, message]) => ({
      ...JSON.parse(message),
    }));
  } catch (e) {
    return [];
  }
}

export async function deleteMessageCache(chatId, messageId) {
  const key = `chat:${Number(chatId)}:messages`;
  return await redisClient.hDel(key, String(messageId));
}

export async function deleteMessagesCache(chatId) {
  const key = `chat:${Number(chatId)}:messages`;
  return await redisClient.del(key);
}

export async function createMessageCache(chatId, message) {
  const key = `chat:${Number(chatId)}:messages`;
  await redisClient.hSet(key, String(message.id), JSON.stringify(message));
  await redisClient.expire(key, 60 * 60 * 24); // Set expiration time to 24 hours
}

export async function createMessagesCache(chatId, messages) {
  const key = `chat:${Number(chatId)}:messages`;
  await Promise.all(
    messages.map((message) =>
      redisClient.hSet(key, String(message.id), JSON.stringify(message)),
    ),
  );
  await redisClient.expire(key, 60 * 60 * 24); // Set expiration time to 24 hours
}