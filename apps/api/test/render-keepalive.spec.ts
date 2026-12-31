import pg from "pg";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  type ApiDePrueba,
  levantarApiDePrueba
} from "./support/api-de-prueba.js";

describe("Endpoint temporal de keep-alive para Render (GET /api/render-keepalive)", () => {
  let api: ApiDePrueba;

  beforeAll(async () => {
    api = await levantarApiDePrueba();
  });

  afterAll(async () => {
    await api.cerrar();
  });

  it("responde 200 OK sin autenticación ni contexto de Box y sin ejecutar consultas a PostgreSQL", async () => {
    const querySpy = vi.spyOn(pg.Pool.prototype, "query");
    const connectSpy = vi.spyOn(pg.Pool.prototype, "connect");

    try {
      const { status, body } = await api.pedir<{
        estado: string;
        motivo: string;
        timestamp: string;
      }>("/render-keepalive");

      expect(status).toBe(200);
      expect(body.estado).toBe("ok");
      expect(body.motivo).toBe("render-free-tier-keepalive");
      expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
      expect(querySpy).not.toHaveBeenCalled();
      expect(connectSpy).not.toHaveBeenCalled();
    } finally {
      querySpy.mockRestore();
      connectSpy.mockRestore();
    }
  });

  it("responde 200 OK ante peticiones HEAD sin consultar la base de datos", async () => {
    const querySpy = vi.spyOn(pg.Pool.prototype, "query");
    const connectSpy = vi.spyOn(pg.Pool.prototype, "connect");

    try {
      const response = await fetch(`${api.url}/render-keepalive`, {
        method: "HEAD"
      });

      expect(response.status).toBe(200);
      expect(querySpy).not.toHaveBeenCalled();
      expect(connectSpy).not.toHaveBeenCalled();
    } finally {
      querySpy.mockRestore();
      connectSpy.mockRestore();
    }
  });
});
