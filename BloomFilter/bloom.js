function toBytes(str) {
  return new TextEncoder().encode(str);
}

function fnv1a(bytes, seed = 0x811c9dc5) {
  let hash = seed;
  for (let i = 0; i < bytes.length; i++) {
    hash ^= bytes[i];
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

function murmur(bytes, seed = 0x9747b28c) {
  let h = seed;
  for (let i = 0; i < bytes.length; i++) {
    h ^= bytes[i];
    h = Math.imul(h, 0x5bd1e995);
    h ^= h >>> 15;
  }
  return h >>> 0;
}

export class BloomFilter {
  constructor(m, k) {
    this.m = m; // кількість бітів
    this.k = k; // кількість hash-функцій
    this.bytes = new Uint8Array(Math.ceil(m / 8));
  }

  setBit(pos) {
    this.bytes[pos >> 3] |= 1 << (pos & 7);
  }

  getBit(pos) {
    return (this.bytes[pos >> 3] >> (pos & 7)) & 1;
  }

  getHashes(value) {
    const bytes = toBytes(value);

    const h1 = fnv1a(bytes);
    const h2 = murmur(bytes);

    const hashes = [];
    for (let i = 0; i < this.k; i++) {
      const combined = (h1 + i * h2) % this.m;
      hashes.push(combined);
    }

    return hashes;
  }

  add(value) {
    const hashes = this.getHashes(value);
    for (const h of hashes) {
      this.setBit(h);
    }
  }

  contains(value) {
    const hashes = this.getHashes(value);

    for (const h of hashes) {
      if (!this.getBit(h)) return false;
    }
    return true;
  }

  estimateFalsePositiveRate(n) {
    return Math.pow(1 - Math.exp((-this.k * n) / this.m), this.k);
  }
}
