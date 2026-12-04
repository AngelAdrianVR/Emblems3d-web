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
- `videos/` (carpeta de videos; incluye su `.htaccess`)
- `.user.ini` (límites de subida de PHP para los videos)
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
- `DB_HOST` es el servidor *donde vive MySQL*. Si el sitio y la base están en
  hostings distintos, cambia ese valor (ver **sección 9**).
- Si `ERP_STORAGE_PATH` no está definido, las imágenes se descargan por HTTPS
  desde `ERP_MEDIA_BASE` y se guardan en `api/cache/`.

### 8.2 Permisos de carpetas

En cPanel → Administrador de archivos, deja **escribibles** (`755` o `775`):

- `api/data/` — guarda el catálogo (`gallery.php`) y los respaldos en `api/data/backups/`
- `api/cache/` — miniaturas generadas
- `videos/` — aquí se guardan los videos que subas desde el panel (se crean subcarpetas por categoría)

> Si el hosting no deja escribir en `videos/`, el panel mostrará el error al subir y
> `api/estado.php` lo marcará en rojo. Ajusta permisos o crea la carpeta a mano.

#### Límites para subir videos

El proyecto incluye `.user.ini` con `upload_max_filesize = 128M` y
`post_max_size = 130M` (hostings con PHP-FPM/CGI como HostGator). Si tu plan no
lo respeta, ajústalo también en cPanel → **Select PHP Version** → *Options*.

El tope real lo calcula el panel combinando `VIDEO_MAX_MB` (en `api/.env`, 64 MB
por defecto) con lo que permita PHP. La pista de la sección *Videos* del panel y
`api/estado.php` muestran el límite efectivo.

```ini
# api/.env
VIDEO_MAX_MB=64   # tamaño máximo por video, en MB
```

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
3. **Filtrar por marca/agencia** dentro de la categoría con el **desplegable de marcas**
   (ya no se muestran todos los botones) y quitar imágenes.
4. **Subir videos** a cada categoría (MP4, WebM, MOV, OGV o M4V). Se guardan en
   `videos/<slug>/` y se publican en la pestaña **Videos** de la galería, **sin**
   filtro de marca. Puedes borrarlos desde el mismo panel (se elimina el archivo).
   El tamaño máximo por video se controla con `VIDEO_MAX_MB` en `api/.env` (64 MB
   por defecto) y nunca supera lo que permita PHP.
5. Todo se guarda solo (verás “Guardado ✓”). Los respaldos se acumulan en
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
- **Videos**: cada categoría muestra en la pestaña *Videos* los archivos subidos
  desde el panel. No se filtran por marca (el desplegable de marcas se oculta en
  esa pestaña) y se reproducen en el visor de la galería.
- Si borras un video desde el panel, también se borra de `videos/` y desaparece
  del sitio.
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
| El panel no muestra categorías ni imágenes y en consola dice `Cannot set properties of null (setting 'textContent')` en `admin.js` | El navegador tiene el `admin.js` viejo mezclado con el HTML nuevo | Recarga con **Ctrl + F5**. El panel ya pide `admin.js?v=…` y tiene `admin/.htaccess` sin caché; si sigue, vuelve a subir `admin/admin.js` y `admin/admin.css` |
| “No hay un catálogo guardado en el servidor” | Falta `api/data/gallery.php` (no viaja en Git ni en los respaldos del deploy) | Súbelo desde tu copia local o restaura un archivo de `api/data/backups/` en `api/data/gallery.php` |
| “No se pudo cargar el catálogo” con mensaje de base de datos | `api/.env` con credenciales/host equivocados (p. ej. `DB_HOST` local) | Si el sitio y la base están en el **mismo** hosting usa `DB_HOST=localhost`; si están en **servidores distintos**, `DB_HOST` debe ser la IP/host del servidor de la base y esa IP debe estar autorizada en *Remote MySQL* (sección 9). Revisa `/api/estado.php` |
| “No se pudo consultar los productos del ERP” | Credenciales o host de MySQL | Revisa `api/.env` |
| Las miniaturas salen en blanco | `ERP_MEDIA_BASE` incorrecto o sin salida HTTPS | Prueba `api/image.php?m=3420&w=400` |
| “No se pudo guardar el catálogo” | `api/data/` sin permisos de escritura | Ajusta permisos a 775 |
| No deja subir videos | Faltan permisos o límites de PHP | Deja `videos/` en 755/775 y revisa `upload_max_filesize` (`.user.ini` o cPanel); ver `/api/estado.php` |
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

## 9. Sitio en un servidor y base de datos en otro (ej. IONOS ↔ HostGator)

El proyecto lee la base del ERP, así que **`DB_HOST` debe apuntar al servidor donde
vive MySQL**, no al servidor del sitio. `127.0.0.1` y `localhost` significan *"la
base está en la misma máquina que el PHP"*: si el sitio se movió a otro hosting, la
conexión falla con **error 2002** y `/api/estado.php` marca *"no se encuentra el
servidor MySQL"*. El resto del sitio (HTML, imágenes, chat) sigue funcionando, así
que el único síntoma visible es que la galería no trae fotos y el panel no lista
productos.

Ejemplo real: el sitio en **IONOS** (`74.208.236.43`) y el ERP + MySQL en
**HostGator** (`162.241.60.132`, MySQL 5.7).

### 9.1 Autorizar el servidor del sitio en el hosting de la base

En el cPanel de **HostGator** (cuenta del ERP, `dtwcommx`):

1. **Bases de datos MySQL → Acceso remoto a MySQL** (*Remote MySQL*).
2. *Agregar host de acceso* → escribe la **IP pública del servidor del sitio**
   (`74.208.236.43` en este ejemplo). Repite el paso por cada servidor que deba
   conectarse (también puedes agregar tu IP para probar desde tu PC).
