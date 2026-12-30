const tipos = ["diario", "coleccion", "destacado"];
const camposFuente = ["nombre", "web", "feed", "idioma", "motivo"];

/** Detiene la generación si a una pieza le falta algo. Con `final`, tampoco admite piezas de prueba. */
export function validarPiezas(piezas, { final = false } = {}) {
  const errores = [];
  const vistas = new Set();
  for (const { data, inputPath } of piezas) {
    const exigir = (condicion, mensaje) => condicion || errores.push(`${inputPath}: ${mensaje}`);

    exigir(/^p\d{2,}$/.test(data.codigo ?? ""), "«codigo» tiene que ser como p01");
    exigir(!vistas.has(`${data.codigo}-${data.idioma}`), `el código ${data.codigo} está repetido en este idioma`);
    vistas.add(`${data.codigo}-${data.idioma}`);
    exigir(tipos.includes(data.tipo), `«tipo» tiene que ser uno de estos: ${tipos.join(", ")}`);
    exigir(data.title, "falta «title»");
    exigir(data.resumen, "falta «resumen»");
    exigir(data.date instanceof Date, "falta «date», con el formato 2026-12-26");
    exigir(!final || !data.prueba, "es una pieza de prueba");

    if (data.tipo === "coleccion") {
      exigir(/^[a-z0-9-]+$/.test(data.tema ?? ""), "«tema» solo admite minúsculas sin tilde, cifras y guiones");
      exigir(data.carpeta, "falta «carpeta»");
      exigir(data.comprobadas, "falta «comprobadas», la fecha en que se comprobaron los feeds");
      exigir(data.fuentes?.length, "falta «fuentes»");
      for (const fuente of data.fuentes ?? []) {
        for (const campo of camposFuente) {
          exigir(fuente[campo], `falta «${campo}» en la fuente ${fuente.nombre ?? "sin nombre"}`);
        }
      }
    }

    if (data.tipo === "destacado") {
      exigir(data.blog?.nombre && data.blog?.web && data.blog?.idioma, "«blog» necesita nombre, web e idioma");
    }
  }

  if (errores.length) {
    throw new Error(`Piezas con errores:\n${errores.join("\n")}`);
  }

  return piezas;
}
