import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { JwtAuthGuard } from "./common/guards/jwt-auth.guard.js";
import { RolesGuard } from "./common/guards/roles.guard.js";
import { DatabaseModule } from "./database/database.module.js";
import { AfiliacionesModule } from "./modules/afiliaciones/afiliaciones.module.js";
import { AtletasModule } from "./modules/atletas/atletas.module.js";
import { AuthModule } from "./modules/auth/auth.module.js";
import { BoxesModule } from "./modules/boxes/boxes.module.js";
import { MembresiasModule } from "./modules/membresias/membresias.module.js";
import { PlanesModule } from "./modules/planes/planes.module.js";
import { SaludModule } from "./modules/salud/salud.module.js";
import { TiposClaseModule } from "./modules/tipos-clase/tipos-clase.module.js";
import { HorariosModule } from "./modules/horarios/horarios.module.js";
import { PagosModule } from "./modules/pagos/pagos.module.js";
import { ClasesModule } from "./modules/clases/clases.module.js";
import { PanelModule } from "./modules/panel/panel.module.js";
import { RenderKeepaliveModule } from "./modules/render-keepalive/render-keepalive.module.js";
import { ReservasModule } from "./modules/reservas/reservas.module.js";

@Module({
  imports: [
    DatabaseModule,
    AuthModule,
    AfiliacionesModule,
    AtletasModule,
    BoxesModule,
    MembresiasModule,
    PlanesModule,
    SaludModule,
    TiposClaseModule,
    HorariosModule,
    PagosModule,
    ClasesModule,
    PanelModule,
    RenderKeepaliveModule,
    ReservasModule
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    },
    {
      provide: APP_GUARD,
      useClass: RolesGuard
    }
  ]
})
export class AppModule {}

