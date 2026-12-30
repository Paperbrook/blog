const origen = "https://paperbrook.github.io";
const prefijo = "/blog/";

export default {
  origen,
  prefijo,
  base: origen + prefijo,
  autor: "Sergio JZ",
  tienda: "https://apps.microsoft.com/detail/9P3J46RPC9CV",
  // Solo el servidor local necesita conectarse, para recargar la página al guardar.
  servidorLocal: process.env.ELEVENTY_RUN_MODE === "serve",
};
