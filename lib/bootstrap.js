import { prisma } from './db';
import { seed } from '../prisma/seed';

let seedPromise = null;

/**
 * Seeds the database once, the first time the app is used against an empty
 * database. Seeding is idempotent (fixed ids and upserts), so running it again
 * is safe. A failure here is logged and swallowed: the app still renders.
 */
export function ensureSeeded() {
  if (!seedPromise) {
    seedPromise = (async () => {
      try {
        const companies = await prisma.company.count();
        if (companies === 0) await seed();
      } catch (error) {
        console.error('Could not seed the database', error);
      }
    })();
  }
  return seedPromise;
}
