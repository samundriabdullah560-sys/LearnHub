import { internalMutation, internalQuery, mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import { vGoogleProfile } from "@convex-dev/auth/methods/google/server";

export const createUser = internalMutation({
  args: {
    method: v.union(
      v.object({
        name: v.literal("usernamePassword"),
        profile: v.object({}),
      }),
      v.object({
        name: v.literal("google"),
        profile: vGoogleProfile,
      }),
    ),
  },
  returns: v.id("users"),
  handler: async (ctx, args) => {
    if (args.method.name === "google") {
      return await ctx.db.insert("users", {
        name: args.method.profile.name,
        email: args.method.profile.email,
        needsPassword: true,
      });
    }
    return await ctx.db.insert("users", {});
  },
});

export const me = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;
    const user = await ctx.db.get(userId);
    if (!user) return null;
    const avatarUrl = user.avatar ? await ctx.storage.getUrl(user.avatar) : null;
    return {
      _id: user._id,
      name: user.name ?? null,
      email: user.email ?? null,
      needsPassword: user.needsPassword ?? false,
      avatarUrl,
    };
  },
});

export const generateAvatarUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Pehle login karein");
    return await ctx.storage.generateUploadUrl();
  },
});

export const setAvatar = mutation({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, { storageId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Pehle login karein");
    const user = await ctx.db.get(userId);
    if (user?.avatar) await ctx.storage.delete(user.avatar);
    await ctx.db.patch(userId, { avatar: storageId });
  },
});

export const updateName = mutation({
  args: { name: v.string() },
  handler: async (ctx, { name }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Not signed in");
    const trimmed = name.trim();
    if (!trimmed) throw new Error("Name khali nahi ho sakta");
    await ctx.db.patch(userId, { name: trimmed });
  },
});

// Stats sab real data se nikalte hain: lessons aur courses ki progress se.
export const stats = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return null;

    const enrollments = await ctx.db
      .query("userCourses")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const mine = await ctx.db
      .query("lessonProgress")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    let learningMinutes = 0;
    for (const p of mine) {
      const lesson = await ctx.db.get(p.lessonId);
      if (lesson) learningMinutes += lesson.durationMinutes;
    }

    let completedCourses = 0;
    for (const e of enrollments) {
      if (!e.enrolled) continue;
      const lessons = await ctx.db
        .query("lessons")
        .withIndex("by_course", (q) => q.eq("courseId", e.courseId))
        .collect();
      const done = mine.filter((p) => p.courseId === e.courseId).length;
      if (lessons.length > 0 && done >= lessons.length) completedCourses++;
    }

    return {
      enrolled: enrollments.filter((e) => e.enrolled).length,
      completed: completedCourses,
      learningMinutes,
      xp: mine.length * 10 + completedCourses * 50,
    };
  },
});

// Password set hone ke baad Google wale account ka gate khul jata hai.
export const markPasswordSet = internalMutation({
  args: { userId: v.id("users") },
  handler: async (ctx, { userId }) => {
    await ctx.db.patch(userId, { needsPassword: false });
  },
});

// Forgot password ke liye: email se user dhundhta hai (Google wale account ka username nahi hota).
export const findByEmail = internalQuery({
  args: { email: v.string() },
  returns: v.union(v.id("users"), v.null()),
  handler: async (ctx, { email }) => {
    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), email))
      .first();
    return user?._id ?? null;
  },
});
