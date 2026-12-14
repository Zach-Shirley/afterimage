/**
 * The rooms. The living room comes first; a kitchen and a bedroom follow. Coordinates are SVG units in a 1000×800 viewBox.
 * Every slot is an anchor (bottom-centre of the item) plus a size budget and the
 * item categories that make sense there. Slots never overlap, so items never overlap.
 */
export type Category =
  | 'small' // tabletop odds and ends
  | 'book'
  | 'plant'
  | 'flat' // lies flat on a table (magazine, remote)
  | 'pillow'
  | 'wall'
  | 'lamp'
  | 'floor'
  | 'tallfloor'
  | 'kitchen' // pots, jars and bottles
  | 'hook' // hangs from the kitchen rail
  | 'plush'; // soft toys and folded clothes

export type Surface =
  | 'bookcase'
  | 'floating shelf'
  | 'window sill'
  | 'couch'
  | 'wall'
  | 'side table'
  | 'coffee table'
  | 'floor'
  | 'open shelf'
  | 'rail'
  | 'spice shelf'
  | 'counter'
  | 'wall shelf'
  | 'dresser'
  | 'nightstand'
  | 'bed';

export type RoomId = 'living' | 'kitchen' | 'bedroom';
export const ROOM_NAMES: Record<RoomId, string> = { living: 'The living room', kitchen: 'The kitchen', bedroom: 'The bedroom' };

export interface Slot {
  id: string;
  room: RoomId;
  surface: Surface;
  x: number;
  y: number;
  maxW: number;
  maxH: number;
  accepts: Category[];
  /** wall items hang from the top, so tilt pivots there */
  hanging?: boolean;
}

export const VIEW_W = 1000;
export const VIEW_H = 800;

const slots: Slot[] = [];
let room: RoomId = 'living';
const add = (s: Omit<Slot, 'room'>) => slots.push({ ...s, room });

// Bookcase: four shelves × three compartments.
[180, 290, 400, 510].forEach((y, shelf) => {
  [79, 162, 245].forEach((x, i) => {
    add({ id: `shelf${shelf + 1}-${i + 1}`, surface: 'bookcase', x, y, maxW: 80, maxH: 98, accepts: ['small', 'book', 'plant'] });
  });
});

// Wall between bookcase and window: one picture, and a floating shelf under it.
add({ id: 'wall-left', surface: 'wall', x: 361, y: 240, maxW: 100, maxH: 112, accepts: ['wall'], hanging: true });
add({ id: 'float-1', surface: 'floating shelf', x: 334, y: 350, maxW: 53, maxH: 72, accepts: ['small', 'plant'] });
add({ id: 'float-2', surface: 'floating shelf', x: 389, y: 350, maxW: 53, maxH: 72, accepts: ['small', 'plant'] });

// Window sill.
[467, 533, 599, 665].forEach((x, i) => {
  add({ id: `sill-${i + 1}`, surface: 'window sill', x, y: 331, maxW: 65, maxH: 86, accepts: ['small', 'plant'] });
});

// Couch cushions.
[418, 512, 606, 700].forEach((x, i) => {
  add({ id: `couch-${i + 1}`, surface: 'couch', x, y: 500, maxW: 93, maxH: 80, accepts: ['pillow'] });
});

// Wall right of the window.
add({ id: 'wall-r1', surface: 'wall', x: 798, y: 200, maxW: 104, maxH: 124, accepts: ['wall'], hanging: true });
add({ id: 'wall-r2', surface: 'wall', x: 920, y: 200, maxW: 104, maxH: 124, accepts: ['wall'], hanging: true });
add({ id: 'wall-r3', surface: 'wall', x: 858, y: 328, maxW: 80, maxH: 84, accepts: ['wall'], hanging: true });

// Side table: top (lamp-capable), top (small), lower shelf.
add({ id: 'side-1', surface: 'side table', x: 862, y: 466, maxW: 72, maxH: 134, accepts: ['lamp', 'small', 'plant', 'book'] });
add({ id: 'side-2', surface: 'side table', x: 925, y: 466, maxW: 52, maxH: 72, accepts: ['small'] });
add({ id: 'side-low', surface: 'side table', x: 890, y: 546, maxW: 100, maxH: 66, accepts: ['book', 'small', 'flat'] });

