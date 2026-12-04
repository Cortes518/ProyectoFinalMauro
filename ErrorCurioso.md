# Error curioso: mi red bloqueaba EmailJS, Supabase y Render

## Qué pasó

Con los tres servicios ya funcionando en mi PC, fui a configurar EmailJS y a probar el envío del correo de
verificación. Las páginas de **EmailJS**, **Supabase** y **Render** no cargaban: se quedaban cargando sin fin,
tanto en mi navegador como en las herramientas de prueba. Parecía un error del proyecto o de la configuración
de EmailJS, pero no lo era.

## Cómo lo diagnostiqué

| Prueba | Resultado |
|---|---|
| Variables `EMAILJS_*` en el `.env` | Completas. La configuración estaba bien |
| `nslookup api.emailjs.com` | Resuelve a direcciones IP (el DNS funciona) |
| Conexión HTTPS (puerto 443) a emailjs.com, supabase.com y render.com | Se agota el tiempo de espera, sin respuesta |
| Conexión a google.com, github.com y cloudflare.com | Funciona |
| Conexión a la base de datos de Supabase (pooler, puerto 5432) | Funciona |
| Celular con el **Wi-Fi de la casa** | EmailJS tampoco carga |
| Celular con **datos móviles** | EmailJS sí carga |

Comandos usados (PowerShell):

```powershell
nslookup api.emailjs.com
Test-NetConnection api.emailjs.com -Port 443
curl.exe -s -m 15 -o NUL -w "%{http_code}" https://api.emailjs.com/
```

## Conclusión

El nombre se resolvía bien, pero la conexión hacia esas direcciones IP nunca se abría. Además, el mismo
celular sí cargaba EmailJS con datos móviles y no con el Wi-Fi de la casa. Eso descarta el código, la
configuración y el PC: **el proveedor de internet de mi casa bloqueaba (o no enrutaba) el tráfico hacia esas
direcciones**. Estos servicios comparten infraestructura en la nube (como Cloudflare); cuando un proveedor
bloquea rangos de IP, por ejemplo por órdenes contra páginas de piratería, también caen servicios legítimos
que usan esas mismas direcciones.

Por eso **cambiar el DNS no lo arregla**: el problema no está en resolver el nombre, sino en la conexión.

## Cómo lo resolví

- Seguí trabajando desde otra red (la del SENA).
- El código lo subí a GitHub **sin** los archivos `.env`. Los secretos los pasé aparte por un medio privado,
  porque un archivo borrado en git sigue visible en el historial.
- En producción esto no afecta: cuando el servicio corre en Render, el correo sale desde los servidores de
  Render y no desde mi red.

## Otras salidas posibles

- Compartir internet del celular al PC por cable USB (anclaje USB).
- Una VPN como Cloudflare WARP.
- Reiniciar el router, revisar que no tenga un filtro de contenido o control parental activo, y reportar el
  caso al soporte del proveedor.

## Un error relacionado: direcciones de Render ocupadas

Al principio la colección de Postman traía direcciones por defecto como `https://srv-gestion.onrender.com`.
En Render cada nombre de servicio es único para todos los usuarios, y esas direcciones ya eran de **otro
proyecto**. Las pruebas respondían 200, pero contra un sistema ajeno: los campos (`nombre`, `ciudad`) y los
datos no coincidían con los míos. Se detectó al ver que `GET /` respondía otro nombre de servicio. La
colección ahora usa `localhost` por defecto, y al desplegar se reemplazan por las direcciones que asigna
Render a cada servicio.
