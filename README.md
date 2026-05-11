# Sistema de Gestión Veterinaria

Aplicación web completa para la administración de una clínica veterinaria, desarrollada con React, Express.js y PostgreSQL.

## Características Principales

- **Gestión de Clientes y Mascotas**: Registro, búsqueda inteligente por apellidos, asociación de múltiples mascotas por cliente.
- **Catálogo de Servicios**: ABM de servicios veterinarios con precios y duración estimada.
- **Agendamiento de Citas**: Sistema de reservas con validación de máximo 2 citas por franja horaria.
- **Proceso de Atención**: Generación de recibos y vouchers de pago en PDF.
- **Reportes**: Dashboard con indicadores clave y generación de reportes en PDF.
- **Autenticación y Roles**: JWT con roles diferenciados (administrador, veterinario, recepcionista).

## Stack Tecnológico

- **Frontend**: React 18 (Hooks + Componentes Funcionales)
- **Backend**: Express.js + TypeScript
- **Base de Datos**: PostgreSQL
- **Autenticación**: JWT
- **Reportes PDF**: PDFKit

## Estructura del Proyecto

```
SistemaVeterinaria/
├── backend/              # API REST con Express.js
│   ├── src/
│   │   ├── config/       # Configuración de base de datos
│   │   ├── controllers/  # Controladores de la API
│   │   ├── middleware/   # Middleware de auth y validación
│   │   ├── models/       # Modelos de datos (queries SQL)
│   │   ├── routes/       # Definición de rutas
│   │   ├── seeders/      # Datos de prueba
│   │   ├── types/        # Tipos TypeScript
│   │   └── utils/        # Utilitarios
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # Aplicación React
│   ├── public/
│   ├── src/
│   │   ├── components/   # Componentes reutilizables
│   │   ├── context/      # Contexto de autenticación
│   │   ├── pages/        # Páginas principales
│   │   └── services/     # Servicios API (axios)
│   └── package.json
├── database/
│   └── migrations/       # Scripts SQL de migraciones y seeders
└── README.md
```

## Requisitos Previos

- Node.js (v18 o superior)
- PostgreSQL (v12 o superior)
- npm o yarn

## Instalación y Configuración

### 1. Base de Datos PostgreSQL

Crear la base de datos:

```bash
psql -U postgres
CREATE DATABASE veterinaria;
\q
```

### 2. Backend

```bash
cd backend

# Instalar dependencias
npm install

# Configurar variables de entorno
cp .env.example .env
# Editar .env con tus credenciales de PostgreSQL

# Ejecutar migraciones
npm run db:migrate

# Insertar datos de prueba
npm run db:seed

# Iniciar servidor en modo desarrollo
npm run dev
```

El backend estará disponible en `http://localhost:3001`

### 3. Frontend

```bash
cd frontend

# Instalar dependencias
npm install

# Iniciar aplicación
npm start
```

El frontend estará disponible en `http://localhost:3000`

## Usuarios de Prueba

| Email | Contraseña | Rol |
|-------|-----------|-----|
| admin@veterinaria.com | password | Administrador |
| juan.perez@veterinaria.com | password | Veterinario |
| maria.garcia@veterinaria.com | password | Recepcionista |

## API Endpoints Principales

### Autenticación
- `POST /api/auth/login` - Iniciar sesión

### Clientes
- `GET /api/clientes` - Listar todos
- `GET /api/clientes/buscar?apellidos={query}` - Búsqueda inteligente
- `POST /api/clientes` - Crear cliente
- `GET /api/clientes/:id` - Obtener con mascotas

### Mascotas
- `POST /api/mascotas` - Crear mascota
- `GET /api/mascotas/cliente/:clienteId` - Listar por cliente

### Servicios
- `GET /api/servicios/activos` - Listar activos
- `POST /api/servicios` - Crear servicio (Admin)

### Citas
- `POST /api/citas` - Crear cita
- `GET /api/citas/fecha?fecha={YYYY-MM-DD}` - Listar por fecha
- `PUT /api/citas/:id/reprogramar` - Reprogramar cita
- `PUT /api/citas/:id/estado` - Cambiar estado

### Recibos
- `POST /api/recibos` - Generar recibo
- `POST /api/recibos/:id/pago` - Registrar pago

### Reportes
- `GET /api/reportes/dashboard` - Dashboard
- `GET /api/reportes/citas` - Reporte de citas (PDF)
- `GET /api/reportes/ingresos` - Reporte de ingresos (PDF)
- `GET /api/reportes/ranking-clientes` - Ranking clientes (PDF)
- `GET /api/reportes/poblacion-mascotas` - Población mascotas (PDF)

## Reglas de Negocio Implementadas

- ✅ Máximo 2 citas simultáneas por franja horaria
- ✅ Búsqueda de clientes antes de asignar cita
- ✅ Visualización de mascotas al seleccionar cliente existente
- ✅ Reprogramación solo si faltan ≥ 2 horas para la cita
- ✅ Tarifas vigentes al momento de generar recibo
- ✅ Roles diferenciados con permisos específicos

## Scripts Útiles

```bash
# Backend
npm run dev          # Modo desarrollo
npm run build        # Compilar TypeScript
npm run db:migrate   # Ejecutar migraciones
npm run db:seed      # Insertar datos de prueba

# Frontend
npm start            # Iniciar desarrollo
npm run build        # Build para producción
```

## Notas Importantes

- El backend utiliza `date-fns` para manejo de fechas y validaciones temporales.
- La generación de PDFs se realiza en el backend usando PDFKit y se envían al frontend como blobs para descarga.
- El proxy del frontend está configurado para apuntar a `http://localhost:3001`.
- Las contraseñas de prueba están hasheadas con bcrypt (cost factor 10).

## Licencia

MIT
