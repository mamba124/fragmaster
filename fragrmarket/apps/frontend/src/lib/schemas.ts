import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email("Некорректный email"),
  password: z.string().min(1, "Введите пароль"),
});

export const registerSchema = z.object({
  email: z.string().email("Некорректный email"),
  username: z.string().min(3, "Минимум 3 символа").max(30).regex(/^[a-zA-Z0-9_]+$/, "Только латинские буквы, цифры и подчёркивание"),
  password: z.string().min(8, "Минимум 8 символов"),
  confirmPassword: z.string(),
}).refine((d) => d.password === d.confirmPassword, { message: "Пароли не совпадают", path: ["confirmPassword"] });

export const createListingSchema = z.object({
  fragranceId: z.string().min(1, "Выберите аромат"),
  type: z.enum(["BOTTLE_REMAINDER", "SPLIT", "DECANT"]),
  category: z.enum(["SPLIT", "BOTTLE", "NEW_MICA", "DECANT", "RARITY", "DISCONTINUED"]).optional().or(z.literal("")),
  volumeTotalMl: z.coerce.number().int().positive("Должно быть положительным"),
  volumeRemainingMl: z.coerce.number().int().positive("Должно быть положительным"),
  price: z.coerce.number().positive("Должно быть положительным"),
  batchCode: z.string().optional(),
  hasBox: z.boolean().default(false),
  hasCap: z.boolean().default(true),
  hasReceipt: z.boolean().default(false),
  description: z.string().max(2000).optional(),
});

export const reviewSchema = z.object({
  receiverId: z.string(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(1000).optional(),
  type: z.enum(["SELLER", "BUYER"]),
});

export type LoginValues = z.infer<typeof loginSchema>;
export type RegisterValues = z.infer<typeof registerSchema>;
export type CreateListingValues = z.infer<typeof createListingSchema>;
