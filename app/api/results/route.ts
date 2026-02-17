import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

function tryRequireJsonStore() {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    // prefer sql.js store if available
    return require('../../../lib/sqljs-store.js');
  } catch (e) {
    try {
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
    console.log('[v0] GET /api/results - conectando a', dbPath);
    
    try {
      // try sqlite
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      const db = new Database(dbPath);
      const results = db.prepare(`
        SELECT r.*, 
               t.name as testName, t.code as testCode,
               oi.orderId, oi.testId,
               u.fullName as technicianName
        FROM results r
        LEFT JOIN order_items oi ON r.orderItemId = oi.id
        LEFT JOIN tests t ON oi.testId = t.id
        LEFT JOIN users u ON r.technicianId = u.id
        ORDER BY r.createdAt DESC
      `).all();
      try { db.close(); } catch (e) {}
      return NextResponse.json({ results });
    } catch (err) {
      console.log('[v0] SQLite not available for results, using JSON fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const results = store.getResults();
      return NextResponse.json({ results });
    }
  } catch (error) {
    console.error('[v0] Error obteniendo resultados:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) db.close();
  }
}

export async function POST(request: Request) {
  let db;
  try {
    const body = await request.json();
    const resultId = uuidv4();

    if (!body.orderItemId) {
      return NextResponse.json(
        { error: 'Campo requerido: orderItemId' },
        { status: 400 }
      );
    }

    const dbPath = '/tmp/lab.db';
    try {
      // try sqlite insert
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      const db = new Database(dbPath);
      const stmt = db.prepare(`
        INSERT INTO results (id, orderItemId, sampleId, result, resultNumeric, unit, referenceRangeMin, referenceRangeMax, status, technicianId)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        resultId,
        body.orderItemId,
        body.sampleId || null,
        body.result || null,
        body.resultNumeric || null,
        body.unit || null,
        body.referenceRangeMin || null,
        body.referenceRangeMax || null,
        'completed',
        body.technicianId || null
      );

      const newResult = db.prepare('SELECT * FROM results WHERE id = ?').get(resultId);
      try { db.close(); } catch (e) {}
      return NextResponse.json({ result: newResult }, { status: 201 });
    } catch (err) {
      console.log('[v0] SQLite not available for creating result, using JSON fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const result = {
        id: resultId,
        orderItemId: body.orderItemId,
        sampleId: body.sampleId || null,
        result: body.result || null,
        resultNumeric: body.resultNumeric || null,
        unit: body.unit || null,
        referenceRangeMin: body.referenceRangeMin || null,
        referenceRangeMax: body.referenceRangeMax || null,
        status: 'completed',
        technicianId: body.technicianId || null,
        createdAt: new Date().toISOString()
      };
      store.addResult(result);
      return NextResponse.json({ result }, { status: 201 });
    }
  } catch (error) {
    console.error('[v0] Error creando resultado:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) db.close();
  }
}
