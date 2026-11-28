// Minimal Cloudflare-D1-shaped wrapper over libSQL (Turso), so worker.mjs runs unchanged on Vercel.
// Covers exactly what the worker uses: prepare().bind().first()/all()/run(), prepare().first(), batch().
import { createClient } from '@libsql/client';
import { readFileSync } from 'node:fs';

const plain = rs => rs.rows.map(row => Object.fromEntries(rs.columns.map((c, i) => [c, row[i]])));

export function d1(client) {
  const statement = (sql, args = []) => ({
    sql, args,
    bind: (...values) => statement(sql, values),
    first: async () => plain(await client.execute({ sql, args }))[0] ?? null,
    all: async () => ({ results: plain(await client.execute({ sql, args })) }),
    run: async () => { const r = await client.execute({ sql, args }); return { success: true, meta: { changes: r.rowsAffected } }; },
  });
  return {
    prepare: sql => statement(sql),
    batch: async list => (await client.batch(list.map(({ sql, args }) => ({ sql, args })), 'write')).map(r => ({ success: true, meta: { changes: r.rowsAffected } })),
    close: () => client.close(),
  };
}

export const tursoClient = (url = process.env.TURSO_DATABASE_URL, authToken = process.env.TURSO_AUTH_TOKEN) => createClient({ url, authToken });

// Applies migrations/*.sql once each, tracked in a _migrations table.
const MIGRATIONS = ['0001_initial.sql', '0002_pause.sql'];
export async function migrate(client) {
  await client.execute('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)');
  const done = new Set((await client.execute('SELECT name FROM _migrations')).rows.map(r => r[0]));
  for (const name of MIGRATIONS) {
    if (done.has(name)) continue;
    await client.executeMultiple(readFileSync(new URL(`../migrations/${name}`, import.meta.url), 'utf8'));
    await client.execute({ sql: 'INSERT INTO _migrations(name) VALUES(?)', args: [name] });
  }
}
