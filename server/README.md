# Servidor local y chat con IA — Emblemas 3D

El sitio puede atender el chat de dos formas:

1. **Node.js** (`server/server.js`) — ideal para desarrollo y VPS.
2. **PHP** (`api/chat/index.php`) — para hosting compartido tipo HostGator.

Ambos exponen el mismo endpoint `/api/chat` y leen el token de `server/.env`.
El token **nunca** se envía al navegador.

## Uso local (Node)

```
node server/server.js
```

Abre <http://127.0.0.1:3000>. Si abres el sitio con Live Server (`:5500`), el chat
busca el servidor en `127.0.0.1:3000` automáticamente.

El servidor **relee `server/.env` si cambia**, así que puedes pegar el token y
guardar sin reiniciar el proceso.

## Probar el chat con la IA real (tu PC)

1. Pega tu token en `server/.env`:

   ```
   DEEPSEEK_API_KEY=sk-tu-token
   DEEPSEEK_MODEL=deepseek-flash
   DEEPSEEK_MAX_TOKENS=700
   DEEPSEEK_THINKING=disabled
   PORT=3000
   ```

2. Arranca el servidor y deja la ventana abierta:

   ```
   node server/server.js
   ```

   Debe imprimir `DeepSeek: token cargado...`. Si dice `FALTA el token`, el chat
   responderá en modo local.

3. Abre <http://127.0.0.1:3000> (no `file://` ni un puerto distinto), abre el
   chat y verifica que el encabezado diga **IA conectada** en verde.

4. Prueba rápida del endpoint desde PowerShell:

   ```powershell
   Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/chat' -Method Get

   $body = @{
     lang = 'es'
     message = 'Quiero hablar con un asesor llamado Edgar Sherman, ¿me das su número?'
     history = @(@{ role = 'user'; content = 'Quiero hablar con un asesor llamado Edgar Sherman, ¿me das su número?' })
   } | ConvertTo-Json -Depth 6

   Invoke-RestMethod -Uri 'http://127.0.0.1:3000/api/chat' -Method Post `
     -ContentType 'application/json; charset=utf-8' -Body $body
   ```

   Respuesta esperada: el nombre, teléfono y correo de Edgar, más la invitación a
   usar el botón de WhatsApp que aparece en el chat.

5. Para probar el **modo local** sin gastar tokens, detén el servidor (o deja
   `DEEPSEEK_API_KEY` vacía) y recarga el sitio: el encabezado mostrará
   **Modo local** y las respuestas saldrán de `config/knowledge.js` y
   `config/advisors.js`.

> El botón de WhatsApp usa `whatsapp` (o `phone`) de `config/advisors.js` y
> abre `wa.me` con un mensaje precargado que resume lo que la persona pidió en
> el chat. Los números actuales son de prueba: reemplázalos por los reales.
>
> Cada contacto puede llevar `office: true` (bloque "Oficinas"), `areas` con la
> zona que atiende por idioma y `international: true` cuando atiende México y
> Estados Unidos y habla inglés. Con la página en inglés —o si el visitante
> escribe en inglés— el chat solo comparte los contactos internacionales.

## Comprobar el estado

```
GET http://127.0.0.1:3000/api/chat
```

```json
{"ok":true,"hasKey":true,"model":"deepseek-flash","thinking":"disabled"}
```

El chat muestra ese estado en su encabezado: **IA conectada** (verde) o
**Modo local** (ámbar, con el motivo en el tooltip).

## Costo estimado (deepseek-flash)

Precios oficiales por **1 millón de tokens** (noviembre 2026):

| Concepto | Horario valle | Horario pico |
| --- | --- | --- |
| Entrada (sin caché) | $0.15 | $0.30 |
| Entrada (caché) | $0.003 | $0.006 |
| Salida | $0.60 | $1.20 |

Horario pico: 01:00–04:00 y 06:00–10:00 UTC de lunes a viernes; el resto es valle.

Medición real de este sitio: **~2,100 tokens de entrada (≈1,900 en caché) y ~120
de salida por respuesta** → alrededor de **$0.0001 USD por respuesta** en valle
(≈ $0.10 por 1,000 respuestas) y el doble en pico. La primera respuesta de cada
conversación no tiene caché: ≈ $0.0004.

El servidor imprime el consumo de cada respuesta en consola:
`[chat] tokens 2077 in (1920 cached) / 115 out`.

Tarifa vigente: <https://api-docs.deepseek.com/quick_start/pricing>

## Diagnóstico en el hosting (PHP)

Si el chat dice “IA conectada” pero al preguntar pasa a “Modo local”, abre:

```
https://tudominio.com/api/chat/index.php?diag=1&test=1
```

Devuelve el estado de PHP, cURL, `server/.env`, DNS y una **prueba real** contra
DeepSeek (`test.ok`, `test.code`). Nunca muestra el token. Límite: 3 pruebas
reales cada 10 minutos por IP. La tabla de interpretación está en
[GUIA-HOSTGATOR.md](../GUIA-HOSTGATOR.md) (punto 5).

## Dónde editar la información

| Archivo | Qué contiene |
| --- | --- |
| `config/advisors.js` | Nombre, zona que atiende, banderas, teléfono, WhatsApp y correo de cada contacto (sección de contacto + chatbot). |
| `config/knowledge.js` | Empresa, catálogo de productos y preguntas frecuentes para la IA. |
| `config/gallery.js` | Imágenes de la galería por categoría. |
| `server/.env` | Token de DeepSeek y ajustes del modelo. |

Los tres archivos de `config/` se envían al servidor en cada consulta, así que
Node y PHP siempre usan la misma información (una sola fuente de verdad).

## Códigos de error

| Código | Significado |
| --- | --- |
| `missing_api_key` | No hay token en `server/.env`. |
| `invalid_key` | El token no es válido. |
| `insufficient_balance` | La cuenta de DeepSeek no tiene saldo. |
| `rate_limited` | Demasiadas consultas seguidas. |
| `timeout` | DeepSeek tardó más de 25 s. |
| `upstream_error` | Error del servicio de IA. |

El frontend traduce cada código a un mensaje entendible y, mientras tanto,
responde con el **modo local** (catálogo, precios y contactos).

## Seguridad

- El token vive solo en el servidor (`server/.env`).
- Se bloquean `/server`, `/node_modules` y los archivos con punto.
- Límite de 25 peticiones por IP cada 10 minutos.
- Límite de tamaño de mensaje y de historial.
- `.gitignore` excluye `server/.env`.

## Producción en HostGator

Sigue [GUIA-HOSTGATOR.md](../GUIA-HOSTGATOR.md).