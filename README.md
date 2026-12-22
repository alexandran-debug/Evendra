# Evendra

**Aplicación móvil para la gestión y organización de eventos**, desarrollada con React Native, Expo y TypeScript, conectada a una API REST construida con Laravel y una base de datos MySQL.

Evendra permite a los usuarios crear una cuenta, iniciar sesión y administrar eventos desde un dispositivo móvil. Cada evento puede incluir información descriptiva, fecha, ubicación, coordenadas geográficas, precio, capacidad y una fotografía.

---

## 1. Objetivo del proyecto

Desarrollar una aplicación móvil multiplataforma que facilite el registro y la administración de eventos, integrando servicios web y funcionalidades propias de los dispositivos móviles.

El proyecto contempla:

- Desarrollo de una interfaz móvil.
- Comunicación con una API REST.
- Autenticación y protección de solicitudes.
- Persistencia de información en MySQL.
- Captura y almacenamiento de fotografías.
- Obtención de coordenadas mediante GPS.
- Validación de datos y control de acceso.

## 2. Funcionalidades

### Gestión de usuarios
- Registro de nuevos usuarios.
- Inicio y cierre de sesión.
- Recuperación de la sesión mediante un token almacenado de forma segura.
- Consulta de los datos del usuario autenticado.

### Administración de eventos
- Crear eventos.
- Consultar el listado de eventos.
- Editar eventos existentes.
- Eliminar eventos propios.
- Buscar y filtrar eventos por información disponible en la aplicación.
- Registrar título, descripción, categoría, fecha, ubicación, precio y capacidad.

### Cámara y fotografías
- Solicitar permisos para utilizar la cámara.
- Capturar fotografías desde el dispositivo.
- Asociar una fotografía a un evento.
- Subir imágenes a la API.
- Almacenar las fotografías en el servidor mediante el disco público de Laravel.

### Geolocalización
- Solicitar permisos de ubicación.
- Obtener las coordenadas geográficas del dispositivo.
- Registrar latitud y longitud en los datos del evento.
- Utilizar la ubicación obtenida para complementar la información del lugar.

## 3. Tecnologías utilizadas

| Área | Tecnología |
|---|---|
| Aplicación móvil | React Native 0.88.2 |
| Entorno móvil | Expo SDK 58 |
| Lenguaje móvil | TypeScript 6 |
| Interfaz | React 19.3 |
| Navegación de iconos | Expo Vector Icons |
| Cámara | Expo Camera |
| Geolocalización | Expo Location |
| Almacenamiento seguro | Expo Secure Store |
| Sistema de archivos | Expo File System |
| Backend | Laravel 13 |
| Lenguaje backend | PHP 8.3 o superior |
| Autenticación API | Laravel Sanctum |
| Base de datos | MySQL 8 o superior |
| Pruebas móviles | Jest y Jest Expo |
| Control de versiones | Git y GitHub |

## 4. Arquitectura general

Evendra utiliza una arquitectura cliente-servidor. La aplicación móvil realiza solicitudes HTTP a una API REST, que procesa las operaciones, valida los datos y se comunica con MySQL.

```text
┌─────────────────────────────────┐
│       APLICACIÓN MÓVIL          │
│                                 │
│ React Native + Expo + TypeScript│
│                                 │
│ Interfaz, cámara y GPS           │
└────────────────┬────────────────┘
                 │
                 │ HTTP / JSON
                 │ Token Bearer
                 ▼
┌─────────────────────────────────┐
│            API REST             │
│                                 │
│          Laravel 13             │
│                                 │
│ Controladores, validaciones,     │
│ autenticación y almacenamiento  │
└────────────────┬────────────────┘
                 │
          ┌──────┴──────┐
          ▼             ▼
┌────────────────┐  ┌────────────────┐
│     MySQL      │  │ Almacenamiento │
│                │  │ de fotografías│
│ Usuarios       │  │                │
│ Eventos        │  │ Disco público  │
└────────────────┘  └────────────────┘
```

### Organización de responsabilidades

**Aplicación móvil:** presenta la interfaz, administra los estados de la sesión y los formularios, solicita permisos del dispositivo y consume los servicios de la API.

**Servicio de comunicación:** `mobile/src/services/api.ts` centraliza las solicitudes HTTP, la gestión del token, las operaciones de usuarios y eventos y la carga de imágenes.

**Backend:** los controladores procesan las solicitudes, aplican las validaciones y ejecutan las operaciones correspondientes.

**Persistencia:** MySQL almacena usuarios y eventos. Las fotografías se guardan en el almacenamiento público de Laravel y su ruta se registra en el evento.

### Organización del código backend

- `AuthController`: registro, inicio de sesión, cierre de sesión y consulta del usuario autenticado.
- `EventController`: consulta, creación, actualización, eliminación y carga de fotografías.
- `User`: modelo de usuarios.
- `Event`: modelo de eventos y relación con su usuario creador.

