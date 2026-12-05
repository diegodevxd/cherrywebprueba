#!/usr/bin/env node
/**
 * Regenera script.min.js y style.min.css desde script.js y style.css usando esbuild vía npx.
 * Uso:
 *   node scripts/minify.mjs          # Genera los archivos .min
 *   node scripts/minify.mjs --check  # Verifica que los .min coincidan con los fuentes
 */
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checkOnly = process.argv.includes('--check');

const targets = [
    { src: 'script.js', out: 'script.min.js' },
    { src: 'style.css', out: 'style.min.css' }
];

const npxBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
let hasDrift = false;

for (const { src, out } of targets) {
    const srcPath = path.join(root, src);
    const outPath = path.join(root, out);
    const tmpPath = path.join(root, `.tmp-${out}`);

    execFileSync(
        npxBin,
        ['--yes', 'esbuild', srcPath, '--minify', `--outfile=${tmpPath}`],
        { cwd: root, stdio: 'inherit' }
    );

    const nextBuf = fs.readFileSync(tmpPath);
    fs.unlinkSync(tmpPath);

    if (checkOnly) {
        const curBuf = fs.existsSync(outPath) ? fs.readFileSync(outPath) : Buffer.alloc(0);
        if (!curBuf.equals(nextBuf)) {
            console.error(`Desfase detectado en ${out}. Ejecuta: node scripts/minify.mjs`);
            hasDrift = true;
        } else {
            console.log(`OK: ${out} sincronizado (${nextBuf.length} bytes).`);
        }
    } else {
        fs.writeFileSync(outPath, nextBuf);
        console.log(`Generado ${out} (${nextBuf.length} bytes) desde ${src}.`);
    }
}

if (checkOnly && hasDrift) {
    process.exit(1);
}
