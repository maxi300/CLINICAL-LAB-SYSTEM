import { NextResponse } from 'next/server';

// For environments without native sqlite, fallback to JSON/sql.js store where possible
function tryRequireJsonStore() {
  try {
    // prefer sql.js store if available
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    return require('../../../lib/sqljs-store.js');
  } catch (e) {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      return require('../../../lib/json-store.js');
    } catch (e2) {
      return null;
    }
  }
}

export async function GET(request: Request) {
  let db;
  try {
    const dbPath = '/tmp/lab.db';
    console.log('[v0] GET /api/tests - conectando a', dbPath);

    try {
      // try sqlite
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      db = new Database(dbPath);
      const tests = db.prepare('SELECT * FROM tests ORDER BY name ASC').all();
      return NextResponse.json({ tests });
    } catch (err) {
      console.log('[v0] SQLite not available for tests, using JSON fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const tests = store.getTests();
      return NextResponse.json({ tests });
    }
  } catch (error) {
    console.error('[v0] Error obteniendo tests:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) try { db.close(); } catch (e) {}
  }
}
