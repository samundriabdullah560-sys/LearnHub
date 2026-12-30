import { mutation, query, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Doc, Id } from "./_generated/dataModel";

async function lessonsOf(ctx: QueryCtx, courseId: Id<"courses">) {
  return await ctx.db
    .query("lessons")
    .withIndex("by_course", (q) => q.eq("courseId", courseId))
    .collect();
}

async function summarize(ctx: QueryCtx, course: Doc<"courses">, userId: Id<"users"> | null) {
  const lessons = await lessonsOf(ctx, course._id);
  let completedCount = 0;
  let enrolled = false;
  let saved = false;
  if (userId) {
    const completed = await ctx.db
      .query("lessonProgress")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", course._id))
      .collect();
    completedCount = completed.length;
    const uc = await ctx.db
      .query("userCourses")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", course._id))
      .unique();
    enrolled = uc?.enrolled ?? false;
    saved = uc?.saved ?? false;
  }
  return {
    ...course,
    lessonCount: lessons.length,
    totalMinutes: lessons.reduce((sum, l) => sum + l.durationMinutes, 0),
    completedCount,
    enrolled,
    saved,
  };
}

export const listCourses = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    const courses = await ctx.db.query("courses").collect();
    return await Promise.all(courses.map((c) => summarize(ctx, c, userId)));
  },
});

// Is user ke enrolled ya saved courses.
export const myCourses = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) return [];
    const rows = await ctx.db
      .query("userCourses")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const result = [];
    for (const row of rows) {
      if (!row.enrolled && !row.saved) continue;
      const course = await ctx.db.get(row.courseId);
      if (course) result.push(await summarize(ctx, course, userId));
    }
    return result;
  },
});

export const getCourse = query({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const userId = await getAuthUserId(ctx);
    const course = await ctx.db.get(courseId);
    if (!course) return null;
    const summary = await summarize(ctx, course, userId);

    const lessons = await lessonsOf(ctx, courseId);
    const doneIds = new Set<string>();
    if (userId) {
      const completed = await ctx.db
        .query("lessonProgress")
        .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
        .collect();
      completed.forEach((p) => doneIds.add(p.lessonId));
    }
    const firstOpen = lessons.findIndex((l) => !doneIds.has(l._id));

    return {
      ...summary,
      lessons: lessons.map((l, i) => {
        let status: "completed" | "current" | "locked";
        if (doneIds.has(l._id)) status = "completed";
        else if (summary.enrolled && i === firstOpen) status = "current";
        else status = "locked";
        return { _id: l._id, title: l.title, durationMinutes: l.durationMinutes, status };
      }),
    };
  },
});

export const enroll = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Pehle login karein");
    const existing = await ctx.db
      .query("userCourses")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
      .unique();
    if (existing) await ctx.db.patch(existing._id, { enrolled: true });
    else await ctx.db.insert("userCourses", { userId, courseId, enrolled: true, saved: false });
  },
});

export const toggleSave = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Pehle login karein");
    const existing = await ctx.db
      .query("userCourses")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
      .unique();
    if (existing) await ctx.db.patch(existing._id, { saved: !existing.saved });
    else await ctx.db.insert("userCourses", { userId, courseId, enrolled: false, saved: true });
  },
});

// Pehla incomplete lesson complete karta hai.
export const completeCurrentLesson = mutation({
  args: { courseId: v.id("courses") },
  handler: async (ctx, { courseId }) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) throw new Error("Pehle login karein");
    const uc = await ctx.db
      .query("userCourses")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
      .unique();
    if (!uc?.enrolled) throw new Error("Pehle course enroll karein");

    const lessons = await lessonsOf(ctx, courseId);
    const done = await ctx.db
      .query("lessonProgress")
      .withIndex("by_user_course", (q) => q.eq("userId", userId).eq("courseId", courseId))
      .collect();
    const doneIds = new Set(done.map((d) => d.lessonId));
    const next = lessons.find((l) => !doneIds.has(l._id));
    if (!next) return;
    await ctx.db.insert("lessonProgress", {
      userId,
      courseId,
      lessonId: next._id,
      completedAt: Date.now(),
    });
  },
});