3. No uses `%` (cualquier host) salvo para una prueba puntual: deja el MySQL
   cerrado al resto de internet.

### 9.2 Apuntar `api/.env` al servidor de la base

```ini
DB_HOST=162.241.60.132     # IP o host del servidor donde vive MySQL (no 127.0.0.1)
DB_PORT=3306
DB_DATABASE=dtwcommx_e3dusa2
DB_USERNAME=dtwcommx_admin
DB_PASSWORD=tu-contraseña-del-erp

ERP_MEDIA_BASE=https://www.intranetemblems3d.dtw.com.mx/storage

ADMIN_USER=Admin
ADMIN_PASSWORD=e3d
```

- La base, el usuario y la contraseña son **los del ERP**. Si no los tienes a mano, ábrelos
  en HostGator: Administrador de archivos → el `.env` del proyecto del ERP (por ejemplo
  `/home/dtwcommx/<carpeta-del-erp>/.env`) → `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`.
  No inventes ni reutilices la contraseña de cPanel: la cuenta de MySQL es otra.
- `ERP_MEDIA_BASE` tampoco cambia: las fotos salen del ERP por HTTPS público, así que
  las miniaturas se siguen generando en `api/cache/`.
- Si el hosting de la base solo permite MySQL por socket, define
  `DB_SOCKET=/ruta/al.sock` en lugar de `DB_HOST`/`DB_PORT`.

### 9.3 Verificar

1. `/api/estado.php` debe mostrar:
   - **Servidor MySQL configurado:** `162.241.60.132:3306 (servidor remoto)`
   - **Alcanzar el servidor MySQL (TCP):** *responde en el puerto 3306*
   - **Conexión MySQL del ERP:** *conectado a dtwcommx_e3dusa2* y *N productos · N fotos*
2. `/admin/` → el buscador de productos debe devolver resultados.
3. La galería debe mostrar las fotos del ERP.

### 9.4 Si sigue fallando

| Síntoma en `/api/estado.php` | Causa probable | Solución |
| --- | --- | --- |
| *Alcanzar el servidor MySQL (TCP)* en rojo con `Connection timed out` | El hosting del sitio bloquea la salida al puerto 3306 | Pide a soporte del hosting del sitio que la abra, o usa la alternativa 9.5 |
| TCP en verde y *Conexión MySQL* con `1130` | La IP del sitio no está autorizada en MySQL | Agrégala en *Remote MySQL* (9.1) |
| `1045` | Credenciales distintas a las del ERP **o** la IP del sitio no está autorizada en MySQL | Copia `DB_USERNAME`/`DB_PASSWORD` desde el `.env` del ERP en HostGator y agrega la IP del sitio en *Remote MySQL* (9.1). Ojo: si falta autorizar la IP, MySQL responde `1045`, no `1130` |
| `1049` | Nombre de base equivocado | Revisa `DB_DATABASE` en cPanel → Bases de datos MySQL |
| `2005` | `DB_HOST` no resuelve | Usa la IP del servidor de la base |
| TCP en rojo y el detalle dice *"127.0.0.1/localhost es este mismo servidor"* | La base no está en este servidor | Cambia `DB_HOST` al del servidor de la base (9.2) |
| TCP en verde y `2006`/`2013` | La conexión se corta por timeout/bloqueo | Revisa firewall del hosting del sitio y la latencia entre ambos |

### 9.5 Alternativa: copiar la base al servidor del sitio

Solo si la conexión remota no es viable (por ejemplo, el hosting del sitio no
permite salir al 3306):

1. En HostGator: phpMyAdmin → `dtwcommx_e3dusa2` → **Exportar** (SQL).
2. En el cPanel del otro hosting: crea una base y un usuario nuevos (los nombres
   **no** llevan el prefijo `dtwcommx_`) e **importa** el SQL con phpMyAdmin.
3. En `api/.env` usa el host MySQL que muestra ese cPanel (normalmente
   `dbXXXXXXXX.hosting-data.io`, **no** `127.0.0.1`) con el usuario, contraseña y
   nombre de base nuevos.

> Ojo: el ERP sigue siendo la fuente de verdad. La copia se queda vieja en cuanto se
> agrega o cambia un producto, y las fotos se siguen pidiendo a HostGator. Úsalo solo
> como último recurso.

### 9.6 Seguridad y rendimiento de la conexión remota

- El tráfico PHP → MySQL viaja **sin cifrar** (MySQL compartido sin TLS): autoriza
  únicamente la IP del sitio y no abras el 3306 a todo internet.
- Cada consulta cruza internet (~30–60 ms). Es aceptable para este catálogo; si
  creciera mucho, conviene mover la base cerca del sitio.
- El sitio depende de que el hosting de la base esté disponible; las miniaturas ya
  descargadas en `api/cache/` siguen sirviéndose aunque el ERP no responda.

## 10. Seguridad

- El token **nunca** se envía al navegador: solo lo usa el PHP del servidor.
- `.htaccess` bloquea archivos que empiezan con punto (`.env`, `.git`, `.htaccess`)
  y las carpetas `/server` y `/node_modules`.
- Hay límite de 25 consultas cada 10 minutos por IP.
- No compartas `server/.env` ni lo subas a GitHub (ya está en `.gitignore`).
- `api/.env` (contraseña del ERP y del panel) tampoco debe subirse a GitHub: usa
  `api/.env.production` o créalo directo en el hosting.
- El panel limita los intentos de acceso (8 cada 15 minutos) y usa token CSRF en
  cada guardado. Cierra sesión si entras desde una computadora compartida.

