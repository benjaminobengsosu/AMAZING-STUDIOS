#!/usr/bin/env node
/**
 * Generates a salted + peppered scrypt password hash for the admin dashboard.
 *
 * The pepper (ADMIN_PEPPER) is a server-side secret that is mixed into the
 * hash but never stored in the database. Set the same ADMIN_PEPPER value in
 * your server environment before using generated hashes.
 *
 * Usage:
 *   ADMIN_PEPPER="your-long-pepper-secret" node scripts/hash-admin-password.mjs "your password"
 */
import { randomBytes, scryptSync } from "node:crypto";

const password = process.argv[2];
const pepper = process.env.ADMIN_PEPPER || "";

if (!password || password.length < 12) {
  console.error("Provide a password of at least 12 characters.");
  console.error('Example: ADMIN_PEPPER="..." node scripts/hash-admin-password.mjs "correct horse battery staple"');
  process.exit(1);
}

const salt = randomBytes(16).toString("hex");
const derived = scryptSync(`${password}:${pepper}`, salt, 64).toString("hex");

console.log(`ADMIN_PASSWORD_HASH="${salt}:${derived}"`);
console.log("\nAdd that line to your server environment, then remove ADMIN_PASSWORD.");
console.log("Keep ADMIN_PEPPER set to the exact same value used here.");
