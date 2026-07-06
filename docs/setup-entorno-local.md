# Setup del entorno local (wp-env)

Requisitos ya verificados en esta máquina: Docker 29.4.2, Node v24.14.1, npx 11.11.0.

## Primer levantamiento

```bash
npx @wordpress/env start
```

Esto lee `.wp-env.json` en la raíz del repo y levanta:
- WordPress + WooCommerce (descargado automáticamente del repo oficial de plugins).
- El plugin propio `wp-content/plugins/jmraciones-core` (montado en vivo desde este repo).
- El tema hijo `wp-content/themes/woodmart-child` (montado en vivo desde este repo).
- Sitio en `http://localhost:8888`, admin en `http://localhost:8888/wp-admin` (usuario/clave por defecto de wp-env: `admin` / `password`).

## Paso manual pendiente: tema padre WoodMart

WoodMart es un tema **comercial** (licencia paga), no está en WordPress.org y no se puede descargar automáticamente en `.wp-env.json`. Antes de que el tema hijo funcione:

1. Descargar el `.zip` de WoodMart con la licencia del dueño del negocio (desde ThemeForest o el área de cliente de XTemos).
2. Descomprimirlo dentro de `wp-content/themes/woodmart/` (mismo nivel que `woodmart-child/`).
3. Reiniciar wp-env (`npx @wordpress/env stop && npx @wordpress/env start`) o activar el tema hijo desde wp-admin → Apariencia → Temas.

Sin este paso, wp-env funciona igual (WordPress + WooCommerce arriba), pero el sitio se ve con el tema por defecto hasta que WoodMart esté instalado.

## Comandos útiles (WP-CLI vía wp-env)

```bash
npx @wordpress/env run cli wp plugin list
npx @wordpress/env run cli wp theme list
npx @wordpress/env run cli wp option get siteurl
```

## Apagar el entorno

```bash
npx @wordpress/env stop
```
