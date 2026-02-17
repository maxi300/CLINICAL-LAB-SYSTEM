import { NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

// We'll try native sqlite first; if it fails, use JSON store fallback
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
    console.log('[v0] GET /api/patients - conectando a', dbPath);

    try {
      // try sqlite
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      db = new Database(dbPath);
      const patients = db.prepare('SELECT * FROM patients ORDER BY createdAt DESC').all();
      return NextResponse.json({ patients });
    } catch (err) {
      console.log('[v0] SQLite not available, using JSON store fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const patients = store.getPatients();
      return NextResponse.json({ patients });
    }
  } catch (error) {
    console.error('[v0] Error obteniendo pacientes:', error);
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
    const id = uuidv4();

    if (!body.firstName || !body.lastName || !body.phone || !body.dateOfBirth) {
      return NextResponse.json(
        { error: 'Campos requeridos: firstName, lastName, phone, dateOfBirth' },
        { status: 400 }
      );
    }

    const dbPath = '/tmp/lab.db';
    try {
      // try sqlite insert
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const Database = require('better-sqlite3');
      db = new Database(dbPath);

      const stmt = db.prepare(`
        INSERT INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode, emergencyContact, emergencyPhone)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      stmt.run(
        id,
        body.firstName,
        body.lastName,
        body.email || null,
        body.phone,
        body.dateOfBirth,
        body.gender || null,
        body.address || null,
        body.city || null,
        body.state || null,
        body.zipCode || null,
        body.emergencyContact || null,
        body.emergencyPhone || null
      );

      const newPatient = db.prepare('SELECT * FROM patients WHERE id = ?').get(id);
      return NextResponse.json({ patient: newPatient }, { status: 201 });
    } catch (err) {
      console.log('[v0] SQLite not available for insert, using JSON store fallback:', err && err.message);
      const store = tryRequireJsonStore();
      if (!store) throw err;
      const newPatient = {
        id,
        firstName: body.firstName,
        lastName: body.lastName,
        email: body.email || null,
        phone: body.phone,
        dateOfBirth: body.dateOfBirth,
        gender: body.gender || null,
        address: body.address || null,
        city: body.city || null,
        state: body.state || null,
        zipCode: body.zipCode || null,
        emergencyContact: body.emergencyContact || null,
        emergencyPhone: body.emergencyPhone || null,
        createdAt: new Date().toISOString()
      };
      store.addPatient(newPatient);
      return NextResponse.json({ patient: newPatient }, { status: 201 });
    }
  } catch (error) {
    console.error('[v0] Error creando paciente:', error);
    return NextResponse.json(
      { error: `Error en servidor: ${error instanceof Error ? error.message : 'Unknown error'}` },
      { status: 500 }
    );
  } finally {
    if (db) db.close();
  }
}
