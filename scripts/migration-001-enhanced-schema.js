const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Usar la misma ruta que la BD existente
const dbPath = '/tmp/lab.db';

console.log('Ejecutando migración de esquema mejorado...');
console.log('Ruta de base de datos:', dbPath);

const db = new Database(dbPath);

try {
  // 1. Agregar columnas a tabla users si no existen
  console.log('Actualizando tabla users...');
  db.exec(`
    ALTER TABLE users ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'suspended'));
    ALTER TABLE users ADD COLUMN IF NOT EXISTS lastLogin DATETIME;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS patientId TEXT;
  `);

  // 2. Crear tabla test_categories si no existe
  console.log('Creando tabla test_categories...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS test_categories (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL UNIQUE,
      description TEXT,
      color TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 3. Mejorar tabla tests con categoría como FK
  console.log('Mejorando tabla tests...');
  db.exec(`
    ALTER TABLE tests ADD COLUMN IF NOT EXISTS categoryId TEXT;
    ALTER TABLE tests ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive'));
  `);

  // 4. Crear tabla test_parameters para parámetros dinámicos
  console.log('Creando tabla test_parameters...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS test_parameters (
      id TEXT PRIMARY KEY,
      testId TEXT NOT NULL,
      name TEXT NOT NULL,
      code TEXT NOT NULL,
      unit TEXT NOT NULL,
      referenceMin DECIMAL(15, 4),
      referenceMax DECIMAL(15, 4),
      abnormalCriteria TEXT,
      displayOrder INTEGER DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (testId) REFERENCES tests(id)
    )
  `);

  // 5. Mejorar tabla results para usar test_parameters
  console.log('Mejorando tabla results...');
  db.exec(`
    ALTER TABLE results ADD COLUMN IF NOT EXISTS parameterId TEXT;
    ALTER TABLE results ADD COLUMN IF NOT EXISTS interpretation TEXT;
    ALTER TABLE results ADD COLUMN IF NOT EXISTS flagged BOOLEAN DEFAULT 0;
  `);

  // 6. Agregar auditoría de cambios de estado
  console.log('Creando tabla state_changes...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS state_changes (
      id TEXT PRIMARY KEY,
      entityType TEXT NOT NULL,
      entityId TEXT NOT NULL,
      oldStatus TEXT,
      newStatus TEXT,
      userId TEXT,
      reason TEXT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // 7. Mejorar tabla order_items con auditoría
  console.log('Mejorando tabla order_items...');
  db.exec(`
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS technicianId TEXT;
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS startedAt DATETIME;
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS completedAt DATETIME;
    ALTER TABLE order_items ADD COLUMN IF NOT EXISTS notes TEXT;
  `);

  // 8. Crear tabla notifications para alertas a pacientes
  console.log('Creando tabla notifications...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS notifications (
      id TEXT PRIMARY KEY,
      userId TEXT NOT NULL,
      type TEXT NOT NULL,
      title TEXT NOT NULL,
      message TEXT,
      relatedEntityId TEXT,
      read BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (userId) REFERENCES users(id)
    )
  `);

  // 9. Crear índices para mejor rendimiento
  console.log('Creando índices...');
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
    CREATE INDEX IF NOT EXISTS idx_orders_patientId ON orders(patientId);
    CREATE INDEX IF NOT EXISTS idx_orders_status ON orders(status);
    CREATE INDEX IF NOT EXISTS idx_order_items_orderId ON order_items(orderId);
    CREATE INDEX IF NOT EXISTS idx_order_items_status ON order_items(status);
    CREATE INDEX IF NOT EXISTS idx_results_orderItemId ON results(orderItemId);
    CREATE INDEX IF NOT EXISTS idx_results_status ON results(status);
    CREATE INDEX IF NOT EXISTS idx_test_parameters_testId ON test_parameters(testId);
    CREATE INDEX IF NOT EXISTS idx_notifications_userId ON notifications(userId);
    CREATE INDEX IF NOT EXISTS idx_state_changes_entityId ON state_changes(entityId);
  `);

  console.log('Migraciones ejecutadas exitosamente');

} catch (error) {
  if (error.message.includes('duplicate column name')) {
    console.log('Columnas ya existen, continuando...');
  } else {
    throw error;
  }
} finally {
  db.close();
  console.log('Migración completada');
}
