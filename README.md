# Gestión de personal · Backend con microservicios, OAuth 2.0 y reportes PDF

Backend en **Node.js + Express** para administrar el personal de una organización (personas, teléfonos,
redes sociales y perfiles sociales), consumido desde una app en React Native. Antes de ver cualquier dato,
el usuario inicia sesión con **Google**, **Facebook** o **correo verificado con EmailJS**, y puede descargar
un **reporte PDF** con todo el personal.

Son **tres microservicios independientes**, cada uno en su propia rama y con su propio despliegue.
La base de datos es **PostgreSQL en Supabase** (solo como base de datos, sin Supabase Auth).

---

## 1. Arquitectura

```mermaid
flowchart LR
    APP["App React Native<br/>o Postman"]
    subgraph Render / Vercel
      AUTH["1. srv-autenticacion<br/>rama srv-autenticacion<br/>firma el JWT"]
      GES["2. srv-gestion<br/>rama srv-gestion<br/>verifica el JWT"]
      REP["3. srv-reportes<br/>rama srv-reportes<br/>verifica el JWT"]
    end
    subgraph Supabase PostgreSQL
      DBA[("esquema<br/>authentication")]
      DBG[("esquema<br/>personal_management")]
    end
    EXT["Google · Facebook · EmailJS"]

    APP -- "HTTPS + JWT" --> AUTH
    APP -- "HTTPS + JWT" --> GES
    APP -- "HTTPS + JWT" --> REP
    AUTH --> DBA
    AUTH --> EXT
    GES --> DBG
    REP -- "HTTPS GET /api/usuarios<br/>reenvía el token" --> GES
```

| Microservicio | Rama | Puerto local | Datos | Responsabilidad |
|---|---|---|---|---|
| Autenticación | `srv-autenticacion` | 3001 | Esquema `authentication` | Registro, verificación de correo, login (correo, Google, Facebook) y emisión del JWT |
| Gestión de personal | `srv-gestion` | 3000 | Esquema `personal_management` | CRUD de personas, teléfonos, redes sociales y perfiles sociales |
| Reportes | `srv-reportes` | 3002 | Sin base propia | PDF del personal con los datos que entrega gestión por HTTPS |

Reglas que se cumplen:

- Cada servicio tiene su `package.json`, su `.env.example`, su `.gitignore`, su `npm start` y vive **solo** en su rama.
- Ningún servicio consulta las tablas de otro: reportes pide los datos a gestión por HTTPS reenviando el token.
- Los tres comparten `JWT_SECRET`: autenticación **firma** el token (HS256) y gestión/reportes lo **verifican** por sí mismos (401 si falta, es falso o expiró).
- Cada servicio está organizado por capas: **rutas → middleware → controladores → services → repositorios/modelos**.

### Direcciones desplegadas


| Servicio | Rama | Plataforma | Dirección pública |
|---|---|---|---|
| Autenticación | `srv-autenticacion` | Vercel | `https://srv-autenticacion-equipo-dinamita2.vercel.app` |
| Gestión de personal | `srv-gestion` | Vercel | `https://srv-gestion-equipo-dinamita2.vercel.app` |
| Reportes | `srv-reportes` | Vercel | `https://srv-reportes-equipo-dinamita2.vercel.app` |

---

## 2. Ramas del repositorio

| Rama | Contenido | ¿Se despliega? |
|---|---|---|
| `main` | Este README, scripts SQL (`parametrization/`), colección de Postman (`postman/`) y evidencias (`docs/`) | No |
| `srv-autenticacion` | Solo el microservicio de autenticación | Sí |
| `srv-gestion` | Solo el microservicio de gestión de personal | Sí |
| `srv-reportes` | Solo el microservicio de reportes | Sí |

Las ramas de servicio **no se fusionan** entre sí ni en `main`.

