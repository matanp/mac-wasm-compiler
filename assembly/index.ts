#!/usr/bin/env node

import { main } from "assemblyscript/cli/asc.js";

// Slice off "node wasmcompiler.ts" and forward remaining args to `asc`
const args = process.argv.slice(2);

// Run the compiler
main(args, {
  stdout: process.stdout,
  stderr: process.stderr,
}).then((exitCode) => {
  process.exit(exitCode);
});
