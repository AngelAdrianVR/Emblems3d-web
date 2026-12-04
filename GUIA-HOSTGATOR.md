# Publicar el chat con IA en HostGator

El sitio ya incluye un endpoint en **PHP** (`api/chat/index.php`), así que funciona
en hosting compartido sin necesidad de Node.js.

## 1. Qué subir

Sube **todo el proyecto** a `public_html` (o a la carpeta de tu dominio), incluyendo:

- `index.html`, `galeria.html`, `script.js`, `components.js`, `styles.css`
- `config/` (asesores, catálogo y galería)
- `api/chat/index.php`
- `api/` completo (galería administrable: `gallery.php`, `image.php`, `admin/`, `data/`, `cache/`)
- `admin/` (panel de administración)
- `server/.env` (solo el archivo del token) — está protegido por `.htaccess`
- `.htaccess` (muy importante: sin él, Apache podría servir `.env`)
- SEO: `robots.txt`, `sitemap.xml`, `llms.txt` e `images/og-emblemas3d.jpg`

## 2. Requisitos

En cPanel → **Select PHP Version**:

- PHP **7.4 o superior** (ideal 8.x)
- Extensión **cURL** activada

## 3. Dónde va el token

Abre `server/.env` y deja:

```
DEEPSEEK_API_KEY=sk-tu-token-real
DEEPSEEK_MODEL=deepseek-flash
DEEPSEEK_MAX_TOKENS=400
DEEPSEEK_THINKING=disabled
```

- **`deepseek-flash`** es el modelo de menor costo de DeepSeek (el suficiente
  para responder el catálogo y las preguntas frecuentes).
- **`DEEPSEEK_THINKING=disabled`** evita los tokens de razonamiento interno, que
  se cobran como salida y multiplican el costo por 2–5.
- **`DEEPSEEK_MAX_TOKENS=400`** limita el largo de cada respuesta.

Guarda y sube el archivo. No hace falta reiniciar nada: el PHP lo lee en cada consulta.

> Opción avanzada: si prefieres que el token no viva dentro de `public_html`,
> coloca el archivo **un nivel arriba** (por ejemplo `/home/tuusuario/e3d.env`)
> y define `E3D_ENV_FILE` con esa ruta. El PHP también busca
> `<carpeta superior>/e3d.env` automáticamente si `server/.env` no existe.

## 4. Verificar que quedó conectado

Abre en el navegador:

```
https://tudominio.com/api/chat
```

Debe responder algo como:

```json
{"ok":true,"hasKey":true,"model":"deepseek-flash","thinking":"disabled"}
```

- `hasKey: true` → el token se leyó correctamente.
- Si aparece `{"error":"missing_api_key"}` → el archivo `.env` no llegó o el token está vacío.

Después abre el sitio, haz clic en el chat y pregunta **“¿Qué productos manejas?”**.
En el encabezado del chat debe decir **“IA conectada”** (punto verde).

### Revisión completa en una sola pantalla: `/api/estado.php`

```
https://tudominio.com/api/estado.php
```

Revisa de golpe: versión de PHP, extensiones (cURL, GD, PDO MySQL, mbstring),
archivos del API y del panel, permisos de `api/cache` y `api/data`, conexión a la
base del ERP, fotos disponibles y el token del chat. No muestra contraseñas ni el
token. Con `?json=1` devuelve el mismo resultado en JSON.

Si esta página también da **404**, la carpeta `api/` no llegó al servidor (o quedó
en otra carpeta): súbela completa a `public_html`.

## 5. Diagnóstico (cuando el chat responde “Modo local”)

El endpoint incluye un diagnóstico que **no expone el token**:

```
https://tudominio.com/api/chat/index.php?diag=1
```

Y para probar el token de verdad (hace una llamada mínima a DeepSeek):

```
https://tudominio.com/api/chat/index.php?diag=1&test=1
```

| Campo | Debe ser | Si no |
| --- | --- | --- |
| `curl` | `true` | Actívala en cPanel → Select PHP Version → Extensions → `curl` |
| `envReadable` | `true` | Sube `server/.env` dentro de `public_html` |
| `hasKey` | `true` | El archivo `.env` llegó vacío o sin `DEEPSEEK_API_KEY=` |
| `keyLength` | ~35 | Token incompleto (faltan caracteres o hay comillas) |
| `apiDns` | una IP | El hosting no resuelve `api.deepseek.com` (salida bloqueada) |
| `https.status` | `200`/`401`/`404` | Bloqueo de salida HTTPS del hosting |
| `test.ok` | `true` | Ver el código: `invalid_key`, `insufficient_balance`, `curl_error`… |

### “IA conectada” pero al hacer una pregunta pasa a “Modo local”

Causa: el chat enviaba el POST a `/api/chat`. Apache lo redirige con un **301** a
`/api/chat/`, el navegador repite la petición como **GET** y recibe el JSON de
estado en vez de la respuesta de la IA.

Ya está resuelto en esta versión del proyecto:

- `script.js` usa primero `/api/chat/index.php` y, si un endpoint falla, prueba
  los demás automáticamente.