```
rama main                          rama srv-autenticacion / srv-gestion / srv-reportes
├── README.md                      ├── package.json
├── parametrization/               ├── package-lock.json
│   ├── 01_authentication.sql      ├── .env.example
│   └── 02_personal_management.sql ├── .gitignore
├── postman/                       └── src/
│   └── coleccion_...json              ├── index.js        (arranque)
└── docs/                              ├── app.js          (Express)
    ├── evidencias/                    ├── config/         (env, pool Singleton)
    └── reporte_ejemplo.pdf            ├── routes/  middleware/  controllers/
                                       ├── services/  repositories/  models/
                                       └── utils/
```

---

## 3. Instalación y ejecución local

Requisitos: **Node.js 20.12 o superior** (se usa `process.loadEnvFile` para leer el `.env`), Git y un proyecto en Supabase.

```bash
git clone <URL-DEL-REPOSITORIO> gestion-personal
cd gestion-personal
```

Cada servicio se trabaja en su propia carpeta. Con `git worktree` se tienen las tres ramas a la vez:

```bash
git worktree add ../srv-autenticacion srv-autenticacion
git worktree add ../srv-gestion srv-gestion
git worktree add ../srv-reportes srv-reportes
```

En **cada** carpeta de servicio:

```bash
npm install
cp .env.example .env      # en Windows: copy .env.example .env
npm start                 # o npm run dev para recargar al guardar
```

Edite el `.env` con sus valores (sección 5). Arranque gestión antes que reportes. Compruebe con:
`http://localhost:3001/`, `http://localhost:3000/` y `http://localhost:3002/` (cada uno responde `{"estado":"activo"}`).

---

## 4. Base de datos en Supabase

1. Cree un proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor** ejecute, en orden, `parametrization/01_authentication.sql` y `parametrization/02_personal_management.sql`.
   Crean los esquemas `authentication` y `personal_management` (no `public`, que Supabase expone por su Data API)
   con datos de ejemplo **ficticios**. Se pueden ejecutar varias veces sin duplicar datos.
3. En **Connect → Connection string** copie la cadena del **pooler** (la conexión directa del plan gratuito es solo IPv6):
   - **Render:** modo *session*, puerto **5432**.
   - **Vercel:** modo *transaction*, puerto **6543**.

   El usuario tiene la forma `postgres.<ref-del-proyecto>`. La conexión usa SSL y `prepare: false`
   (compatible con ambos modos), ver `src/config/db.js`.

Modelo (el de las clases 10 y 11 pasado de MySQL a PostgreSQL):

| Esquema | Tabla | Para qué |
|---|---|---|
| authentication | `cuenta` | Cuentas que inician sesión. `password_hash` = `sal:hash` con `crypto.scrypt` (NULL si solo entra con Google/Facebook) |
| authentication | `identidad` | Identidades de Google/Facebook vinculadas a una cuenta (`UNIQUE(proveedor, proveedor_id)`) |
| authentication | `verificacion` | Código de verificación de correo **hasheado**, vencimiento (15 min), intentos (máx. 5), un solo uso |
| authentication | `oauth_state` | Parámetro `state` de OAuth (en la base, no en memoria, por reinicios/instancias) |
| authentication | `codigo_oauth` | Código de un solo uso (5 min) que la app cambia por el JWT |
| personal_management | `usuario` | Personas. Borrado lógico con `estado = 0`; `edad` la calcula el servidor |
| personal_management | `telefono` | Teléfonos (1:N), `tipo_telefono` ∈ Celular, Fijo, Trabajo, Otro |
| personal_management | `red_social` | Redes sociales (`nombre` único) |
| personal_management | `perfil_social` | Perfiles (N:M) con llave `(red_social_id, usuario_id)`: un perfil por red y persona |

---

## 5. Variables de entorno

Nunca se suben al repositorio: en local van en `.env` (ignorado por `.gitignore`) y en la nube en el panel de la plataforma.
Cada rama tiene su `.env.example` sin valores secretos.

### srv-autenticacion

