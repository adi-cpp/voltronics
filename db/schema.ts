import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export type Address = {
  name: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
};

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/** Prices everywhere are whole rupees. They are converted to paise only when talking to Razorpay. */
export const products = pgTable("products", {
  id: serial().primaryKey(),
  slug: text().notNull().unique(),
  name: text().notNull(),
  category: text().notNull(),
  type: text().notNull(),
  price: integer().notNull(),
  oldPrice: integer("old_price"),
  badge: text().notNull().default(""),
  tagline: text().notNull(),
  description: text().notNull(),
  image: text().notNull(),
  highlights: jsonb().$type<string[]>().notNull(),
  specs: jsonb().$type<Record<string, string>>().notNull(),
  warranty: text().notNull(),
  stock: integer().notNull().default(0),
  featured: boolean().notNull().default(false),
  createdAt: createdAt(),
});

export const users = pgTable("users", {
  id: serial().primaryKey(),
  email: text().notNull().unique(),
  name: text().notNull().default(""),
  phone: text().notNull().default(""),
  address: jsonb().$type<Address | null>(),
  createdAt: createdAt(),
});

/** One live code per email address. Only a salted hash of the code is stored. */
export const otpCodes = pgTable("otp_codes", {
  email: text().primaryKey(),
  salt: text().notNull(),
  codeHash: text("code_hash").notNull(),
  attempts: integer().notNull().default(0),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const sessions = pgTable("sessions", {
  tokenHash: text("token_hash").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const rateLimits = pgTable("rate_limits", {
  key: text().primaryKey(),
  count: integer().notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});

export const orders = pgTable(
  "orders",
  {
    id: serial().primaryKey(),
    publicId: text("public_id").notNull().unique(),
    userId: integer("user_id").notNull().references(() => users.id),
    /** pending_payment, confirmed, shipped, delivered, cancelled */
    status: text().notNull(),
    /** razorpay, cod */
    paymentMethod: text("payment_method").notNull(),
    /** pending, paid, failed, refund_pending, refunded */
    paymentStatus: text("payment_status").notNull().default("pending"),
    razorpayOrderId: text("razorpay_order_id").unique(),
    razorpayPaymentId: text("razorpay_payment_id"),
    subtotal: integer().notNull(),
    discount: integer().notNull(),
    shipping: integer().notNull(),
    total: integer().notNull(),
    coupon: text().notNull().default(""),
    address: jsonb().$type<Address>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("orders_user_idx").on(t.userId), index("orders_status_idx").on(t.status)],
);

export const orderItems = pgTable(
  "order_items",
  {
    id: serial().primaryKey(),
    orderId: integer("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
    productId: integer("product_id").notNull().references(() => products.id),
    slug: text().notNull(),
    name: text().notNull(),
    image: text().notNull(),
    price: integer().notNull(),
    qty: integer().notNull(),
  },
  (t) => [index("order_items_order_idx").on(t.orderId)],
);

export const reviews = pgTable(
  "reviews",
  {
    id: serial().primaryKey(),
    productId: integer("product_id").notNull().references(() => products.id),
    userId: integer("user_id").notNull().references(() => users.id),
    authorName: text("author_name").notNull(),
    rating: integer().notNull(),
    comment: text().notNull(),
    verified: boolean().notNull().default(false),
    hidden: boolean().notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("reviews_product_user_idx").on(t.productId, t.userId)],
);

export const feedback = pgTable("feedback", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull().default(""),
  topic: text().notNull(),
  rating: integer().notNull(),
  message: text().notNull(),
  canPublish: boolean("can_publish").notNull().default(false),
  published: boolean().notNull().default(false),
  createdAt: createdAt(),
});

export const contactMessages = pgTable("contact_messages", {
  id: serial().primaryKey(),
  name: text().notNull(),
  email: text().notNull(),
  phone: text().notNull().default(""),
  subject: text().notNull(),
  message: text().notNull(),
  handled: boolean().notNull().default(false),
  createdAt: createdAt(),
});

export const subscribers = pgTable("subscribers", {
  email: text().primaryKey(),
  createdAt: createdAt(),
});
