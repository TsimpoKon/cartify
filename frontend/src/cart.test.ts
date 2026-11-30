import {test,expect} from 'vitest';
import {cartTotal} from './cart';
test('calculates totals in integer cents',()=>expect(cartTotal([{id:1,price_cents:1299},{id:2,price_cents:500}],{1:2,2:1})).toBe(3098));
test('empty cart costs zero',()=>expect(cartTotal([{id:1,price_cents:1299}],{})).toBe(0));
