import { registerHooks } from "node:module";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

registerHooks({
  load(url, context, nextLoad) {
    if (!url.endsWith(".graphql")) {
      return nextLoad(url, context);
    }

    const content = readFileSync(fileURLToPath(url), { encoding: "utf8" });
    return {
      format: "module",
      shortCircuit: true,
      source: `export default ${JSON.stringify(content)}`,
    };
  },
});
