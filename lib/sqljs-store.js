
async function ensureInit() {
  if (db && SQL) return;
  if (!SQL) {
    // Esto soluciona el error ENOENT cargando el WASM correctamente
    SQL = await initSqlJs({
      locateFile: file => `https://sql.js.org{file}`
    });
  }
  if (fs.existsSync(DB_FILE)) {
    const buf = fs.readFileSync(DB_FILE);
    db = new SQL.Database(new Uint8Array(buf));
  } else {
    db = new SQL.Database();
    createTables();
    persist();
  }
}
  if (fs.existsSync(DB_FILE)) {
    const buf = fs.readFileSync(DB_FILE);
    db = new SQL.Database(new Uint8Array(buf));
  } else {
    db = new SQL.Database();
    createTables();
    persist();
  }












const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

const DB_FILE = path.join(process.cwd(), '.data', 'sqlite.db');
let SQL = null;
let db = null;

async function ensureInit() {
  if (db && SQL) return;
  if (!SQL) SQL = await initSqlJs();
  if (fs.existsSync(DB_FILE)) {
    const buf = fs.readFileSync(DB_FILE);
    db = new SQL.Database(new Uint8Array(buf));
  } else {
    db = new SQL.Database();
    createTables();
    persist();
  }
}

function persist() {
  const data = db.export();
  const buffer = Buffer.from(data);
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DB_FILE, buffer);
}

function createTables() {
  const stmts = [
    `CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, email TEXT UNIQUE, password TEXT, fullName TEXT, role TEXT, phone TEXT, createdAt TEXT);`,
    `CREATE TABLE IF NOT EXISTS patients (id TEXT PRIMARY KEY, firstName TEXT, lastName TEXT, email TEXT, phone TEXT, dateOfBirth TEXT, gender TEXT, address TEXT, city TEXT, state TEXT, zipCode TEXT, emergencyContact TEXT, emergencyPhone TEXT, createdAt TEXT);`,
    `CREATE TABLE IF NOT EXISTS tests (id TEXT PRIMARY KEY, name TEXT, code TEXT, category TEXT, description TEXT, price REAL, createdAt TEXT);`,
    `CREATE TABLE IF NOT EXISTS orders (id TEXT PRIMARY KEY, patientId TEXT, doctorId TEXT, orderDate TEXT, status TEXT, notes TEXT, createdAt TEXT);`,
    `CREATE TABLE IF NOT EXISTS order_items (id TEXT PRIMARY KEY, orderId TEXT, testId TEXT, status TEXT, createdAt TEXT);`,
    `CREATE TABLE IF NOT EXISTS results (id TEXT PRIMARY KEY, orderItemId TEXT, sampleId TEXT, result TEXT, resultNumeric REAL, unit TEXT, referenceRangeMin REAL, referenceRangeMax REAL, status TEXT, technicianId TEXT, createdAt TEXT);`
  ];
  stmts.forEach(s => db.run(s));
}

function rowsFromStmt(stmt) {
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

module.exports = {
  async getUsers() {
    await ensureInit();
    const stmt = db.prepare('SELECT * FROM users ORDER BY createdAt DESC');
    return rowsFromStmt(stmt);
  },
  async getPatients() {
    await ensureInit();
    const stmt = db.prepare('SELECT * FROM patients ORDER BY createdAt DESC');
    return rowsFromStmt(stmt);
  },
  async addPatient(p) {
    await ensureInit();
    const stmt = db.prepare(`INSERT INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode, emergencyContact, emergencyPhone, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`);
    stmt.run([p.id, p.firstName, p.lastName, p.email, p.phone, p.dateOfBirth, p.gender, p.address, p.city, p.state, p.zipCode, p.emergencyContact, p.emergencyPhone, p.createdAt || new Date().toISOString()]);
    stmt.free();
    persist();
    return p;
  },
  async getTests() {
    await ensureInit();
    const stmt = db.prepare('SELECT * FROM tests ORDER BY name ASC');
    return rowsFromStmt(stmt);
  },
  async getOrders() {
    await ensureInit();
    const stmt = db.prepare('SELECT * FROM orders ORDER BY orderDate DESC');
    return rowsFromStmt(stmt);
  },
  async addOrder(order, items) {
    await ensureInit();
    const st = db.prepare('INSERT INTO orders (id, patientId, doctorId, orderDate, status, notes, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
    st.run([order.id, order.patientId, order.doctorId, order.orderDate || new Date().toISOString(), order.status || 'pending', order.notes || null, order.createdAt || new Date().toISOString()]);
    st.free();
    const its = db.prepare('INSERT INTO order_items (id, orderId, testId, status, createdAt) VALUES (?, ?, ?, ?, ?)');
    items.forEach(i => its.run([i.id, i.orderId, i.testId, i.status || 'pending', i.createdAt || new Date().toISOString()]));
    its.free();
    persist();
    return { order, items };
  },
  async getResults() {
    await ensureInit();
    const stmt = db.prepare('SELECT * FROM results ORDER BY createdAt DESC');
    return rowsFromStmt(stmt);
  },
  async addResult(r) {
    await ensureInit();
    const st = db.prepare('INSERT INTO results (id, orderItemId, sampleId, result, resultNumeric, unit, referenceRangeMin, referenceRangeMax, status, technicianId, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    st.run([r.id, r.orderItemId, r.sampleId, r.result, r.resultNumeric, r.unit, r.referenceRangeMin, r.referenceRangeMax, r.status || 'completed', r.technicianId || null, r.createdAt || new Date().toISOString()]);
    st.free();
    persist();
    return r;
  },
  async writeInitialMockToDb(mock) {
    await ensureInit();
    if (mock.users) {
      const st = db.prepare('INSERT OR IGNORE INTO users (id, email, password, fullName, role, phone, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
      mock.users.forEach(u => st.run([u.id, u.email, u.password, u.fullName, u.role, u.phone, u.createdAt || new Date().toISOString()]));
      st.free();
    }
    if (mock.patients) {
      const st = db.prepare('INSERT OR IGNORE INTO patients (id, firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode, emergencyContact, emergencyPhone, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
      mock.patients.forEach(p => st.run([p.id, p.firstName, p.lastName, p.email, p.phone, p.dateOfBirth, p.gender, p.address, p.city, p.state, p.zipCode, p.emergencyContact, p.emergencyPhone, p.createdAt || new Date().toISOString()]));
      st.free();
    }
    if (mock.tests) {
      const st = db.prepare('INSERT OR IGNORE INTO tests (id, name, code, category, description, price, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)');
      mock.tests.forEach(t => st.run([t.id, t.name, t.code, t.category, t.description || null, t.price || null, t.createdAt || new Date().toISOString()]));
      st.free();
    }
    persist();
  }
};



// Asegúrate de que apunte al archivo que copiaste a public/
