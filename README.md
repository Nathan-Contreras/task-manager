# Task Manager VR

Aplicación MERN para organizar tareas mediante un tablero Kanban con drag-and-drop, calendario de entregas, analítica de tiempos, historial de comentarios, asignación por Admin y autenticación JWT.

## Funcionalidades

- Tablero Kanban con estados `Pendiente`, `En Proceso` y `Finalizado`.
- Creación, edición, eliminación y asignación de tareas.
- Reuniones como tipo de tarea.
- Vista de calendario con fechas de entrega.
- Vista de analítica con conteos y tiempos promedio.
- Historial de comentarios por tarea para Admin, creador y usuario asignado.
- Filtros por estado, prioridad, responsable y búsqueda de texto.
- Diseño responsive con navegación móvil inferior.

## Requisitos

- Node.js 18 o superior.
- npm.
- MongoDB local ejecutándose en `mongodb://127.0.0.1:27017` o una URI compatible.
- Git, si vas a clonar el proyecto.

## Instalación local

### 1. Clonar el repositorio

```bash
git clone https://github.com/Nathan-Contreras/task-manager.git
cd task-manager
```

### 2. Configurar el servidor

```bash
cd server
npm install
copy .env.example .env
```

En macOS/Linux, usa `cp .env.example .env` en lugar de `copy`.

Abre `server/.env` y revisa sus valores. Las variables necesarias están documentadas en la sección siguiente.

### 3. Crear los datos de prueba

Con MongoDB activo y dentro de `server`, ejecuta:

```bash
npm run seed
```

El seed limpia las colecciones `users`, `tasks` y `comments` antes de crear los datos de demostración. No lo ejecutes sobre una base de datos con información que quieras conservar.

### 4. Configurar e iniciar el backend

En la carpeta `server`:

```bash
npm run dev
```

El API estará disponible en `http://localhost:5000`.

Para ejecutarlo sin Nodemon:

```bash
npm start
```

### 5. Instalar e iniciar el frontend

Abre una segunda terminal desde la raíz del proyecto:

```bash
cd client
npm install
npm run dev
```

Abre `http://localhost:5173` en el navegador.

El cliente está configurado para consumir el API en `http://localhost:5000/api`. Si cambias el puerto del backend, actualiza `client/src/api/axios.js`.

## Variables de entorno

Copia `server/.env.example` a `server/.env` y reemplaza los valores cuando sea necesario:

| Variable | Descripción | Ejemplo |
| --- | --- | --- |
| `PORT` | Puerto donde escucha Express | `5000` |
| `MONGO_URI` | URI de conexión a MongoDB | `mongodb://127.0.0.1:27017/task-manager` |
| `JWT_SECRET` | Clave privada para firmar tokens JWT | una cadena larga y privada |

`server/.env` nunca debe subirse al repositorio. Usa `.env.example` como plantilla y define un `JWT_SECRET` diferente en producción.

## Credenciales de prueba

Después de ejecutar `npm run seed` puedes iniciar sesión con:

| Rol | Correo | Contraseña |
| --- | --- | --- |
| Admin | `admin@vrinsitu.com` | `password123` |
| Usuario | `dev@vrinsitu.com` | `password123` |

El Admin puede consultar miembros, asignar tareas y ver todas las tareas. El usuario normal ve las tareas creadas por él o asignadas a él.

## Comandos útiles

Desde `client`:

```bash
npm run build   # build de producción
npm run lint    # ESLint
npm run preview # previsualizar el build
```

Desde `server`:

```bash
npm run dev     # servidor con Nodemon
npm start       # servidor normal
npm run seed    # reinicializa datos de demostración
```

## Estructura

```text
client/   React, Redux, Vite y la interfaz responsive
server/   Express, MongoDB, JWT, tareas, comentarios y analítica
```
