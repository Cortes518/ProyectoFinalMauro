# Evidencias

Capturas del sistema desplegado en Vercel, tomadas el 4 de diciembre de 2026. Las URLs de los servicios están en el
README principal. Ninguna captura muestra secretos (`DATABASE_URL`, `JWT_SECRET`, claves de Google, Facebook o
EmailJS); los tokens que aparecen ya vencieron (duran 1 hora).

| Carpeta | Archivo | Qué muestra |
|---|---|---|
| `1-Despliegues-Vercel` | `srv-autenticacion.png`, `srv-gestion.png`, `srv-reportes.png` | Cada proyecto en Vercel con su rama y el despliegue de producción en *Ready* |
| | `vista-srv-*.png` | La URL pública de cada servicio respondiendo `"estado":"activo"` |
| `2-Registro-Validacion-Login` | `Registro POST.png` | `POST /api/auth/registro` → 201 con `"correoEnviado": true` |
| | `Codigo en bandeja de gmail.png` | Correo de verificación enviado por EmailJS desde el backend |
| | `Validacion Codigo.png` | `POST /api/auth/verificar` → 200 |
| | `Login.png` | `POST /api/auth/login` → 200 con el token |
| `3-Inicio-Google-Facebook` | `Pantalla al intentar acceder con google.png` / `...facebook.png` | Pantalla del proveedor al iniciar OAuth |
| | `Sesion Exitosa Con Google.png` / `...Facebook.png` | `/api/auth/oauth/resultado` con el código de un solo uso (sin el JWT en la URL) |
| | `Codigo Validado Google.png` / `...Facebook.png` | `POST /api/auth/oauth/token` → 200 con el token y el proveedor vinculado |
| `4-Operaciones-Gestion` | `LIstado Personas GET .png` | Personas con edad calculada, teléfonos y perfiles |
| | `Crear Telefonos POST.png` | Teléfono creado → 201 |
| | `Actualizar Redes PUT .png` | Red social actualizada → 200 |
| | `Obtener Un Solo Perfil GET.png` | Perfiles sociales de una persona → 200 |
| `5-Errores` | `Crear Telefono con Datos Invalidos (400).png` | 400 con `detalles` por campo |
| | `Listar Personas Sin Token (401).png`, `Generar Reporte Sin Token (401).png` | 401 sin token en gestión y reportes |
| | `Login Sin Verificar Cuenta (403).png` | 403 al iniciar sesión con una cuenta sin verificar |
| | `Registro Correo Repetido (409).png` | 409 por correo duplicado |
| `6-Reporte` | `Reporte Generado.png` | `GET /api/reportes/personas` → 200 con el PDF |
| | `reporte_personas_2026-12-04.pdf` | El PDF descargado del sistema desplegado (también en `docs/reporte_ejemplo.pdf`) |
