# InHomeAR

Proyecto React Native generado con Expo y configurado para comenzar el desarrollo de experiencias de realidad aumentada.

## Características iniciales

- Aplicación Expo configurada en `App.js`
- Dependencias AR/3D instaladas:
  - `expo-gl`
  - `expo-three`
  - `three`
- Pantalla inicial con lienzo 3D (`GLView`) y un cubo rotando

## Cómo ejecutar

1. Instala dependencias:

```bash
npm install
```

2. Inicia el proyecto:

```bash
npm start
```

3. Abre la aplicación en un emulador o dispositivo físico usando Expo Go.

> Para funciones AR avanzadas (cámara + tracking), se recomienda usar un cliente personalizado de Expo o migrar a una app nativa/bare workflow.

## Archivos clave

- `App.js`: ejemplo base de renderizado 3D con `expo-gl` y `expo-three`.
- `package.json`: dependencias del proyecto.
- `app.json`: configuración de Expo.
