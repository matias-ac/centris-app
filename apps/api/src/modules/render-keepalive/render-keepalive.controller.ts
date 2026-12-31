import { Controller, Get } from "@nestjs/common";
import { Public } from "../../common/decorators/public.decorator.js";

export interface RespuestaRenderKeepalive {
  estado: "ok";
  motivo: "render-free-tier-keepalive";
  timestamp: string;
}

/**
 * Endpoint temporal y aislado para mantener despierto el servicio gratuito de Render
 * sin ejecutar consultas sobre PostgreSQL/Neon (evitando consumir CU-hours innecesariamente).
 *
 * Para retirarlo al migrar fuera del plan gratuito de Render, ver `docs/RENDER_KEEPALIVE.md`.
 */
@Public()
@Controller("render-keepalive")
export class RenderKeepaliveController {
  @Get()
  verificarPulso(): RespuestaRenderKeepalive {
    return {
      estado: "ok",
      motivo: "render-free-tier-keepalive",
      timestamp: new Date().toISOString()
    };
  }
}
