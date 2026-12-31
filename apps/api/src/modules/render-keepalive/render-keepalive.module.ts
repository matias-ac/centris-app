import { Module } from "@nestjs/common";
import { RenderKeepaliveController } from "./render-keepalive.controller.js";

/**
 * Módulo autónomo sin dependencias de base de datos para keep-alive de Render Free Tier.
 * Ver `docs/RENDER_KEEPALIVE.md` para instrucciones de remoción.
 */
@Module({
  controllers: [RenderKeepaliveController]
})
export class RenderKeepaliveModule {}
