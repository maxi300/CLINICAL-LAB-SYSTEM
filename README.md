# Sistema de Gestión de Laboratorio Clínico

Un sistema web completo para la gestión de laboratorios clínicos. Permite el registro de pacientes, creación de órdenes de análisis, gestión de muestras, ingreso de resultados y reportería.

## Características principales

- ✅ **Autenticación con roles** (Admin, Recepcionista, Técnico, Doctor, Paciente)
- ✅ **Gestión de pacientes** - Registro, búsqueda, historial
- ✅ **Sistema de órdenes** - Crear, seguimiento y estado
- ✅ **Procesamiento de muestras** - Recepción, procesamiento
- ✅ **Ingreso de resultados** - Con valores de referencia
- ✅ **Portal del paciente** - Acceso a propios resultados
- ✅ **Reportería y análisis** - Estadísticas del laboratorio
- ✅ **Responsive design** - Funciona en desktop y móvil
- ✅ **Base de datos SQLite** - Fácil de desplegar

## Requisitos previos

- Node.js 16+ (recomendado 18 o superior)
- npm o pnpm
- 50MB de espacio en disco

## Instalación y Setup

### Paso 1: Clonar o descargar el proyecto
```bash
cd lab-clinic-system
```

### Paso 2: Instalar dependencias
```bash
npm install
# o si usas pnpm
pnpm install
```

### Paso 3: Inicializar la base de datos (IMPORTANTE)
```bash
npm run db:init
```

Deberías ver:
```
✓ Inicializando base de datos SQLite...
✓ Tablas creadas correctamente
✓ Datos de ejemplo insertados correctamente
✓ Base de datos inicializada exitosamente en: /tmp/lab.db
```

### Paso 4: Iniciar el servidor
```bash
npm run dev
```

El sistema estará disponible en: **http://localhost:3000**

## Credenciales de prueba

| Rol | Email | Contraseña |
|-----|-------|-----------|
| Admin | admin@lab.com | demo123 |
| Recepcionista | recepcion@lab.com | demo123 |
| Técnico | tecnico@lab.com | demo123 |
| Doctor | doctor@lab.com | demo123 |
| Paciente | paciente@lab.com | demo123 |

## Uso del sistema

### Para Administradores
1. Acceder con `admin@lab.com`
2. Gestionar usuarios del sistema
3. Catálogo de pruebas disponibles
4. Ver reportes y estadísticas
5. Gestión de pacientes y órdenes

### Para Recepcionistas
1. Registrar nuevos pacientes
2. Crear órdenes de análisis
3. Asignar doctores
4. Ver estado de órdenes creadas

### Para Técnicos
1. Recibir y procesarprocesar muestras
2. Ingresar resultados de análisis
3. Revisar órdenes pendientes
4. Cargar datos de laboratorio

### Para Doctores
1. Solicitar pruebas a pacientes
2. Revisar resultados de pacientes
3. Ver historial de análisis
4. Emitir interpretaciones

### Para Pacientes
1. Ver propias órdenes
2. Consultar resultados
3. Ver interpretaciones
4. Descargar reportes

## Estructura del proyecto

```
lab-clinic-system/
├── app/
│   ├── page.tsx              # Página de login
│   ├── admin/                # Dashboard y módulos admin
│   ├── receptionist/         # Módulos recepcionista
│   ├── technician/           # Módulos técnico
│   ├── doctor/               # Módulos doctor
│   ├── patient/              # Módulos paciente
│   └── api/                  # APIs REST
├── components/               # Componentes reutilizables
├── hooks/                    # Custom hooks
├── lib/                      # Utilidades y helpers
├── scripts/
│   ├── init-db.js           # Inicialización de BD
│   └── verify-setup.js      # Verificación del setup
├── SETUP.md                 # Instrucciones de setup
└── README.md                # Este archivo
```

## Solución de problemas

### El login no funciona
1. Verifica que ejecutaste `npm run db:init`
2. Asegúrate de usar credenciales exactas: `admin@lab.com` / `demo123`
3. Revisa que el servidor esté corriendo: http://localhost:3000

### "Database not found"
```bash
npm run db:init
npm run dev
```

### "Cannot find module 'better-sqlite3'"
```bash
npm install better-sqlite3
npm run dev
```

### Verificar que todo esté bien
```bash
npm run db:verify
```

Este comando muestra:
- ✅ Dependencias instaladas
- ✅ Base de datos creada
- ✅ Registros de ejemplo cargados
- ✅ Archivos principales presentes

## Tecnologías utilizadas

- **Frontend**: Next.js 16, React 19, TypeScript
- **UI**: Tailwind CSS, shadcn/ui
- **Base de datos**: SQLite con better-sqlite3
- **Autenticación**: bcryptjs, localStorage
- **API**: REST con Next.js API Routes

## APIs disponibles

### Autenticación
- `POST /api/auth/login` - Login de usuario

### Pacientes
- `GET /api/patients` - Listar pacientes
- `POST /api/patients` - Crear nuevo paciente

### Órdenes
- `GET /api/orders` - Listar órdenes
- `POST /api/orders` - Crear nueva orden

### Pruebas
- `GET /api/tests` - Listar pruebas disponibles

### Resultados
- `GET /api/results` - Listar resultados
- `POST /api/results` - Crear resultado

## Notas de desarrollo

- La BD SQLite se crea en `/tmp/lab.db` en desarrollo
- Todos los datos incluyen timestamps de creación/actualización
- Los passwords están hasheados con bcryptjs
- El sistema incluye auditoría de acciones

## Despliegue a producción

Para desplegar a Vercel o similar:

1. Configura las variables de entorno (si las hay)
2. La BD se creará automáticamente en `.data/lab.db`
3. Ejecuta `npm run build` y `npm start`

## Licencia

Este proyecto es de código abierto y disponible bajo licencia MIT.

## Soporte

Si encuentras problemas:
1. Revisa la sección "Solución de problemas"
2. Ejecuta `npm run db:verify` para diagnóstico
3. Revisa los logs en la consola del servidor

---

**Versión**: 1.0.0  
**Última actualización**: 2026  
**Desarrollado con Next.js 16 y TypeScript**
