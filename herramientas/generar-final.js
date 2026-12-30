// Genera _site desde cero, para que no quede nada de generaciones anteriores, y sin admitir piezas de prueba.
import { spawnSync } from "node:child_process";
import { rmSync } from "node:fs";

rmSync("_site", { recursive: true, force: true });
const { status } = spawnSync(process.execPath, ["node_modules/@11ty/eleventy/cmd.cjs"], {
  stdio: "inherit",
  env: { ...process.env, BLOG_FINAL: "1" },
});
process.exitCode = status ?? 1;
