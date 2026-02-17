const fs = require('fs');
const path = require('path');

const dataDir = path.join(process.cwd(), '.data');
const mockPath = path.join(process.cwd(), 'data', 'mock-db.json');

function ensureDataDir() {
  if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
}

function readMock() {
  if (fs.existsSync(mockPath)) {
    const raw = fs.readFileSync(mockPath, 'utf8');
    return JSON.parse(raw);
  }
  return { users: [], patients: [], tests: [], orders: [], order_items: [], results: [] };
}

function writeDataToProject(data) {
  ensureDataDir();
  const out = path.join(dataDir, 'db.json');
  fs.writeFileSync(out, JSON.stringify(data, null, 2), 'utf8');
  return out;
}

function readData() {
  ensureDataDir();
  const out = path.join(dataDir, 'db.json');
  if (fs.existsSync(out)) {
    return JSON.parse(fs.readFileSync(out, 'utf8'));
  }
  const initial = readMock();
  fs.writeFileSync(out, JSON.stringify(initial, null, 2), 'utf8');
  return initial;
}

function saveData(data) {
  ensureDataDir();
  const out = path.join(dataDir, 'db.json');
  fs.writeFileSync(out, JSON.stringify(data, null, 2), 'utf8');
}

module.exports = {
  getUsers() { const d = readData(); return d.users || []; },
  getPatients() { const d = readData(); return d.patients || []; },
  addPatient(patient) { const d = readData(); d.patients = d.patients || []; d.patients.unshift(patient); saveData(d); return patient; },
  getTests() { const d = readData(); return d.tests || []; },
  getOrders() { const d = readData(); return d.orders || []; },
  addOrder(order, items) { const d = readData(); d.orders = d.orders || []; d.order_items = d.order_items || []; d.orders.unshift(order); (items||[]).forEach(i => d.order_items.push(i)); saveData(d); return { order, items }; },
  getResults() { const d = readData(); return d.results || []; },
  addResult(result) { const d = readData(); d.results = d.results || []; d.results.unshift(result); saveData(d); return result; },
  writeInitialMockToData() { const mock = readMock(); writeDataToProject(mock); }
};
