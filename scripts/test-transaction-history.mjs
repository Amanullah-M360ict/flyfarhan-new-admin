import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildTransactionParams, transactionDefaults } from '../src/features/transaction-history/api/list-params.ts';
import { transactionAmount, transactionDate } from '../src/features/transaction-history/utils.ts';
const filters = {...transactionDefaults,skip:30,limit:15};
test('agency search and transaction type use the old backend contract', () => {
  assert.deepEqual(Object.fromEntries(buildTransactionParams({...filters,filter:' Fly Farhan ',type:'credit'})),{skip:'30',limit:'15',filter:'Fly Farhan',type:'credit'});
});
test('all and cleared search omit optional parameters and never send page', () => {
  const params = buildTransactionParams({...filters,filter:'  ',type:'all',page:3});
  assert.deepEqual(Object.fromEntries(params),{skip:'30',limit:'15'});
});
test('both supported ledger types work and unknown values are excluded', () => {
  for (const type of ['debit','credit']) assert.equal(buildTransactionParams({...filters,type}).get('type'),type);
  assert.equal(buildTransactionParams({...filters,type:'unknown'}).has('type'),false);
});
test('invalid or excessive pagination is normalized', () => {
  assert.deepEqual(Object.fromEntries(buildTransactionParams({...filters,skip:-1,limit:1000})),{skip:'0',limit:'100'});
  assert.deepEqual(Object.fromEntries(buildTransactionParams({...filters,skip:1.5,limit:NaN})),{skip:'0',limit:'15'});
});
test('money preserves zero, negative values and two decimals without inventing amounts', () => {
  assert.equal(transactionAmount('1234.5'),'BDT 1,234.50');
  assert.equal(transactionAmount('0'),'BDT 0.00');
  assert.equal(transactionAmount('-10'),'BDT -10.00');
  for (const value of ['',null,undefined,'invalid']) assert.equal(transactionAmount(value),'-');
});
test('ledger timestamps display in Bangladesh time and handle missing dates', () => {
  assert.match(transactionDate('2026-12-28T20:30:00Z'),/29 Dec 26, 02:30:00/);
  for (const value of ['',null,undefined,'invalid']) assert.equal(transactionDate(value),'-');
});
