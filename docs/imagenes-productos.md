# Imágenes de productos, raciones y banners

Cómo funciona la subida de imágenes en el admin y qué configurar si hace
falta cambiar tamaños o agregar un lugar nuevo que suba imágenes.

## Estado: IMPLEMENTADO (2026-07-28)

Antes de este cambio, crear un producto (`/admin/products/new`) no exigía
ningún tamaño de imagen, pero editarlo (`/admin/products/[id]`) sí exigía
800×800px cuadrada — inconsistencia que permitía crear productos con fotos
mal recortadas y recién bloqueaba al usuario al intentar reemplazarlas.
Además no había ningún resize/compresión: el archivo se subía tal cual a
Supabase Storage, sin importar el peso o resolución original de la foto de
cámara.

## Cómo funciona hoy

Todo pasa por un único componente reutilizable:
`components/admin/ImageUploader.tsx`. Se usa en:

- `app/admin/products/new/page.tsx` — imagen del producto
- `app/admin/products/[id]/page.tsx` — imagen del producto (edición)
- `components/admin/VariantRow.tsx` — imagen de cada ración/variante
- `components/admin/BannerForm.tsx` — imagen de banners (hero, marcas, promo)

### 1. Validación de tamaño (rechaza si no cumple)

El componente recibe props opcionales `aspectRatio`, `minWidth`, `minHeight`.
Si se pasan, antes de subir se leen las dimensiones reales del archivo
(`lib/image-dimensions.ts` → `getImageDimensions()`) y si no cumplen se
rechaza con un mensaje explicando qué falta, **sin subir nada**.

Requisitos actuales por lugar:

| Lugar | aspectRatio | Mínimo |
|---|---|---|
| Producto (crear y editar) | 1 (cuadrada) | 800×800px |
| Ración / variante | 1 (cuadrada) | 800×800px |
| Banner `hero`, `home_hero_*` | 21:9 | — |
| Banner `brands`, `promo` | 3:2 | — |
| Banner `home_promo_wide` | 3:1 | — |

Los aspect ratios de banners están centralizados en
`lib/banner-placements.ts` (`PLACEMENT_ASPECT_RATIOS`) — agregar un lugar
nuevo ahí, no hardcodeado en el componente.

**Regla de coherencia**: producto y ración usan el mismo requisito (800×800
cuadrada) a propósito, porque ambas imágenes se muestran recortadas igual en
el catálogo (`object-cover` cuadrado). Si se cambia uno, cambiar el otro.

### 2. Optimización automática (no rechaza, adapta)

Una vez que la imagen pasa la validación de forma, `resizeImage()` (en
`lib/image-dimensions.ts`) la achica y recomprime **en el navegador** antes
de subirla:

- Si mide más de 1600px de lado, se escala a 1600px máximo (mantiene
  proporción).
- Se recodifica siempre a WebP, calidad 82%, vía `<canvas>`.
- Si la imagen ya es chica (≤1600px), se sube sin tocar.

Esto es automático — el usuario no tiene que achicar ni comprimir nada a
mano. Sirve para no comerse el límite de 500MB del plan gratis de Supabase
Storage con fotos de cámara de varios MB.

### 3. Mensaje de requisito siempre visible

El texto "Requiere imagen cuadrada (1:1), mínimo 800×800px..." se muestra
**siempre** en el formulario (antes de elegir archivo y después), no solo
cuando el campo está vacío — así el admin sabe qué subir antes de
equivocarse.

## Cómo agregar un requisito de tamaño en un lugar nuevo

```tsx
<ImageUploader
  bucket="banners"
  value={form.image_url}
  mediaType={form.media_type}
  aspectRatio={1}      // opcional: proporción ancho/alto requerida
  minWidth={800}        // opcional: ancho mínimo en px
  minHeight={800}       // opcional: alto mínimo en px
  onUploaded={(url, mediaType) => ...}
  label="Imagen de X"
/>
```

Si no se pasan `aspectRatio`/`minWidth`/`minHeight`, no se valida nada (solo
se optimiza el peso/resolución si la imagen es grande). Usar esto solo para
casos donde de verdad no importa el recorte.

## Cómo cambiar el tamaño máximo de compresión

`resizeImage(file, maxDimension = 1600, quality = 0.82)` en
`lib/image-dimensions.ts` — cambiar los defaults ahí si hace falta más o
menos calidad/resolución para todos los usos a la vez.

## Archivos relevantes

```
lib/image-dimensions.ts        # getImageDimensions, describeImageRequirement, resizeImage
lib/banner-placements.ts       # aspect ratios por ubicación de banner
components/admin/ImageUploader.tsx   # componente único de subida (validación + optimización)
app/admin/products/new/page.tsx      # imagen de producto (crear)
app/admin/products/[id]/page.tsx     # imagen de producto (editar)
components/admin/VariantRow.tsx      # imagen de ración
components/admin/BannerForm.tsx      # imagen de banner
```

---

**Última actualización**: 2026-07-28
