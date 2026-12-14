import { describe, expect, it } from 'vitest';
import { checkVisible, generateChanges, type Change } from '../src/changes';
import { deltaE } from '../src/palette';
import { makeRng } from '../src/rng';
import { generateScene, validateScene, type Item, type Scene } from '../src/room';
import type { RoomId } from '../src/layout';
import { renderItem, renderItems } from '../src/render';
import { CHANGE_TYPES, difficulty, roomFor, type ChangeType } from '../src/scoring';

const byId = (s: Scene) => new Map(s.items.map((i) => [i.id, i]));

/** Everything not named by a change must be byte-for-byte identical. */
function expectOnlyChangedItemsDiffer(before: Scene, after: Scene, changes: Change[]) {
  const touched = new Set<number>();
  for (const c of changes) {
    if (c.before) touched.add(c.before.id);
    if (c.after) touched.add(c.after.id);
    if (c.partner) touched.add(c.partner.before.id);
  }
  const b = byId(before), a = byId(after);
  for (const [id, it] of b) if (!touched.has(id)) expect(a.get(id)).toEqual(it);
  for (const [id, it] of a) if (!touched.has(id)) expect(b.get(id)).toEqual(it);
}

function expectShape(c: Change, before: Scene, after: Scene) {
  const b = byId(before), a = byId(after);
  const pre = c.before as Item | null, post = c.after as Item | null;
  switch (c.type) {
    case 'removed':
      expect(pre && b.has(pre.id) && !a.has(pre.id)).toBe(true);
      break;
    case 'added':
      expect(post && a.has(post.id) && !b.has(post.id)).toBe(true);
      break;
    case 'moved':
      expect(pre!.id).toBe(post!.id);
      expect(pre!.slot).not.toBe(post!.slot);
      expect({ ...pre, slot: '' }).toEqual({ ...post, slot: '' });
      break;
    case 'color':
      expect({ ...pre, color: '' }).toEqual({ ...post, color: '' });
      expect(pre!.color).not.toBe(post!.color);
      break;
    case 'pattern':
      expect({ ...pre, pattern: '' }).toEqual({ ...post, pattern: '' });
      break;
    case 'swapped':
      expect(pre!.slot).toBe(post!.slot);
      expect(pre!.kind).not.toBe(post!.kind);
      expect(b.has(pre!.id) && !a.has(pre!.id) && a.has(post!.id)).toBe(true);
      break;
    case 'rotated':
      expect({ ...pre, rot: 0, flip: false }).toEqual({ ...post, rot: 0, flip: false });
      break;
    case 'traded': {
      const p = c.partner!;
      expect(post!.slot).toBe(p.before.slot);
      expect(p.after.slot).toBe(pre!.slot);
      expect({ ...pre, slot: '', rot: 0 }).toEqual({ ...post, slot: '', rot: 0 });
      expect({ ...p.before, slot: '', rot: 0 }).toEqual({ ...p.after, slot: '', rot: 0 });
      expect(pre!.kind).not.toBe(p.before.kind);
      expect(a.get(p.before.id)).toEqual(p.after);
      break;
    }
    case 'resized':
      expect({ ...pre, size: 1 }).toEqual({ ...post, size: 1 });
      expect(post!.size).not.toBe(pre!.size ?? 1);
      break;
  }
  // The change must actually look different.
  if (pre && post && pre.id === post.id) expect(renderItem(post)).not.toBe(renderItem(pre));
}

