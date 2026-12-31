# Keep-Alive Temporal para Render Free Tier (`render-keepalive`)

> [!NOTE]
> Este documento describe un **mecanismo temporal de infraestructura exclusivo para el despliegue MVP en el plan gratuito de Render (`render.com`)**. No forma parte del dominio de negocio de Centris (`GLOSSARY.md`) y está deliberadamente aislado para poder eliminarse sin afectar al resto del sistema al migrar a un plan pago u otro proveedor.

---

## 1. Por qué existe este endpoint

En el stack gratuito actual (`Vercel` + `Render Free` + `Neon Free`):

1. **Render Free Tier** suspende la instancia de `apps/api` tras **15 minutos de inactividad**, provocando un *cold start* de 30–50 segundos en la siguiente petición de un usuario.
2. **Neon Free Tier** se suspende tras ~5 minutos de inactividad, pero despierta en menos de 1 segundo (casi imperceptible) y contabiliza la cuota mensual gratuita en **horas de cómputo (CU-hours)**.
3. Nuestro endpoint de diagnóstico [`GET /api/salud`](../apps/api/src/modules/salud/salud.controller.ts) ejecuta consultas SQL contra PostgreSQL para verificar conexión y políticas `FORCE ROW LEVEL SECURITY` (usado por la pantalla `/salud` y tests E2E). Si un monitor externo llamara a `/api/salud` cada 10–14 minutos, despertaría y mantendría activa la base de Neon 24/7, arriesgando agotar su cuota mensual.

### Solución adoptada

Se expone el endpoint público y en memoria **`GET /api/render-keepalive`** (y `HEAD /api/render-keepalive`) en un módulo NestJS completamente independiente:

- **No inyecta `DatabaseService` ni ejecuta consultas SQL** → mantiene despierto a Render sin despertar a Neon.
- **Decorado con `@Public()`** → no requiere JWT ni cabecera `x-box-id`.
- **Respuesta `200 OK`**:
  ```json
  {
    "estado": "ok",
    "motivo": "render-free-tier-keepalive",
    "timestamp": "2026-12-30T19:00:00.000Z"
  }
  ```
- Además, [`render.yaml`](../render.yaml) apunta `healthCheckPath` a `/api/render-keepalive` para que tampoco el health check interno de Render despierte a Neon.

---

## 2. Configuración del ping externo en `cron-job.org`

No hace falta hostear ningún script propio. Una vez desplegado el backend en Render:

1. Verificá en el navegador que `https://centris-app.onrender.com/api/render-keepalive` responda `200 OK`.
2. Ingresá a [cron-job.org](https://cron-job.org) (gratuito, sin tarjeta) y creá un nuevo **Cronjob**:
   - **Title**: `Centris API Keep-Alive (Render)`
   - **URL**: `https://centris-app.onrender.com/api/render-keepalive`
   - **Request method**: `GET`
   - **Execution schedule**: cada **10 minutos** o cada **14 minutos** (10 min ofrece margen frente a demoras de ejecución; 14 min reduce el volumen de logs en Render).
3. **Cuidado con las 750 horas/mes de Render Free**:
   - Las 750 horas gratuitas de Render son **por cuenta** (un mes de 31 días tiene 744 horas).
   - Si solo tenés este servicio web en tu cuenta de Render, alcanza para tenerlo despierto 24/7.
   - Si compartís la cuenta con otro servicio web gratuito en Render, restringí el cronjob en `cron-job.org` a la franja horaria de uso real (por ejemplo, de `07:00` a `23:59` hora Argentina) para dejarlo dormir de madrugada.

---

## 3. Cómo eliminar este mecanismo al migrar fuera de Render Free

Cuando pases a un plan pago de Render o migres el backend a otra infraestructura (VPS, Cloud Run, etc.), podés retirar todo este código sin impactar el dominio, el frontend ni `SaludModule`:

1. **Desactivar y eliminar** el cronjob en `cron-job.org`.
2. **Eliminar** la carpeta completa [`apps/api/src/modules/render-keepalive/`](../apps/api/src/modules/render-keepalive/).
3. **Quitar** el import y el registro de `RenderKeepaliveModule` en [`apps/api/src/app.module.ts`](../apps/api/src/app.module.ts).
4. **Eliminar** el test [`apps/api/test/render-keepalive.spec.ts`](../apps/api/test/render-keepalive.spec.ts).
5. **Actualizar o eliminar** [`render.yaml`](../render.yaml) (si seguís en Render pago, cambiar `healthCheckPath` de vuelta a `/api/salud` si deseás chequeo con BD).
6. **Eliminar** este archivo (`docs/RENDER_KEEPALIVE.md`) y quitar la referencia en [`docs/DEPLOYMENT.md`](./DEPLOYMENT.md).
