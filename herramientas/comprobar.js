// Comprueba lo generado en _site: enlaces, enlace a la Store, feeds del blog y fuentes de cada OPML.
import { existsSync, globSync, readFileSync } from "node:fs";
import sitio from "../src/_data/sitio.js";

const errores = [];
const leer = (fichero) => readFileSync(`_site/${fichero}`, "utf8");
const deXml = (texto) => texto.replace(/&(lt|gt|quot|#39|amp);/g, (_, e) => ({ lt: "<", gt: ">", quot: '"', "#39": "'", amp: "&" })[e]);
const existe = (ruta) => existsSync(`_site/${ruta}${ruta === "" || ruta.endsWith("/") ? "index.html" : ""}`);

function comprobarEnlace(origen, url) {
  // El botón de suscripción lleva la dirección del feed detrás de «feed:».
  const { origin, pathname } = new URL(url.replace(/^feed:/, ""), sitio.origen);
  if (origin !== sitio.origen) return;
  if (pathname.startsWith(sitio.prefijo)) {
    if (!existe(decodeURIComponent(pathname.slice(sitio.prefijo.length)))) errores.push(`${origen}: no existe ${url}`);
  } else if (!/^(feed:)?http/.test(url)) {
    errores.push(`${origen}: ${url} queda fuera de ${sitio.prefijo}`);
  }
}

const paginas = globSync("**/*.html", { cwd: "_site" });
for (const pagina of paginas) {
  const html = leer(pagina);
  for (const [, url] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (!url.startsWith("#")) comprobarEnlace(pagina, deXml(url));
    else if (!html.includes(`id="${url.slice(1)}"`)) errores.push(`${pagina}: no existe ${url}`);
  }
  const tienda = [...html.matchAll(/href="https:\/\/apps\.microsoft\.com\/detail\/[^"]*"/g)];
  if (tienda.length !== 1) errores.push(`${pagina}: tiene ${tienda.length} enlaces a la Store y debe tener uno`);
  // Las páginas en inglés llevan el sufijo «-en».
  const campana = /^en[\\/]/.test(pagina) ? /\?cid=blog-(p\d{2,}|portada)-en"$/ : /\?cid=blog-(p\d{2,}|portada)"$/;
  if (!campana.test(tienda[0]?.[0] ?? "")) errores.push(`${pagina}: identificador de campaña incorrecto`);
}

for (const feed of ["feed.xml", "en/feed.xml"]) {
  const xml = leer(feed);
  for (const [, url] of xml.matchAll(/<link href="([^"]+)"/g)) comprobarEnlace(feed, deXml(url));
  for (const [, contenido] of xml.matchAll(/<content type="html">([\s\S]*?)<\/content>/g)) {
    for (const [, url] of deXml(contenido).matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (!/^(https?|mailto):/.test(url)) errores.push(`${feed}: dirección relativa ${url}`);
      else comprobarEnlace(feed, deXml(url));
    }
  }
}

const colecciones = globSync("colecciones/*.opml", { cwd: "_site" });
await Promise.all(colecciones.flatMap((opml) =>
  [...leer(opml).matchAll(/xmlUrl="([^"]+)"/g)].map(async ([, codificada]) => {
    const url = deXml(codificada);
    try {
      const respuesta = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      const inicio = (await respuesta.text()).slice(0, 2000);
      const esFeed = /<(rss|feed|rdf:RDF)[\s>]/i.test(inicio) || inicio.includes("jsonfeed.org");
      if (!respuesta.ok || !esFeed) errores.push(`${opml}: ${url} responde ${respuesta.status}${esFeed ? "" : " y no parece un feed"}`);
    } catch (error) {
      errores.push(`${opml}: ${url} no responde (${error.message})`);
    }
  })));

console.log(`${paginas.length} páginas, 2 feeds del blog y ${colecciones.length} colecciones comprobadas.`);
if (errores.length) {
  console.error(errores.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Sin errores.");
}
