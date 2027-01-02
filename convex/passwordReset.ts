import { action, internalMutation, internalQuery } from "./_generated/server";
import { components, internal } from "./_generated/api";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";
import type { Id } from "./_generated/dataModel";

// 6-digit OTP: email par bhejta hai, 10 minute tak valid, 5 ghalat koshishon ke baad band.
const CODE_TTL_MS = 10 * 60 * 1000;
const MAX_ATTEMPTS = 5;
const MIN_PASSWORD = 8;

const purposeV = v.union(v.literal("reset"), v.literal("set"));

function normalize(email: string) {
  return email.trim().toLowerCase();
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function newCode() {
  const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000;
  return String(n).padStart(6, "0");
}

async function sendCodeEmail(to: string, code: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const sender = process.env.SENDER_EMAIL;
  if (!apiKey || !sender) throw new Error("Email service set nahi hai.");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: `LearnHub <${sender}>`,
      to: [to],
      subject: "LearnHub verification code",
      text: `Aap ka LearnHub code: ${code}\n\nYe code 10 minute tak valid hai. Agar ye aap ne nahi manga to is email ko ignore karein.`,
    }),
  });
  if (!res.ok) throw new Error("Email nahi bheji ja saki. Thori dair baad dobara koshish karein.");
}

export const saveCode = internalMutation({
  args: {
    email: v.string(),
    purpose: purposeV,
    userId: v.optional(v.id("users")),
    codeHash: v.string(),
  },
  handler: async (ctx, a) => {
    const old = await ctx.db
      .query("passwordResets")
      .withIndex("by_email", (q) => q.eq("email", a.email))
      .collect();
    for (const o of old) await ctx.db.delete(o._id);
    await ctx.db.insert("passwordResets", {
      ...a,
      expiresAt: Date.now() + CODE_TTL_MS,
      attempts: 0,
    });
  },
});

export const loadCode = internalQuery({
  args: { email: v.string() },
  handler: async (ctx, { email }) => {
    return await ctx.db
      .query("passwordResets")
      .withIndex("by_email", (q) => q.eq("email", email))
      .first();
  },
});

export const failAttempt = internalMutation({
  args: { id: v.id("passwordResets") },
  handler: async (ctx, { id }) => {
    const row = await ctx.db.get(id);
    if (row) await ctx.db.patch(id, { attempts: row.attempts + 1 });
  },
});

export const deleteCode = internalMutation({
  args: { id: v.id("passwordResets") },
  handler: async (ctx, { id }) => {
    await ctx.db.delete(id);
  },
});

// Code bhejta hai. Forgot password ke liye agar account nahi to kuch nahi bhejta (email list leak na ho).
export const requestCode = action({
  args: { email: v.string(), purpose: purposeV },
  returns: v.null(),
  handler: async (ctx, { email: raw, purpose }) => {
    const email = normalize(raw);
    if (!email.includes("@")) throw new Error("Sahi email likhein.");

    let userId: Id<"users"> | undefined;
    const existing = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username: email });

    if (purpose === "reset") {
      if (existing !== null) {
        userId = existing as Id<"users">;
      } else {
        // Google wale account ka username nahi hota, is liye users table mein email se dhundhte hain.
        const byEmail = await ctx.runQuery(internal.users.findByEmail, { email });
        if (byEmail === null) return null;
        userId = byEmail;
      }
    } else {
      const me = await getAuthUserId(ctx);
      if (me === null) throw new Error("Pehle login karein.");
      if (existing !== null) throw new Error("Ye email pehle se kisi account par hai.");
      userId = me;
    }

    const code = newCode();
    await ctx.runMutation(internal.passwordReset.saveCode, {
      email,
      purpose,
      userId,
      codeHash: await sha256(code),
    });
    await sendCodeEmail(email, code);
    return null;
  },
});

// Google se login user ki email pehle hi Google ne verify ki hai, is liye yahan OTP nahi manga jata.
export const loadUserEmail = internalQuery({
  args: { userId: v.id("users") },
  returns: v.union(v.string(), v.null()),
  handler: async (ctx, { userId }) => {
    const user = await ctx.db.get(userId);
    return user?.email ?? null;
  },
});

