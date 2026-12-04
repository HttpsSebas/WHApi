import {z} from "zod";

const userSchema = z.object({
    phone: z.string(),
    password: z.string().min(6),
    name: z.string(),
    description: z.string().nullish(),
})

export const userLoginSchema = z.object({
    phone: z.string().min(6, "Phone number must be at least 6 characters long"),
    password: z.string().min(6, "Password must be at least 6 characters long"),
})

export const userUpdateSchema = z.object({
    id: z.string(),
    name: z.string().nullish(),
    description: z.string().nullish(),
})

export default userSchema