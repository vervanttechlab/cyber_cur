import { describe, it, expect } from 'vitest';
import { batchList, resolveBatch, scopedKey, LEGACY_ID } from '../src/ui/batch';
import cfg from '../src/sync.config.json';

const B1 = 'https://script.google.com/macros/s/AKfycbzueGxHLsyj_7tKdm4nXPFFfPcdDLocF8zdPEly0Wj8p78Yn3q0yC7mzuNosYCfxlXu/exec';
const list = batchList({ batches: [{ id: 'b1', name: 'Batch 1', url: 'u1' }, { id: 'b2', name: 'Batch 2', url: 'u2' }] });

describe('batches', () => {
  it('Batch 1 (the ongoing class) still uses its own Sheet and is the default', () => {
    const real = batchList(cfg).filter((b) => b.url);
    const b = resolveBatch(real, null, null);
    expect(b.id).toBe(LEGACY_ID);
    expect(b.url).toBe(B1);
  });

  it('Batch 1 keeps the storage keys used before batches existed; other batches get their own', () => {
    expect(scopedKey('ctm-virtual-lab:v1', 'b1')).toBe('ctm-virtual-lab:v1');
    expect(scopedKey('ctm-chat-seen:a@x.com', 'b1')).toBe('ctm-chat-seen:a@x.com');
    expect(scopedKey('ctm-virtual-lab:v1', 'b2')).toBe('ctm-virtual-lab:v1@b2');
  });

  it('the old { url } config is Batch 1', () => {
    expect(batchList({ url: 'x' })).toEqual([{ id: 'b1', name: 'Batch 1', url: 'x' }]);
  });

  it('?batch wins over the remembered batch, which wins over Batch 1', () => {
    expect(resolveBatch(list, 'b2', 'b1').url).toBe('u2');
    expect(resolveBatch(list, null, 'b2').url).toBe('u2');
    expect(resolveBatch(list, ' B2 ', null).id).toBe('b2');
    expect(resolveBatch(list, null, null).url).toBe('u1');
  });

  it('a batch without a Sheet yet runs offline under its own keys, never on another batch\'s Sheet', () => {
    const configured = batchList({ batches: [{ id: 'b1', name: 'Batch 1', url: 'u1' }, { id: 'b2', name: 'Batch 2', url: '' }] }).filter((b) => b.url);
    const b = resolveBatch(configured, 'b2', null);
    expect(b).toEqual({ id: 'b2', name: 'b2', url: '' });
    expect(scopedKey('ctm-virtual-lab:v1', b.id)).not.toBe('ctm-virtual-lab:v1');
  });
});
