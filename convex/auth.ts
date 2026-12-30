import { components, internal } from "./_generated/api";
import { setupConvexAuth } from "@convex-dev/auth/server";
import { setupUsernamePassword } from "@convex-dev/auth/methods/username-password/server";
import { setupGoogle } from "@convex-dev/auth/methods/google/server";

const auth = setupConvexAuth({ component: components.auth });
export const { signOut, refreshSession, isAuthenticated } = auth;

export const { signUpWithUsernamePassword, signInWithUsernamePassword, changePassword } =
  setupUsernamePassword(auth, {
    component: components.authPassword,
    usernameComponent: components.authUsername,
  }).attachUserCallbacks({ createUser: internal.users.createUser });

// Google login: React Native app ke liye redirect Convex site ke /mobile-return route par jata hai,
// jo phir learnhub:// par bhejta hai (see convex/http.ts).
const CONVEX_SITE_URL = process.env.CONVEX_SITE_URL ?? "";

export const { startSignInWithGoogle, completeSignInWithGoogle } = setupGoogle(auth, {
  component: components.authGoogle,
  allowedRedirectOrigins: [
    ...(process.env.SITE_URL ? [process.env.SITE_URL] : ["http://localhost:5173"]),
    CONVEX_SITE_URL,
  ],
}).attachUserCallbacks({ createUser: internal.users.createUser });
