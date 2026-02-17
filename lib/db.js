const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

let db = null;

function getDbPath() {
  // En desarrollo usar /tmp
  if (process.env.NODE_ENV === 'development') {
    return '/tmp/lab.db';
  }
  
  // En producción usar una carpeta local
  const dataDir = path.join(process.cwd(), '.data');
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return path.join(dataDir, 'lab.db');
}

function getDb() {
  if (!db) {
    const dbPath = getDbPath();
    console.log('[v0] Conectando a DB en:', dbPath);
    
    // Verificar si el archivo existe
    if (!fs.existsSync(dbPath)) {
      console.error('[v0] Archivo DB no existe en:', dbPath);
    }
    
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
  return db;
}

function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

module.exports = { getDb, closeDb, getDbPath };
