import { makeRouteHandler } from "@keystatic/next/route-handler";
import keystaticConfig from "../../../../keystatic.config";

// In GitHub mode Keystatic throws when its OAuth secrets are missing. They are
// Worker secrets, which the build does not see, so the handler is created on
// the first request instead of at import time.
let handler: ReturnType<typeof makeRouteHandler> | undefined;

function getHandler() {
  if (
    process.env.NODE_ENV !== "development" &&
    !(
      process.env.KEYSTATIC_GITHUB_CLIENT_ID &&
      process.env.KEYSTATIC_GITHUB_CLIENT_SECRET &&
      process.env.KEYSTATIC_SECRET
    )
  ) {
    return undefined;
  }
  handler ??= makeRouteHandler({ config: keystaticConfig });
  return handler;
}

const notConfigured = () =>
  new Response("The editor is not set up on this deployment.", { status: 503 });

export async function GET(request: Request) {
  const h = getHandler();
  return h ? h.GET(request) : notConfigured();
}

export async function POST(request: Request) {
  const h = getHandler();
  return h ? h.POST(request) : notConfigured();
}
