const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

// Usar una ruta en /tmp que siempre existe
const dbPath = '/tmp/lab.db';

console.log('Ruta de base de datos:', dbPath);

const db = new Database(dbPath);

console.log('Inicializando base de datos SQLite...');

// Crear tabla users
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    fullName TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('admin', 'receptionist', 'technician', 'doctor', 'patient')),
    phone TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Crear tabla patients
db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    firstName TEXT NOT NULL,
    lastName TEXT NOT NULL,
    email TEXT UNIQUE,
    phone TEXT NOT NULL,
    dateOfBirth DATE NOT NULL,
    gender TEXT CHECK(gender IN ('M', 'F', 'O')),
    address TEXT,
    city TEXT,
    state TEXT,
    zipCode TEXT,
    emergencyContact TEXT,
    emergencyPhone TEXT,
    medicalHistory TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Crear tabla tests
db.exec(`
  CREATE TABLE IF NOT EXISTS tests (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT UNIQUE NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10, 2),
    turnaroundHours INTEGER,
    requiresPreparation BOOLEAN DEFAULT 0,
    preparationInstructions TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Crear tabla orders
db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id TEXT PRIMARY KEY,
    patientId TEXT NOT NULL,
    doctorId TEXT,
    orderDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    notes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (patientId) REFERENCES patients(id),
    FOREIGN KEY (doctorId) REFERENCES users(id)
  )
`);

// Crear tabla order_items
db.exec(`
  CREATE TABLE IF NOT EXISTS order_items (
    id TEXT PRIMARY KEY,
    orderId TEXT NOT NULL,
    testId TEXT NOT NULL,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_progress', 'completed', 'cancelled')),
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (orderId) REFERENCES orders(id),
    FOREIGN KEY (testId) REFERENCES tests(id)
  )
`);

// Crear tabla samples
db.exec(`
  CREATE TABLE IF NOT EXISTS samples (
    id TEXT PRIMARY KEY,
    orderId TEXT NOT NULL,
    sampleType TEXT NOT NULL,
    collectionDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    collectionMethod TEXT,
    collectorId TEXT,
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'in_transit', 'received', 'rejected', 'processed')),
    volume TEXT,
    notes TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (orderId) REFERENCES orders(id),
    FOREIGN KEY (collectorId) REFERENCES users(id)
  )
`);

// Crear tabla results
db.exec(`
  CREATE TABLE IF NOT EXISTS results (
    id TEXT PRIMARY KEY,
    orderItemId TEXT NOT NULL,
    sampleId TEXT,
    result TEXT,
    resultNumeric DECIMAL(15, 4),
    unit TEXT,
    referenceRangeMin DECIMAL(15, 4),
    referenceRangeMax DECIMAL(15, 4),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'completed', 'reviewed')),
    technicianId TEXT,
    reviewedBy TEXT,
    reviewDate DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (orderItemId) REFERENCES order_items(id),
    FOREIGN KEY (sampleId) REFERENCES samples(id),
    FOREIGN KEY (technicianId) REFERENCES users(id),
    FOREIGN KEY (reviewedBy) REFERENCES users(id)
  )
`);

// Crear tabla audit_logs
db.exec(`
  CREATE TABLE IF NOT EXISTS audit_logs (
    id TEXT PRIMARY KEY,
    userId TEXT,
    action TEXT NOT NULL,
    entityType TEXT,
    entityId TEXT,
    changes TEXT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (userId) REFERENCES users(id)
  )
`);

console.log('Tablas creadas correctamente');

// Hash de la contraseña de prueba (demo123)
const hashedPassword = bcrypt.hashSync('demo123', 10);

// Insertar usuarios
const insertUser = db.prepare(`
  INSERT OR IGNORE INTO users (id, email, password, fullName, role, phone) 
  VALUES (?, ?, ?, ?, ?, ?)
`);

const users = [
  [uuidv4(), 'admin@lab.com', hashedPassword, 'Administrador', 'admin', '+34 600 111 111'],
  [uuidv4(), 'recepcion@lab.com', hashedPassword, 'María García', 'receptionist', '+34 600 222 222'],
  [uuidv4(), 'tecnico@lab.com', hashedPassword, 'Juan López', 'technician', '+34 600 333 333'],
  [uuidv4(), 'doctor@lab.com', hashedPassword, 'Dra. Patricia Ruiz', 'doctor', '+34 600 444 444'],
  [uuidv4(), 'paciente@lab.com', hashedPassword, 'Carlos Rodríguez', 'patient', '+34 600 555 555']
];

users.forEach(user => insertUser.run(...user));

// Insertar pacientes
const insertPatient = db.prepare(`
  INSERT OR IGNORE INTO patients 
  (id, firstName, lastName, email, phone, dateOfBirth, gender, address, city, state, zipCode, emergencyContact, emergencyPhone) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const patients = [
  [uuidv4(), 'Carlos', 'Rodríguez', 'carlos@example.com', '+34 600 555 555', '1985-03-15', 'M', 'Calle Principal 123', 'Madrid', 'Madrid', '28001', 'Ana Rodríguez', '+34 600 666 666'],
  [uuidv4(), 'Laura', 'Fernández', 'laura@example.com', '+34 600 777 777', '1990-07-22', 'F', 'Avenida Secundaria 456', 'Barcelona', 'Barcelona', '08002', 'Miguel Fernández', '+34 600 888 888'],
  [uuidv4(), 'Roberto', 'Martínez', 'roberto@example.com', '+34 600 999 999', '1975-11-10', 'M', 'Plaza Central 789', 'Valencia', 'Valencia', '46001', 'Isabel Martínez', '+34 600 101 010']
];

patients.forEach(patient => insertPatient.run(...patient));

// Insertar pruebas
const insertTest = db.prepare(`
  INSERT OR IGNORE INTO tests 
  (id, name, code, category, description, price, turnaroundHours, requiresPreparation, preparationInstructions) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const tests = [
  [uuidv4(), 'Hemograma Completo', 'HC001', 'Hematología', 'Análisis completo de sangre', 25.00, 4, 0, null],
  [uuidv4(), 'Química Sanguínea', 'QS002', 'Química Clínica', 'Panel completo de química sanguínea', 35.00, 4, 0, null],
  [uuidv4(), 'Análisis de Orina', 'AO003', 'Uroanálisis', 'Análisis completo de orina', 15.00, 2, 0, null],
  [uuidv4(), 'Perfil Lipídico', 'PL004', 'Química Clínica', 'Colesterol total, HDL, LDL y triglicéridos', 30.00, 4, 0, null],
  [uuidv4(), 'Glucosa en Ayunas', 'GA005', 'Química Clínica', 'Medición de glucosa en sangre', 12.00, 2, 1, 'Ayunar 8-12 horas antes del análisis'],
  [uuidv4(), 'Prueba de Función Hepática', 'PFH006', 'Química Clínica', 'ALT, AST, ALP, bilirrubina total', 28.00, 4, 0, null],
  [uuidv4(), 'Cultivo Bacteriano', 'CB007', 'Microbiología', 'Cultivo e identificación de bacterias', 45.00, 48, 0, null],
  [uuidv4(), 'Pruebas de Coagulación', 'PC008', 'Hematología', 'PT, INR, aPTT, tiempo de trombina', 40.00, 4, 0, null]
];

tests.forEach(test => insertTest.run(...test));

console.log('Datos de ejemplo insertados correctamente');

db.close();
console.log('Base de datos inicializada exitosamente en:', dbPath);
