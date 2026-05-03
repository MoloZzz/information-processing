class Node {
  constructor(char, freq, left = null, right = null) {
    this.char = char;
    this.freq = freq;
    this.left = left;
    this.right = right;
  }

  isLeaf() {
    return !this.left && !this.right;
  }
}

class MinHeap {
  constructor() {
    this.data = [];
  }

  push(n) {
    this.data.push(n);
    this.up();
  }

  pop() {
    if (this.data.length === 1) return this.data.pop();
    const top = this.data[0];
    this.data[0] = this.data.pop();
    this.down();
    return top;
  }

  size() {
    return this.data.length;
  }

  up() {
    let i = this.data.length - 1;
    while (i > 0) {
      let p = (i - 1) >> 1;
      if (this.data[p].freq <= this.data[i].freq) break;
      [this.data[p], this.data[i]] = [this.data[i], this.data[p]];
      i = p;
    }
  }

  down() {
    let i = 0;
    while (true) {
      let l = 2 * i + 1;
      let r = 2 * i + 2;
      let s = i;

      if (l < this.data.length && this.data[l].freq < this.data[s].freq) s = l;
      if (r < this.data.length && this.data[r].freq < this.data[s].freq) s = r;
      if (s === i) break;

      [this.data[i], this.data[s]] = [this.data[s], this.data[i]];
      i = s;
    }
  }
}

function freqMap(str) {
  const map = new Map();
  for (const ch of str) {
    map.set(ch, (map.get(ch) || 0) + 1);
  }
  return map;
}

function buildTree(map) {
  const heap = new MinHeap();

  for (const [ch, f] of map) {
    heap.push(new Node(ch, f));
  }

  while (heap.size() > 1) {
    const a = heap.pop();
    const b = heap.pop();
    heap.push(new Node(null, a.freq + b.freq, a, b));
  }

  return heap.pop();
}

function getCodeLengths(node, depth = 0, res = {}) {
  if (node.isLeaf()) {
    res[node.char] = depth || 1;
    return res;
  }
  if (node.left) getCodeLengths(node.left, depth + 1, res);
  if (node.right) getCodeLengths(node.right, depth + 1, res);
  return res;
}

function buildCanonicalCodes(lengths) {
  const symbols = Object.keys(lengths)
    .map((ch) => ({ ch, len: lengths[ch] }))
    .sort((a, b) => a.len - b.len || a.ch.localeCompare(b.ch));

  let code = 0;
  let prevLen = 0;

  const result = {};

  for (const { ch, len } of symbols) {
    code <<= len - prevLen;
    result[ch] = code.toString(2).padStart(len, "0");
    code++;
    prevLen = len;
  }

  return result;
}

class BitWriter {
  constructor() {
    this.bytes = [];
    this.cur = 0;
    this.bits = 0;
  }

  writeBits(bits) {
    for (const b of bits) {
      if (b === "1") {
        this.cur |= 1 << (7 - this.bits);
      }
      this.bits++;

      if (this.bits === 8) {
        this.bytes.push(this.cur);
        this.cur = 0;
        this.bits = 0;
      }
    }
  }

  finish() {
    if (this.bits > 0) this.bytes.push(this.cur);
    return new Uint8Array(this.bytes);
  }
}

export function encode(str) {
  const map = freqMap(str);
  const tree = buildTree(map);
  const lengths = getCodeLengths(tree);
  const codes = buildCanonicalCodes(lengths);

  const writer = new BitWriter();

  for (const ch of str) {
    writer.writeBits(codes[ch]);
  }

  return {
    data: writer.finish(),
    lengths,
    originalLength: str.length,
  };
}

function buildDecodingMap(codes) {
  const map = new Map();
  for (const [ch, code] of Object.entries(codes)) {
    map.set(code, ch);
  }
  return map;
}

export function decode({ data, lengths, originalLength }) {
  const codes = buildCanonicalCodes(lengths);
  const decodeMap = buildDecodingMap(codes);

  let result = "";
  let buffer = "";

  for (const byte of data) {
    for (let i = 7; i >= 0; i--) {
      buffer += (byte >> i) & 1 ? "1" : "0";

      if (decodeMap.has(buffer)) {
        result += decodeMap.get(buffer);
        buffer = "";

        if (result.length === originalLength) {
          return result;
        }
      }
    }
  }

  return result;
}
