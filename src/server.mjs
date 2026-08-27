import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { createApp } from './app.mjs';
import { ManifestCustodyService } from './domain.mjs';
import { AtomicStore } from './store.mjs';
export function parsePort(value) { if (typeof value !== 'string' || !/^[1-9][0-9]{0,4}$/.test(value) || Number(value) > 65535) throw new Error('PORT must be an integer between 1 and 65535.'); return Number(value); }
export function startServer({ port = parsePort(process.env.PORT ?? '65093'), dataPath } = {}) { return createApp(new ManifestCustodyService(new AtomicStore(dataPath ?? resolve(process.cwd(), 'data', 'manifest-custody.json')))).listen(port, '0.0.0.0', () => process.stdout.write(`Hazardous waste manifest service listening on 0.0.0.0:${port}\n`)); }
if (fileURLToPath(import.meta.url) === (process.argv[1] ? resolve(process.argv[1]) : '')) { const server = startServer(); const shutdown = () => server.close(); process.once('SIGINT', shutdown); process.once('SIGTERM', shutdown); }
