import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function resolveCommit(env = process.env) {
  if (env.GITHUB_SHA) return env.GITHUB_SHA;
  if (env.COMMIT_SHA) return env.COMMIT_SHA;
  try {
    return execSync("git rev-parse HEAD", {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
  } catch {
    return "dev";
  }
}

export function readPackageVersion() {
  const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  return pkg.version;
}

export function createBuildInfo(env = process.env, now = new Date()) {
  return {
    name: "chord-explorer",
    version: readPackageVersion(),
    commit: resolveCommit(env),
    builtAt: now.toISOString(),
  };
}

export function shortCommit(commit) {
  if (!commit || commit === "dev") return "dev";
  return commit.slice(0, 7);
}