| Variable | Ejemplo / descripción |
|---|---|
| `PORT` | 3001 (en la nube lo pone la plataforma) |
| `PUBLIC_URL` | Dirección pública de este servicio, p. ej. `https://srv-autenticacion-equipo-dinamita2.vercel.app`. Con ella se arman las direcciones de retorno de Google y Facebook |
| `DATABASE_URL` | Cadena del pooler de Supabase |
| `DB_SSL` | `true` (solo `false` para una base local sin SSL) |
| `JWT_SECRET` | Texto largo y aleatorio. **El mismo en los tres servicios** |
| `JWT_EXPIRES_IN` | Duración del token, p. ej. `1h`, `30m`, `7d` |
| `CORS_ORIGIN` | `*` o lista separada por comas |
| `APP_REDIRECT_URL` | Entrega: `https://srv-autenticacion-equipo-dinamita2.vercel.app/api/auth/oauth/resultado`. Revisión en clase: `miapp://auth` |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Credenciales OAuth de Google |
| `FACEBOOK_APP_ID`, `FACEBOOK_APP_SECRET` | Credenciales de la app de Meta |
| `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY` | Credenciales de EmailJS |

### srv-gestion

| Variable | Ejemplo / descripción |
|---|---|
| `PORT` | 3000 |
| `DATABASE_URL`, `DB_SSL` | Igual que autenticación (mismo proyecto de Supabase, otro esquema) |
| `JWT_SECRET` | El mismo de autenticación |
| `CORS_ORIGIN` | `*` |

### srv-reportes

| Variable | Ejemplo / descripción |
|---|---|
| `PORT` | 3002 |
| `JWT_SECRET` | El mismo de autenticación |
| `GESTION_URL` | Dirección pública de gestión, p. ej. `https://srv-gestion-equipo-dinamita2.vercel.app` |
| `GESTION_TIMEOUT_MS` | Espera máxima por gestión (por defecto 45000; Render gratis tarda ~1 min en despertar) |
| `CORS_ORIGIN` | `*` |

---

## 6. Configuración de Google, Facebook y EmailJS

### Google (OAuth 2.0)

