// ---------- Hash ----------
async function hash(input) {
  const data = new TextEncoder().encode(input);
  const buf = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// ---------- Apply hash k times ----------
export async function hashNTimes(seed, n) {
  let value = seed;
  for (let i = 0; i < n; i++) {
    value = await hash(value);
  }
  return value;
}

// ---------- Client ----------
export class LamportClient {
  constructor(secret, n) {
    this.secret = secret;
    this.n = n;
    this.counter = n;
  }

  // generate next OTP (backward chain)
  async nextOTP() {
    if (this.counter <= 0) {
      throw new Error("OTP chain exhausted");
    }

    const otp = await hashNTimes(this.secret, this.counter - 1);
    this.counter--;

    return otp;
  }
}

// ---------- Server ----------
export class LamportServer {
  constructor() {
    this.users = new Map();
  }

  async register(username, seedHash, n) {
    this.users.set(username, {
      currentHash: seedHash, // H^n(secret)
      counter: n,
    });
  }

  async verify(username, otp) {
    const user = this.users.get(username);
    if (!user) return false;

    const hashed = await hash(otp);

    if (hashed === user.currentHash) {
      // success → move chain backward
      user.currentHash = otp;
      user.counter--;

      return true;
    }

    return false;
  }
}
