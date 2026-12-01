import z from "zod";

const messageSchema = z.object({
    message: z.string(),
    chatId: z.number().int(),
    senderId: z.number().int()
})

export default messageSchema