1. [Google Cloud Console](https://console.cloud.google.com/) → cree un proyecto.
2. **APIs y servicios → Pantalla de consentimiento OAuth**: tipo *Externo*, en modo *Prueba*; agregue su correo (y el del instructor) como **usuarios de prueba**.
3. **Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
4. **URI de redireccionamiento autorizados**:
   - `https://srv-autenticacion-equipo-dinamita2.vercel.app/api/auth/google/callback`
   - (local) `http://localhost:3001/api/auth/google/callback`
5. Copie el ID y el secreto en `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET`. Se piden solo los permisos `openid email profile`.

### Facebook (OAuth 2.0)

1. [Meta for Developers](https://developers.facebook.com/) → **Crear app** → caso de uso *Autenticar y solicitar datos a los usuarios con el inicio de sesión con Facebook*.
2. **Inicio de sesión con Facebook → Configuración → URI de redireccionamiento de OAuth válidos**:
   `https://srv-autenticacion-equipo-dinamita2.vercel.app/api/auth/facebook/callback` (Facebook exige HTTPS; en local use un túnel como `ngrok`).
3. **Configuración de la app → Básica**: copie el *Identificador de la app* y la *Clave secreta* en `FACEBOOK_APP_ID` y `FACEBOOK_APP_SECRET`.
4. Permisos solicitados: `email,public_profile`. En **modo desarrollo** solo pueden ingresar cuentas con un rol en la app (agréguelas en *Roles*).

### EmailJS (correo de verificación desde el backend)

1. [EmailJS](https://www.emailjs.com/) → **Email Services → Add New Service** (por ejemplo Gmail) → copie el *Service ID*.
2. **Email Templates → Create New Template**:
   - **To Email:** `{{to_email}}`
   - **Subject:** `Código de verificación`
   - **Content:** `Hola {{nombre}}, su código de verificación es {{codigo}}. Vence en {{minutos}} minutos.`
   - Copie el *Template ID*.
3. **Account → General**: copie la *Public Key*. **Account → Security**: active **"Allow EmailJS API for non-browser applications"** (viene desactivado) y cree/copie la *Private Key*.
4. El correo lo envía el **backend** con el paquete `@emailjs/nodejs` (la app nunca ve el código). Pruebe enviando a un correo distinto del suyo. Plan gratuito: 200 envíos/mes y 1 por segundo.

---

## 7. Despliegue

### Render (recomendado)

Para **cada** servicio: **New → Web Service** → conecte el repositorio → elija la **rama** del servicio.

| Campo | Valor |
|---|---|
| Branch | `srv-autenticacion` / `srv-gestion` / `srv-reportes` |
| Root Directory | *(vacío: el `package.json` está en la raíz de la rama)* |
| Runtime | Node |
| Build Command | `npm install` |
| Start Command | `npm start` |
| Instance Type | Free |

Luego, en **Environment**, agregue las variables de la sección 5. Orden sugerido: gestión → reportes (con `GESTION_URL`) → autenticación (con `PUBLIC_URL` y `APP_REDIRECT_URL` usando su propia dirección).
Después de desplegar autenticación, registre su dirección de retorno en Google y Facebook.

### Vercel (alternativa)

Un proyecto por servicio. En **Settings → Environments → Production → Branch Tracking** elija la rama del servicio
y entregue el **dominio de producción** (las vistas previas pueden pedir inicio de sesión). Use la cadena del pooler en
**modo transaction (puerto 6543)**. La app exporta `app` y solo abre el puerto si `VERCEL` no está definido (`src/index.js`).
Cada rama trae `api/index.js` (la función que importa la app) y `vercel.json`, que envía todas las rutas a esa función.
En `srv-reportes`, `vercel.json` incluye además las fuentes de pdfkit (`node_modules/pdfkit/js/data`), que Vercel no
empaqueta por sí solo.

### Lo que cambia en la nube

- **Correo:** EmailJS va por HTTPS, no lo afecta el bloqueo SMTP de Render.
- **Memoria:** el `state` de OAuth, los códigos de un solo uso y los intentos de verificación están en la base, no en variables.
- **Archivos:** el PDF se genera en memoria y se envía directamente.
- **Suspensión:** Render gratis se duerme tras 15 min; reportes espera hasta `GESTION_TIMEOUT_MS` y reintenta una vez.

---

## 8. Endpoints

Todas las respuestas son JSON (excepto el PDF y las redirecciones de OAuth). La sesión va en el encabezado
`Authorization: Bearer <token>`, sin cookies.

### srv-autenticacion (`/api/auth`)

| Método y ruta | Entrada | Resultado |
|---|---|---|
| `POST /api/auth/registro` | `{ correo, password, nombre }` | **201** y envío del código. **409** si el correo existe. **400** datos inválidos |
| `POST /api/auth/verificar` | `{ correo, codigo }` (6 dígitos) | **200**. **400** si es inválido, ya se usó, venció o superó 5 intentos |
| `POST /api/auth/reenviar-verificacion` | `{ correo }` | **200** (anula el código anterior). **502** si EmailJS falla |
| `POST /api/auth/login` | `{ correo, password }` | **200** `{ token, tipo, expiraEn, cuenta }`. **401** (mismo mensaje si el correo no existe o la clave está mal). **403** cuenta sin verificar |
| `GET /api/auth/google` · `GET /api/auth/google/callback` | — | Redirección a Google y regreso a `APP_REDIRECT_URL?codigo=...` (o `?error=...`) |
| `GET /api/auth/facebook` · `GET /api/auth/facebook/callback` | — | Igual con Facebook |
| `POST /api/auth/oauth/token` | `{ codigo }` | **200** con el token. **401** si el código es inválido, ya se usó o venció (5 min) |
| `GET /api/auth/oauth/resultado` | `?codigo=` o `?error=` | **200** muestra el código recibido (para probar sin la app). **400** si llegó un error |
| `GET /api/auth/perfil` | Token | **200** `{ id, correo, nombre, verificada, proveedores }`, sin datos sensibles |

### srv-gestion (`/api`, todas exigen token)

| Recurso | Endpoints |
|---|---|
| Personas | `GET /api/usuarios` (activas, **con teléfonos y perfiles**) · `GET /api/usuarios/:id` · `POST /api/usuarios` · `PUT /api/usuarios/:id` · `DELETE /api/usuarios/:id` (borrado lógico) |
| Teléfonos | `GET /api/telefonos` · `GET /api/telefonos/usuario/:usuarioId` · `POST /api/telefonos` · `PUT /api/telefonos/:id` · `DELETE /api/telefonos/:id` |
| Redes sociales | `GET /api/redes-sociales` · `POST /api/redes-sociales` · `PUT /api/redes-sociales/:id` · `DELETE /api/redes-sociales/:id` (**409** si tiene perfiles) |
| Perfiles sociales | `GET /api/perfiles-sociales` · `GET /api/perfiles-sociales/usuario/:usuarioId` · `POST /api/perfiles-sociales` (**409** si la persona ya tiene perfil en esa red) · `PUT` y `DELETE /api/perfiles-sociales/:redSocialId/:usuarioId` |

Cuerpos de ejemplo:

```json
// POST/PUT /api/usuarios   (edad, estado e id se ignoran si se envían)
{ "primerNombre": "Camila", "segundoNombre": "Andrea", "primerApellido": "Peñaloza",
  "segundoApellido": "Ruíz", "fechaNacimiento": "1998-06-15", "ciudadDomicilio": "Bucaramanga" }

// POST/PUT /api/telefonos
{ "numeroTelefono": "+573001234567", "tipoTelefono": "Celular", "usuarioId": 1, "activo": 1 }

// POST/PUT /api/redes-sociales
{ "nombre": "TikTok", "url": "https://www.tiktok.com" }

// POST /api/perfiles-sociales   (PUT solo recibe { "urlPerfil": "..." })
{ "redSocialId": 1, "usuarioId": 1, "urlPerfil": "https://tiktok.com/@camila" }
```

### srv-reportes

| Método y ruta | Resultado |
|---|---|
| `GET /api/reportes/personas` | **200** `application/pdf` con `Content-Disposition: attachment; filename="reporte_personas_AAAA-MM-DD.pdf"`. **401** sin token válido. **503/502** JSON si gestión no responde (nunca un PDF incompleto) |

`GET /` en cada servicio responde `{ "servicio": "...", "estado": "activo" }`.

### Formato de error (igual en los tres servicios)

```json
{ "error": "Datos inválidos", "detalles": [ { "campo": "fechaNacimiento", "mensaje": "fechaNacimiento no puede ser una fecha futura" } ] }
```

| Código | Cuándo |
|---|---|
| 200 / 201 | Operación correcta / registro creado |
| 400 | Datos inválidos, JSON mal formado o referencia inexistente (PostgreSQL 23503 al insertar/actualizar) |
| 401 | Sin token, token falso o vencido, credenciales incorrectas |
| 403 | Cuenta sin verificar |
| 404 | Registro o ruta inexistente |
| 409 | Duplicado (23505) o registro con datos relacionados (23503 al borrar) |
| 500 | Error interno no previsto (el detalle solo queda en el log del servidor) |
| 502 / 503 | Gestión, EmailJS o el proveedor OAuth no responden |

---

## 9. Patrones de diseño

| Patrón | Servicio y archivo | Problema que resuelve | Justificación |
|---|---|---|---|
| **Strategy** | srv-autenticacion · `src/oauth/EstrategiaOAuth.js`, `EstrategiaGoogle.js`, `EstrategiaFacebook.js` | Google y Facebook tienen URLs, parámetros y respuestas distintas para el mismo flujo OAuth | Cada proveedor es una estrategia con la misma interfaz (`urlAutorizacion`, `obtenerPerfil`). `authService` y el controlador usan cualquiera sin `if (google) ... else ...`; agregar otro proveedor no toca el servicio |
| **Adapter** | srv-autenticacion · método `adaptarPerfil()` en `EstrategiaGoogle.js` y `EstrategiaFacebook.js` | Google entrega `{sub, email, email_verified, name}` y Facebook `{id, name, email?}` | Ambos se convierten al formato común `{proveedor, proveedorId, correo, nombre}` que entiende `vincularCuenta()` |
| **Factory Method** | srv-autenticacion · `src/oauth/fabricaEstrategias.js` | Elegir la estrategia según la ruta y validar que esté configurada | `crearEstrategia('google')` centraliza la creación; responde 404 si el proveedor no existe y 503 si faltan sus credenciales |
| **Observer** | srv-autenticacion · `src/events/eventos.js` (implementación propia) y `src/events/suscriptores.js` | El registro y el reenvío no deberían saber cómo se envía un correo ni detenerse si falla | `authService` emite `verificacionSolicitada`; el observador de EmailJS envía el correo y otro registra auditoría. Si un observador falla, se registra y el registro sigue (responde `correoEnviado: false`) |
| **Singleton** | srv-autenticacion y srv-gestion · `src/config/db.js` | Cada repositorio necesita conexión, pero el plan gratuito de Supabase tiene pocas conexiones | `BaseDeDatos.obtener()` crea **un** pool la primera vez y siempre devuelve el mismo |
| **Repository** | srv-autenticacion y srv-gestion · `src/repositories/*.js` | Aislar el SQL de las reglas de negocio | Los servicios piden `buscarActivo(id)` o `crear(usuario)`; todo el SQL (con parámetros) vive en un solo lugar. Los controladores nunca tienen SQL |
| **Facade** | srv-reportes · `src/services/ReporteFacade.js` | Generar el reporte exige consultar gestión, organizar los datos y dibujar el PDF | El controlador solo llama `generarReporte({ token, correo })`; la fachada coordina el cliente HTTP, el orden de los datos y `pdfkit` |
| **Decorator** | srv-reportes · `src/clients/decoradores.js` usado en `src/clients/gestionClient.js` | Gestión puede estar dormida (Render) o lenta; además se quiere medir cada llamada | `conReintentos()` y `conRegistroDeTiempo()` envuelven `pedirPersonas` sin modificarla: reintenta una vez ante 502/503 y registra los milisegundos |

Ninguno es código de una librería: no se usa Passport ni el `EventEmitter` de Node para estos patrones.

---

## 10. Validación, encapsulamiento y errores

- **Validación en el servidor** (`src/utils/validar.js` de cada servicio): correo con formato válido y guardado en minúsculas
  y sin espacios; contraseña de 8 a 72 caracteres con mayúscula, minúscula y número; textos obligatorios y sin superar
  el tamaño de la columna; fecha de nacimiento real (`2026-02-30` no pasa), no futura y desde 1900; teléfono de 7 a 15
  dígitos con `+` opcional; tipo dentro de la lista; URLs que empiezan por `http://` o `https://`; identificadores enteros
  positivos. Todos los errores de una petición se devuelven juntos en `detalles` (400).
- **Campos calculados o de control:** `edad` se calcula con la fecha de hoy en Colombia; `estado` y `verificada` no tienen
  setter público, así que lo que envíe el cliente se ignora.
- **Encapsulamiento:** `Cuenta`, `Usuario`, `Telefono`, `RedSocial` y `PerfilSocial` usan campos privados (`#`) con getters
  y setters que validan. `toJSON()` decide qué sale: nunca contraseñas, hashes, códigos ni secretos.
- **Seguridad:** contraseñas con `crypto.scrypt` + sal (comparación con `timingSafeEqual`); códigos de verificación y de
  OAuth guardados como HMAC-SHA256; `state` aleatorio verificado y de un solo uso; JWT HS256 con algoritmo fijado al
  verificar; el JWT nunca va en la URL; todas las consultas SQL con parámetros.
- **Errores:** `try/catch` en controladores, envío de correo (Observer), proveedores OAuth, llamadas entre servicios y
  generación del PDF. Un **manejador central** por servicio (`src/middleware/errorHandler.js`) traduce a código HTTP y al
  formato común; la traza solo se registra en el servidor. `process.on('unhandledRejection')` evita que un error tumbe el proceso.

---

## 11. Reporte PDF

- **Paquete:** [`pdfkit`](https://www.npmjs.com/package/pdfkit), declarado en `dependencies` del `package.json` de la rama `srv-reportes`.
- **Instalación:**

  ```bash
  npm install pdfkit
  ```

- Contenido: título, fecha y hora de generación (hora de Colombia), correo de la cuenta que lo pidió, total de personas,
  y por cada persona activa: nombre completo, fecha de nacimiento, edad, ciudad, teléfonos (número, tipo, activo) y perfiles
  (red y dirección). Si no tiene teléfonos o perfiles aparece "Sin registros"; si no hay personas, el PDF lo indica.
  Pie "Página X de Y", tildes y eñes correctas y saltos de página sin cortar a una persona a mitad del encabezado.
- Ejemplo generado por el sistema: [`docs/reporte_ejemplo.pdf`](docs/reporte_ejemplo.pdf).

---

## 12. Integración con React Native

- **Correo:** `POST /api/auth/registro` → el usuario escribe el código → `POST /api/auth/verificar` → `POST /api/auth/login`.
- **Google / Facebook:** la app abre `https://srv-autenticacion-equipo-dinamita2.vercel.app/api/auth/google` en el navegador del sistema
  (por ejemplo `WebBrowser.openAuthSessionAsync(url, 'miapp://auth')` en Expo). El backend termina el flujo y redirige a
  `APP_REDIRECT_URL` = `miapp://auth?codigo=...`. La app toma `codigo` y lo cambia por el JWT en `POST /api/auth/oauth/token`.
  Si algo falla, llega `miapp://auth?error=mensaje`.
- Guarde el token (p. ej. `expo-secure-store`) y envíelo en `Authorization: Bearer <token>` a gestión y reportes.
- El PDF se descarga con `GET /api/reportes/personas` y el mismo encabezado; el nombre viene en `Content-Disposition`
  (expuesto por CORS).

---

## 13. Colección de Postman

`postman/coleccion_microservicios.postman_collection.json`. Impórtela en Postman y cambie las variables de la colección
`authUrl`, `gestionUrl` y `reportesUrl` por las direcciones desplegadas. Incluye casos correctos y de error (400, 401, 403,
404, 409) con pruebas automáticas; *Login* y *Canjear código OAuth* guardan el token en la variable `token`, que la
colección envía como Bearer.

---

## 14. Pruebas realizadas

Se probaron los tres servicios juntos contra PostgreSQL local con los scripts de `parametrization/` (69 comprobaciones):
registro, verificación (código incorrecto, vencido, 5 intentos, reenvío que anula el anterior), login 401/403/200, JWT,
perfil, redirección a Google con `state`, cancelación y `state` falso, canje de código OAuth de un solo uso, vinculación de
cuentas por correo, CRUD completo de los cuatro recursos con sus 400/404/409, borrado lógico, PDF con encabezados correctos,
PDF vacío, PDF de varias páginas y respuesta 503 en JSON cuando gestión está caída.

---

## 15. Entregables

- [x] Código de cada microservicio en su rama, con `.env.example` y `.gitignore`.
- [x] Scripts SQL de los dos esquemas con datos ficticios (`parametrization/`).
- [x] Colección de Postman (`postman/`).
- [x] README con arquitectura, instalación, despliegue, variables, proveedores, endpoints, patrones y paquete PDF.
- [ ] Direcciones públicas de los tres servicios (tabla de la sección 1).
- [ ] Capturas en `docs/evidencias/` (ver `docs/evidencias/README.md`).
- [ ] `docs/reporte_ejemplo.pdf` descargado del sistema **desplegado**.
- [ ] Cuenta de prueba verificada enviada al instructor **por un medio privado** (no en el repositorio).
