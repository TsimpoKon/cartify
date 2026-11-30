import {test} from 'node:test';
import assert from 'node:assert/strict';
import {normalizeCart} from '../src/checkout.js';
test('combines duplicate items and sorts locks',()=>assert.deepEqual(normalizeCart([{id:2,quantity:1},{id:1,quantity:2},{id:2,quantity:3}]),[[1,2],[2,4]]));
test('rejects invalid quantities',()=>assert.throws(()=>normalizeCart([{id:1,quantity:-1}])));
test('rejects empty carts',()=>assert.throws(()=>normalizeCart([])));
test('rejects excessive combined quantity',()=>assert.throws(()=>normalizeCart([{id:1,quantity:60},{id:1,quantity:60}])));
