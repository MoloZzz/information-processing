const { LamportClient, LamportServer, hashNTimes } = require("./lamport");

(async () => {
  const secret = "my-super-secret";
  const n = 5;

  const client = new LamportClient(secret, n);
  const server = new LamportServer();

  // INIT
  const seedHash = await hashNTimes(secret, n);
  await server.register("user1", seedHash, n);

  // LOGIN 1
  const otp1 = await client.nextOTP();
  console.log("OTP1 valid:", await server.verify("user1", otp1));

  // LOGIN 2
  const otp2 = await client.nextOTP();
  console.log("OTP2 valid:", await server.verify("user1", otp2));

  // REPLAY ATTACK (той самий пароль)
  console.log("Replay:", await server.verify("user1", otp2)); // false
})();
