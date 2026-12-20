import test from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { verifyStripeSignature } from '../lib/stripe.ts';

const sign = (body: string, t: number, secret: string) => `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
test('accepts a valid signature', () => assert.ok(verifyStripeSignature('{}', sign('{}', 1000, 's'), 's', 1100)));
test('rejects tampered body, wrong secret, stale timestamp, missing header', () => {
  assert.ok(!verifyStripeSignature('{"a":1}', sign('{}', 1000, 's'), 's', 1100));
  assert.ok(!verifyStripeSignature('{}', sign('{}', 1000, 'x'), 's', 1100));
  assert.ok(!verifyStripeSignature('{}', sign('{}', 1000, 's'), 's', 5000));
  assert.ok(!verifyStripeSignature('{}', null, 's', 1100));
});
