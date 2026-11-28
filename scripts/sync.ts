// Usage: npm run sync — forces a general sync (Boca's page → Postgres), then the squad/standings snapshots, timing both.
import { db } from '../src/server/db/client.js';
import { generalSync, syncSnapshots } from '../src/server/sync.js';

try {
  console.time('generalSync');
  console.log(await generalSync(new Date()));
  console.timeEnd('generalSync');
  console.time('syncSnapshots');
  console.log(await syncSnapshots());
  console.timeEnd('syncSnapshots');
} finally {
  await db.$client.end();   // close the pool, or the script never exits
}
