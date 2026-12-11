/**
 * Generates production credentials for the admin dashboard.
 *
 * Uses the same peppered scrypt routine the server verifies with, so the
 * output can be pasted straight into your environment.
 *
 *   npx tsx scripts/hash-admin-password.ts "your long password"
 */
import { getPepper, hashPassword } from "../src/lib/crypto";

const password = process.argv[2];

if (!password || password.length < 12) {
  console.error("Provide a password of at least 12 characters.");
  console.error(
    'Example: npx tsx scripts/hash-admin-password.ts "correct horse battery staple"',
  );
  process.exit(1);
}

const { salt, hash } = hashPassword(password);
const pepper = getPepper();

console.log("Add these to your server environment (never commit them):");
console.log("");
console.log(`ADMIN_PASSWORD_HASH="v2$${salt}$${hash}"`);
console.log(`ADMIN_PEPPER="${pepper}"`);
console.log("");
console.log(
  "ADMIN_PEPPER must stay identical forever — without it the password",
);
console.log(
  "can no longer be verified. Back it up somewhere safe.",
);
console.log("");
console.log(
  "Optional but strongly recommended, set DATA_ENCRYPTION_KEY too:",
);
console.log(
  "generate 32 random bytes, e.g.:  openssl rand -hex 32",
);
console.log(
  "Without it, encrypted enquiries are unreadable if the data key file is lost.",
);
