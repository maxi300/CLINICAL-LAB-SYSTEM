# Setup del Sistema de Laboratorio Clínico

## Pasos IMPORTANTES para configurar el sistema:

### 1. Instalar dependencias
```bash
npm install
# o
pnpm install
```

Esto instalará `better-sqlite3` y todas las dependencias necesarias.

### 2. INICIALIZAR LA BASE DE DATOS (PASO CRÍTICO)
```bash
npm run db:init
# o
pnpm db:init
```

**IMPORTANTE:** Este paso es OBLIGATORIO antes de iniciar el servidor.
Esto creará el archivo `/tmp/lab.db` con todas las tablas y datos de prueba.

Verifica que el comando se ejecute correctamente:
```
✓ Inicializando base de datos SQLite...
✓ Tablas creadas correctamente
✓ Datos de ejemplo insertados correctamente
✓ Base de datos inicializada exitosamente en: /tmp/lab.db
```

### 3. Iniciar el servidor de desarrollo
```bash
npm run dev
# o
pnpm dev
```

El servidor estará disponible en `http://localhost:3000`

Si ves mensajes como `[v0] GET /api/auth/login - conectando a /tmp/lab.db` en la consola, significa que la app está funcionando.

## Credenciales de prueba:

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Admin | admin@lab.com | demo123 |
| Recepcionista | recepcion@lab.com | demo123 |
| Técnico | tecnico@lab.com | demo123 |
| Doctor | doctor@lab.com | demo123 |
| Paciente | paciente@lab.com | demo123 |

## Solución de problemas - Checklist:

### El login no funciona - Verificar en orden:

1. **¿Ejecutaste `npm run db:init`?**
   - Este es el paso MÁS importante
   - Debe ejecutarse ANTES de iniciar el servidor
   - Debes ver el mensaje: "Base de datos inicializada exitosamente"

2. **¿La base de datos fue creada?**
   ```bash
   ls -la /tmp/lab.db
   ```
   - El archivo debe existir y tener tamaño > 0

3. **¿Hay errores en la consola del servidor?**
   - Busca mensajes rojo como "Error en login:"
   - Copia el mensaje de error completo para diagnóstico

4. **¿Estás usando las credenciales correctas?**
   - Email: admin@lab.com (NO es "admin@localhost")
   - Contraseña: demo123 (NO es vacía)

5. **¿Está ejecutándose el servidor?**
   - Deberías ver "ready - started server on 0.0.0.0:3000"
   - Intenta acceder a http://localhost:3000

### Error "Usuario no encontrado"
- Solución: Ejecuta `npm run db:init` nuevamente
- Esto recreará la base de datos con los usuarios de prueba

### Error "Error en servidor"
- Revisa la consola del servidor
- Ejecuta: `npm run db:init`
- Reinicia el servidor: `npm run dev`

### Error "Contraseña incorrecta"
- Verifica que escribas exactamente: `demo123`
- No incluyas espacios al principio o final

### Error "Cannot find module 'better-sqlite3'"
```bash
npm install better-sqlite3
# o
pnpm add better-sqlite3
```

### Error "Error al conectar con el servidor"
- Verifica que el servidor esté activo (http://localhost:3000 disponible)
- Revisa que no haya otro proceso usando el puerto 3000
- Reinicia: `npm run dev`

## Flujo de trabajar:

1. Terminal 1 - Inicializar BD:
   ```
   npm run db:init
   ```

2. Terminal 2 - Iniciar servidor:
   ```
   npm run dev
   ```

3. Browser - Ir a http://localhost:3000 y loguease con las credenciales

## Roles disponibles:

- **Admin**: Acceso total al sistema, gestión de usuarios, reportes
- **Recepcionista**: Registro de pacientes, creación de órdenes
- **Técnico**: Procesamiento de muestras, ingreso de resultados
- **Doctor**: Solicitud de pruebas, revisión de resultados
- **Paciente**: Ver propias órdenes y resultados
