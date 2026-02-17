#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🔍 Verificando setup del Sistema de Laboratorio Clínico...\n');

const checks = [];

// Check 1: Verificar node_modules
console.log('1. Verificando dependencias...');
const nodeModulesPath = path.join(__dirname, '../node_modules');
if (fs.existsSync(nodeModulesPath)) {
  console.log('   ✅ node_modules encontrado\n');
  checks.push(true);
} else {
  console.log('   ❌ node_modules NO encontrado');
  console.log('   Solución: Ejecuta `npm install` o `pnpm install`\n');
  checks.push(false);
}

// Check 2: Verificar base de datos
console.log('2. Verificando base de datos...');
const dbPath = '/tmp/lab.db';
if (fs.existsSync(dbPath)) {
  const stats = fs.statSync(dbPath);
  console.log(`   ✅ Base de datos encontrada (${stats.size} bytes)\n`);
  
  // Intentar conectar
  try {
    const Database = require('better-sqlite3');
    const db = new Database(dbPath);
    
    const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
    const patientCount = db.prepare('SELECT COUNT(*) as count FROM patients').get();
    const testCount = db.prepare('SELECT COUNT(*) as count FROM tests').get();
    
    console.log(`   📊 Registros encontrados:`);
    console.log(`      - Usuarios: ${userCount.count}`);
    console.log(`      - Pacientes: ${patientCount.count}`);
    console.log(`      - Pruebas: ${testCount.count}\n`);
    
    db.close();
    
    if (userCount.count > 0) {
      checks.push(true);
    } else {
      checks.push(false);
      console.log('   ⚠️  Base de datos vacía\n');
    }
  } catch (error) {
    console.log(`   ❌ Error conectando a BD: ${error.message}\n`);
    checks.push(false);
  }
} else {
  console.log('   ❌ Base de datos NO encontrada en', dbPath);
  console.log('   Solución: Ejecuta `npm run db:init`\n');
  checks.push(false);
}

// Check 3: Verificar archivos clave
console.log('3. Verificando archivos principales...');
const keyFiles = [
  'app/page.tsx',
  'app/api/auth/login/route.ts',
  'app/api/patients/route.ts',
  'package.json'
];

let filesOk = true;
keyFiles.forEach(file => {
  const fullPath = path.join(__dirname, '../', file);
  if (!fs.existsSync(fullPath)) {
    console.log(`   ❌ Falta: ${file}`);
    filesOk = false;
  }
});

if (filesOk) {
  console.log('   ✅ Archivos principales encontrados\n');
  checks.push(true);
} else {
  console.log('');
  checks.push(false);
}

// Resumen
console.log('═══════════════════════════════════════════════════════');
const allOk = checks.every(c => c);

if (allOk) {
  console.log('✅ ¡Setup completado correctamente!');
  console.log('\nPuedes iniciar el servidor con:');
  console.log('   npm run dev\n');
} else {
  console.log('❌ Hay problemas en el setup.');
  console.log('\nSigue estos pasos:');
  console.log('1. npm install');
  console.log('2. npm run db:init');
  console.log('3. npm run dev\n');
}

process.exit(allOk ? 0 : 1);
