import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";

const http = httpRouter();

// Google login ke baad browser yahan aata hai. Ye params (convexAuthCode / convexAuthError)
// app ke custom scheme learnhub:// par bhej deta hai, kyunke React Native mein https redirect kaam nahi karta.
http.route({
  path: "/mobile-return",
  method: "GET",
  handler: httpAction(async (_ctx, request) => {
    const incoming = new URL(request.url);
    const target = new URL("learnhub://oauth");
    incoming.searchParams.forEach((value, key) => target.searchParams.append(key, value));
    return new Response(null, { status: 302, headers: { Location: target.toString() } });
  }),
});

export default http;
