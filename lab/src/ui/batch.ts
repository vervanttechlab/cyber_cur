// Training batches. Each batch has its own Google Sheet (its own copy of sync/Code.gs, its own /exec URL), so batches
// never share a Roster, progress, submissions or chat. sync.config.json lists them:
//   { "batches": [ { "id": "b1", "name": "Batch 1", "url": ".../exec" }, { "id": "b2", "name": "Batch 2", "url": ".../exec" } ] }
//   assessment: true = the Post-Test and Institutional Assessment are active for the batch until its trainer says otherwise
//   (Activate / Deactivate on the Trainer board, saved in that batch's Sheet). posttest = the /exec URL of its post-test server.
// (the older { "url": "..." } form still works: it is Batch 1).
// Which batch this page uses: ?batch=<id> in the link (remembered on this computer), else the remembered one, else Batch 1.
// Batch 1 keeps the storage keys the lab had before batches existed, so its trainees' saved work is untouched;
// every other batch stores under "<key>@<id>". A batch that is asked for but has no URL yet runs offline
// (its own keys): it never falls back to another batch's Sheet.
import cfg from '../sync.config.json';

export type Batch = { id: string; name: string; url: string; assessment?: boolean; posttest?: string };
type Cfg = { url?: string; batches?: Partial<Batch>[] };

/** The batch that keeps the lab's original storage keys. */
export const LEGACY_ID = 'b1';
const REMEMBER = 'ctm-batch';
const clean = (id: unknown) => String(id ?? '').trim().toLowerCase().replace(/[^a-z0-9-]/g, '');

export function batchList(cfg: Cfg): Batch[] {
  const raw = Array.isArray(cfg.batches) && cfg.batches.length ? cfg.batches : [{ id: LEGACY_ID, name: 'Batch 1', url: cfg.url ?? '' }];
  const seen = new Set<string>();
  return raw.map((b) => ({ id: clean(b.id), name: String(b.name ?? '').trim() || clean(b.id), url: String(b.url ?? '').trim(), ...(b.assessment === undefined ? {} : { assessment: b.assessment === true }), ...(b.posttest ? { posttest: String(b.posttest).trim() } : {}) }))
    .filter((b) => b.id && !seen.has(b.id) && seen.add(b.id));
}

/** Pure: the batch for this page. `asked` = ?batch, `remembered` = what this computer used last. */
export function resolveBatch(list: Batch[], asked: string | null, remembered: string | null): Batch {
  const want = clean(asked) || clean(remembered);
  if (want) return list.find((b) => b.id === want) ?? { id: want, name: want, url: '' };
  return list.find((b) => b.id === LEGACY_ID) ?? list[0] ?? { id: LEGACY_ID, name: 'Batch 1', url: '' };
}

/** Pure: a storage key for a batch (Batch 1 keeps the original key). */
export const scopedKey = (key: string, id: string) => (id === LEGACY_ID ? key : `${key}@${id}`);

const ls = (): Storage | null => { try { return typeof localStorage === 'undefined' ? null : localStorage; } catch { return null; } };
const asked = typeof location === 'undefined' ? null : new URLSearchParams(location.search).get('batch');

/** The batches with a Sheet (the sign-in picker and the trainer's batch switch list these). */
export const BATCHES: Batch[] = batchList(cfg as Cfg).filter((b) => b.url);
/** This page's batch. */
export const BATCH: Batch = resolveBatch(BATCHES, asked, ls()?.getItem(REMEMBER) ?? null);
if (asked) { try { ls()?.setItem(REMEMBER, BATCH.id); } catch { /* storage blocked */ } }
/** A localStorage key for this page's batch. */
export const key = (k: string) => scopedKey(k, BATCH.id);

/** Open another batch: remember it on this computer and reload (each batch has its own Sheet and saved work). */
export function switchBatch(id: string) {
  try { ls()?.setItem(REMEMBER, id); } catch { /* storage blocked: the link below still carries it */ }
  const u = new URL(location.href); u.searchParams.set('batch', id); u.hash = '#/';
  location.replace(u.toString());
}
