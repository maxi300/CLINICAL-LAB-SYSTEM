import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';

async function trySqliteLogin(dbPath, email, password) {
  try {
    // require at runtime to allow environments without native better-sqlite3
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const Database = require('better-sqlite3');
    const db = new Database(dbPath);
    try {
      const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
      if (!user) return { error: 'Usuario no encontrado', status: 401 };
      const isValidPassword = bcrypt.compareSync(password, user.password);
      if (!isValidPassword) return { error: 'Contraseña incorrecta', status: 401 };
      const { password: _, ...userWithoutPassword } = user;
      return { success: true, user: userWithoutPassword };
    } finally {
      try { db.close(); } catch (e) {}
    }
  } catch (e) {
    // signal that sqlite path is not usable
    return { sqliteError: e };
  }
}

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    console.log('[v0] Login attempt for email:', email);

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email y contraseña son requeridos' },
        { status: 400 }
      );
    }

    // prefer /tmp in development (matches scripts/init-db.js)
    const dbPath = '/tmp/lab.db';

    // First try the regular native sqlite path
    const sqliteResult = await trySqliteLogin(dbPath, email, password);
    if (!sqliteResult || sqliteResult.sqliteError) {
      // Fallback to JSON mock DB inside project
      try {
        const mockPath = path.join(process.cwd(), 'data', 'mock-db.json');
        const raw = fs.readFileSync(mockPath, 'utf8');
        const json = JSON.parse(raw);
        const user = (json.users || []).find(u => u.email === email);
        if (!user) {
          console.log('[v0] Usuario no encontrado (mock):', email);
          return NextResponse.json({ error: 'Usuario no encontrado' }, { status: 401 });
        }
        // Support both bcrypt hashes and plaintext fallback passwords in mock
        let valid = false;
        if (typeof user.password === 'string' && user.password.startsWith('$2')) {
          valid = bcrypt.compareSync(password, user.password);
        } else {
          valid = password === user.password;
        }
        if (!valid) {
          console.log('[v0] Contraseña inválida (mock) para:', email);
          return NextResponse.json({ error: 'Contraseña incorrecta' }, { status: 401 });
        }
        const { password: _, ...userWithoutPassword } = user;
        return NextResponse.json({ success: true, user: userWithoutPassword });
      } catch (err) {
        console.error('[v0] Fallback JSON DB error:', err);
        return NextResponse.json({ error: 'Error en servidor: ' + err.message }, { status: 500 });
      }
    }

    // native sqlite succeeded
    if (sqliteResult.error) {
      return NextResponse.json({ error: sqliteResult.error }, { status: sqliteResult.status });
    }

    return NextResponse.json({ success: true, user: sqliteResult.user });
  } catch (error) {
    console.error('[v0] Error en login:', error);
    return NextResponse.json(
      { error: 'Error en servidor: ' + error.message },
      { status: 500 }
    );
  }
}
