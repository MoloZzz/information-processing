const { encode, decode } = require("./huffman");
const text = "hello huffman";

const compressed = encode(text);
console.log(compressed.data); // Uint8Array

const restored = decode(compressed);
console.log(restored);
