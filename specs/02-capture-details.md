# SPEC 02 — Capture Details Screen (Thumbnail, Filename & Metadata)

> **Status:** Implemented
> **Depends on:** SPEC 01
> **Date:** 2026-07-23
> **Objective:** Reemplazar `PreviewScreen` por una pantalla de detalles que muestre miniatura, nombre de archivo editable y metadata completa del capturado, con modal para verlo a tamaño completo antes de Guardar/Descartar.

## Scope

**In:**

- Nuevo componente `CaptureDetails.tsx` reemplaza `PreviewScreen.tsx`, renderizado en `FlowState: "preview"`.
- Thumbnail: resize proporcional a 300px de ancho máximo.
  - Foto: generado desde la foto ya optimizada.
  - Video: generado desde el primer frame capturado al iniciar la grabación (canvas snapshot).
- Filename: auto-generado formato `{kind}-{timestamp}` (ej. `photo-2026-07-23T14-30-00`), editable por el usuario en un input de texto (solo la parte base, sin extensión). Extensión fija según `mimeType`, no editable, mostrada junto al input.
- Filename vive solo en estado local del componente `CaptureDetails` — no se agrega a `CapturedMedia` ni se persiste.
- Metadata mostrada: tipo (foto/video), nombre de archivo, dimensiones (WxH), tamaño legible, duración (solo video), fecha/hora de captura, `mimeType`.
- Click en la miniatura abre un modal con el media a tamaño completo (foto renderizada, video reproducible). Cierra con X o tap fuera.
- Botones "Guardar" y "Descartar y reintentar" visibles en `CaptureDetails` (fuera del modal), mismo comportamiento que spec 01: Descartar vuelve a `capturing`, Guardar muestra el banner simulado.
- `useVideoRecorder` se extiende para capturar el primer frame (snapshot) al iniciar la grabación y exponerlo junto al `CapturedMedia` resultante.

**Out of scope (for future specs):**

- Persistir filename o metadata entre sesiones.
- Renombrar el archivo real en un guardado/upload real (upload sigue sin implementarse, spec 01).
- Metadata EXIF o geolocalización.
- Editar el media dentro del modal (crop, trim, filtros).
- Zoom/pan dentro del modal full-size (solo mostrar).
- Múltiples miniaturas o galería.
- Tests automatizados.

## Data model

```ts
// src/features/media-capture/types.ts

interface CapturedMedia {
  kind: CaptureMode;
  blob: Blob;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  durationSeconds?: number; // video only
  thumbnailUrl: string;     // object URL, resize proporcional a 300px de ancho, generado al momento de captura
  capturedAt: string;       // ISO timestamp, fijado al finalizar la captura (foto lista o video detenido)
}
```

Nuevo, no vive en `CapturedMedia` (estado local de `CaptureDetails`):

```ts
// estado interno de CaptureDetails.tsx
const [fileName, setFileName] = useState(() => generateFileName(media.kind, media.capturedAt));
// ej. "photo-2026-07-23T14-30-00" — extensión se deriva de media.mimeType al renderizar, no se guarda en el string
```

Conventions:

- `thumbnailUrl` se genera en el punto de captura: `capturePhoto.ts` (desde la foto ya optimizada) para fotos, `useVideoRecorder.ts` (snapshot del primer frame vía canvas al iniciar grabación) para video. Nunca se recalcula en `CaptureDetails`.
- `capturedAt` alimenta tanto la metadata mostrada ("fecha/hora de captura") como el nombre de archivo por defecto — una sola fuente de verdad, sin `Date.now()` duplicado en la UI.
- `fileName` (base, sin extensión) es efímero: vive solo en `CaptureDetails`, se pierde si el usuario descarta y vuelve a capturar (se regenera desde el nuevo `capturedAt`).
- Extensión del archivo se deriva de `mimeType` con una función pura (`extensionFromMimeType`), no se persiste como parte del nombre editable.

## Implementation plan

1. Extender `types.ts` con `thumbnailUrl` y `capturedAt` en `CapturedMedia`. Crear `lib/generateThumbnail.ts` (resize proporcional a 300px de ancho vía canvas, devuelve object URL). Runnable: build sin errores, campos aún sin uso.
2. Wire `lib/capturePhoto.ts`: generar `thumbnailUrl` con `generateThumbnail` y fijar `capturedAt` al momento de optimizar la foto. Runnable: flujo foto sigue funcionando, `CapturedMedia` ahora trae thumbnail+timestamp (sin mostrar aún).
3. Extender `hooks/useVideoRecorder.ts`: snapshot del primer frame a canvas al iniciar grabación → `thumbnailUrl`; fijar `capturedAt` al detener y finalizar el blob. Runnable: flujo video también trae thumbnail+timestamp.
4. Crear `lib/generateFileName.ts` (`kind` + `capturedAt` → nombre base) y `lib/extensionFromMimeType.ts` (`mimeType` → extensión). Runnable: funciones puras, verificables manualmente.
5. Crear `components/CaptureDetails.tsx` (reemplaza `PreviewScreen` en `MediaCaptureFlow.tsx`): miniatura clickeable, input de filename editable (base + extensión fija), lista de metadata (tipo, nombre, dimensiones, tamaño, duración si video, fecha/hora, mimeType), botones Guardar/Descartar con el comportamiento de spec 01. Runnable: flujo completo llega a `CaptureDetails` mostrando todo, guardar/descartar funcionan.
6. Crear `components/MediaFullViewModal.tsx`: se abre al click en la miniatura, muestra foto/video a tamaño completo (video reproducible), cierra con X o click afuera. Integrar en `CaptureDetails`. Runnable: click en miniatura abre y cierra el modal correctamente.
7. Eliminar `PreviewScreen.tsx` y su CSS module (reemplazado). Pase de estilos: CSS Modules para `CaptureDetails` + modal, mobile-first, verificar en dispositivo real (foto y video, carga de thumbnail, edición de filename, apertura/cierre de modal).