## 5. Modelo de datos

La entidad principal del proyecto es `events`, relacionada con `users` mediante la clave foránea `user_id`.

| Campo | Descripción |
|---|---|
| id | Identificador del evento |
| title | Título |
| description | Descripción opcional |
| category | Categoría |
| event_date | Fecha y hora |
| location | Ubicación descriptiva |
| latitude | Latitud GPS |
| longitude | Longitud GPS |
| price | Precio |
| capacity | Capacidad opcional |
| image_path | Ruta de la fotografía |
| user_id | Usuario creador |
| created_at | Fecha de creación |
| updated_at | Fecha de actualización |

La relación entre usuarios y eventos permite identificar quién creó cada registro. La clave foránea contempla eliminación en cascada cuando se elimina el usuario relacionado.

## 6. Seguridad y validaciones

El backend utiliza Laravel Sanctum para autenticar las solicitudes mediante tokens personales.

- Las credenciales se validan durante el registro y el inicio de sesión.
- Las contraseñas se almacenan mediante el mecanismo de hash de Laravel.
- El token se guarda en el dispositivo mediante Expo Secure Store.
- Las solicitudes protegidas envían el token en la cabecera `Authorization: Bearer`.
- El cierre de sesión revoca el token utilizado.
- Las operaciones de modificación y eliminación verifican que el evento pertenezca al usuario autenticado.
- La API valida los campos obligatorios, formatos, rangos numéricos y fechas.
- Las imágenes admitidas son JPG, JPEG, PNG y WEBP, con un límite de 5 MB.

## 7. Estructura del repositorio

```text
Evendra/
│
├── api/
│   ├── app/
│   │   ├── Http/
│   │   │   └── Controllers/
│   │   │       └── Api/
│   │   │           ├── AuthController.php
│   │   │           └── EventController.php
│   │   └── Models/
│   │       ├── Event.php
│   │       └── User.php
│   ├── database/
│   │   └── migrations/
│   ├── routes/
│   │   └── api.php
│   ├── tests/
│   └── README.md
│
├── mobile/
│   ├── __tests__/
│   │   └── api.test.ts
│   ├── src/
│   │   └── services/
│   │       └── api.ts
│   ├── App.tsx
│   ├── package.json
│   └── tsconfig.json
│
├── evidencias-entrega/
│   ├── 01-inicio-sesion.jpg
│   ├── 02-listado-eventos.png
│   ├── 03-formulario-evento.png
│   ├── 04-captura-fotografica.jpg
│   ├── 05-fotografia-y-geolocalizacion.jpg
│   ├── 06-evento-guardado.png
│   ├── 07-pruebas-laravel.png
│   ├── 08-pruebas-jest.png
│   ├── 09-typescript.png
│   ├── 10-migraciones.png
│   ├── 11-rutas-api.png
│   ├── 12-mysql-eventos.png
│   └── 13-mysql-usuarios.png
│
└── README.md
```

## 8. Requisitos de instalación

Antes de ejecutar el proyecto se requiere:

- PHP 8.3 o superior.
- Composer 2.
- MySQL 8 o superior.
- Node.js y npm.
- Android Studio o un dispositivo móvil compatible.
- Expo Go o un entorno de ejecución compatible con los módulos utilizados.

## 9. Instalación y ejecución del backend

### 9.1. Crear la base de datos

En MySQL, crear una base de datos llamada:

```sql
CREATE DATABASE evendra_db
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;
```

### 9.2. Instalar dependencias

Desde la carpeta raíz del repositorio:

```powershell
cd api
composer install
```

### 9.3. Configurar el entorno

Crear el archivo de configuración local:

```powershell
Copy-Item .env.example .env
```

Editar las variables de conexión a MySQL en `api/.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=evendra_db
DB_USERNAME=root
DB_PASSWORD=
```

Los valores de usuario y contraseña deben corresponder a la instalación local de MySQL.

Generar la clave de Laravel:

```powershell
php artisan key:generate
```

### 9.4. Ejecutar migraciones

```powershell
php artisan migrate
```

Crear el enlace para acceder a las fotografías almacenadas:

```powershell
php artisan storage:link
```

### 9.5. Iniciar la API

```powershell
php artisan serve --host=0.0.0.0 --port=8000
```

La API quedará disponible en:

```text
http://127.0.0.1:8000
```

Para acceder desde un dispositivo físico, se debe utilizar la dirección IP local del computador.

## 10. Instalación y ejecución de la aplicación móvil

Abrir una segunda terminal:

```powershell
cd mobile
npm install
```

### Configurar la dirección de la API

Abrir:

```text
mobile/src/services/api.ts
```

