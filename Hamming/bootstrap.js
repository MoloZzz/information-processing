const { encode, decode } = require("./hamming");
const input = new Uint8Array([1, 2, 3, 4]);

const encoded = encode(input);
console.log("Encoded:", encoded);

encoded[0] ^= 0b00010000;

const { data, correctedErrors } = decode(encoded);

console.log("Decoded:", data);
console.log("Errors fixed:", correctedErrors);
