import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, json, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const products = pgTable("products", {
  id: varchar("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  price: integer("price").notNull(),
  category: text("category").notNull(),
  image: text("image"),
  isAvailable: boolean("is_available").default(true),
  toppings: json("toppings").$type<Topping[]>().default([]),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp("updated_at").default(sql`CURRENT_TIMESTAMP`),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  customerPhone: text("customer_phone").notNull(),
  customerAddress: text("customer_address").notNull(),
  orderNotes: text("order_notes"),
  items: json("items").$type<OrderItem[]>().notNull(),
  total: integer("total").notNull(),
  status: text("status").default("pending"),
  botcakeOrderId: text("botcake_order_id"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
});

export const cartItems = pgTable("cart_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull(),
  productId: text("product_id").notNull(),
  quantity: integer("quantity").notNull(),
  selectedToppings: json("selected_toppings").$type<Topping[]>().default([]),
  notes: text("notes"),
  createdAt: timestamp("created_at").default(sql`CURRENT_TIMESTAMP`),
});

// Zod schemas
export const toppingSchema = z.object({
  id: z.string(),
  name: z.string(),
  price: z.number(),
  isRequired: z.boolean().default(false),
  category: z.string().optional(),
});

export const orderItemSchema = z.object({
  productId: z.string(),
  productName: z.string(),
  quantity: z.number().min(1),
  unitPrice: z.number(),
  selectedToppings: z.array(toppingSchema),
  notes: z.string().optional(),
  totalPrice: z.number(),
});

export const insertProductSchema = createInsertSchema(products).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertOrderSchema = createInsertSchema(orders).omit({
  id: true,
  createdAt: true,
  botcakeOrderId: true,
  status: true,
});

export const insertCartItemSchema = createInsertSchema(cartItems).omit({
  id: true,
  createdAt: true,
});

// Types
export type Product = typeof products.$inferSelect;
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Order = typeof orders.$inferSelect;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type CartItem = typeof cartItems.$inferSelect;
export type InsertCartItem = z.infer<typeof insertCartItemSchema>;
export type Topping = z.infer<typeof toppingSchema>;
export type OrderItem = z.infer<typeof orderItemSchema>;

// Vietnamese categories
export const CATEGORIES = {
  'mon-xao': 'Món Xào',
  'mon-kho': 'Món Kho', 
  'mon-canh': 'Món Canh',
  'mon-chien': 'Món Chiên',
  'giai-khat': 'Giải Khát',
  'lau-mam': 'Lẩu Mắm',
} as const;

export type CategoryKey = keyof typeof CATEGORIES;