Modificar la constante `API_BASE_URL` para que utilice la dirección IP local del computador donde se ejecuta Laravel:

```typescript
const API_BASE_URL = 'http://IP_LOCAL_DEL_COMPUTADOR:8000';
```

La dirección debe ser accesible desde el dispositivo móvil y ambos equipos deben tener conectividad de red.

### Iniciar Expo

```powershell
npx expo start
```

Desde Expo se puede abrir la aplicación en un dispositivo compatible o en un emulador Android.

**Importante:** la dirección IP configurada en el código corresponde al entorno de desarrollo. Debe actualizarse cuando se utilice otra red o computador.

## 11. Servicios disponibles en la API

| Método | Ruta | Operación |
|---|---|---|
| POST | `/api/register` | Registrar usuario |
| POST | `/api/login` | Iniciar sesión |
| POST | `/api/logout` | Cerrar sesión |
| GET | `/api/user` | Consultar usuario autenticado |
| GET | `/api/events` | Listar eventos |
| POST | `/api/events` | Crear evento |
| GET | `/api/events/{event}` | Consultar evento |
| PUT | `/api/events/{event}` | Actualizar evento |
| DELETE | `/api/events/{event}` | Eliminar evento |
| POST | `/api/events/{event}/image` | Subir o reemplazar fotografía |

Las rutas de registro e inicio de sesión permiten obtener un token. Las operaciones protegidas requieren autenticación mediante Sanctum.

Las respuestas de la API utilizan JSON y los errores de validación se comunican mediante respuestas HTTP correspondientes.

## 12. Pruebas y verificaciones

Durante el desarrollo se realizaron pruebas en el backend, la aplicación móvil y el entorno de ejecución.

| Verificación | Resultado |
|---|---|
| Pruebas automatizadas Laravel | 10 pruebas aprobadas |
| Aserciones backend | 35 |
| Pruebas automatizadas Jest | 13 pruebas aprobadas |
| Compilación de tipos TypeScript | Sin errores |
| Migraciones de base de datos | 5 migraciones ejecutadas |
| Rutas API | 10 rutas registradas |

Las pruebas del backend contemplan operaciones de autenticación, validaciones, gestión de eventos, permisos de propiedad y cierre de sesión.

Las pruebas móviles verifican el servicio de comunicación con la API y las operaciones principales de autenticación y eventos.

La revisión de TypeScript se realizó mediante:

```powershell
npx tsc --noEmit
```

Las pruebas móviles se ejecutan mediante:

```powershell
npm test -- --runInBand
```

Las pruebas del backend se ejecutan desde `api`:

```powershell
php artisan test
```

## 13. Evidencias de desarrollo

Las siguientes capturas documentan funcionalidades de la aplicación, pruebas y configuración técnica.

### Aplicación móvil

**Inicio de sesión**

![Inicio de sesión](evidencias-entrega/01-inicio-sesion.jpg)

**Listado de eventos**

![Listado de eventos](evidencias-entrega/02-listado-eventos.png)

**Formulario de creación**

![Formulario de evento](evidencias-entrega/03-formulario-evento.png)

**Captura fotográfica**

![Captura fotográfica](evidencias-entrega/04-captura-fotografica.jpg)

**Fotografía y geolocalización**

![Fotografía y geolocalización](evidencias-entrega/05-fotografia-y-geolocalizacion.jpg)

**Evento guardado**

![Evento guardado](evidencias-entrega/06-evento-guardado.png)

### Pruebas y backend

**Pruebas automatizadas Laravel**

![Pruebas Laravel](evidencias-entrega/07-pruebas-laravel.png)

**Pruebas automatizadas Jest**

![Pruebas Jest](evidencias-entrega/08-pruebas-jest.png)

**Verificación TypeScript**

![TypeScript](evidencias-entrega/09-typescript.png)

**Migraciones**

![Migraciones](evidencias-entrega/10-migraciones.png)

**Rutas de la API**

![Rutas API](evidencias-entrega/11-rutas-api.png)

**Base de datos: eventos**

![Tabla eventos](evidencias-entrega/12-mysql-eventos.png)

**Base de datos: usuarios**

![Tabla usuarios](evidencias-entrega/13-mysql-usuarios.png)

## 14. Consideraciones y alcance

Evendra se desarrolló como un proyecto académico con una arquitectura cliente-servidor y ejecución en un entorno de desarrollo local.

La comunicación móvil con el backend requiere que la API esté activa y que la dirección configurada sea accesible desde el dispositivo.

La persistencia de los eventos se realiza en MySQL y las fotografías se almacenan en el servidor. La aplicación no implementa actualmente sincronización de eventos sin conexión.

## 15. Repositorio

Código fuente:

[GitHub - Evendra](https://github.com/alexandran-debug/Evendra)

---

**Evendra — Aplicación móvil para la gestión de eventos.**