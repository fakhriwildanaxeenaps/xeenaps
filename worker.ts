import { dispatchWebRequestToApi } from './api/_utils/serverlessAdapter';

interface Env {
  ASSETS?: { fetch: (request: Request) => Promise<Response> };
  [key: string]: unknown;
}

interface ExecutionContext {
  waitUntil: (promise: Promise<any>) => void;
  passThroughOnException?: () => void;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    // 1. Direct API routes to unified serverless handler
    if (url.pathname.startsWith('/api/') || url.pathname === '/api') {
      return dispatchWebRequestToApi(request, {
        env,
        waitUntil: (p) => ctx.waitUntil(p),
      });
    }

    // 2. Serve static SPA assets from ./dist via Cloudflare Workers Static Assets
    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }

    return new Response('Static assets binding not found', { status: 500 });
  },
};
