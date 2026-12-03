# Publicar el chat con IA en HostGator

El sitio ya incluye un endpoint en **PHP** (`api/chat/index.php`), así que funciona
en hosting compartido sin necesidad de Node.js.

## 1. Qué subir

Sube **todo el proyecto** a `public_html` (o a la carpeta de tu dominio), incluyendo:

- `index.html`, `galeria.html`, `script.js`, `components.js`, `styles.css`
- `config/` (asesores, catálogo y galería)
- `api/chat/index.php`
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
| 404 en `/api/chat` | No se subió `api/chat/index.php` o falta `DirectoryIndex` | Vuelve a subir la carpeta `api/` |
| `{"error":"missing_api_key"}` | Token vacío o `.env` no subido | Revisa `server/.env` |
| `{"error":"invalid_key"}` | Token mal copiado (espacios, comillas, incompleto) | Copia solo el valor `sk-...` |
| `{"error":"insufficient_balance"}` | Sin saldo en DeepSeek | Recarga en platform.deepseek.com |
| `{"error":"php_curl_missing"}` | cURL desactivada | Actívala en Select PHP Version |
| “IA conectada” y luego “Modo local” | El POST caía en el 301 de `/api/chat` | Sube el `script.js` y `.htaccess` actualizados (punto 5) |
| Sigue en “Modo local” | Endpoint o salida bloqueada | Abre `?diag=1&test=1` y revisa el campo `test` |

## 7. Seguridad

- El token **nunca** se envía al navegador: solo lo usa el PHP del servidor.
- `.htaccess` bloquea archivos que empiezan con punto (`.env`, `.git`, `.htaccess`)
  y las carpetas `/server` y `/node_modules`.
- Hay límite de 25 consultas cada 10 minutos por IP.
- No compartas `server/.env` ni lo subas a GitHub (ya está en `.gitignore`).