- `.htaccess` reescribe `/api/chat` → `api/chat/index.php` sin redirección.

**Sube de nuevo `script.js`, `.htaccess` y `api/chat/index.php`** y borra la caché
del navegador (Ctrl + F5).

## 6. Si algo falla

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| **Todo `/api/...` responde la página 404 del hosting** (`/api/estado.php`, `/api/gallery.php`, `/api/chat`) | La carpeta `api/` no está en el servidor o quedó en otra ruta (el sitio sí subió, el API no) | Sube `api/` completa a `public_html` y comprueba con `/api/estado.php` |
| 404 en `/api/chat` | No se subió `api/chat/index.php` o falta `DirectoryIndex` | Vuelve a subir la carpeta `api/` |
| `{"error":"missing_api_key"}` | Token vacío o `.env` no subido | Revisa `server/.env` |
| `{"error":"invalid_key"}` | Token mal copiado (espacios, comillas, incompleto) | Copia solo el valor `sk-...` |
| `{"error":"insufficient_balance"}` | Sin saldo en DeepSeek | Recarga en platform.deepseek.com |
| `{"error":"php_curl_missing"}` | cURL desactivada | Actívala en Select PHP Version |
| “IA conectada” y luego “Modo local” | El POST caía en el 301 de `/api/chat` | Sube el `script.js` y `.htaccess` actualizados (punto 5) |
| Sigue en “Modo local” | Endpoint o salida bloqueada | Abre `?diag=1&test=1` y revisa el campo `test` |

## 8. Galería administrable y panel de administración

La galería del sitio (carrusel del inicio + página `galeria.html`) puede alimentarse
desde el ERP sin tocar la base de datos: el panel guarda **solo** qué imágenes
(`media.id`) pertenecen a cada categoría, y el sitio las pide al ERP por medio de
un proxy con caché.

### 8.1 Configurar la conexión (`api/.env`)

Copia `api/.env.example` como **`api/.env`** (nunca lo subas a GitHub) y ajusta:

```
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=dtwcommx_e3dusa2
DB_USERNAME=dtwcommx_admin
DB_PASSWORD=tu-contraseña-del-erp

ERP_MEDIA_BASE=https://www.intranetemblems3d.dtw.com.mx/storage
# Opcional (más rápido): ruta del disco public del ERP
# ERP_STORAGE_PATH=/home/USUARIO/ruta-al-erp/storage/app/public

ADMIN_USER=Admin
ADMIN_PASSWORD=e3d
```

- La cuenta de MySQL solo necesita **SELECT** sobre el ERP (el proyecto no escribe nada).
- Si `ERP_STORAGE_PATH` no está definido, las imágenes se descargan por HTTPS
  desde `ERP_MEDIA_BASE` y se guardan en `api/cache/`.

### 8.2 Permisos de carpetas

En cPanel → Administrador de archivos, deja **escribibles** (`755` o `775`):

- `api/data/` — guarda el catálogo (`gallery.php`) y los respaldos en `api/data/backups/`
- `api/cache/` — miniaturas generadas

### 8.3 Recomendado: extensión GD

En cPanel → **Select PHP Version** → Extensions, activa **gd**.
Con GD las miniaturas se generan redimensionadas (se descargan mucho más rápido);
sin GD el proxy entrega la imagen original, que funciona pero pesa más.

#### La carpeta `api/cache/` (¿pesa demasiado?)

`api/cache/` **no forma parte del proyecto ni de GitHub** (está en `.gitignore`):
son solo miniaturas que el propio servidor va generando al vuelo. No se suben en
el deploy y puedes **vaciarla cuando quieras** desde cPanel → Administrador de
archivos → `api/cache` → *Vaciar*: se vuelve a generar sola.

Control de espacio en `api/.env`:

```ini
IMAGE_CACHE=on          # off = sirve las imágenes al vuelo sin guardar nada
IMAGE_CACHE_TTL_DAYS=30 # borra las miniaturas con más de 30 días (0 = nunca)
```

Con `IMAGE_CACHE_TTL_DAYS` la carpeta se autolimpia (revisa una vez por hora, sin
necesidad de cron), así nunca crece sin control.

**¿Y usar el link directo del ERP en lugar del proxy?** Se puede, pero se pierde lo
que hace rápido al sitio: las fotos del ERP llegan a tamaño completo (una sola
imagen puede pesar 1–3 MB), el navegador tardaría mucho en la galería, gastarías
más ancho de banda y, si la intranet se cae o cambia, las imágenes del sitio se
rompen. Con el proxy + caché se sirven miniaturas de 40–80 KB y el sitio sigue
funcionando aunque la intranet esté lenta.

### 8.4 Entrar al panel

```
https://tudominio.com/admin/
```

Usuario **Admin** / contraseña **e3d** (cámbialos en `api/.env`).
Desde ahí puedes:

1. **Crear categorías** (Emblemas, Llaveros, Porta placas, etc.) con nombre en
   español e inglés y un *slug* que se usa en la URL (`galeria.html?cat=llaveros`).
