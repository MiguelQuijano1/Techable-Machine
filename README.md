# Argos — reconocimiento de objetos

Frontend en **React + TypeScript + Vite + Tailwind CSS (con daisyUI)** que detecta objetos en tiempo real con la
cámara. La interfaz ocupa toda la pantalla en escritorio, sin scroll.

**Funciona sin internet.** El modelo del detector, TensorFlow.js y las fuentes vienen dentro del proyecto: no se
descarga nada al usarlo.

## Cómo usarlo

```bash
npm install        # solo la primera vez (necesita internet)
npm run dev
```

Abre la URL que muestra Vite (normalmente http://localhost:5173) y pulsa **Encender cámara**.
Después de instalar, puedes trabajar y usarlo totalmente sin conexión.

Para una versión lista para usar en otro equipo: `npm run build` y luego `npm run preview` (o sirve la carpeta
`dist/` con cualquier servidor local).

## Cómo detecta (dos modos reales, sin simulación)

- **Detector general (por defecto):** si no hay modelo en `public/model`, Argos usa COCO-SSD, un detector ya
  entrenado que reconoce **80 objetos comunes** (celular, botella, taza, laptop, mouse, teclado, libro, tijeras,
  reloj, silla, plátano, manzana...) y dibuja un recuadro sobre cada uno. Sus archivos están en
  `public/models/coco-ssd` (no los borres).
- **Tu modelo de Teachable Machine:** si copias tus archivos en `public/model`, Argos usa tu modelo en su lugar.

### Poner tu modelo

1. En Teachable Machine: **Exportar modelo → Tensorflow.js → Descargar mi modelo**.
2. Descomprime el zip y copia estos 3 archivos dentro de **`public/model/`**:
   - `model.json`
   - `metadata.json`
   - `weights.bin`
3. Reinicia `npm run dev` (o recarga la página). El indicador de arriba pasará a **Modelo propio**.

### Clase de fondo

Si tu modelo propio tiene una clase para "nada en cámara", ponle un nombre como `Fondo`, `Background`, `Nada`,
`Vacío` o `Ninguno`. Argos la ignora y solo muestra la mira cuando detecta un objeto real.

## Personalizar

- **Nombre de la app:** `src/config.ts` (`APP_NAME`).
- **Colores:** `tailwind.config.js` (tema `argos`, color `primary`) y las variables `--g` y `--lime` al inicio de
  `src/index.css`. Para azul con negro usa un azul como `#38bdf8` en `primary` y en `--g`; el color del fondo
  animado está en `src/components/Backdrop.tsx` (constantes `GREEN` y `LIME`).
- **Confianza mínima, espejo, sonido y personas:** panel Ajustes de la propia app.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Revisa tipos y genera `dist/` |
| `npm run preview` | Sirve el build localmente |

## Subir a GitHub y publicar

```bash
git init
git add .
git commit -m "Argos: frontend de reconocimiento de objetos"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/argos-vision.git
git push -u origin main
```

Para publicarlo gratis: en el repo ve a **Settings → Pages → Source: GitHub Actions**. El workflow
`.github/workflows/deploy.yml` construye y publica cada vez que haces push a `main`.
La cámara solo funciona con HTTPS o `localhost`, y GitHub Pages ya usa HTTPS.
Ojo: si lo abres desde una página publicada (no local), el navegador descarga unos ~20 MB la primera vez
(el modelo y TensorFlow.js); en local no se descarga nada.

## Estructura

```
public/model/             tu modelo de Teachable Machine (opcional)
public/models/coco-ssd/   detector general incluido (no borrar)
src/
  components/   Stage, Boxes, Results, Settings, History, Header, Logo, Backdrop...
  hooks/        useCamera, useClassifier
  lib/          carga de modelos, nombres en español
  config.ts     nombre de la app
  index.css     animaciones y estilos propios sobre Tailwind
```

El detector COCO-SSD y TensorFlow.js son de TensorFlow.js Models (licencia Apache-2.0).
Las imágenes de la cámara no salen de tu dispositivo.
