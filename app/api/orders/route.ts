import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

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
    console.log('[v0] GET /api/orders - conectando a', dbPath);
    try {
      // try sqlite
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      db = new Database(dbPath);
      const orders = db.prepare(`
        SELECT o.*, 
               p.firstName, p.lastName, p.email,
               GROUP_CONCAT(t.name) as test_names
        FROM orders o
        LEFT JOIN patients p ON o.patientId = p.id
        LEFT JOIN order_items oi ON o.id = oi.orderId
        LEFT JOIN tests t ON oi.testId = t.id
        GROUP BY o.id
        ORDER BY o.orderDate DESC
      `).all();
      return NextResponse.json({ orders });
    } catch (err) {
      console.log('[v0] SQLite not available for orders, using JSON fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const orders = store.getOrders();
      return NextResponse.json({ orders });
    }
  } catch (error) {
    console.error('[v0] Error obteniendo órdenes:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) try { db.close(); } catch (e) {}
  }
}

export async function POST(request: Request) {
  let db;
  try {
    const body = await request.json();
    const orderId = uuidv4();

    if (!body.patientId || !body.testIds || !Array.isArray(body.testIds)) {
      return NextResponse.json(
        { error: 'Campos requeridos: patientId, testIds (array)' },
        { status: 400 }
      );
    }

    const dbPath = '/tmp/lab.db';
    try {
      // try sqlite insert
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      db = new Database(dbPath);
      
      // Crear orden
      const orderStmt = db.prepare(`
        INSERT INTO orders (id, patientId, doctorId, status, notes)
        VALUES (?, ?, ?, ?, ?)
      `);
      
      orderStmt.run(orderId, body.patientId, body.doctorId || null, 'pending', body.notes || null);

      // Agregar items de pruebas
      const itemStmt = db.prepare(`
        INSERT INTO order_items (id, orderId, testId, status)
        VALUES (?, ?, ?, ?)
      `);

      body.testIds.forEach((testId: string) => {
        itemStmt.run(uuidv4(), orderId, testId, 'pending');
      });

      const newOrder = db.prepare(`
        SELECT o.*, 
               p.firstName, p.lastName, p.email,
               GROUP_CONCAT(t.name) as test_names
        FROM orders o
        LEFT JOIN patients p ON o.patientId = p.id
        LEFT JOIN order_items oi ON o.id = oi.orderId
        LEFT JOIN tests t ON oi.testId = t.id
        WHERE o.id = ?
        GROUP BY o.id
      `).get(orderId);

      return NextResponse.json({ order: newOrder }, { status: 201 });
    } catch (err) {
      console.log('[v0] SQLite not available for creating order, using JSON fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const order = {
        id: orderId,
        patientId: body.patientId,
        doctorId: body.doctorId || null,
        orderDate: new Date().toISOString(),
        status: 'pending',
        notes: body.notes || null
      };
      const items = (body.testIds || []).map((testId: string) => ({ id: uuidv4(), orderId, testId, status: 'pending' }));
      store.addOrder(order, items);
      return NextResponse.json({ order: { ...order, test_names: items.map(i => i.testId).join(',') } }, { status: 201 });
    }
  } catch (error) {
    console.error('[v0] Error creando orden:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) db.close();
  }
}