2. **Agregar imágenes** con el buscador por **nombre o código** del producto y
   filtros por **marca** y por **familia** (Emblema, Llavero, Portaplaca, Tapete,
   Pin, etc.). Cada resultado muestra la miniatura real del ERP y la familia se
   preselecciona según el nombre de la categoría (Llaveros → Llavero).
3. **Filtrar por marca/agencia** dentro de la categoría y quitar imágenes.
4. Todo se guarda solo (verás “Guardado ✓”). Los respaldos se acumulan en
   `api/data/backups/` (se conservan los últimos 20).

> **`api/data/gallery.php` es tu catálogo real** (lo genera el panel). No está en
> GitHub a propósito: si vuelves a subir el proyecto, **no sobrescribas** ese
> archivo ni la carpeta `api/data/backups/`, o perderás lo que ya organizaste.

Las marcas/agencias **no** se capturan a mano: se toman de `brands` del ERP según
el producto de cada imagen. Si necesitas agrupar por agencia, basta con que el
producto tenga esa marca en el ERP.

### 8.5 Cómo se refleja en el sitio

- `api/gallery.php` publica el catálogo (categorías, imágenes y marcas con conteo).
- **Carrusel del inicio**: muestra solo las imágenes que agregaste en el panel.
- **Galería**: combina lo del panel con las fotos de las carpetas `images/<categoría>/`
  (las estáticas). Las estáticas **no tienen marca**, así que solo se ven cuando el
  filtro de marca está en “Todas las marcas”; al elegir una marca se muestran
  únicamente las imágenes del ERP de esa marca.
- Filtros de la galería: **pestañas de categoría**, **desplegable de marcas**
  (`galeria.html?cat=llaveros&brand=bmw`) y selector **Fotos / Videos**
  (por defecto Fotos).
- Si borras una foto de `images/<categoría>/`, desaparece sola de la galería (el
  navegador recuerda el archivo faltante y deja de contarlo). Si agregas una foto
  nueva, añádela a `config/gallery.js` para que aparezca.
- Si la API no responde o no hay categorías creadas, el sitio usa solo el catálogo
  estático de `config/gallery.js` (no se rompe nada).
- Las imágenes se sirven por `api/image.php?m=<mediaId>&w=<ancho>` con caché de
  30 días, así que las fotos del ERP **no** se copian al hosting.

### 8.6 Si algo falla

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| `/admin/` regresa 404 | No se subió la carpeta `admin/` | Vuelve a subir `admin/` |
| “No se pudo consultar los productos del ERP” | Credenciales o host de MySQL | Revisa `api/.env` |
| Las miniaturas salen en blanco | `ERP_MEDIA_BASE` incorrecto o sin salida HTTPS | Prueba `api/image.php?m=3420&w=400` |
| “No se pudo guardar el catálogo” | `api/data/` sin permisos de escritura | Ajusta permisos a 775 |
| Los cambios no se ven en el sitio | Caché del navegador | Recarga con Ctrl + F5 (el JSON se revalida solo) |
| La galería muestra las fotos viejas | Catálogo vacío (fallback estático) | Crea al menos una categoría con imágenes |
| “No se pudo conectar con el servidor PHP” (o `Failed to fetch`) | El sitio se abrió sin PHP: archivo local, Live Server o servidor apagado | Ábrelo con `servidor-local.cmd` (tu PC) o desde el dominio real (hosting) |

### 8.7 Probar el panel en tu PC antes de subirlo

El panel necesita **PHP**: si abres `admin/index.html` con doble clic (o con Live
Server de VS Code) el navegador no ejecuta PHP y el login falla.

> En el hosting **no hay que arrancar nada**: Apache y PHP ya están corriendo todo
> el tiempo, así que `/admin/` y la galería funcionan solos. El servidor manual de
> abajo es únicamente para tu computadora.

1. Necesitas PHP instalado (`php -v` en una consola debe responder). También sirve
   XAMPP o Laragon.
2. Haz **doble clic en `servidor-local.cmd`** (en la raíz del proyecto). Abre una
   ventana con el servidor y el navegador en `http://127.0.0.1:8099/admin/`.
3. Entra con **Admin / e3d**.
4. Para detenerlo, cierra la ventana negra del servidor.

Si `api/.env` apunta a la base local (`e3dusa2.0`, usuario `root`), el panel
trabaja con tu copia local del ERP; si quieres ver las fotos reales de producción,
usa las credenciales de producción en `api/.env`.

## 9. Seguridad

- El token **nunca** se envía al navegador: solo lo usa el PHP del servidor.
- `.htaccess` bloquea archivos que empiezan con punto (`.env`, `.git`, `.htaccess`)
  y las carpetas `/server` y `/node_modules`.
- Hay límite de 25 consultas cada 10 minutos por IP.
- No compartas `server/.env` ni lo subas a GitHub (ya está en `.gitignore`).
- `api/.env` (contraseña del ERP y del panel) tampoco debe subirse a GitHub: usa
  `api/.env.production` o créalo directo en el hosting.
- El panel limita los intentos de acceso (8 cada 15 minutos) y usa token CSRF en
  cada guardado. Cierra sesión si entras desde una computadora compartida.

