# Guía de Troubleshooting - Sistema de Laboratorio Clínico

## Problema: No puedo iniciar sesión

### Checklist de diagnóstico:

#### 1️⃣ ¿Ejecutaste `npm run db:init`?
Este es el paso **MÁS CRÍTICO**. Sin esto, no hay datos de usuarios.

```bash
npm run db:init
```

Deberías ver exactamente esto:
```
✓ Inicializando base de datos SQLite...
✓ Tablas creadas correctamente
✓ Datos de ejemplo insertados correctamente
✓ Base de datos inicializada exitosamente en: /tmp/lab.db
```

Si no ves estos mensajes, algo salió mal. Intenta:
```bash
npm install
npm run db:init
```

---

#### 2️⃣ ¿Existe el archivo de base de datos?

En Mac/Linux:
```bash
ls -lh /tmp/lab.db
```

Deberías ver algo como:
```
-rw-r--r--  1 user  staff  16K 16 Feb 14:30 /tmp/lab.db
```

Si **no existe**, el archivo nunca se creó. Ejecuta:
```bash
npm run db:init
```

Si **existe pero tiene 0 bytes**, la BD está corrupta:
```bash
rm /tmp/lab.db
npm run db:init
```

---

#### 3️⃣ ¿Está ejecutándose el servidor?

En tu terminal, después de `npm run dev`, deberías ver:
```
> next dev
  ▲ Next.js 16.x
  - Local:        http://localhost:3000
```

Si ves errores rojos, algo no está bien.

**Soluciona:**
```bash
npm install
npm run dev
```

---

#### 4️⃣ ¿Estás usando las credenciales correctas?

❌ **INCORRECTO:**
- admin (debería ser admin@lab.com)
- contraseña vacía
- "demo" (debería ser demo123)
- admin@localhost (debería ser admin@lab.com)

✅ **CORRECTO:**
- Email: `admin@lab.com`
- Contraseña: `demo123`

(SIN espacios al inicio o final)

---

### Errores específicos y sus soluciones:

#### Error: "Usuario no encontrado"

**Causa**: La base de datos no tiene los usuarios de prueba.

**Solución**:
```bash
npm run db:init
npm run dev
```

Luego intenta login de nuevo.

---

#### Error: "Contraseña incorrecta"

**Causa**: O escribiste mal la contraseña, o la BD está corrupta.

**Solución**:

Opción 1 - Verifica que escribas exactamente: `demo123`
- No "demo"
- No "123"
- No "demo1234"
- Exactamente: `demo123`

Opción 2 - Recrea la base de datos:
```bash
rm /tmp/lab.db
npm run db:init
npm run dev
```

---

#### Error: "Error al conectar con el servidor"

**Causa**: El servidor no está corriendo o está en otro puerto.

**Solución**:

1. Verifica que en la consola ves:
```
  ▲ Next.js 16.x
  - Local:        http://localhost:3000
```

2. Si ves error "Port 3000 already in use":
```bash
# Encuentra el proceso
lsof -i :3000

# O usa otro puerto
npm run dev -- -p 3001
```

3. Si el servidor no inicia:
```bash
npm install
npm run dev
```

---

#### Error: "Cannot find module 'better-sqlite3'"

**Causa**: Las dependencias no están instaladas.

**Solución**:
```bash
npm install better-sqlite3
npm run dev
```

O reinstalar todo:
```bash
rm -rf node_modules
npm install
npm run db:init
npm run dev
```

---

#### Error: "Error en servidor: SQLITE_CANTOPEN"

**Causa**: La base de datos no se puede abrir (permisos o no existe).

**Solución**:
```bash
# Verificar permisos
ls -l /tmp/lab.db
chmod 644 /tmp/lab.db

# O recrear
rm /tmp/lab.db
npm run db:init
npm run dev
```

---

#### Error: "Error en servidor: no such table: users"

**Causa**: La base de datos existe pero está vacía (sin tablas).

**Solución**:
```bash
rm /tmp/lab.db
npm run db:init
npm run dev
```

---

### Comando de diagnóstico rápido:

```bash
npm run db:verify
```

Este comando te mostrará:
- ✅ Si node_modules está instalado
- ✅ Si la base de datos existe
- ✅ Cuántos usuarios hay
- ✅ Si los archivos principales existen

---

### Paso a paso: Resetear todo

Si nada funciona, sigue estos pasos exactos:

```bash
# 1. Para cualquier servidor
Ctrl+C en la terminal

# 2. Elimina la BD
rm /tmp/lab.db

# 3. Reinstala dependencias
rm -rf node_modules
npm install

# 4. Inicializa la BD
npm run db:init

# Deberías ver:
# ✓ Inicializando base de datos SQLite...
# ✓ Tablas creadas correctamente
# ✓ Base de datos inicializada exitosamente

# 5. Inicia el servidor
npm run dev

# Deberías ver:
# ▲ Next.js 16.x
# - Local:        http://localhost:3000
# - ready - started server on 0.0.0.0:3000
```

Luego ve a http://localhost:3000 y prueba:
- Email: `admin@lab.com`
- Contraseña: `demo123`

---

### Verificar que todo está correcto:

1. **¿El login funcionó?**
   ✅ Deberías ver el dashboard del admin

2. **¿Qué ves en la consola del servidor?**
   ```
   [v0] Login attempt for email: admin@lab.com
   [v0] Login exitoso para: admin@lab.com
   ```
   Esto es bueno.

3. **¿Puedes ver pacientes?**
   En el dashboard, ve a Pacientes. Deberías ver 3 pacientes de prueba.

---

### Información para debugging:

Si aún no funciona, recopila esta información:

1. Output de `npm run db:verify`
2. Output de `npm run dev` (todos los mensajes de error)
3. Output de `ls -lh /tmp/lab.db`
4. Tu sistema operativo y versión de Node.js

```bash
# Mostrar versiones
node --version
npm --version
```

---

## Preguntas frecuentes

**P: ¿Debo ejecutar `npm run db:init` cada vez?**
R: NO. Solo la primera vez. La BD se persiste en `/tmp/lab.db`.

**P: ¿Puedo cambiar la contraseña?**
R: No desde la UI (aún). Pero es `demo123` para todos los usuarios de prueba.

**P: ¿Funciona en Windows?**
R: Sí, pero `/tmp/lab.db` será diferente. En Windows irá a C:\Temp\lab.db (aproximadamente).

**P: ¿Puedo hacer backup de la BD?**
R: Sí, copia `/tmp/lab.db` a donde quieras.

**P: ¿Cómo borro los datos?**
R: `rm /tmp/lab.db` y luego `npm run db:init` para empezar de nuevo.

---

## Contacto y soporte

Si el problema persiste:
1. Asegúrate de seguir exactamente estos pasos
2. Ejecuta `npm run db:verify` y revisa el output
3. Revisa los logs en la consola del servidor

¡El 99% de los problemas se resuelven con `npm run db:init` seguido de `npm run dev`!