// Coffee table.
[352, 432, 512, 592, 672].forEach((x, i) => {
  add({ id: `table-${i + 1}`, surface: 'coffee table', x, y: 612, maxW: 79, maxH: 96, accepts: ['small', 'book', 'plant', 'flat'] });
});

// Floor.
add({ id: 'floor-tall-l', surface: 'floor', x: 108, y: 702, maxW: 100, maxH: 191, accepts: ['tallfloor', 'floor'] });
add({ id: 'floor-l', surface: 'floor', x: 246, y: 772, maxW: 98, maxH: 80, accepts: ['floor'] });
add({ id: 'floor-rug', surface: 'floor', x: 522, y: 786, maxW: 84, maxH: 36, accepts: ['floor'] });
add({ id: 'floor-r', surface: 'floor', x: 800, y: 782, maxW: 98, maxH: 80, accepts: ['floor'] });
add({ id: 'floor-tall-r', surface: 'floor', x: 950, y: 742, maxW: 98, maxH: 191, accepts: ['tallfloor', 'floor'] });

// ---------- kitchen (slot ids start with k-) ----------
room = 'kitchen';
// Open shelves, top left: two boards × three spots.
[150, 260].forEach((y, shelf) => {
  [70, 160, 250].forEach((x, i) => {
    add({ id: `k-shelf${shelf + 1}-${i + 1}`, surface: 'open shelf', x, y, maxW: 80, maxH: 98, accepts: ['small', 'kitchen', 'plant', 'book'] });
  });
});
// Utensil rail under the shelves: everything on it is 91 tall, so tops line up with the rail.
[80, 165, 250].forEach((x, i) => {
  add({ id: `k-rail-${i + 1}`, surface: 'rail', x, y: 381, maxW: 70, maxH: 96, accepts: ['hook'], hanging: true });
});
[450, 520, 590].forEach((x, i) => {
  add({ id: `k-sill-${i + 1}`, surface: 'window sill', x, y: 330, maxW: 62, maxH: 86, accepts: ['small', 'plant', 'kitchen'] });
});
add({ id: 'k-wall-1', surface: 'wall', x: 745, y: 210, maxW: 100, maxH: 125, accepts: ['wall'], hanging: true });
add({ id: 'k-wall-2', surface: 'wall', x: 885, y: 210, maxW: 100, maxH: 125, accepts: ['wall'], hanging: true });
[740, 820, 900].forEach((x, i) => {
  add({ id: `k-spice-${i + 1}`, surface: 'spice shelf', x, y: 330, maxW: 70, maxH: 80, accepts: ['small', 'kitchen'] });
});
// Counter either side of the sink.
[70, 155, 240, 330, 700, 785, 870].forEach((x, i) => {
  add({ id: `k-counter-${i + 1}`, surface: 'counter', x, y: 548, maxW: 80, maxH: 110, accepts: ['small', 'kitchen', 'plant', 'book'] });
});
add({ id: 'k-counter-8', surface: 'counter', x: 950, y: 548, maxW: 70, maxH: 110, accepts: ['small', 'kitchen', 'plant'] });
[150, 500, 850].forEach((x, i) => {
  add({ id: `k-floor-${i + 1}`, surface: 'floor', x, y: 790, maxW: 100, maxH: 70, accepts: ['floor'] });
});

