# Modelo de datos de producto — JMRaciones

Pensado para WooCommerce (confirmado como plataforma vía WoodMart), pero las categorías/atributos de acá son necesarios sin importar la plataforma. Esto es lo que hay que tener resuelto antes de cargar el primer producto, para no reestructurar después.

## 1. Categorías (taxonomía jerárquica — arma el sidebar de filtros)

```
Alimento para Perros
  ├── Cachorro
  ├── Adulto
  ├── Senior
  ├── Light
  └── Medicinal
Alimento para Gatos
  ├── Cachorro
  ├── Adulto
  ├── Senior
  └── Medicinal
Snacks y Premios
Accesorios
  ├── Correas y Colleras
  ├── Camas
  ├── Comederos y Bebederos
  └── Juguetes
Pequeños Animales
```

Estas son las que arman la navegación tipo la de referencia (Hot Sale, Alimento para Perros, etc.). Cargar bien esto primero — cambiar la jerarquía después rompe URLs y hay que redirigir todo.

## 2. Atributos globales (`pa_`) — para filtros tipo checkbox

Reutilizables entre productos, WooCommerce los muestra como filtros de sidebar automáticamente:

| Atributo | Valores ejemplo | ¿Se usa como variación? |
|---|---|---|
| `pa_marca` | Pro Plan, Purina, Nutrican, Natural Dog, Maxine, Dominal, Old Prince, Biofresh | No — es filtro, no variante |
| `pa_especie` | Perro, Gato, Otros pequeños animales | No |
| `pa_etapa-de-vida` | Cachorro, Adulto, Senior | No (normalmente ya lo define la categoría, pero como atributo permite filtrar cruzado) |
| `pa_peso` | 1kg, 2kg, 3kg, 7.5kg, 15kg, 18kg, 20kg, 25kg, 32.5kg | **Sí** — define precio y stock por variante |
| `pa_talla` | S, M, L (para correas, camas) | Sí, cuando el producto es un accesorio con talla |

Este es el punto que corregí de mi crítica anterior: el peso **no va en el nombre del producto**, va acá, como atributo de variación. "Pro Plan Adulto Raza Mediana" es el nombre; 18kg es la variante.

## 3. Campos del producto (fila padre)

| Campo | Ejemplo | Nota |
|---|---|---|
| SKU | `PP-ADRM` | Código interno, sin espacios |
| Nombre | Pro Plan Perro Adulto Raza Mediana | Sin peso ni marca redundante en el nombre si ya están en el atributo |
| Tipo | `variable` (si tiene pesos distintos) / `simple` (accesorio de talla única) | |
| Categorías | Alimento para Perros > Adulto | Jerarquía con `>` |
| Descripción corta | 1-2 líneas para la card del catálogo | Lo que se ve en la grilla |
| Descripción larga | Composición nutricional, tabla de ingredientes | Clave en alimento balanceado — comprador de raciones lee esto |
| Imágenes | URLs separadas por coma | Primera = imagen principal |
| Destacado | 0/1 | Para los badges tipo "Hot Sale" |
| Clase de envío | `liviano` / `mediano` / `pesado` | Define costo de flete — ver punto 5 |

## 4. Campos de la variación (fila hija, cuando el producto es variable)

| Campo | Ejemplo |
|---|---|
| SKU variación | `PP-ADRM-18KG` |
| Parent | SKU del producto padre |
| Valor de atributo | `18kg` (el valor específico de `pa_peso` para esa fila) |
| Precio regular | 6990 |
| Precio oferta | (vacío si no aplica) |
| Stock | 12 |
| Peso en kg (para flete) | 18 |
| Clase de envío | `pesado` (una bolsa de 18kg pesa distinto a un producto que dice "pesado" por catálogo — puede diferir de la clase del padre) |

## 5. Envío (a nivel tienda, no de producto)

- **Zona Montevideo**: envío incluido/gratis (como en la referencia — "Llega GRATIS hoy").
- **Zona Interior**: costo según clase de envío (peso), plazo hasta 72h (esto ya está en tus assets de marca, hay que respetarlo como promesa real, no solo como copy).
- Las clases de envío (`liviano`/`mediano`/`pesado`) son las que permiten cobrar distinto una bolsa de 1kg de snacks vs. una de 25kg de ración, sin tener que fijar el costo a mano en cada producto.

## 6. Marca como filtro visual (no solo atributo)

WoodMart trae un módulo de "Brands" nativo (no hace falta plugin aparte) que muestra logos de marca clickeables, como viste en el demo de Pets. Conviene cargar el logo de cada marca (Purina, Pro Plan, etc.) desde el día uno junto con `pa_marca`, para que ese módulo funcione sin trabajo extra después.

---

Armé también una plantilla CSV lista para importar en WooCommerce con este esquema (`plantilla-productos-woocommerce.csv`), con dos filas de ejemplo: una ración con variantes de peso y un accesorio simple. Se carga en **Productos → Importar** dentro de WordPress.
