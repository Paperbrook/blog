// Si la visita llega con ?de=bluesky o ?de=mastodon, el enlace a la Store lleva el identificador de esa red.
// No guarda nada ni envía datos.
const redes = ["bluesky", "mastodon"];
const de = new URLSearchParams(location.search).get("de");

if (redes.includes(de)) {
  for (const enlace of document.querySelectorAll("a[data-tienda]")) {
    const url = new URL(enlace.href);
    url.searchParams.set("cid", url.searchParams.get("cid").replace(/^blog-/, `${de}-`));
    enlace.href = url.href;
  }
}
