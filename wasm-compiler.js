#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const asc = require('assemblyscript/cli/asc');

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length === 0) {
  console.log('Usage: wasm-compiler <input.ts> [output.wasm] [options]');
  console.log('');
  console.log('Options:');
  console.log('  --optimize     Enable optimizations');
  console.log('  --debug        Include debug information');
  console.log('  --text         Also output .wat text format');
  console.log('  --help         Show this help');
  process.exit(1);
}

if (args[0] === '--help') {
  console.log('WebAssembly Compiler using AssemblyScript');
  console.log('');
  console.log('Usage: wasm-compiler <input.ts> [output.wasm] [options]');
  console.log('');
  console.log('Arguments:');
  console.log('  input.ts       Input TypeScript file');
  console.log('  output.wasm    Output WebAssembly file (optional)');
  console.log('');
  console.log('Options:');
  console.log('  --optimize     Enable optimizations (-O3)');
  console.log('  --debug        Include debug information');
  console.log('  --text         Also output .wat text format');
  console.log('  --help         Show this help');
  process.exit(0);
}

const inputFile = args[0];
const outputFile = args[1] || inputFile.replace(/\.ts$/, '.wasm');

// Validate input file
if (!fs.existsSync(inputFile)) {
  console.error(`Error: Input file '${inputFile}' not found`);
  process.exit(1);
}

if (!inputFile.endsWith('.ts')) {
  console.error('Error: Input file must be a .ts file');
  process.exit(1);
}

// Parse options
const optimize = args.includes('--optimize');
const debug = args.includes('--debug');
const includeText = args.includes('--text');

// Build AssemblyScript compiler arguments
const ascArgs = [
  inputFile,
  '--target', 'release',
  '--outFile', outputFile
];

if (optimize) {
  ascArgs.push('-O3');
}

if (debug) {
  ascArgs.push('--debug');
  ascArgs.push('--sourceMap');
}

if (includeText) {
  const watFile = outputFile.replace(/\.wasm$/, '.wat');
  ascArgs.push('--textFile', watFile);
}

// Add common useful flags
ascArgs.push('--memoryBase', '0');
ascArgs.push('--importMemory');
ascArgs.push('--runtime', 'stub'); // Use minimal runtime

console.log(`Compiling ${inputFile} -> ${outputFile}`);
console.log(`AssemblyScript args: ${ascArgs.join(' ')}`);

// Run the compiler
try {
  const result = asc.main(ascArgs, {
    stdout: process.stdout,
    stderr: process.stderr
  });
  
  if (result === 0) {
    console.log('✅ Compilation successful!');
    
    // Show output file info
    if (fs.existsSync(outputFile)) {
      const stats = fs.statSync(outputFile);
      console.log(`📦 Output: ${outputFile} (${stats.size} bytes)`);
    }
    
    if (includeText) {
      const watFile = outputFile.replace(/\.wasm$/, '.wat');
      if (fs.existsSync(watFile)) {
        console.log(`📄 Text format: ${watFile}`);
      }
    }
  } else {
    console.error('❌ Compilation failed');
    process.exit(1);
  }
} catch (error) {
  console.error('❌ Compilation error:', error.message);
  process.exit(1);
}
