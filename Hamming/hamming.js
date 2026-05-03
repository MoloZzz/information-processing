// ---------- Bit helpers ----------
class BitWriter {
  constructor() {
    this.bytes = [];
    this.cur = 0;
    this.bits = 0;
  }

  writeBit(bit) {
    if (bit) this.cur |= 1 << (7 - this.bits);
    this.bits++;

    if (this.bits === 8) {
      this.bytes.push(this.cur);
      this.cur = 0;
      this.bits = 0;
    }
  }

  finish() {
    if (this.bits > 0) this.bytes.push(this.cur);
    return new Uint8Array(this.bytes);
  }
}

class BitReader {
  constructor(uint8) {
    this.bytes = uint8;
    this.byteIndex = 0;
    this.bitIndex = 0;
  }

  readBit() {
    if (this.byteIndex >= this.bytes.length) return null;

    const bit = (this.bytes[this.byteIndex] >> (7 - this.bitIndex)) & 1;

    this.bitIndex++;
    if (this.bitIndex === 8) {
      this.bitIndex = 0;
      this.byteIndex++;
    }

    return bit;
  }
}

// ---------- Hamming encode (4 -> 7) ----------
function encodeBlock(d) {
  // d = [d1, d2, d3, d4]

  const res = new Array(7);

  // data
  res[2] = d[0];
  res[4] = d[1];
  res[5] = d[2];
  res[6] = d[3];

  // parity
  res[0] = res[2] ^ res[4] ^ res[6];
  res[1] = res[2] ^ res[5] ^ res[6];
  res[3] = res[4] ^ res[5] ^ res[6];

  return res;
}

// ---------- Hamming decode ----------
function decodeBlock(bits) {
  const b = bits;

  const p1 = b[0] ^ b[2] ^ b[4] ^ b[6];
  const p2 = b[1] ^ b[2] ^ b[5] ^ b[6];
  const p4 = b[3] ^ b[4] ^ b[5] ^ b[6];

  const errorPos = p1 * 1 + p2 * 2 + p4 * 4;

  if (errorPos !== 0) {
    b[errorPos - 1] ^= 1; // виправлення
  }

  return {
    data: [b[2], b[4], b[5], b[6]],
    errorCorrected: errorPos !== 0,
  };
}

// ---------- Encode ----------
export function encode(uint8) {
  const writer = new BitWriter();

  const reader = new BitReader(uint8);

  while (true) {
    const d = [];
    for (let i = 0; i < 4; i++) {
      const bit = reader.readBit();
      if (bit === null)
        d.push(0); // padding
      else d.push(bit);
    }

    if (d.every((v) => v === 0) && reader.byteIndex >= uint8.length) break;

    const encoded = encodeBlock(d);

    for (const bit of encoded) {
      writer.writeBit(bit);
    }
  }

  return writer.finish();
}

// ---------- Decode ----------
export function decode(uint8) {
  const reader = new BitReader(uint8);
  const writer = new BitWriter();

  let correctedErrors = 0;

  while (true) {
    const block = [];

    for (let i = 0; i < 7; i++) {
      const bit = reader.readBit();
      if (bit === null)
        return {
          data: writer.finish(),
          correctedErrors,
        };
      block.push(bit);
    }

    const { data, errorCorrected } = decodeBlock(block);

    if (errorCorrected) correctedErrors++;

    for (const bit of data) {
      writer.writeBit(bit);
    }
  }
}
