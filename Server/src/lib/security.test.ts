import { describe, expect, it } from 'vitest';
import { TOTP, NobleCryptoPlugin, ScureBase32Plugin } from 'otplib';
import { hashPassword, passwordSchema, scorePassword, verifyPassword } from './password.js';
import { decrypt, encrypt, generateRecoveryCode, safeEqual, sha256 } from './crypto.js';
import {
  TOKEN_PREFIX,
  generateApiToken,
  hashApiToken,
  isValidScope,
  looksLikeApiToken,
  tokenHashMatches,
  usageDay,
} from './api-tokens.js';
import { generateTotpSecret, verifyTotp } from './totp.js';

describe('password hashing', () => {
  it('verifies the password it hashed and rejects any other', async () => {
    const digest = await hashPassword('correct horse battery staple');
    expect(digest.startsWith('$argon2id$')).toBe(true);
    await expect(verifyPassword(digest, 'correct horse battery staple')).resolves.toBe(true);
    await expect(verifyPassword(digest, 'correct horse battery stapler')).resolves.toBe(false);
  });

  it('salts every hash, so the same password never produces the same digest', async () => {
    const [a, b] = await Promise.all([
      hashPassword('same-password-1!'),
      hashPassword('same-password-1!'),
    ]);
    expect(a).not.toBe(b);
  });

  it('enforces the length and variety rules', () => {
    expect(passwordSchema.safeParse('short').success).toBe(false);
    expect(passwordSchema.safeParse('aaaaaaaaaaaaaaaa').success).toBe(false);
    expect(passwordSchema.safeParse('Plum-Kettle-Orbit-42').success).toBe(true);
  });

  it('scores longer, more varied passwords higher', () => {
    expect(scorePassword('abc')).toBe(0);
    expect(scorePassword('Plum-Kettle-Orbit-42')).toBeGreaterThan(scorePassword('plumkettleorb'));
    expect(scorePassword('Plum-Kettle-Orbit-42')).toBeLessThanOrEqual(4);
  });
});

describe('field encryption', () => {
  it('round-trips a value', () => {
    const sealed = encrypt('JBSWY3DPEHPK3PXP');
    expect(sealed).not.toContain('JBSWY3DPEHPK3PXP');
    expect(decrypt(sealed)).toBe('JBSWY3DPEHPK3PXP');
  });

  it('uses a fresh nonce for every encryption', () => {
    expect(encrypt('same')).not.toBe(encrypt('same'));
  });

  it('refuses a ciphertext that has been tampered with', () => {
    const sealed = encrypt('secret');
    const flipped = sealed.slice(0, -2) + (sealed.endsWith('A') ? 'B' : 'A') + sealed.slice(-1);
    expect(() => decrypt(flipped)).toThrow();
  });

  it('hashes with SHA-256', () => {
    expect(sha256('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });

  it('compares strings without short-circuiting on length', () => {
    expect(safeEqual('token', 'token')).toBe(true);
    expect(safeEqual('token', 'token!')).toBe(false);
    expect(safeEqual('token', 'tokem')).toBe(false);
  });

  it('formats recovery codes as three groups of five unambiguous characters', () => {
    const code = generateRecoveryCode();
    expect(code).toMatch(/^[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}-[A-HJ-NP-Z2-9]{5}$/);
  });
});

describe('personal API tokens', () => {
  it('generates prefixed tokens that are recognised and stored only as a digest', () => {
    const generated = generateApiToken();
    expect(generated.plaintext.startsWith(TOKEN_PREFIX)).toBe(true);
    expect(looksLikeApiToken(generated.plaintext)).toBe(true);
    expect(looksLikeApiToken('Bearer something-else')).toBe(false);
    expect(hashApiToken(generated.plaintext)).toBe(generated.hash);
    expect(generated.hash).not.toContain(generated.plaintext);
    // The stored prefix is enough to recognise a token in a list, nothing more.
    expect(generated.plaintext.startsWith(generated.prefix)).toBe(true);
    expect(generated.prefix.length).toBeLessThan(generated.plaintext.length / 2);
  });

  it('matches digests in constant time and rejects near misses', () => {
    const { hash } = generateApiToken();
    expect(tokenHashMatches(hash, hash)).toBe(true);
    expect(
      tokenHashMatches(
        hash,
        hash.replace(/.$/, (c) => (c === '0' ? '1' : '0')),
      ),
    ).toBe(false);
  });

  it('only accepts the read-only scopes', () => {
    expect(isValidScope('tasks:read')).toBe(true);
    expect(isValidScope('tasks:write')).toBe(false);
  });

  it('buckets usage by UTC day', () => {
    expect(usageDay(new Date('2026-03-04T23:59:59.000Z'))).toBe('2026-03-04');
  });
});

describe('TOTP', () => {
  it('accepts the current code once and refuses a replay of it', async () => {
    const secret = await generateTotpSecret();
    const totp = new TOTP({
      crypto: new NobleCryptoPlugin(),
      base32: new ScureBase32Plugin(),
      secret,
    });
    const token = await totp.generate();

    const first = await verifyTotp({ token, secret });
    expect(first.valid).toBe(true);
    expect(typeof first.timeStep).toBe('number');

    const replay = await verifyTotp({ token, secret, afterTimeStep: first.timeStep ?? null });
    expect(replay.valid).toBe(false);
  });

  it('rejects anything that is not six digits without doing crypto work', async () => {
    const secret = await generateTotpSecret();
    await expect(verifyTotp({ token: '12345', secret })).resolves.toEqual({ valid: false });
    await expect(verifyTotp({ token: 'abcdef', secret })).resolves.toEqual({ valid: false });
  });
});
