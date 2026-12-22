# Evendra API

API REST desarrollada con Laravel 13 para administrar usuarios y eventos de la aplicación móvil Evendra.

## Requisitos

- PHP 8.3 o superior.
- Composer 2.
- MySQL 8 o compatible.

## Instalación

Desde la carpeta `api`, ejecutar:

    composer install

Configurar el archivo `.env` con los datos de conexión a MySQL. La base de datos utilizada por el proyecto es:

    evendra_db

Generar la clave de Laravel:

    php artisan key:generate

Ejecutar las migraciones:

    php artisan migrate

Crear el enlace de almacenamiento público:

    php artisan storage:link

## Ejecución

Para permitir conexiones desde un dispositivo conectado a la misma red, iniciar el servidor con:

    php artisan serve --host=0.0.0.0 --port=8000

La dirección IP del computador debe coincidir con la configurada en la aplicación móvil. También puede ser necesario permitir el puerto 8000 en el firewall de Windows.

## Rutas principales

| Método | Ruta | Descripción |
|---|---|---|
| POST | /api/register | Registro de usuario |
| POST | /api/login | Inicio de sesión |
| POST | /api/logout | Cierre de sesión |
| GET | /api/user | Consulta del usuario autenticado |
| GET | /api/events | Listado de eventos |
| GET | /api/events/{event} | Consulta de un evento |
| POST | /api/events | Creación de evento |
| PUT | /api/events/{event} | Actualización de evento |
| POST | /api/events/{event}/image | Carga de fotografía |
| DELETE | /api/events/{event} | Eliminación de evento |

Las rutas de gestión requieren autenticación mediante Laravel Sanctum.

## Almacenamiento de imágenes

Las fotografías se almacenan en el disco público de Laravel. El enlace `public/storage` permite acceder a los archivos almacenados.

## Pruebas

Ejecutar las pruebas automatizadas con:

    php artisan test

## Tecnologías

- Laravel 13.
- PHP 8.3.
- MySQL.
- Laravel Sanctum.