import { HtmlBasePlugin } from "@11ty/eleventy";
import rssPlugin from "@11ty/eleventy-plugin-rss";
import sitio from "./src/_data/sitio.js";
import { validarPiezas } from "./herramientas/validar.js";

export default function (config) {
  config.addPlugin(HtmlBasePlugin);
  config.addPlugin(rssPlugin);
  config.addPassthroughCopy({ "src/estaticos": "/" });

  // De la más reciente a la más antigua. Con la misma fecha, por código.
  const piezas = (api) =>
    api.getFilteredByTag("pieza").sort((a, b) => b.date - a.date || a.data.codigo.localeCompare(b.data.codigo));

  config.addCollection("todas", (api) => validarPiezas(piezas(api), { final: process.env.BLOG_FINAL === "1" }));
  config.addCollection("piezas_es", (api) => piezas(api).filter((p) => p.data.idioma === "es"));
  config.addCollection("piezas_en", (api) => piezas(api).filter((p) => p.data.idioma === "en"));
  config.addCollection("opml", (api) => piezas(api).filter((p) => p.data.tipo === "coleccion"));

  // Dirección pública completa, con el prefijo del blog.
  config.addFilter("absoluta", (url) => sitio.base + url.replace(/^\//, ""));

  config.addFilter("fecha", (fecha, idioma) =>
    new Intl.DateTimeFormat(idioma === "en" ? "en-GB" : "es-ES", { dateStyle: "long", timeZone: "UTC" })
      .format(new Date(fecha)));
  config.addFilter("fechaIso", (fecha) => new Date(fecha).toISOString().slice(0, 10));

  config.addFilter("nombreIdioma", (codigo, idioma) =>
    new Intl.DisplayNames([idioma], { type: "language" }).of(codigo));

  // Las últimas piezas, de la más antigua a la más reciente, para la estantería.
  config.addFilter("estante", (piezas) => piezas.slice(0, 4).reverse());

  config.addFilter("traduccion", (todas, codigo, idioma) =>
    todas.find((p) => p.data.codigo === codigo && p.data.idioma !== idioma));

  // Fecha del cambio más reciente de un feed.
  config.addFilter("ultimoCambio", (piezas) =>
    new Date(Math.max(0, ...piezas.map((p) => new Date(p.data.actualizada ?? p.date).getTime()))));

  return {
    pathPrefix: sitio.prefijo,
    dir: { input: "src", output: "_site" },
    // El Markdown no pasa por ninguna plantilla: un texto con llaves se publica tal cual.
    markdownTemplateEngine: false,
    htmlTemplateEngine: "njk",
  };
}
