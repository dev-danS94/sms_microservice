# SMS Test

API REST en [Sails.js v1](https://sailsjs.com) para enviar y recibir mensajes SMS mediante la [Messages API de Vonage](https://developer.vonage.com/messages/overview).

Expone tres endpoints HTTP: enviar SMS, recibir SMS entrantes (webhook inbound) y recibir reportes de estado de entrega (webhook status).

---

## Tabla de contenidos

- [Stack](#stack)
- [Requisitos](#requisitos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Endpoints](#endpoints)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Webhooks de Vonage](#webhooks-de-vonage)
- [Seguridad](#seguridad)
- [Despliegue](#despliegue)

---

## Stack

- **Node.js** `^20.17`
- **Sails.js** `^1.5.11`
- **@vonage/server-sdk** `^3.17.0`
- **Redis** (opcional, para sesiones y sockets en producción)

## Requisitos

- Node.js 20.x
- Cuenta en [Vonage](https://dashboard.nexmo.com/) con una *Application* creada bajo la **Messages API**
- Un número virtual de Vonage vinculado a la Application
- El archivo `private.key` que descargas al crear la Application

## Instalación

```bash
git clone <url-del-repo>
cd SMS_TEST-main
npm install
```

## Configuración

Las credenciales **no están versionadas**. Tienes dos opciones equivalentes:

### Opción A — variables de entorno (recomendado)

Copia el ejemplo y completa los valores:

```bash
cp .env.example .env
```

Variables soportadas:

| Variable | Descripción |
|---|---|
| `VONAGE_APPLICATION_ID` | UUID de tu Vonage Application |
| `VONAGE_PRIVATE_KEY_PATH` | Ruta al archivo `private.key` descargado de Vonage |
| `VONAGE_FROM_NAME` | Remitente que verá el destinatario (alfanumérico o número) |
| `SESSION_SECRET` | Secreto para firmar cookies de sesión |
| `PORT` | Puerto HTTP (default `1337`) |
| `NODE_ENV` | `development` o `production` |

> Sails no lee `.env` automáticamente. Exporta las variables en tu shell, usa un manejador como [`direnv`](https://direnv.net/) / [`dotenv-cli`](https://www.npmjs.com/package/dotenv-cli), o usa la Opción B.

### Opción B — `config/local.js`

```bash
cp config/local.example.js config/local.js
```

Edita `config/local.js` con tus credenciales. Este archivo está en `.gitignore` y nunca se sube al repositorio.

### Private key de Vonage

Coloca el archivo `private.key` descargado desde el dashboard de Vonage en la raíz del proyecto (o ajusta `VONAGE_PRIVATE_KEY_PATH` para apuntarlo a otra ubicación). El archivo está ignorado por git.

## Ejecución

```bash
# Desarrollo (con auto-reload de assets)
npm run lift        # o: sails lift

# Producción
npm start           # NODE_ENV=production node app.js
```

Por defecto el servidor escucha en `http://localhost:1337`.

## Endpoints

### `POST /sendsms` — Enviar SMS

Request body (JSON):

```json
{
  "number": "521XXXXXXXXXX",
  "text": "Hola mundo"
}
```

Respuesta:

```json
{
  "code": 1,
  "response": {
    "message_uuid": "..."
  }
}
```

Ejemplo con `curl`:

```bash
curl -X POST http://localhost:1337/sendsms \
  -H "Content-Type: application/json" \
  -d '{"number":"521XXXXXXXXXX","text":"Hola desde Vonage"}'
```

### `POST /inbound` — Webhook de SMS entrantes

Endpoint que Vonage llamará cuando alguien envíe un SMS a tu número virtual. El cuerpo recibido se registra con `sails.log.info`. Personaliza la lógica en [`api/controllers/SmsController.js`](api/controllers/SmsController.js).

### `POST /status` — Webhook de reportes de estado

Endpoint que Vonage llamará para notificar cambios de estado de entrega (`submitted`, `delivered`, `failed`, etc.).

## Estructura del proyecto

```
.
├── api/
│   └── controllers/
│       └── SmsController.js   # Lógica de envío y webhooks
├── assets/                    # Estáticos servidos por Sails
├── config/
│   ├── custom.js              # Config custom (vacío por defecto)
│   ├── datastores.js          # Conexión a BD
│   ├── env/production.js      # Overrides de producción
│   ├── local.example.js       # Plantilla de credenciales locales
│   ├── routes.js              # Mapeo de rutas → controladores
│   ├── security.js            # CORS y CSRF
│   └── session.js             # Config de sesión
├── views/                     # Vistas EJS (homepage, 404, 500)
├── app.js                     # Bootstrap (sails.lift)
├── .env.example               # Variables de entorno ejemplo
└── package.json
```

## Webhooks de Vonage

Para que `/inbound` y `/status` reciban tráfico real necesitas:

1. Exponer tu servidor con una URL pública (en local usa [ngrok](https://ngrok.com/) o similar).
2. En el dashboard de Vonage abrir tu **Application**.
3. Configurar los webhooks:
   - **Inbound URL** → `https://tu-dominio/inbound`
   - **Status URL** → `https://tu-dominio/status`
4. Asegurarte de que la Application esté vinculada al número virtual desde el cual envías/recibes.

## Seguridad

- Nunca subas `private.key`, `.env` ni `config/local.js`. Ya están en `.gitignore`.
- Si alguna vez expusiste tu `private.key`, **rótala** desde el dashboard de Vonage.
- Genera un `SESSION_SECRET` aleatorio (por ejemplo: `openssl rand -hex 32`).
- En producción habilita CORS y CSRF solo donde corresponda en [`config/security.js`](config/security.js).
- Considera validar firmas de webhooks de Vonage para evitar tráfico falsificado.

## Despliegue

Para producción consulta la guía oficial de Sails: <https://sailsjs.com/documentation/concepts/deployment>.

Resumen:

```bash
NODE_ENV=production \
VONAGE_APPLICATION_ID=... \
VONAGE_PRIVATE_KEY_PATH=/ruta/segura/private.key \
SESSION_SECRET=... \
node app.js
```

## Licencia

Sin licencia definida. Añade una si vas a publicarlo (MIT, Apache-2.0, etc.).
