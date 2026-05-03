const { BloomFilter } = require("./bloom");
const n = 1000; // expected number of items to store
const p = 0.01; // desired false positive rate

// optimal size of bit array (m) and number of hash functions (k)
const m = Math.ceil(-(n * Math.log(p)) / Math.log(2) ** 2);
const k = Math.round((m / n) * Math.log(2));

const bf = new BloomFilter(m, k);

bf.add("apple");
bf.add("banana");

console.log(bf.contains("apple")); // true
console.log(bf.contains("grape")); // false and sometimes true
