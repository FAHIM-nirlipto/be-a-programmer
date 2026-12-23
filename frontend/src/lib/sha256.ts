/**
 * Small synchronous SHA-256 (FIPS 180-4) for the blockchain lab. The browser's crypto.subtle is asynchronous, too slow
 * to call thousands of times while mining, and unavailable on plain-http network addresses. Not for security use.
 */
const K = new Uint32Array(64);
const H0 = new Uint32Array(8);

// Constants are the fractional parts of the cube / square roots of the first primes.
(() => {
  const frac = (x: number) => Math.floor((x - Math.floor(x)) * 0x100000000) >>> 0;
  let n = 2;
  for (let count = 0; count < 64; n++) {
    let prime = true;
    for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false;
    if (!prime) continue;
    if (count < 8) H0[count] = frac(Math.sqrt(n));
    K[count++] = frac(Math.cbrt(n));
  }
})();

const encoder = new TextEncoder();
const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));

export function sha256(text: string): string {
  const msg = encoder.encode(text);
  const total = ((msg.length + 8) >> 6) * 64 + 64;
  const bytes = new Uint8Array(total);
  bytes.set(msg);
  bytes[msg.length] = 0x80;
  const view = new DataView(bytes.buffer);
  view.setUint32(total - 8, Math.floor(msg.length / 0x20000000));
  view.setUint32(total - 4, (msg.length << 3) >>> 0);

  const h = H0.slice();
  const w = new Uint32Array(64);
  for (let off = 0; off < total; off += 64) {
    for (let i = 0; i < 16; i++) w[i] = view.getUint32(off + i * 4);
    for (let i = 16; i < 64; i++) {
      const a = w[i - 15], b = w[i - 2];
      const s0 = rotr(a, 7) ^ rotr(a, 18) ^ (a >>> 3);
      const s1 = rotr(b, 17) ^ rotr(b, 19) ^ (b >>> 10);
      w[i] = w[i - 16] + s0 + w[i - 7] + s1;
    }
    let [a, b, c, d, e, f, g, hh] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (hh + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) | 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & b) ^ (a & c) ^ (b & c))) | 0;
      hh = g; g = f; f = e; e = (d + t1) | 0;
      d = c; c = b; b = a; a = (t1 + t2) | 0;
    }
    h[0] += a; h[1] += b; h[2] += c; h[3] += d; h[4] += e; h[5] += f; h[6] += g; h[7] += hh;
  }
  return Array.from(h, (x) => x.toString(16).padStart(8, "0")).join("");
}
