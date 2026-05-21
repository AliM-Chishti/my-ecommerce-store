const { z } = require('zod');

const objectIdString = z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid id');

const productCreateSchema = z
  .object({
    name: z.string().trim().min(1).max(200),
    price: z.number().nonnegative(),
    originalPrice: z.number().nonnegative().optional(),
    description: z.string().min(1).max(20000),
    category: z.string().trim().min(1).max(100),
    imageUrl: z.string().url().max(2000),
    sizes: z.array(z.string().trim().min(1).max(50)).max(40).optional(),
    countInStock: z.number().int().min(0).max(10_000_000).optional(),
  })
  .strict();

const productUpdateSchema = z
  .object({
    name: z.string().trim().min(1).max(200).optional(),
    price: z.number().nonnegative().optional(),
    originalPrice: z.number().nonnegative().optional(),
    description: z.string().min(1).max(20000).optional(),
    category: z.string().trim().min(1).max(100).optional(),
    imageUrl: z.string().url().max(2000).optional(),
    sizes: z.array(z.string().trim().min(1).max(50)).max(40).optional(),
    countInStock: z.number().int().min(0).max(10_000_000).optional(),
  })
  .strict()
  .refine((obj) => Object.keys(obj).length > 0, { message: 'At least one field is required' });

const registerSchema = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(254),
    password: z.string().min(6).max(128),
  })
  .strict();

const loginSchema = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(128),
  })
  .strict();

const addReviewSchema = z
  .object({
    product: objectIdString,
    customerName: z.string().trim().min(1).max(80),
    location: z.string().trim().min(1).max(80),
    rating: z.number().int().min(1).max(5),
    comment: z.string().trim().min(1).max(5000),
  })
  .strict();

const setReviewApprovalSchema = z
  .object({
    isApproved: z.boolean(),
  })
  .strict();

const orderLineItemSchema = z
  .object({
    product: objectIdString,
    qty: z.union([
      z.number().int().positive().max(99),
      z.string().regex(/^\d+$/).transform((s) => parseInt(s, 10)),
    ]),
  })
  .strict();

const createOrderSchema = z
  .object({
    orderItems: z.array(orderLineItemSchema).min(1).max(50),
    customer: z
      .object({
        name: z.string().trim().min(2).max(120),
        phone: z.string().trim().min(7).max(30),
        email: z.union([z.string().trim().email().max(254), z.literal('')]).nullish(),
        address: z.string().trim().min(5).max(500),
        city: z.string().trim().min(2).max(80),
      })
      .strict(),
    paymentMethod: z.string().trim().max(40).optional(),
    pricing: z
      .object({
        itemsSubtotal: z.number().nonnegative(),
        shippingPrice: z.number().nonnegative(),
        totalPrice: z.number().nonnegative(),
      })
      .strict(),
  })
  .strict();

module.exports = {
  productCreateSchema,
  productUpdateSchema,
  registerSchema,
  loginSchema,
  addReviewSchema,
  setReviewApprovalSchema,
  createOrderSchema,
};
