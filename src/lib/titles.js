export const ADJ = [
  'Sunset-Shift', 'Tide-Riding', 'Palm-Shaded', 'Monsoon-Proof', 'Low-Tide', 'High-Noon',
  'Night-Surf', 'Coconut-Fuelled', 'Reef-Break', 'Golden-Hour', 'Barefoot', 'Salt-Air',
  'Full-Moon', 'Beachside', 'Fisherman\u2019s-Hour'
];

const NOUN = {
  front: ['Pixel Wrangler', 'Layout Lifeguard', 'Component Castaway'],
  back: ['Query Whisperer', 'Endpoint Angler', 'Server Sailor'],
  full: ['Stack Sailor', 'Deck-to-Database Deckhand', 'Full-Tide Builder'],
  data: ['Model Tamer', 'Signal Surfer', 'Dataset Diver'],
  design: ['Vibe Architect', 'Palette Pirate', 'Grid Navigator'],
  ops: ['Uptime Lifeguard', 'Pipeline Pilot', 'Deploy Captain'],
  mobile: ['App Deckhand', 'Native Navigator', 'Gesture Guru'],
  default: ['Code Castaway', 'Bug Beachcomber', 'Ship-It Sailor']
};

export const CREW = ['Beach Crew', 'Build Squad', 'Ship Gang', 'Reef Team', 'Tide Crew', 'Sandbar Syndicate'];

export function pickPool(role) {
  const r = (role || '').toLowerCase();
  if (/front|react|vue|ui|css/.test(r)) return NOUN.front;
  if (/back|node|api|server|django|java/.test(r)) return NOUN.back;
  if (/full.?stack/.test(r)) return NOUN.full;
  if (/data|ml|ai|model|scien/.test(r)) return NOUN.data;
  if (/design|product|ux/.test(r)) return NOUN.design;
  if (/devops|cloud|infra|sre/.test(r)) return NOUN.ops;
  if (/mobile|ios|android|flutter|swift|kotlin/.test(r)) return NOUN.mobile;
  return NOUN.default;
}

export function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h << 5) - h + s.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

export function rollBuilderTitle(name, role) {
  const adj = ADJ[Math.floor(Math.random() * ADJ.length)];
  const pool = pickPool(role);
  const noun = pool[Math.floor(Math.random() * pool.length)];
  const text = `${adj} ${noun}`;
  const idCode = 'HHG26-' + hashStr((name || 'builder') + (role || '') + Date.now())
    .toString(16)
    .toUpperCase()
    .slice(0, 4)
    .padStart(4, '0');
  return { text, idCode };
}

export function rollCrewTitle() {
  const adj = ADJ[Math.floor(Math.random() * ADJ.length)];
  const noun = CREW[Math.floor(Math.random() * CREW.length)];
  return `${adj} ${noun}`;
}
