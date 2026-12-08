// Minimalne typy Node dla testu parity (pakiet domain nie zależy od @types/node).
declare module "node:fs" { export function readFileSync(path: string, enc: string): string; }
declare module "node:path" { export function resolve(...parts: string[]): string; }
declare const __dirname: string;
