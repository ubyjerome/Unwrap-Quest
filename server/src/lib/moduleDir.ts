import path from "node:path";
import { fileURLToPath } from "node:url";

export function moduleDirectory(): string {
  if (typeof __dirname === "string") {
    return __dirname;
  }

  return path.dirname(fileURLToPath(import.meta.url));
}