## Acceptance criteria

- [ ] Tras capturar foto o video, la pantalla mostrada es `CaptureDetails`, no `PreviewScreen` (eliminado).
- [ ] Se muestra una miniatura de 300px de ancho máximo: la foto optimizada para fotos, el primer frame capturado para video.
- [ ] Se muestra un nombre de archivo pre-rellenado en formato `{kind}-{timestamp}` (ej. `photo-2026-07-23T14-30-00`), editable por el usuario.
- [ ] La extensión del archivo (derivada del `mimeType`) se muestra junto al nombre pero no es editable.
- [ ] Se muestra la metadata completa: tipo, nombre de archivo, dimensiones (WxH), tamaño legible, duración (solo video), fecha/hora de captura, mimeType.
- [ ] Click en la miniatura abre un modal con el media a tamaño completo (foto visible, video reproducible).
- [ ] El modal cierra al hacer click en X o fuera del modal.
- [ ] Los botones "Guardar" y "Descartar y reintentar" están visibles y funcionan igual que en spec 01 (Guardar muestra banner simulado sin red, Descartar vuelve a `capturing`).
- [ ] Descartar y volver a capturar regenera thumbnail, filename y capturedAt desde cero (no arrastra datos de la captura anterior).
- [ ] El flujo es usable en dispositivo móvil real (foto y video) y en desktop con webcam.

## Decisions

- **Yes:** `CaptureDetails` reemplaza `PreviewScreen` por completo. Evita dos pantallas casi idénticas mostrando el mismo media; la miniatura + modal cubren el caso de "ver el resultado" sin necesidad de preview full-size permanente.
- **No:** agregar la miniatura al lado del preview full-size existente. Descartado explícitamente por el usuario al confirmar el reemplazo.
- **Yes:** thumbnail de video = primer frame capturado al iniciar la grabación (snapshot en `useVideoRecorder`). Más simple que extraer un frame del blob final después de grabar (requeriría cargar/seekear un `<video>` oculto).
- **No:** thumbnail del frame final o del medio de la grabación. Innecesario para el objetivo (identificar visualmente el archivo), y el primer frame ya está disponible sin trabajo extra.
- **Yes:** `thumbnailUrl` y `capturedAt` viven en `CapturedMedia` (types.ts), generados en la capa de captura (`capturePhoto.ts` / `useVideoRecorder.ts`). Son datos derivados del medio capturado, no de la UI.
- **No:** filename en `CapturedMedia`. Es editable por el usuario y efímero — vive solo en estado local de `CaptureDetails`, evita que la capa de captura conozca detalles de edición de UI.
- **Yes:** filename auto-generado (`{kind}-{capturedAt}`) pero editable, extensión fija no editable. Da un default útil sin fricción y evita nombres con extensión inconsistente con el `mimeType` real.
- **Yes:** modal simple (mostrar + cerrar) para ver el media a tamaño completo, sin zoom/pan. Cubre la necesidad ("poder ver el video o foto") sin sumar complejidad de gestos.
- **No:** persistir filename o metadata entre sesiones. Fuera de alcance del spike (spec 01 ya define que no hay persistencia).
- **No:** metadata EXIF o geolocalización. Descartado explícitamente por el usuario; geo requeriría permiso adicional no justificado para el spike.

## Risks

| Risk | Mitigation |
|------|------------|
| `thumbnailUrl` es un object URL (`URL.createObjectURL`) — si no se revoca, cada captura/descarte deja memoria retenida | `CaptureDetails` revoca el `thumbnailUrl` anterior (`URL.revokeObjectURL`) al desmontar o al descartar y volver a capturar. |
| Snapshot del primer frame puede salir negro/vacío si se captura antes de que el stream de video esté realmente pintando | Tomar el snapshot en el primer evento `loadeddata`/`playing` del stream, no apenas se llama a `start()` del `MediaRecorder`. |
| Nombre de archivo editable sin sanitizar podría incluir caracteres inválidos para un filesystem real | Sin impacto ahora (no hay guardado/upload real, spec 01); si una spec futura habilita descarga o upload real, sanitizar en ese punto. |
| Reproducir video dentro del modal puede toparse con políticas de autoplay en mobile | Modal se abre por gesto explícito del usuario (click en miniatura), cumple el requisito de "user gesture" de la mayoría de navegadores. |

## What is **not** in this spec

- Persistir filename o metadata entre sesiones.
- Renombrar el archivo real en un guardado/upload real.
- Metadata EXIF o geolocalización.
- Editar el media dentro del modal (crop, trim, filtros).
- Zoom/pan dentro del modal full-size.
- Múltiples miniaturas o galería.
- Tests automatizados.

Each one of those, if it lands, goes in its own spec.
