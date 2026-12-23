import { sha256 } from "@/lib/sha256";

/** A toy proof-of-work chain. Hashes are real SHA-256; the difficulty is tiny so a browser can mine instantly. */
export const TARGET = "000";
export const GENESIS_PREV = "0".repeat(64);

export interface Block {
  data: string;
  prevHash: string;
  nonce: number;
}

export type BlockState = "valid" | "bad-work" | "bad-link" | "after-break";

export const hashBlock = (index: number, b: Block) => sha256(`${index}|${b.data}|${b.prevHash}|${b.nonce}`);

/** Tries nonces from 0 until the hash starts with the target. Returns how many hashes that took. */
export function mine(index: number, data: string, prevHash: string): { block: Block; attempts: number } {
  const block = { data, prevHash, nonce: 0 };
  while (!hashBlock(index, block).startsWith(TARGET)) block.nonce++;
  return { block, attempts: block.nonce + 1 };
}

export function buildChain(entries: string[]): Block[] {
  const chain: Block[] = [];
  let prev = GENESIS_PREV;
  entries.forEach((data, i) => {
    const { block } = mine(i, data, prev);
    chain.push(block);
    prev = hashBlock(i, block);
  });
  return chain;
}

/** State of every block, checked from the first one, the way a node checks a chain it receives. */
export function inspect(chain: Block[]): { hash: string; state: BlockState }[] {
  let prev = GENESIS_PREV;
  let broken = false;
  return chain.map((b, i) => {
    const hash = hashBlock(i, b);
    const own: BlockState = b.prevHash !== prev ? "bad-link" : !hash.startsWith(TARGET) ? "bad-work" : "valid";
    const state = own === "valid" && broken ? "after-break" : own;
    if (own !== "valid") broken = true;
    prev = hash;
    return { hash, state };
  });
}
