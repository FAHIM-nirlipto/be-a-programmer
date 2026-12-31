/** IPv4 subnet arithmetic with plain numbers (unsigned 32 bit). */
export function parseIp(text: string): number | null {
  const parts = text.trim().split(".");
  if (parts.length !== 4 || parts.some((p) => !/^(0|[1-9]\d{0,2})$/.test(p) || Number(p) > 255)) return null;
  return parts.reduce((n, p) => n * 256 + Number(p), 0);
}

export const formatIp = (n: number) => [24, 16, 8, 0].map((s) => (n >>> s) & 255).join(".");
export const maskOf = (prefix: number) => (prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0);
export const bits = (n: number) => n.toString(2).padStart(32, "0");

export interface Subnet {
  mask: number;
  network: number;
  broadcast: number;
  first: number;
  last: number;
  /** Addresses that a device can use. */
  hosts: number;
}

export function subnet(ip: number, prefix: number): Subnet {
  const mask = maskOf(prefix);
  const network = (ip & mask) >>> 0;
  const broadcast = (network | ~mask) >>> 0;
  // /31 (links between two routers) and /32 (a single host) have no reserved addresses
  if (prefix >= 31) return { mask, network, broadcast, first: network, last: broadcast, hosts: 2 ** (32 - prefix) };
  return { mask, network, broadcast, first: network + 1, last: broadcast - 1, hosts: 2 ** (32 - prefix) - 2 };
}

export const sameSubnet = (a: number, b: number, prefix: number) => subnet(a, prefix).network === subnet(b, prefix).network;
