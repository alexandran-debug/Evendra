# Evendra Mobile

Aplicación móvil de gestión de eventos desarrollada con React Native, Expo y TypeScript.

## Instalación

Desde esta carpeta, ejecutar:

    npm.cmd install

## Configuración de la API

En `src/services/api.ts` se encuentra la dirección base de la API:

    http://192.168.1.114:8000

Si se utiliza otro equipo o red, modificar la dirección IP para que corresponda al computador donde se ejecuta Laravel.

El dispositivo móvil y el computador deben estar conectados a la misma red.

## Ejecución

Iniciar el proyecto con:

    npm.cmd start

Escanear el código QR con Expo Go o ejecutar la aplicación en un emulador Android.

## Funcionalidades

- Registro e inicio de sesión.
- Consulta y administración de eventos.
- Creación, edición y eliminación de eventos.
- Captura de fotografías mediante la cámara.
- Carga de imágenes a la API.
- Captura de ubicación mediante GPS.
- Almacenamiento seguro del token de autenticación.

## Verificación

Ejecutar las pruebas:

    npm.cmd test -- --runInBand

Verificar TypeScript:

    npx.cmd tsc --noEmit

## Tecnologías

- React Native.
- Expo SDK 58.
- TypeScript.
- Expo Camera.
- Expo Location.
- Expo Secure Store.