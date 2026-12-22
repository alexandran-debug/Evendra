# Evendra

Evendra es una aplicación móvil para la gestión de eventos, desarrollada con React Native, Expo y TypeScript. Permite registrar usuarios, iniciar sesión y administrar eventos, incorporando fotografías y geolocalización mediante GPS.

## Funcionalidades principales

- Registro e inicio de sesión de usuarios.
- Autenticación mediante tokens con Laravel Sanctum.
- Creación, consulta, edición y eliminación de eventos.
- Registro de título, descripción, categoría, fecha, ubicación, precio y capacidad.
- Captura de fotografías mediante la cámara del dispositivo.
- Carga y almacenamiento de fotografías en la API.
- Obtención y registro de coordenadas geográficas mediante GPS.
- Validación de datos y control de acceso a los eventos.

## Tecnologías utilizadas

### Aplicación móvil

- React Native 0.88.2.
- Expo SDK 58.
- TypeScript 6.
- React 19.3.
- Expo Camera, Expo Location y Expo Secure Store.
- Jest y Jest Expo.

### API y backend

- PHP 8.3 o superior.
- Laravel 13.
- Laravel Sanctum 4.
- MySQL 8 o compatible.
- Composer 2.

## Estructura del proyecto

```text
Evendra/
├── api/                  # API REST desarrollada con Laravel
├── mobile/               # Aplicación móvil React Native y Expo
├── evidencias-entrega/   # Capturas y evidencias del proyecto
└── README.md             # Documentación principal
```

## Instalación y configuración

### 1. Base de datos

Crear una base de datos MySQL llamada `evendra_db`.

### 2. API

Desde la carpeta `api`, ejecutar:

```powershell
composer install
Copy-Item .env.example .env
php artisan key:generate
php artisan migrate
php artisan storage:link
php artisan serve --host=0.0.0.0 --port=8000
```

Configurar previamente las credenciales de MySQL en el archivo `.env`.

### 3. Aplicación móvil

Desde la carpeta `mobile`, ejecutar:

```powershell
npm.cmd install
npm.cmd start
```

Configurar en `src/services/api.ts` la dirección IP del computador donde se ejecuta Laravel. El dispositivo y el computador deben estar conectados a la misma red.

## Rutas principales de la API

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/api/register` | Registro de usuario |
| POST | `/api/login` | Inicio de sesión |
| POST | `/api/logout` | Cierre de sesión |
| GET | `/api/user` | Consulta del usuario autenticado |
| GET | `/api/events` | Listado de eventos |
| GET | `/api/events/{event}` | Consulta de un evento |
| POST | `/api/events` | Creación de evento |
| PUT | `/api/events/{event}` | Actualización de evento |
| POST | `/api/events/{event}/image` | Carga de fotografía |
| DELETE | `/api/events/{event}` | Eliminación de evento |

Las rutas de gestión requieren autenticación mediante Laravel Sanctum.

## Pruebas y verificaciones

- API: 10 pruebas automatizadas aprobadas y 35 aserciones.
- Aplicación móvil: 13 pruebas automatizadas aprobadas.
- TypeScript: verificación completada sin errores.
- Android: pruebas funcionales realizadas en emulador.

Para ejecutar las pruebas del backend, desde `api`:

```powershell
php artisan test
```

Para ejecutar las pruebas móviles, desde `mobile`:

```powershell
npm.cmd test -- --runInBand
npx.cmd tsc --noEmit
```

## Evidencias de entrega

La carpeta `evidencias-entrega/` contiene capturas del funcionamiento de la aplicación y de las verificaciones técnicas realizadas.

## Repositorio

https://github.com/alexandran-debug/Evendra.git
