import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Har account ki profile row. Login credentials auth component mein hote hain.
  users: defineTable({
    name: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    email: v.optional(v.string()),
    needsPassword: v.optional(v.boolean()),
  }),

  courses: defineTable({
    title: v.string(),
    description: v.string(),
    category: v.string(),
    level: v.string(),
    instructor: v.string(),
    imageUrl: v.optional(v.string()),
  }),

  lessons: defineTable({
    courseId: v.id("courses"),
    title: v.string(),
    order: v.number(),
    durationMinutes: v.number(),
  }).index("by_course", ["courseId", "order"]),

  // User ka enroll / save status kisi course ke liye.
  userCourses: defineTable({
    userId: v.id("users"),
    courseId: v.id("courses"),
    enrolled: v.boolean(),
    saved: v.boolean(),
  })
    .index("by_user", ["userId"])
    .index("by_user_course", ["userId", "courseId"]),

  // Password reset / set ka OTP (hash ke saath).
  passwordResets: defineTable({
    email: v.string(),
    purpose: v.union(v.literal("reset"), v.literal("set")),
    userId: v.optional(v.id("users")),
    codeHash: v.string(),
    expiresAt: v.number(),
    attempts: v.number(),
  }).index("by_email", ["email"]),

  // Kaun sa lesson user ne complete kiya.
  lessonProgress: defineTable({
    userId: v.id("users"),
    courseId: v.id("courses"),
    lessonId: v.id("lessons"),
    completedAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_user_course", ["userId", "courseId"]),
});
