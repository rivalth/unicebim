// Metro configuration for a Yarn workspaces monorepo.
// Without this, Metro only watches apps/mobile and cannot resolve
// `@unicebim/shared` / `@unicebim/api-client`, which ship raw TypeScript.
const { getDefaultConfig } = require("expo/metro-config");
const path = require("node:path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "../..");

const config = getDefaultConfig(projectRoot);

// 1. Watch the workspace root too, so edits in packages/* trigger fast refresh.
config.watchFolders = [...(config.watchFolders ?? []), workspaceRoot];

// 2. Resolve from the app first, then from the hoisted root (workspace links live there).
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
  ...(config.resolver.nodeModulesPaths ?? []),
];

module.exports = config;
