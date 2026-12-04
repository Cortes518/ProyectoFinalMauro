# Evidencias

Guarde aquí las capturas (PNG o JPG). **Que no se vea ningún secreto**: tape claves, `DATABASE_URL`, `JWT_SECRET`,
secretos de Google/Facebook y llaves de EmailJS antes de guardar.

| Archivo sugerido | Qué debe mostrar |
|---|---|
| `01_vercel_srv-autenticacion.png` | Proyecto en Vercel con la rama `srv-autenticacion` y el despliegue de producción en estado *Ready* |
| `02_vercel_srv-gestion.png` | Proyecto en Vercel con la rama `srv-gestion` en *Ready* |
| `03_vercel_srv-reportes.png` | Proyecto en Vercel con la rama `srv-reportes` en *Ready* |
| `04_registro.png` | `POST /api/auth/registro` respondiendo 201 en Postman |
| `05_correo_verificacion.png` | El correo con el código recibido en la bandeja (de un destinatario distinto al suyo) |
| `06_verificar_y_login.png` | `POST /api/auth/verificar` 200 y `POST /api/auth/login` 200 con el token |
| `07_google.png` | Pantalla de Google y `/api/auth/oauth/resultado` con el código; canje en `/oauth/token` |
| `08_facebook.png` | Lo mismo con Facebook |
| `09_personas.png` | Una operación de personas (p. ej. crear o listar) |
| `10_telefonos.png` | Una operación de teléfonos |
| `11_redes_sociales.png` | Una operación de redes sociales |
| `12_perfiles_sociales.png` | Una operación de perfiles sociales |
| `13_errores.png` | Errores controlados: 400 con `detalles`, 401 sin token, 403 sin verificar, 409 duplicado |
| `14_reporte.png` | Descarga de `GET /api/reportes/personas` y el PDF abierto |