// Google wale user ka password seedha set karta hai (login zaroori hai, email OTP nahi).
export const setPasswordAfterGoogle = action({
  args: { password: v.string() },
  returns: v.union(
    v.object({ ok: v.literal(true) }),
    v.object({ ok: v.literal(false), error: v.string() }),
  ),
  handler: async (ctx, { password }) => {
    const fail = (error: string) => ({ ok: false as const, error });
    const userId = await getAuthUserId(ctx);
    if (userId === null) return fail("NOT_LOGGED_IN");
    if (password.length < MIN_PASSWORD) return fail("WEAK_PASSWORD");

    const rawEmail = await ctx.runQuery(internal.passwordReset.loadUserEmail, { userId });
    if (!rawEmail) return fail("NO_EMAIL");
    const email = normalize(rawEmail);

    const existing = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username: email });
    if (existing !== null && existing !== userId) return fail("TAKEN");
    if (existing === null) {
      const setUsername = await ctx.runMutation(components.authUsername.public.setUsername, { userId, username: email });
      if (!setUsername.success) return fail("TAKEN");
    }

    const setPassword = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
      userId,
      password,
      minimumLength: MIN_PASSWORD,
    });
    if (!setPassword.success) return fail("WEAK_PASSWORD");

    await ctx.runMutation(internal.users.markPasswordSet, { userId });
    return { ok: true as const };
  },
});

// Code check karta hai aur password set karta hai.
export const confirmCode = action({
  args: { email: v.string(), code: v.string(), newPassword: v.string(), purpose: purposeV },
  returns: v.union(
    v.object({ ok: v.literal(true) }),
    v.object({ ok: v.literal(false), error: v.string() }),
  ),
  handler: async (ctx, { email: raw, code, newPassword, purpose }) => {
    const email = normalize(raw);
    const fail = (error: string) => ({ ok: false as const, error });

    const row = await ctx.runQuery(internal.passwordReset.loadCode, { email });
    if (!row || row.purpose !== purpose) return fail("NO_CODE");
    if (Date.now() > row.expiresAt) {
      await ctx.runMutation(internal.passwordReset.deleteCode, { id: row._id });
      return fail("EXPIRED");
    }
    if (row.attempts >= MAX_ATTEMPTS) {
      await ctx.runMutation(internal.passwordReset.deleteCode, { id: row._id });
      return fail("TOO_MANY");
    }
    if ((await sha256(code.trim())) !== row.codeHash) {
      await ctx.runMutation(internal.passwordReset.failAttempt, { id: row._id });
      return fail("WRONG_CODE");
    }
    if (newPassword.length < MIN_PASSWORD) return fail("WEAK_PASSWORD");

    let userId: Id<"users">;
    if (purpose === "reset") {
      if (row.userId === undefined) return fail("NO_CODE");
      userId = row.userId;
      // Agar ye email username nahi hai (Google wala account), to ab ye username ban jata hai.
      const found = await ctx.runQuery(components.authUsername.public.getUserIdByUsername, { username: email });
      if (found === null) {
        const setUsername = await ctx.runMutation(components.authUsername.public.setUsername, {
          userId,
          username: email,
        });
        if (!setUsername.success) return fail("TAKEN");
      }
    } else {
      const me = await getAuthUserId(ctx);
      if (me === null || me !== row.userId) return fail("NOT_LOGGED_IN");
      userId = me;
      // Google wale account ka username ab email hoga, taake email+password se login ho sake.
      const setUsername = await ctx.runMutation(components.authUsername.public.setUsername, {
        userId,
        username: email,
      });
      if (!setUsername.success) return fail("TAKEN");
    }

    const setPassword = await ctx.runMutation(components.authPassword.public._internal_dangerous_setPassword, {
      userId,
      password: newPassword,
      minimumLength: MIN_PASSWORD,
    });
    if (!setPassword.success) return fail("WEAK_PASSWORD");

    if (purpose === "set") await ctx.runMutation(internal.users.markPasswordSet, { userId });
    await ctx.runMutation(internal.passwordReset.deleteCode, { id: row._id });
    return { ok: true as const };
  },
});
