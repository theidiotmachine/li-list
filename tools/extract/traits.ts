import { readFileSync } from "node:fs";

/**
 * Reads a string-literal union out of a source file. Entries written as template literals, such as
 * `Wrecker (${number})`, are returned as patterns rather than literal strings.
 */
export function readUnion(file: string, typeName: string): { literals: Set<string>; patterns: RegExp[] } {
    const src = readFileSync(file, "utf8");
    const start = src.indexOf(`export type ${typeName}`);
    const block = src.slice(start, src.indexOf(";", start));
    const plain = block.replace(/`[^`]*`/g, "");
    const literals = new Set([...plain.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1].replace(/\\"/g, '"')));
    const patterns = [...block.matchAll(/`([^`]*)`/g)].map((m) => {
        const escaped = m[1].split("${number}").map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\d+");
        return new RegExp(`^${escaped}$`);
    });
    return { literals, patterns };
}

export const matchesUnion = (u: { literals: Set<string>; patterns: RegExp[] }, s: string) =>
    u.literals.has(s) || u.patterns.some((p) => p.test(s));