describe('change generation', () => {
  const ROOMS: RoomId[] = ['living', 'kitchen', 'bedroom'];
  it.each(ROOMS)('every change type can be forced and is valid and visible at every difficulty (%s)', (room) => {
    const seeds = room === 'living' ? 40 : 20;
    for (const type of CHANGE_TYPES) {
      for (const round of [1, 4, 8, 15, 25]) {
        let made = 0;
        for (let seed = 1; seed <= seeds; seed++) {
          const diff = { ...difficulty(round), changeCount: 1 };
          const before = generateScene(makeRng(seed * 7 + round), diff.itemCount, diff.closedSurfaces, room);
          const { after, changes } = generateChanges(before, makeRng(seed), diff, type);
          expect(changes.length).toBe(1);
          validateScene(after);
          expectOnlyChangedItemsDiffer(before, after, changes);
          for (const c of changes) {
            expectShape(c, before, after);
            const vis = checkVisible(c, diff);
            expect(vis.ok, `${c.type} r${round} s${seed}: ${vis.reason}`).toBe(true);
            expect(c.targets.length).toBeGreaterThan(0);
            expect(c.description.length).toBeGreaterThan(10);
          }
          if (changes[0].type === type) made++;
          expect(renderItems(after)).not.toBe(renderItems(before));
        }
        // A forced type should almost always be possible in rounds where it can occur.
        // Only rounds where this room actually turns up (kitchen from 5, bedroom from 9).
        const occurs = room === 'living' || round >= (room === 'kitchen' ? 5 : 9);
        if (occurs && difficulty(round).weights[type] > 0) expect(made, `${type} at round ${round} in the ${room}`).toBeGreaterThanOrEqual(Math.ceil(seeds * 0.9));
      }
    }
  });

  it('later rounds ask for multiple independent changes', () => {
    for (let seed = 1; seed <= 100; seed++) {
      const diff = difficulty(14 + (seed % 3) * 4);
      const before = generateScene(makeRng(seed), diff.itemCount, diff.closedSurfaces, diff.room);
      const { after, changes } = generateChanges(before, makeRng(seed + 1000), diff);
      expect(changes.length).toBe(3);
      validateScene(after);
      expectOnlyChangedItemsDiffer(before, after, changes);
      const ids = changes.flatMap((c) => [...new Set([c.before?.id, c.after?.id, c.partner?.before.id].filter((x) => x !== undefined))]);
      expect(new Set(ids).size).toBe(ids.length);
      for (const c of changes) expect(checkVisible(c, diff).ok).toBe(true);
    }
  });

  it('mixes change types across a run', () => {
    const seen = new Map<ChangeType, number>();
    for (let seed = 1; seed <= 400; seed++) {
      const diff = difficulty(1 + (seed % 18));
      const before = generateScene(makeRng(seed), diff.itemCount, diff.closedSurfaces, diff.room);
      for (const c of generateChanges(before, makeRng(seed * 3), diff).changes) seen.set(c.type, (seen.get(c.type) ?? 0) + 1);
    }
    for (const t of CHANGE_TYPES) expect(seen.get(t) ?? 0, t).toBeGreaterThan(15);
  });

  it('colour changes get subtler as rounds go on', () => {
    const avg = (round: number) => {
      const des: number[] = [];
      for (let seed = 1; seed <= 150; seed++) {
        const diff = { ...difficulty(round), changeCount: 1 };
        const c = generateChanges(generateScene(makeRng(seed), diff.itemCount, diff.closedSurfaces), makeRng(seed), diff, 'color').changes[0];
        if (c.type === 'color') des.push(deltaE(c.before!.color, c.after!.color));
      }
      return des.reduce((a, b) => a + b, 0) / des.length;
    };
    expect(avg(15)).toBeLessThan(avg(1) - 10);
  });

  it('brings in trades with the kitchen and resizing with the bedroom', () => {
    expect([1, 4, 5, 8, 9, 12, 13, 16, 17].map(roomFor)).toEqual(['living', 'living', 'kitchen', 'kitchen', 'bedroom', 'bedroom', 'living', 'living', 'kitchen']);
    for (let r = 1; r <= 4; r++) expect(difficulty(r).weights.traded + difficulty(r).weights.resized).toBe(0);
    expect(difficulty(5).weights.traded).toBeGreaterThan(0);
    expect(difficulty(8).weights.resized).toBe(0);
    expect(difficulty(9).weights.resized).toBeGreaterThan(0);
    // The early rounds stay gentle: 5 things in round 1, no floor until round 4.
    expect(difficulty(1).itemCount).toBe(5);
    expect(difficulty(3).closedSurfaces).toEqual(['floor']);
    expect(difficulty(4).closedSurfaces).toEqual([]);
  });
});