// ---------- bedroom (slot ids start with b-) ----------
room = 'bedroom';
[110, 190].forEach((x, i) => {
  add({ id: `b-sill-${i + 1}`, surface: 'window sill', x, y: 310, maxW: 70, maxH: 80, accepts: ['small', 'plant'] });
});
[85, 150, 215].forEach((x, i) => {
  add({ id: `b-shelf-${i + 1}`, surface: 'wall shelf', x, y: 420, maxW: 60, maxH: 90, accepts: ['small', 'plant', 'book', 'plush'] });
});
add({ id: 'b-dresser-1', surface: 'dresser', x: 72, y: 560, maxW: 80, maxH: 130, accepts: ['lamp', 'small', 'plant', 'book'] });
add({ id: 'b-dresser-2', surface: 'dresser', x: 152, y: 560, maxW: 76, maxH: 120, accepts: ['small', 'plant', 'book', 'plush'] });
add({ id: 'b-dresser-3', surface: 'dresser', x: 230, y: 560, maxW: 76, maxH: 120, accepts: ['small', 'plant', 'book', 'plush'] });
add({ id: 'b-stand-l', surface: 'nightstand', x: 345, y: 540, maxW: 80, maxH: 130, accepts: ['lamp', 'small', 'plant', 'book'] });
[520, 610, 700].forEach((x, i) => {
  add({ id: `b-wall-${i + 1}`, surface: 'wall', x, y: 300, maxW: i === 1 ? 70 : 104, maxH: 120, accepts: ['wall'], hanging: true });
});
[505, 612, 719].forEach((x, i) => {
  add({ id: `b-pillow-${i + 1}`, surface: 'bed', x, y: 545, maxW: 93, maxH: 80, accepts: ['pillow'] });
});
add({ id: 'b-blanket-1', surface: 'bed', x: 540, y: 650, maxW: 100, maxH: 70, accepts: ['plush', 'book', 'flat'] });
add({ id: 'b-blanket-2', surface: 'bed', x: 690, y: 650, maxW: 100, maxH: 70, accepts: ['plush', 'book', 'flat'] });
add({ id: 'b-stand-r1', surface: 'nightstand', x: 855, y: 540, maxW: 72, maxH: 130, accepts: ['lamp', 'small', 'plant', 'book'] });
add({ id: 'b-stand-r2', surface: 'nightstand', x: 912, y: 540, maxW: 40, maxH: 80, accepts: ['small'] });
add({ id: 'b-stand-low', surface: 'nightstand', x: 874, y: 622, maxW: 90, maxH: 60, accepts: ['book', 'small', 'flat', 'plush'] });
add({ id: 'b-wall-r', surface: 'wall', x: 880, y: 300, maxW: 100, maxH: 120, accepts: ['wall'], hanging: true });
[120, 330, 560, 780].forEach((x, i) => {
  add({ id: `b-floor-${i + 1}`, surface: 'floor', x, y: 790, maxW: 100, maxH: 72, accepts: ['floor'] });
});
add({ id: 'b-floor-tall', surface: 'floor', x: 960, y: 790, maxW: 76, maxH: 191, accepts: ['tallfloor'] });

export const SLOTS: readonly Slot[] = slots;
export const SLOT_BY_ID: ReadonlyMap<string, Slot> = new Map(slots.map((s) => [s.id, s]));

export function slotById(id: string): Slot {
  const s = SLOT_BY_ID.get(id);
  if (!s) throw new Error(`unknown slot ${id}`);
  return s;
}

/** Human phrase for where a slot is, used in reveal captions. */
export function slotPlace(s: Slot): string {
  switch (s.surface) {
    case 'bookcase': return 'on the bookcase';
    case 'floating shelf': return 'on the little wall shelf';
    case 'window sill': return 'on the window sill';
    case 'couch': return 'on the couch';
    case 'wall': return 'on the wall';
    case 'side table': return s.id === 'side-low' ? 'under the side table' : 'on the side table';
    case 'coffee table': return 'on the coffee table';
    case 'floor': return 'on the floor';
    case 'open shelf': return 'on the open shelves';
    case 'rail': return 'on the utensil rail';
    case 'spice shelf': return 'on the spice shelf';
    case 'counter': return 'on the counter';
    case 'wall shelf': return 'on the wall shelf';
    case 'dresser': return 'on the dresser';
    case 'nightstand': return s.id === 'b-stand-low' ? 'under the nightstand' : 'on the nightstand';
    case 'bed': return 'on the bed';
  }
}
