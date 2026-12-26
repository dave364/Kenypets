/* Lo que comparten las pruebas de esta carpeta: donde esta el build (cada
   comando lo arma con --base=/, si no la tienda queda en blanco), donde se
   guardan las salidas y que navegador se usa (el mismo criterio que
   scripts/auditoria.mjs: Chrome, despues Edge, o AUDITORIA_NAVEGADOR). */
import { mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright-core";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DIST = join(RAIZ, ".auditoria", "dist");
export const SALIDA = join(RAIZ, ".auditoria");
mkdirSync(SALIDA, { recursive: true });

export async function abrirNavegador() {
  const intentos = process.env.AUDITORIA_NAVEGADOR
    ? [{ executablePath: process.env.AUDITORIA_NAVEGADOR }]
    : [{ channel: "chrome" }, { channel: "msedge" }];
  for (const opciones of intentos) {
    try {
      return await chromium.launch(opciones);
    } catch {
      /* probar el siguiente */
    }
  }
  throw new Error(
    "No encontre Chrome ni Edge. Instala Chrome, o pone la ruta de un navegador en AUDITORIA_NAVEGADOR."
  );
}
