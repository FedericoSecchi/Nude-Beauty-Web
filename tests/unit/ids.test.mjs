import test from 'node:test';
import assert from 'node:assert/strict';
import { blobs, bundle, putBlob, resetBlobs } from './_harness.mjs';

const ids = await bundle('netlify/functions/_shared/ids.ts');
const { storeNumeros } = await bundle('netlify/functions/_shared/blobs.ts');
const store = () => storeNumeros({ produccion: true });

test.beforeEach(() => resetBlobs());

test('siguienteNumero · arranca en 1001 y sigue de a uno', async () => {
  assert.equal(await ids.siguienteNumero(store()), '1001');
  assert.equal(await ids.siguienteNumero(store()), '1002');
  assert.deepEqual(blobs('numeros').get('ultimo'), { n: 1002 });
});

test('siguienteNumero · compras simultáneas no comparten número', async () => {
  const nums = await Promise.all(Array.from({ length: 5 }, () => ids.siguienteNumero(store())));
  assert.deepEqual([...nums].sort(), ['1001', '1002', '1003', '1004', '1005']);
});

test('siguienteNumero · si el contador falla devuelve null, no frena la compra', async () => {
  putBlob('numeros', 'ultimo', { n: 'roto' });
  assert.equal(await ids.siguienteNumero(store()), null);
});

test('generarIdPedido · lleva el número y una parte al azar; sin número usa la fecha', () => {
  const a = ids.generarIdPedido('1001');
  assert.match(a, /^NUDE-1001-[0-9a-f]{10}$/);
  assert.notEqual(a, ids.generarIdPedido('1001'));
  assert.match(ids.generarIdPedido(null, new Date('2026-10-26T10:00:00Z')), /^NUDE-20261026-[0-9a-f]{10}$/);
});
