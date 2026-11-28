// Vercel entry point: every non-static request is rewritten here (see vercel.json)
// and handed to the original worker with a Turso-backed DB in place of D1.
import worker from '../src/worker.mjs';
import { d1, tursoClient, migrate } from '../src/libsql-d1.mjs';

const client = tursoClient();
const ready = migrate(client); // once per instance; no-op after the first deploy
const env = {
  DB: d1(client),
  // Vercel serves public/ before rewrites, so anything reaching here is not a static file.
  ASSETS: { fetch: async () => new Response('Not found', { status: 404 }) },
  ADMIN_TOKEN: process.env.ADMIN_TOKEN, BING_VERIFY: process.env.BING_VERIFY, GA4_ID: process.env.GA4_ID, CLARITY_ID: process.env.CLARITY_ID,
  REFERENCE_SYNC: 'false', LOCAL_DEVELOPMENT: 'false',
};

export default {
  async fetch(request) {
    await ready;
    return worker.fetch(request, env, { waitUntil() {} });
  },
};
