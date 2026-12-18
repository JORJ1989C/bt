// Built-in library: 500 Andalusian-cadence songs and 500 guitar scale lessons over backing tracks.
// Every item is generated on demand (deterministic), as notes + chords, so the site stays small.

const PC = { C: 0, 'C#': 1, Db: 1, D: 2, 'D#': 3, Eb: 3, E: 4, F: 5, 'F#': 6, Gb: 6, G: 7, 'G#': 8, Ab: 8, A: 9, 'A#': 10, Bb: 10, B: 11 };
const SH = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const FLT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
const pretty = n => n.replace(/^([A-G])b/, '$1♭').replace(/^([A-G])#/, '$1♯');
const CT = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], m6: [0, 3, 7, 9], '6': [0, 4, 7, 9], sus4: [0, 5, 7], sus2: [0, 2, 7], '5': [0, 7], dim7: [0, 3, 6, 9], dim: [0, 3, 6], m7b5: [0, 3, 6, 10], aug: [0, 4, 8], add9: [0, 4, 7, 2], '9': [0, 4, 7, 10, 2], m9: [0, 3, 7, 10, 2], maj9: [0, 4, 7, 11, 2], '7sus4': [0, 5, 7, 10] };
const TUN = [40, 45, 50, 55, 59, 64], BTUN = [28, 33, 38, 43];
const PPQ = 480;

function parse(n) { const m = /^([A-G][#b]?)(.*)$/.exec(n); return { pc: PC[m[1]], q: m[2] }; }
const nm = (pc, q, sharps) => (sharps ? SH : FLT)[((pc % 12) + 12) % 12] + q;
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ------------------------------------------------------------------ bands (all 4/4)
const E8 = (note, vel) => [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, note, vel * (b % 1 ? .75 : 1)]);
const E16 = (note, vel) => Array.from({ length: 16 }, (_, i) => [i / 4, note, vel * (i % 4 ? (i % 2 ? .55 : .75) : 1)]);
const B8 = (deg, vel) => [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, .45, deg, vel * (b % 1 ? .85 : 1)]);
export const BANDS = {
  rumba: { name: 'Flamenco Rumba', bpm: [104, 120], rev: 45, comp: { type: 'guitar', prog: 24, vol: 108, hits: [[0, .7, .9], [.75, .25, .6, 'u'], [1.5, .5, .8], [2, .7, .85], [2.75, .25, .6, 'u'], [3.5, .5, .75]] }, bass: { prog: 32, vol: 100, hits: [[0, 1.4, 'R', .85], [1.5, .5, '5', .7], [2, 1.4, 'R', .8], [3.5, .5, '5', .7]] }, drums: [[1, 39, .75], [3, 39, .75], [0, 36, .7], [1.5, 36, .5], [2.5, 36, .5], [.75, 64, .5], [2.75, 64, .5], ...E8(70, .3)] },
  bolero: { name: 'Bolero', bpm: [70, 84], rev: 55, comp: { type: 'arp', prog: 24, vol: 105 }, bass: { prog: 32, vol: 95, hits: [[0, 1.9, 'R', .8], [2, 1.4, '5', .7], [3.5, .5, 'R', .6]] }, drums: [[0, 75, .55], [1.5, 75, .5], [3, 75, .55], ...E8(63, .25)], pad: { prog: 48, vol: 62 } },
  western: { name: 'Spaghetti Western', bpm: [92, 108], rev: 75, comp: { type: 'guitar', prog: 27, vol: 100, hits: [[0, 1, .85], [1.5, .5, .55, 'u'], [2, 1, .8], [3.5, .5, .55, 'u']] }, bass: { prog: 33, vol: 100, hits: [0, 1, 2, 3].flatMap(b => [[b, .45, b % 2 ? '5' : 'R', .85], [b + .5, .2, b % 2 ? '5' : 'R', .6], [b + .75, .2, b % 2 ? '5' : 'R', .6]]) }, drums: [[0, 36, .7], [2, 36, .65], [1, 38, .6], [3, 38, .6], ...[0, 2].flatMap(b => [[b, 45, .45], [b + .5, 45, .3], [b + .75, 45, .3]])], pad: { prog: 52, vol: 55 } },
  metal: { name: 'Metal', bpm: [140, 170], rev: 25, comp: { type: 'power', prog: 30, vol: 100, hits: [[0, .9, .95], [1, .4, .8], [1.5, .4, .8], [2, .9, .9], [3, .4, .8], [3.5, .4, .8]] }, bass: { prog: 33, vol: 105, hits: B8('R', .85) }, drums: [...E8(36, .85), [1, 38, .85], [3, 38, .85], [0, 49, .5], [0, 51, .45], [1, 51, .45], [2, 51, .45], [3, 51, .45]] },
  ballad: { name: 'Pop Ballad', bpm: [66, 78], rev: 55, comp: { type: 'pianoArp', prog: 0, vol: 100 }, bass: { prog: 33, vol: 95, hits: [[0, 1.9, 'R', .75], [2, 1.9, '5', .65]] }, drums: [[0, 36, .6], [2.5, 36, .5], [1, 38, .5], [3, 38, .5], ...E8(42, .25)], pad: { prog: 48, vol: 62 } },
  rock: { name: 'Rock', bpm: [116, 132], rev: 30, comp: { type: 'power', prog: 29, vol: 100, hits: [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(b => [b, .45, b % 1 ? .7 : .85]) }, bass: { prog: 33, vol: 100, hits: B8('R', .8) }, drums: [[0, 36, .85], [2, 36, .8], [2.5, 36, .6], [1, 38, .85], [3, 38, .85], ...E8(42, .45)] },
  tango: { name: 'Tango', bpm: [108, 124], rev: 40, comp: { type: 'piano', prog: 23, vol: 108, hits: [[0, .45, .95], [1, .45, .7], [2, .45, .85], [3, .45, .7], [3.5, .3, .6]] }, bass: { prog: 32, vol: 100, hits: [[0, .5, 'R', .9], [1, .5, '5', .7], [2, .5, 'R', .85], [3, .5, '5', .7]] }, drums: [], pad: { prog: 48, vol: 55 } },
  reggae: { name: 'Reggae', bpm: [72, 84], swing: .58, rev: 40, comp: { type: 'skank', prog: 27, vol: 95, hits: [[1, .25, .8], [3, .25, .8]] }, bass: { prog: 33, vol: 110, hits: [[0, .7, 'R', .9], [1.5, .4, '5', .75], [2.5, .9, '8', .8], [3.5, .4, '5', .7]] }, drums: [[2, 36, .85], [2, 37, .75], ...E8(42, .35)], pad: { prog: 16, vol: 52 } },
  bossa: { name: 'Bossa Nova', bpm: [120, 136], rev: 40, comp: { type: 'guitar', prog: 24, vol: 95, hits: [[0, .4, .65], [.75, .4, .55, 'u'], [1.5, .4, .6], [2.5, .4, .6], [3.25, .4, .55, 'u']] }, bass: { prog: 32, vol: 95, hits: [[0, 1.4, 'R', .8], [1.5, .5, '5', .65], [2, 1.4, 'R', .75], [3.5, .5, '5', .65]] }, drums: [[0, 37, .45], [.75, 37, .4], [1.5, 37, .45], [2.5, 37, .45], [3.25, 37, .4], ...E8(42, .25), [0, 36, .4], [1.5, 36, .35], [2, 36, .4], [3.5, 36, .35]] },
  lofi: { name: 'Lo-fi Chill', bpm: [78, 90], swing: .58, rev: 45, comp: { type: 'piano', prog: 4, vol: 100, hits: [[0, 1.4, .6], [2.5, 1.4, .55]] }, bass: { prog: 33, vol: 100, hits: [[0, 1.4, 'R', .8], [2.5, 1.4, '5', .7]] }, drums: [[0, 36, .75], [2.5, 36, .6], [1, 38, .6], [3, 38, .6], ...E8(42, .3)] },
  shuffle: { name: 'Blues Shuffle', bpm: [96, 118], swing: .667, rev: 35, comp: { type: 'guitar', prog: 26, vol: 95, hits: [[0, .9, .65], [1.5, .4, .5, 'u'], [2, .9, .6], [3.5, .4, .5, 'u']] }, bass: { prog: 33, vol: 100, hits: [[0, .9, 'R', .85], [1, .9, '3', .7], [2, .9, '5', .75], [3, .9, '6', .7]] }, drums: [[0, 36, .75], [2, 36, .7], [1, 38, .75], [3, 38, .75], ...E8(42, .4)] },
  funk: { name: 'Funk', bpm: [94, 108], rev: 25, comp: { type: 'skank', prog: 27, vol: 95, hits: [[0, .2, .75], [.75, .15, .5], [1.5, .2, .65], [2.25, .15, .5], [2.5, .2, .6], [3.25, .15, .5]] }, bass: { prog: 33, vol: 110, hits: [[0, .4, 'R', .9], [.75, .2, '8', .7], [1.5, .25, 'b7', .7], [2, .4, 'R', .85], [2.75, .2, '5', .7], [3.5, .25, '8', .7]] }, drums: [[0, 36, .85], [.75, 36, .6], [2, 36, .8], [2.75, 36, .6], [1, 38, .85], [3, 38, .85], ...E16(42, .35)], pad: { prog: 4, vol: 50 } },
  swing: { name: 'Jazz Swing', bpm: [120, 160], swing: .667, rev: 40, comp: { type: 'guitar', prog: 26, vol: 92, hits: [[0, .4, .6], [1.5, .4, .55]] }, bass: { prog: 32, vol: 105, hits: [[0, .9, 'R', .85], [1, .9, '3', .7], [2, .9, '5', .75], [3, .9, '3', .7]] }, drums: [[0, 51, .55], [1, 51, .6], [1.5, 51, .4], [2, 51, .55], [3, 51, .6], [3.5, 51, .4], [1, 44, .4], [3, 44, .4], [0, 36, .2], [2, 36, .2]] },
  slowblues: { name: 'Slow Blues', bpm: [58, 72], swing: .667, rev: 50, comp: { type: 'piano', prog: 0, vol: 95, hits: [[0, .45, .55], [.5, .45, .4], [1, .45, .5], [1.5, .45, .4], [2, .45, .55], [2.5, .45, .4], [3, .45, .5], [3.5, .45, .4]] }, bass: { prog: 33, vol: 100, hits: [[0, .9, 'R', .85], [1, .9, '3', .7], [2, .9, '5', .75], [3, .9, '6', .7]] }, drums: [[0, 36, .7], [1, 38, .65], [2, 36, .6], [3, 38, .7], ...E8(42, .3)], pad: { prog: 16, vol: 50 } },
  bluegrass: { name: 'Bluegrass', bpm: [120, 168], rev: 25, comp: { type: 'guitar', prog: 25, vol: 100, hits: [[1, .4, .7], [1.5, .25, .45, 'u'], [3, .4, .7], [3.5, .25, .45, 'u']] }, bass: { prog: 32, vol: 105, hits: [[0, .9, 'R', .85], [2, .9, '5', .8]] }, drums: [], pad: { prog: 105, vol: 88, type: 'roll' } },
  bgslow: { name: 'Bluegrass Gospel', bpm: [84, 104], rev: 35, comp: { type: 'guitar', prog: 25, vol: 100, hits: [[1, .45, .65], [3, .45, .65], [3.5, .3, .45, 'u']] }, bass: { prog: 32, vol: 100, hits: [[0, 1.8, 'R', .8], [2, 1.8, '5', .75]] }, drums: [], pad: { prog: 110, vol: 70 } },
  newgrass: { name: 'Newgrass', bpm: [112, 140], rev: 30, comp: { type: 'guitar', prog: 25, vol: 100, hits: [[0, .4, .7], [.75, .25, .5, 'u'], [1.5, .4, .6], [2, .4, .65], [2.75, .25, .5, 'u'], [3.5, .4, .6]] }, bass: { prog: 32, vol: 100, hits: [[0, .9, 'R', .85], [1.5, .4, '5', .6], [2, .9, '5', .75], [3.5, .4, 'R', .6]] }, drums: [[0, 36, .55], [2, 36, .5], [1, 38, .45], [3, 38, .45], ...E8(42, .25)], pad: { prog: 105, vol: 80, type: 'roll' } },
  country: { name: 'Country Train', bpm: [104, 120], rev: 35, comp: { type: 'guitar', prog: 25, vol: 100, hits: [[1, .45, .65], [1.5, .3, .45, 'u'], [3, .45, .65], [3.5, .3, .45, 'u']] }, bass: { prog: 32, vol: 100, hits: [[0, .9, 'R', .85], [2, .9, '5', .75]] }, drums: [...E8(38, .3), [1, 38, .6], [3, 38, .6], [0, 36, .65], [2, 36, .6]] },
};

// ------------------------------------------------------------------ Andalusian catalog
const MINOR_KEYS = [9, 4, 2, 11, 7, 0, 5, 6, 1, 10, 3, 8];
const minorSharps = pc => [9, 4, 11, 6, 1, 8].includes(pc);
const AND_VARIANTS = [
  { name: 'Classic i–VII–VI–V', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, '']]] },
  { name: 'With dominant V7', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, '7']]] },
  { name: 'Slow (two bars each)', bars: [[[0, 'm']], [[0, 'm']], [[10, '']], [[10, '']], [[8, '']], [[8, '']], [[7, '']], [[7, '7']]] },
  { name: 'Half-bar cadence', bars: [[[0, 'm'], [10, '']], [[8, ''], [7, '']], [[0, 'm'], [10, '']], [[8, ''], [7, '7']]] },
  { name: 'Phrygian close (VI–V)', bars: [[[0, 'm'], [10, '']], [[8, ''], [7, '']], [[8, '']], [[7, '']]] },
  { name: 'Seventh colours', bars: [[[0, 'm7']], [[10, '']], [[8, 'maj7']], [[7, '7']]] },
  { name: 'Suspended V', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, 'sus4'], [7, '']]] },
  { name: 'With iv turnaround', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, '']], [[5, 'm']], [[0, 'm']], [[7, '7']], [[7, '7']]] },
  { name: 'Relative-major lift', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, '']], [[3, '']], [[10, '']], [[8, '']], [[7, '7']]] },
  { name: 'Climb back (VI–VII–i)', bars: [[[0, 'm']], [[10, '']], [[8, '']], [[7, '']], [[8, '']], [[10, '']], [[0, 'm']], [[7, '7']]] },
];
const B_PROGS = [
  [[[8, '']], [[10, '']], [[0, 'm']], [[0, 'm']]],
  [[[5, 'm']], [[0, 'm']], [[7, '']], [[7, '7']]],
  [[[3, '']], [[10, '']], [[0, 'm']], [[7, '']]],
  [[[8, '']], [[3, '']], [[10, '']], [[7, '']]],
  [[[5, 'm']], [[7, '']], [[0, 'm']], [[0, 'm']]],
];
const AND_STYLES = ['rumba', 'bolero', 'western', 'metal', 'ballad', 'rock', 'tango', 'reggae', 'bossa', 'lofi'];
const PLACES = ['Sevilla', 'Córdoba', 'Granada', 'Málaga', 'Cádiz', 'Ronda', 'Triana', 'Alhambra', 'Jerez', 'Almería', 'Huelva', 'Toledo', 'Valencia', 'Tarifa', 'Mijas', 'Nerja', 'Úbeda', 'Baeza', 'Écija', 'Carmona'];
const WORDS = ['Nights', 'Lament', 'Candle', 'Dance', 'Shadow', 'Fire', 'Rain', 'Moon', 'Road', 'Wind', 'Saint', 'Bell', 'Rose', 'Dust', 'Harbor', 'Sunset', 'Echo', 'Embers', 'Lantern', 'Courtyard', 'Promise', 'Storm', 'Veil', 'Gate', 'Tide'];

// ------------------------------------------------------------------ lesson catalog
const DEG = ['1', '♭2', '2', '♭3', '3', '4', '♭5', '5', '♭6', '6', '♭7', '7'];
const BLUES12 = q => [[0, q], [5, q], [0, q], [0, q], [5, q], [5, q], [0, q], [0, q], [7, q], [5, q], [0, q], [7, q]];
export const SCALES = [
  { id: 'minpent', name: 'Minor Pentatonic', iv: [0, 3, 5, 7, 10], minor: true, prog: [[0, 'm7'], [0, 'm7'], [5, 'm7'], [0, 'm7'], [8, ''], [10, ''], [0, 'm7'], [7, 'm7']], styles: ['rock', 'funk', 'lofi'], fit: 'Five notes, no wrong ones over this minor groove. The home base of rock and blues soloing.', idea: 'bend the 4 up to the 5, and end phrases on the root.' },
  { id: 'majpent', name: 'Major Pentatonic', iv: [0, 2, 4, 7, 9], minor: false, prog: [[0, ''], [0, ''], [5, ''], [0, ''], [7, ''], [5, ''], [0, ''], [7, '']], styles: ['country', 'rock', 'reggae'], fit: 'The sweet, open sound of country and southern rock over major chords.', idea: 'slide from the 2 into the 3, and repeat a short phrase over each chord.' },
  { id: 'blues', name: 'Blues Scale', iv: [0, 3, 5, 6, 7, 10], minor: true, prog: BLUES12('7'), styles: ['shuffle', 'rock', 'funk'], fit: 'Minor pentatonic plus the ♭5 "blue note": the sound of the 12-bar blues.', idea: 'pass through the ♭5 quickly, never sit on it, and leave space between phrases.' },
  { id: 'majblues', name: 'Major Blues Scale', iv: [0, 2, 3, 4, 7, 9], minor: false, prog: BLUES12('7'), styles: ['shuffle', 'country', 'lofi'], fit: 'Major pentatonic plus the ♭3: the bright, swinging side of the blues.', idea: 'hammer the ♭3 onto the 3, it is the classic blues "curl".' },
  { id: 'mixpent', name: 'Mixed Pentatonics', iv: [0, 2, 3, 4, 5, 7, 9, 10], minor: false, prog: BLUES12('7'), styles: ['shuffle', 'rock', 'funk'], fit: 'Major and minor pentatonic together: how Clapton, B.B. King and SRV move through a blues.', idea: 'play major pentatonic over the I chord and minor pentatonic over the IV.' },
  { id: 'aeolian', name: 'Natural Minor (Aeolian)', iv: [0, 2, 3, 5, 7, 8, 10], minor: true, prog: [[0, 'm'], [8, ''], [3, ''], [10, '']], styles: ['ballad', 'rock', 'metal'], fit: 'The full minor scale: its ♭6 gives the dark, singing sound of rock ballads.', idea: 'land on the ♭6 over the ♭VI chord, then resolve down to the 5.' },
  { id: 'dorian', name: 'Dorian', iv: [0, 2, 3, 5, 7, 9, 10], minor: true, prog: [[0, 'm7'], [5, '7'], [0, 'm7'], [5, '7']], styles: ['funk', 'lofi', 'bossa'], fit: 'Minor with a bright natural 6: the Santana, funk and jazz minor sound.', idea: 'lean on the 6 when the IV7 chord plays, it is that chord\'s 3rd.' },
  { id: 'phrygian', name: 'Phrygian', iv: [0, 1, 3, 5, 7, 8, 10], minor: true, prog: [[0, 'm'], [1, ''], [0, 'm'], [1, '']], styles: ['metal', 'rock', 'rumba'], fit: 'Minor with a ♭2: tense, Spanish and metal at once.', idea: 'slide between the ♭2 and the root, and use the ♭2 over the ♭II chord.' },
  { id: 'phrygdom', name: 'Phrygian Dominant', iv: [0, 1, 4, 5, 7, 8, 10], minor: false, prog: [[5, 'm'], [3, ''], [1, ''], [0, '']], styles: ['rumba', 'bolero', 'western'], fit: 'The flamenco scale: played from the V chord of the Andalusian cadence, its major 3rd and ♭2 are pure Spain.', idea: 'end every phrase on the root as the V chord arrives, using the ♭2 to fall onto it.' },
  { id: 'harmmin', name: 'Harmonic Minor', iv: [0, 2, 3, 5, 7, 8, 11], minor: true, prog: [[0, 'm'], [5, 'm'], [7, '7'], [0, 'm']], styles: ['tango', 'metal', 'bolero'], fit: 'Minor with a raised 7th, which pulls hard to the root over the V7 chord.', idea: 'play the 7 over the V7 chord and resolve it up to the root.' },
  { id: 'melmin', name: 'Melodic Minor', iv: [0, 2, 3, 5, 7, 9, 11], minor: true, prog: [[0, 'm6'], [0, 'm6'], [5, '7'], [5, '7']], styles: ['bossa', 'lofi', 'tango'], fit: 'Minor with a major 6 and 7: the smooth jazz-minor colour over m6 chords.', idea: 'climb the 6 and 7 into the root, then come down with the natural minor notes.' },
  { id: 'major', name: 'Major (Ionian)', iv: [0, 2, 4, 5, 7, 9, 11], minor: false, prog: [[0, ''], [7, ''], [9, 'm'], [5, '']], styles: ['ballad', 'country', 'reggae'], fit: 'The do-re-mi scale over the most common pop progression, I–V–vi–IV.', idea: 'sing a melody first, then play it; target the 3 of each chord.' },
  { id: 'lydian', name: 'Lydian', iv: [0, 2, 4, 6, 7, 9, 11], minor: false, prog: [[0, 'maj7'], [2, ''], [0, 'maj7'], [2, '']], styles: ['lofi', 'ballad', 'bossa'], fit: 'Major with a ♯4: dreamy, floating, film-score major.', idea: 'hold the ♯4 over the II chord and let it ring.', deg: { 6: '♯4' } },
  { id: 'mixo', name: 'Mixolydian', iv: [0, 2, 4, 5, 7, 9, 10], minor: false, prog: [[0, ''], [10, ''], [5, ''], [0, '']], styles: ['rock', 'funk', 'country'], fit: 'Major with a ♭7: classic rock riffs and jam bands live here.', idea: 'mix the ♭7 and the 3 in a phrase: they outline the dominant sound.' },
  { id: 'arp', name: 'Chord-Tone Arpeggios', iv: [0, 2, 4, 5, 7, 9, 11], minor: false, prog: [[2, 'm7'], [7, '7'], [0, 'maj7'], [0, 'maj7']], styles: ['bossa', 'lofi', 'ballad'], fit: 'Over the jazz ii–V–I, the notes of each chord (ringed on the neck) are the strongest notes to play.', idea: 'play only the ringed chord tones for a chorus, then connect them with scale steps.' },
  { id: 'andaeol', name: 'Natural Minor over the Andalusian Cadence', iv: [0, 2, 3, 5, 7, 8, 10], minor: true, prog: [[0, 'm'], [10, ''], [8, ''], [7, '']], styles: ['rumba', 'metal', 'bolero'], fit: 'The minor scale fits i, VII and VI. Over the V chord raise the ♭7 to a 7 (harmonic minor).', idea: 'on the V chord play the raised 7th, a half step below the root, then resolve.' },
];
const LESSON_KEYS = [9, 4, 7, 2, 0, 5, 11, 10, 3, 6, 1, 8];

export const CATALOG = [];
for (let i = 0; i < 500; i++) {
  const st = i % 10, va = Math.floor(i / 10) % 10, k = Math.floor(i / 100);
  const pc = MINOR_KEYS[(k * 5 + st * 7 + va * 3) % 12], band = BANDS[AND_STYLES[st]];
  const bpm = band.bpm[0] + ((i * 7) % (band.bpm[1] - band.bpm[0] + 1));
  const key = pretty(nm(pc, '', minorSharps(pc)));
  const title = `${PLACES[i % 20]} ${WORDS[(i * 7 + Math.floor(i / 20)) % 25]}`;
  CATALOG.push({ type: 'and', n: i + 1, id: 'and' + (i + 1), pc, st: AND_STYLES[st], va, bpm, b: (i + va) % B_PROGS.length, title,
    sub: `${band.name} · ${key} minor · ${AND_VARIANTS[va].name}`, search: `andalusian ${title} ${band.name} ${key} minor ${AND_VARIANTS[va].name}`.toLowerCase() });
}
for (let i = 0; i < 500; i++) {
  const sc = SCALES[i % SCALES.length], j = Math.floor(i / SCALES.length);
  const pc = LESSON_KEYS[(j * 7) % 12], pos = (j % 5) + 1, style = sc.styles[j % sc.styles.length], band = BANDS[style];
  const bpm = band.bpm[0] + ((i * 5) % (band.bpm[1] - band.bpm[0] + 1));
  const sharps = sc.minor ? minorSharps(pc) : [7, 2, 9, 4, 11, 6].includes(pc);
  const key = pretty(nm(pc, '', sharps));
  CATALOG.push({ type: 'lesson', n: i + 1, id: 'les' + (i + 1), pc, sc: sc.id, pos, st: style, bpm, sharps,
    title: `${key} ${sc.name}, position ${pos}`, sub: `Scale lesson · ${band.name} backing · ${bpm} BPM`,
    search: `lesson ${key} ${sc.name} position ${pos} ${band.name}`.toLowerCase() });
}

// ------------------------------------------------------------------ progression catalogs (roman numerals)
const DEGS = { I: 0, II: 2, III: 4, IV: 5, V: 7, VI: 9, VII: 11 };
function roman(tok) {               // 'I7' 'ii7' 'bVI7' '#ivo7' 'iiø' 'IVmaj7' 'vi' 'V9' 'I5'
  const m = /^([b#]?)(VII|VI|V|IV|III|II|I|vii|vi|v|iv|iii|ii|i)(.*)$/.exec(tok);
  const lower = m[2] === m[2].toLowerCase(), base = DEGS[m[2].toUpperCase()] + (m[1] === 'b' ? -1 : m[1] === '#' ? 1 : 0);
  let q = m[3];
  if (q === 'ø') q = 'm7b5'; else if (q === 'o7') q = 'dim7'; else if (q === 'o') q = 'dim';
  else if (lower) q = { '': 'm', '7': 'm7', '6': 'm6', '9': 'm9' }[q] ?? q;
  return [(base + 12) % 12, q];
}
const R = str => str.split('|').map(b => b.trim().split(/\s+/).map(roman));
const PROG_CATS = {
  blues: {
    label: 'Blues', count: 500, scale: { name: 'BLUES', iv: [0, 3, 5, 6, 7, 10] },
    forms: [
      ['Standard 12-bar', 'I7|I7|I7|I7|IV7|IV7|I7|I7|V7|IV7|I7|V7'], ['Quick change', 'I7|IV7|I7|I7|IV7|IV7|I7|I7|V7|IV7|I7|V7'],
      ['Minor blues', 'i7|i7|i7|i7|iv7|iv7|i7|i7|bVI7|V7|i7|V7', true], ['8-bar blues', 'I7|V7|IV7|IV7|I7|V7|I7|V7'],
      ['16-bar blues', 'I7|I7|I7|I7|I7|I7|I7|I7|IV7|IV7|I7|I7|V7|IV7|I7|V7'], ['Jazz blues', 'I7|IV7|I7|v7 I7|IV7|#ivo7|I7|iii7 VI7|ii7|V7|I7 VI7|ii7 V7'],
      ['Ninth-chord blues', 'I9|IV9|I9|I9|IV9|IV9|I9|I9|V9|IV9|I9|V9'], ['Turnaround I–VI–II–V', 'I7|IV7|I7|I7|IV7|IV7|I7|I7|V7|IV7|I7 VI7|II7 V7'],
      ['Gospel minor-iv blues', 'I7|I7|I7|I7|IV7|iv6|I7|I7|V7|IV7|I7|V7'], ['Rock blues (power chords)', 'I5|I5|I5|I5|IV5|IV5|I5|I5|V5|IV5|I5|V5'],
    ],
    styles: [['shuffle'], ['slowblues'], ['rock'], ['funk'], ['swing', [110, 140]], ['lofi'], ['country'], ['ballad'], ['reggae'], ['western']],
  },
  bluegrass: {
    label: 'Bluegrass', count: 500, scale: { name: 'MAJOR PENTATONIC', iv: [0, 2, 4, 7, 9] },
    forms: [
      ['Standard I–IV–V', 'I|I|IV|IV|I|I|V|V|I|I|IV|IV|I|V|I|I'], ['Two-chord breakdown', 'I|I|I|I|V|V|V|V|I|I|I|I|V|V|I|I'],
      ['Salty Dog ragtime', 'I|I|VI7|VI7|II7|II7|V7|V7|I|I|VI7|VI7|II7|V7|I|I'], ['Foggy Mountain minor turn', 'I|I|I|I|vi|vi|vi|vi|I|I|V|V|I|V|I|I'],
      ['Mixolydian fiddle tune', 'I|I|I|bVII|I|I|V|I|I|I|I|bVII|I|V|I|I'], ['Gospel I–IV–I–V', 'I|I|IV|I|I|I|V|V|I|I|IV|I|I|V|I|I'],
      ['Fiddle tune A-part', 'I|I|V|V|I|IV|I|V|I|I|V|V|I|IV|V|I'], ['Relative-minor chorus', 'vi|vi|V|V|IV|IV|I|I|vi|vi|V|V|IV|V|I|I'],
      ['Two-step I–V', 'I|I|V|V|V|V|I|I|I|I|V|V|V|V|I|I'], ['Rag circle I–III7–VI7–II7–V7', 'I|I|III7|III7|VI7|VI7|II7|V7|I|I|III7|III7|VI7|II7 V7|I|I'],
    ],
    styles: [['bluegrass'], ['bluegrass', [150, 176]], ['bgslow'], ['newgrass'], ['country'], ['bluegrass', [104, 124]], ['bgslow', [72, 88]], ['newgrass', [130, 150]], ['country', [96, 108]], ['swing', [130, 160]]],
  },
  jazz: {
    label: 'Jazz', count: 500, scale: { name: 'MAJOR (IONIAN)', iv: [0, 2, 4, 5, 7, 9, 11] },
    forms: [
      ['Major ii–V–I', 'ii7|V7|Imaj7|Imaj7|ii7|V7|Imaj7|Imaj7'], ['Minor ii–V–i', 'iiø|V7|i6|i6|iiø|V7|i6|i6', true],
      ['I–vi–ii–V turnaround', 'Imaj7|vi7|ii7|V7|Imaj7|vi7|ii7|V7'], ['Rhythm-changes A section', 'I6 VI7|ii7 V7|I6 VI7|ii7 V7|I6 I7|IV7 iv6|ii7 V7|I6 I6'],
      ['Autumn cycle', 'ii7|V7|Imaj7|IVmaj7|viiø|III7|vi7|vi7'], ['Jazz blues', 'I7|IV7|I7|v7 I7|IV7|#ivo7|I7|iii7 VI7|ii7|V7|I7 VI7|ii7 V7'],
      ['Modal vamp (Dorian)', 'i7|i7|i7|i7|bii7|bii7|i7|i7', true], ['Tritone substitution', 'ii7|bII7|Imaj7|Imaj7|ii7|bII7|Imaj7|Imaj7'],
      ['Backdoor ii–V', 'iv7|bVII7|Imaj7|Imaj7|iv7|bVII7|Imaj7|Imaj7'], ['Swing standard A (I–II7–ii–V)', 'Imaj7|Imaj7|II7|II7|ii7|V7|Imaj7|V7'],
    ],
    styles: [['swing'], ['swing', [170, 210]], ['bossa'], ['ballad', [60, 72]], ['lofi'], ['funk'], ['shuffle'], ['swing', [96, 116]], ['bossa', [140, 156]], ['lofi', [70, 80]]],
  },
};
const MAJ_KEYS = [7, 2, 9, 0, 5, 10, 4, 3, 11, 8, 6, 1];
for (const [cat, C] of Object.entries(PROG_CATS)) {
  for (let i = 0; i < C.count; i++) {
    const st = i % 10, fo = Math.floor(i / 10) % 10, k = Math.floor(i / 100) * (cat === 'bluegrass' ? 1 : 1);
    const kk = cat === 'bluegrass' ? Math.floor(i / 100) : k;
    const [fname, fstr, minor] = C.forms[fo], [bandId, br] = C.styles[st], band = BANDS[bandId];
    const pc = (minor ? MINOR_KEYS : MAJ_KEYS)[(kk * 5 + st * 7 + fo * 3) % 12];
    const sharps = minor ? minorSharps(pc) : [7, 2, 9, 4, 11, 6].includes(pc);
    const rng2 = br || band.bpm, bpm = rng2[0] + ((i * 7) % (rng2[1] - rng2[0] + 1));
    const key = pretty(nm(pc, '', sharps));
    CATALOG.push({ type: 'prog', cat, n: i + 1, id: cat + (i + 1), pc, st: bandId, fo, bpm, sharps, minor: !!minor,
      title: `${C.label} ${String(i + 1).padStart(3, '0')}: ${fname} in ${key}${minor ? ' minor' : ''}`, sub: `${band.name} · ${bpm} BPM`,
      search: `${cat} ${fname} ${key} ${band.name}`.toLowerCase() });
  }
}

// ------------------------------------------------------------------ interval and chord lessons
export const INTERVALS = [
  [1, 'Minor 2nd', 'm2', 'the "Jaws" theme'], [2, 'Major 2nd', 'M2', '"Happy Birthday"'], [3, 'Minor 3rd', 'm3', '"Greensleeves"'], [4, 'Major 3rd', 'M3', '"When the Saints Go Marching In"'],
  [5, 'Perfect 4th', 'P4', '"Here Comes the Bride"'], [6, 'Tritone', 'TT', '"The Simpsons" theme'], [7, 'Perfect 5th', 'P5', 'the "Star Wars" theme'], [8, 'Minor 6th', 'm6', 'the "Love Story" theme'],
  [9, 'Major 6th', 'M6', '"My Bonnie Lies Over the Ocean"'], [10, 'Minor 7th', 'm7', 'the original "Star Trek" theme'], [11, 'Major 7th', 'M7', '"Take On Me" (chorus leap)'], [12, 'Octave', 'P8', '"Somewhere Over the Rainbow"'],
];
const STRING_SETS = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5]];
const SET_NAMES = ['6–5', '5–4', '4–3', '3–2', '2–1'];
for (let i = 0; i < 500; i++) {
  const iv = INTERVALS[i % 12], j = Math.floor(i / 12), pc = LESSON_KEYS[(j * 7) % 12], ss = j % 5;
  const style = ['lofi', 'ballad', 'bossa', 'rock', 'country'][j % 5], band = BANDS[style];
  const sharps = [7, 2, 9, 4, 11, 6].includes(pc), key = pretty(nm(pc, '', sharps));
  const bpm = band.bpm[0] + ((i * 3) % (band.bpm[1] - band.bpm[0] + 1));
  CATALOG.push({ type: 'interval', n: i + 1, id: 'int' + (i + 1), pc, iv: iv[0], ss, st: style, bpm, sharps,
    title: `${iv[1]} (${iv[2]}) from ${key}, strings ${SET_NAMES[ss]}`, sub: `Interval lesson · ${band.name} backing`, search: `interval ${iv[1]} ${iv[2]} ${key} strings ${SET_NAMES[ss]} ${band.name}`.toLowerCase() });
}
export const CHORD_TYPES = [
  ['', 'Major', 'IV', 'the happy, stable triad: 1 3 5.'], ['m', 'Minor', 'iv', 'flatten the 3rd for a sad, dark triad: 1 ♭3 5.'], ['7', 'Dominant 7th', 'IV7', 'the blues chord: a major triad plus ♭7 that wants to move.'],
  ['m7', 'Minor 7th', 'iv7', 'soft and soulful: minor triad plus ♭7.'], ['maj7', 'Major 7th', 'IVmaj7', 'dreamy and jazzy: major triad plus the major 7th.'], ['sus2', 'Suspended 2nd', 'I', 'open and airy: the 3rd is replaced by the 2nd.'],
  ['sus4', 'Suspended 4th', 'I', 'tension that resolves: the 4th wants to fall to the 3rd.'], ['6', 'Major 6th', 'IV6', 'vintage swing colour: major triad plus 6.'], ['m6', 'Minor 6th', 'V7', 'film-noir minor: minor triad plus a major 6.'],
  ['9', 'Dominant 9th', 'IV9', 'funk and R&B: dominant 7th plus the 9.'], ['add9', 'Add 9', 'IVadd9', 'pop sparkle: major triad plus 9, no 7th.'], ['dim7', 'Diminished 7th', 'bII', 'stacked minor 3rds that slide up a half step.'],
  ['m7b5', 'Half-diminished (m7♭5)', 'V7', 'the ii chord of a minor ii–V–i.'], ['aug', 'Augmented', 'IV', 'a raised 5th that pushes onward.'], ['7sus4', 'Dominant 7sus4', 'I7', 'a suspended dominant that resolves to the 7th chord.'],
  ['maj9', 'Major 9th', 'IVmaj7', 'lush ballad major: maj7 plus 9.'], ['m9', 'Minor 9th', 'iv7', 'smooth neo-soul minor: m7 plus 9.'],
];
for (let i = 0; i < 500; i++) {
  const ct = CHORD_TYPES[i % 17], j = Math.floor(i / 17), pc = LESSON_KEYS[(j * 7) % 12], v = Math.floor(j / 12);
  const style = ['ballad', 'lofi', 'bossa', 'rock', 'country', 'funk'][j % 6], band = BANDS[style];
  const minor = ct[0].startsWith('m') && !ct[0].startsWith('maj');
  const sharps = minor ? minorSharps(pc) : [7, 2, 9, 4, 11, 6].includes(pc), key = pretty(nm(pc, '', sharps));
  const bpm = band.bpm[0] + ((i * 3) % (band.bpm[1] - band.bpm[0] + 1));
  CATALOG.push({ type: 'chord', n: i + 1, id: 'chd' + (i + 1), pc, q: ct[0], v, st: style, bpm, sharps,
    title: `${key}${ct[0]} (${ct[1]}), voicing ${v + 1}`, sub: `Chord lesson · ${band.name} backing`, search: `chord ${key}${ct[0]} ${ct[1]} voicing ${v + 1} ${band.name}`.toLowerCase() });
}

// ------------------------------------------------------------------ positions on the neck
export function scalePosition(rootPc, iv, p) {
  const set = new Set(iv.map(i => (rootPc + i) % 12));
  const r0 = (rootPc - 4 + 12) % 12, fl = [];
  for (let f = r0; fl.length < iv.length; f++) if (set.has((40 + f) % 12)) fl.push(f);
  let lo = fl[(p - 1) % fl.length]; if (lo > 12) lo -= 12;
  const hi = lo + (iv.length <= 6 ? 3 : 4), notes = [];
  for (let s = 0; s < 6; s++) for (let f = lo; f <= hi; f++) if (set.has((TUN[s] + f) % 12)) notes.push({ s, f, m: TUN[s] + f, deg: ((TUN[s] + f - rootPc) % 12 + 12) % 12 });
  return { lo, hi, notes };
}

// ------------------------------------------------------------------ note generation
let VOICE = {};
function guitarNotes(name, shapesFor) { const l = shapesFor(name); const sh = l[(VOICE[name] || 0) % Math.max(1, l.length)]; if (!sh) return null; return sh.f.map((f, s) => f >= 0 ? { s, f, m: TUN[s] + f } : null).filter(Boolean); }
function powerNotes(pc) { let f = (pc - 4 + 12) % 12, s = 0; if (f > 7) { f = (pc - 9 + 12) % 12; s = 1; } return [{ s, f, m: TUN[s] + f }, { s: s + 1, f: f + 2, m: TUN[s + 1] + f + 2 }, { s: s + 2, f: f + 2, m: TUN[s + 2] + f + 2 }]; }
function pianoRH(name) { const { pc, q } = parse(name); return CT[q].map(i => { let m = 48 + ((pc + i) % 12); while (m < 57) m += 12; return m; }).sort((a, b) => a - b); }
function bassNote(name, deg) {
  const { pc, q } = parse(name), t = CT[q];
  const iv = { R: 0, '3': t.find(x => x === 3 || x === 4) ?? (t.includes(5) ? 5 : 7), '5': t.includes(7) ? 7 : t.includes(6) ? 6 : 7, '6': 9, '8': 12, b7: 10 }[deg] ?? 0;
  let m = 28 + ((pc - 4 + 12) % 12) + iv; if (m > 50) m -= 12;
  let best = null;
  for (let s = 3; s >= 0; s--) { const f = m - BTUN[s]; if (f >= 0 && f <= 5) { best = { s, f }; break; } }
  if (!best) for (let s = 0; s < 4; s++) { const f = m - BTUN[s]; if (f >= 0 && (!best || f < best.f)) best = { s, f }; }
  return { m, ...best };
}

function generate({ title, artist, fileName, bpm, band, sections, keyInfo, key, lesson, seed, shapesFor }) {
  const R = rng(seed), nb = 4, notes = [];
  const sw = b => { const fl = Math.floor(b), fr = b - fl; return band.swing && Math.abs(fr - .5) < 1e-6 ? fl + band.swing : b; };
  const tk = (bar, b) => Math.round((bar * nb + sw(b)) * PPQ);
  const add = (bar, b, dur, ch, m, vel, s, f) => notes.push({ tick: tk(bar, b), dur: Math.max(20, Math.round(dur * PPQ)), ch, m, vel: Math.min(1, Math.max(.05, vel * (1 + (R() - .5) * .12))), s, f });
  const chordsOut = [], secOut = [];
  let bar = 0;
  for (const sec of sections) {
    secOut.push({ name: sec.name, bar });
    sec.bars.forEach((names, bi) => {
      chordsOut.push(names);
      const at = b => names[Math.min(names.length - 1, Math.floor(b * names.length / nb))];
      const final = sec.final;
      // comp
      const c = band.comp;
      const hits = final ? [[0, 3.8, .85]] : c.hits;
      if (c.type === 'arp' && !final) {
        for (let k = 0; k < 8; k++) { const ch = at(k / 2), g = guitarNotes(ch, shapesFor) || []; if (!g.length) continue; const order = [0, 2, 3, 4, g.length - 1, 4, 3, 2].map(x => Math.min(x, g.length - 1)); const n = g[order[k]]; add(bar, k / 2, 1, 0, n.m, k ? .55 : .75, n.s, n.f); }
      } else if (c.type === 'pianoArp' && !final) {
        for (let k = 0; k < 8; k++) { const ch = at(k / 2), rh = pianoRH(ch); add(bar, k / 2, .9, 0, rh[[0, 1, 2, 1, 0, 1, 2, 1][k] % rh.length] + (k === 2 || k === 6 ? 12 : 0), .5, null, null); }
        for (const b of [0, 2]) { const ch = at(b); add(bar, b, 1.9, 0, 36 + parse(ch).pc, .6); }
      } else {
        for (const [b, dur, vel, dir] of hits) {
          const ch = at(b);
          if (c.type === 'power') { for (const n of powerNotes(parse(ch).pc)) add(bar, b, dur, 0, n.m, vel, n.s, n.f); continue; }
          if (c.type === 'piano') { for (const m of pianoRH(ch)) add(bar, b, dur, 0, m, vel); add(bar, b, dur, 0, 36 + parse(ch).pc, vel * .85); continue; }
          let g = guitarNotes(ch, shapesFor) || powerNotes(parse(ch).pc);
          if (c.type === 'skank') g = g.slice(-3);
          if (dir === 'u') g = g.slice(-4).reverse();
          g.forEach((n, j) => notes.push({ tick: tk(bar, b) + j * 14, dur: Math.round(dur * PPQ), ch: 0, m: n.m, vel: vel * (.9 + R() * .15), s: n.s, f: n.f }));
        }
      }
      // pad
      if (band.pad && band.pad.type === 'roll' && !sec.sparse) { for (let k = 0; k < 8; k++) { const rh = pianoRH(at(k / 2)), pat = [0, 1, 2, 0, 1, 2, 0, 1]; add(bar, k / 2, .45, 2, rh[pat[k] % rh.length] + 12, k % 3 ? .5 : .7); } }
      else if (band.pad && !sec.sparse) names.forEach((ch, j) => { const b = j * nb / names.length; for (const m of pianoRH(ch)) add(bar, b, nb / names.length - .05, 2, m - 12 + 12, .32); });
      // bass
      if (!sec.sparse) {
        const bh = final ? [[0, 3.8, 'R', .85]] : band.bass.hits;
        for (const [b, dur, deg, vel] of bh) { const n = bassNote(at(b), deg); add(bar, b, dur, 1, n.m, vel, n.s, n.f); }
      }
      // drums
      if (!sec.sparse && band.drums.length) {
        if (final) { add(bar, 0, 2, 9, 49, .75); add(bar, 0, .5, 9, 36, .85); }
        else { for (const [b, m, vel] of band.drums) add(bar, b, .25, 9, m, vel); if (bi === 0 && sec.crash) add(bar, 0, 1, 9, 49, .55); }
      }
      // lesson demo (channel 3)
      if (lesson && sec.demo) {
        const P = lesson.position || { notes: [] }, cur = at(0), tones = CT[parse(cur).q].map(i => (parse(cur).pc + i) % 12);
        const pick = pcs => { const c2 = P.notes.filter(n => pcs.includes(n.m % 12)); return c2[Math.floor(c2.length / 2)] || P.notes[0]; };
        if (sec.demo === 'pairs' || sec.demo === 'harm') {
          const pr = lesson.pairs[bi % lesson.pairs.length];
          if (sec.demo === 'pairs') { add(bar, 0, .9, 3, pr[0].m, .85, pr[0].s, pr[0].f); add(bar, 1, .9, 3, pr[1].m, .85, pr[1].s, pr[1].f); add(bar, 2, .9, 3, pr[1].m, .75, pr[1].s, pr[1].f); add(bar, 3, .9, 3, pr[0].m, .75, pr[0].s, pr[0].f); }
          else { for (const n of pr) add(bar, 0, 1.8, 3, n.m, .8, n.s, n.f); for (const n of pr) add(bar, 2, 1.8, 3, n.m, .75, n.s, n.f); }
        } else if (sec.demo === 'arpch' || sec.demo === 'strum') {
          const vn = lesson.voicingNotes;
          if (sec.demo === 'arpch') vn.forEach((n, j) => j < 8 && add(bar, j / 2, 4 - j / 2, 3, n.m, .8, n.s, n.f));
          else for (const b of [0, 1, 2, 3]) vn.forEach((n, j) => notes.push({ tick: tk(bar, b) + j * 16, dur: Math.round(.8 * PPQ), ch: 3, m: n.m, vel: .7, s: n.s, f: n.f }));
        } else if (sec.demo === 'scale') {
          const k0 = bi * 8;
          for (let k = 0; k < 8; k++) { const n = lesson.run[k0 + k]; if (n) add(bar, k / 2, .45, 3, n.m, .8, n.s, n.f); }
          if (k0 >= lesson.run.length) { const n = pick([tones[0]]); add(bar, 0, 1.9, 3, n.m, .85, n.s, n.f); }
        } else {
          const n1 = pick([tones[0]]), n2 = pick([tones[1]]), n3 = pick([tones[2] ?? tones[0]]);
          add(bar, 0, 1.4, 3, n1.m, .85, n1.s, n1.f); add(bar, 1.5, .45, 3, n3.m, .7, n3.s, n3.f); add(bar, 2, 1.8, 3, n2.m, .8, n2.s, n2.f);
        }
      }
      bar++;
    });
  }
  notes.sort((a, b) => a.tick - b.tick);
  const channels = [{ ch: 0, prog: band.comp.prog, vol: band.comp.vol, rev: band.rev }, { ch: 1, prog: band.bass.prog, vol: band.bass.vol, rev: Math.round(band.rev * .4) }];
  if (band.pad) channels.push({ ch: 2, prog: band.pad.prog, vol: band.pad.vol, rev: band.rev + 15 });
  if (band.drums.length) channels.push({ ch: 9, prog: 0, vol: 100, rev: Math.round(band.rev * .6) });
  const compKind = ['guitar', 'arp', 'skank', 'power'].includes(band.comp.type) ? 'guitar' : 'keys';
  const compName = { 24: 'Nylon Guitar', 25: 'Steel Guitar', 26: 'Jazz Guitar', 27: 'Clean Guitar', 29: 'Overdrive Guitar', 30: 'Distortion Guitar', 0: 'Piano', 4: 'Electric Piano', 23: 'Bandoneon' }[band.comp.prog] || 'Rhythm';
  const tracks = [{ ch: 0, name: compName, kind: compKind, tuning: compKind === 'guitar' ? TUN : null }, { ch: 1, name: band.bass.prog === 32 ? 'Upright Bass' : 'Bass', kind: 'bass', tuning: BTUN }];
  if (band.pad) tracks.push({ ch: 2, name: { 48: 'Strings', 52: 'Choir', 16: 'Organ', 4: 'Electric Piano', 105: 'Banjo', 110: 'Fiddle' }[band.pad.prog] || 'Pad', kind: 'keys', tuning: null });
  if (band.drums.length) tracks.push({ ch: 9, name: band.comp.prog === 24 && band.drums.some(d => d[1] === 39) ? 'Palmas & Cajón' : 'Drums', kind: 'drums', tuning: null });
  if (lesson) { channels.push({ ch: 3, prog: lesson.demoProg || 26, vol: 118, rev: 35 }); tracks.unshift({ ch: 3, name: lesson.demoName || 'Scale Demo', kind: 'guitar', tuning: TUN, isDemo: true }); }
  return { title, artist, fileName, bpm, nb, chords: chordsOut, sections: secOut, notes, channels, tracks, keyInfo, key, lesson };
}

const expand = (bars, pc, sharps) => bars.map(b => b.map(([iv, q]) => nm(pc + iv, q, sharps)));

export function makeSong(e, shapesFor) {
  if (e.type === 'and') {
    const band = BANDS[e.st], sharps = minorSharps(e.pc), cad = expand(AND_VARIANTS[e.va].bars, e.pc, sharps), Bp = expand(B_PROGS[e.b], e.pc, sharps);
    const barSec = 4 * 60 / e.bpm, L = cad.length;
    const pairs = Math.max(2, Math.min(6, Math.round((185 / barSec - L - L - 1) / (2 * L + 8))));
    const secs = [{ name: 'INTRO', bars: cad, sparse: true }];
    for (let p = 0; p < pairs; p++) {
      secs.push({ name: p === Math.floor(pairs / 2) && pairs > 2 ? 'SOLO' : 'VERSE', bars: [...cad, ...cad], crash: true });
      secs.push({ name: 'CHORUS', bars: [...Bp, ...Bp], crash: true });
    }
    secs.push({ name: 'OUTRO', bars: cad, crash: true }, { name: 'END', bars: [[nm(e.pc, 'm', sharps)]], final: true });
    const d = sharps ? SH : FLT, k = pretty(d[e.pc]);
    const hm = [0, 2, 3, 5, 7, 8, 11].map(i => pretty(d[(e.pc + i) % 12])).join('  ');
    return generate({ title: e.title, artist: e.sub, fileName: `Andalusian ${String(e.n).padStart(3, '0')} - ${e.title}.gen`, bpm: e.bpm, band, sections: secs,
      keyInfo: { label: `${k} MINOR · ANDALUSIAN`, scale: hm, sharps }, key: { pc: e.pc, minor: true }, seed: 1000 + e.n, shapesFor });
  }
  if (e.type === 'prog') {
    const C = PROG_CATS[e.cat], [fname, fstr] = C.forms[e.fo], band = { ...BANDS[e.st] };
    const form = expand(R(fstr), e.pc, e.sharps), barSec = 4 * 60 / e.bpm;
    const choruses = Math.max(2, Math.min(16, Math.round((185 / barSec - 5) / form.length)));
    const secs = [{ name: 'INTRO', bars: form.slice(-4), sparse: true }];
    for (let c = 0; c < choruses; c++) secs.push({ name: `CHORUS ${c + 1}`, bars: form, crash: true });
    secs.push({ name: 'END', bars: [[form[0][0]]], final: true });
    const d = e.sharps ? SH : FLT, k = pretty(d[e.pc]);
    const siv = e.minor ? [0, 2, 3, 5, 7, 8, 10] : C.scale.iv, sname = e.minor ? 'MINOR' : C.scale.name;
    return generate({ title: e.title, artist: `${C.label} progression · ${fname} · ${band.name}`, fileName: `${C.label} ${String(e.n).padStart(3, '0')} - ${fname} in ${k}${e.minor ? ' minor' : ''}.gen`, bpm: e.bpm, band, sections: secs,
      keyInfo: { label: `${k} ${sname}`, scale: siv.map(i => pretty(d[(e.pc + i) % 12])).join('  '), sharps: e.sharps }, key: { pc: e.pc, minor: e.minor }, seed: 9000 + e.n * 3 + e.cat.length, shapesFor });
  }
  if (e.type === 'interval') {
    const I = INTERVALS.find(x => x[0] === e.iv), band = BANDS[e.st], d = e.sharps ? SH : FLT, k = pretty(d[e.pc]);
    const [s0, s1] = STRING_SETS[e.ss];
    let r = ((e.pc - TUN[s0]) % 12 + 12) % 12; if (r < 2) r += 12;
    let f2 = TUN[s0] + r + e.iv - TUN[s1], s2 = s1;
    if (f2 < 0 || r - f2 > 3) { s2 = s0; f2 = r + e.iv; }
    if (f2 - r > 4 && s1 + 1 < 6) { const s3 = s1 + 1, f3 = TUN[s0] + r + e.iv - TUN[s3]; if (f3 >= 0 && Math.abs(f3 - r) <= 3) { s2 = s3; f2 = f3; } }
    if (f2 > 17) { r -= 12; f2 -= 12; if (r < 0) { r += 12; f2 += 12; } }
    const a = { s: s0, f: r, m: TUN[s0] + r, deg: 0 }, b = { s: s2, f: f2, m: TUN[s2] + f2, deg: e.iv % 12 };
    const lo = Math.max(0, Math.min(a.f, b.f) - 1), hi = Math.max(a.f, b.f) + 1;
    const pairs = [[a, b]];
    // the same interval from the octave root on another string set, for variety
    for (const [t0, t1] of STRING_SETS) { if (t0 === s0) continue; let rr = ((e.pc - TUN[t0]) % 12 + 12) % 12; if (rr < 1) rr += 12; const ff = TUN[t0] + rr + e.iv - TUN[t1]; if (ff >= 0 && ff <= 17 && Math.abs(ff - rr) <= 4) pairs.push([{ s: t0, f: rr, m: TUN[t0] + rr }, { s: t1, f: ff, m: TUN[t1] + ff }]); }
    const vamp = expand(R('I|I|IV|I|I|I|V|I'.replace(/I/g, 'I')), e.pc, e.sharps);
    const barSec = 4 * 60 / e.bpm, ch = Math.max(4, Math.min(12, Math.round(180 / (vamp.length * barSec))));
    const secs = [];
    for (let c = 0; c < ch; c++) secs.push({ name: c === 0 ? 'CHORUS 1 · LISTEN (MELODIC)' : c === 1 ? 'CHORUS 2 · LISTEN (HARMONIC)' : `CHORUS ${c + 1} · YOUR TURN`, bars: vamp, crash: c > 0, demo: c === 0 ? 'pairs' : c === 1 ? 'harm' : null });
    secs.push({ name: 'END', bars: [[vamp[0][0]]], final: true });
    const iname = `${I[1]} (${I[2]})`;
    const lesson = { kind: 'interval', scaleName: iname, root: k, rootPc: e.pc, iv: [0, e.iv % 12], pos: SET_NAMES[e.ss], position: { lo, hi, notes: [a, b] }, pairs, barsPerChorus: vamp.length,
      degText: `1 → ${I[2]} · ${e.iv} semitone${e.iv > 1 ? 's' : ''}`, notesText: `${k} → ${pretty(d[(e.pc + e.iv) % 12])}`, degName: { 0: 'R', [e.iv % 12]: I[2] },
      posLabel: `STRINGS ${SET_NAMES[e.ss]} · FRETS ${a.f} AND ${b.f}`, backing: `${band.name} drone on ${k}`, fit: `Hear it: ${I[3]} starts with this interval.`, demoName: 'Interval Demo', demoProg: 26,
      steps: [`Chorus 1 · Listen: root, then the ${I[1].toLowerCase()} above it, one note at a time. Sing it back.`, 'Chorus 2 · Listen: both notes together, as a two-note chord. Play along.',
        `Chorus 3 on · Your turn: find the same shape from every ringed root on the neck, then from the other string pairs.`] };
    return generate({ title: e.title, artist: e.sub, fileName: `Interval ${String(e.n).padStart(3, '0')} - ${I[1]} from ${k} strings ${SET_NAMES[e.ss]}.gen`, bpm: e.bpm, band, sections: secs,
      keyInfo: { label: `${k} → ${iname.toUpperCase()}`, scale: lesson.notesText, sharps: e.sharps }, key: { pc: e.pc, minor: false }, lesson, seed: 13000 + e.n, shapesFor });
  }
  if (e.type === 'chord') {
    const T = CHORD_TYPES.find(x => x[0] === e.q), band = BANDS[e.st], d = e.sharps ? SH : FLT, k = pretty(d[e.pc]);
    const name = nm(e.pc, e.q, e.sharps), list = shapesFor(name), v = list.length ? e.v % list.length : 0;
    VOICE = { [name]: v };
    const sh = list[v], vn = sh ? sh.f.map((f, s) => f >= 0 ? { s, f, m: TUN[s] + f, deg: ((TUN[s] + f - e.pc) % 12 + 12) % 12 } : null).filter(Boolean) : [];
    const partner = expand([[roman(T[2])]], e.pc, e.sharps)[0][0];
    const res = e.q === 'dim7' ? nm(e.pc + 1, '', e.sharps) : e.q === 'm7b5' ? nm(e.pc + 10, 'm', e.sharps) : e.q === 'sus4' || e.q === 'sus2' ? nm(e.pc, '', e.sharps) : e.q === '7sus4' ? nm(e.pc, '7', e.sharps) : partner;
    const form = [[name], [name], [partner], [name], [name], [name], [res], [name]];
    const fr = vn.map(n => n.f).filter(f => f > 0), lo = fr.length ? Math.min(...fr) : 0, hi = fr.length ? Math.max(...fr) : 3;
    const barSec = 4 * 60 / e.bpm, ch = Math.max(4, Math.min(12, Math.round(180 / (form.length * barSec))));
    const secs = [];
    for (let c = 0; c < ch; c++) secs.push({ name: c === 0 ? 'CHORUS 1 · LISTEN (ARPEGGIO)' : c === 1 ? 'CHORUS 2 · LISTEN (STRUM)' : `CHORUS ${c + 1} · YOUR TURN`, bars: form, crash: c > 0, demo: c === 0 ? 'arpch' : c === 1 ? 'strum' : null });
    secs.push({ name: 'END', bars: [[name]], final: true });
    const iv = CT[e.q], DN = { 0: 'R', 1: '♭9', 2: e.q.includes('9') || e.q === 'add9' || e.q === 'sus2' ? (e.q === 'sus2' ? '2' : '9') : '2', 3: '♭3', 4: '3', 5: '4', 6: '♭5', 7: '5', 8: e.q === 'aug' ? '♯5' : '♭6', 9: e.q === 'dim7' ? '°7' : '6', 10: '♭7', 11: '7' };
    const lesson = { kind: 'chord', scaleName: `${pretty(name)} (${T[1]})`, root: k, rootPc: e.pc, iv, pos: v + 1, position: { lo: Math.max(0, lo - (lo ? 0 : 0)), hi: Math.max(hi, lo + 2), notes: vn }, voicingNotes: vn, barsPerChorus: form.length, voicing: v,
      degText: iv.map(i => DN[i]).join('  '), notesText: iv.map(i => pretty(d[(e.pc + i) % 12])).join('  '), degName: Object.fromEntries(iv.map(i => [i, DN[i]])),
      posLabel: `VOICING ${v + 1} OF ${list.length} · ${sh ? sh.f.map(f => f < 0 ? 'x' : f).join(' ') : ''}`, backing: `${band.name}: ${form.slice(0, 4).map(c => pretty(c[0])).join(' – ')}`,
      fit: `${T[1]}: ${T[3]}`, demoName: 'Chord Demo', demoProg: 25,
      steps: ['Chorus 1 · Listen: the voicing is played one string at a time, low to high. Fret the shape and let each note ring.', 'Chorus 2 · Listen: the chord strummed on every beat. Strum along.',
        'Chorus 3 on · Your turn: switch cleanly between the chords; the other spots of each chord tone are ringed on the neck.'] };
    const out = generate({ title: e.title, artist: e.sub, fileName: `Chord ${String(e.n).padStart(3, '0')} - ${k}${e.q} ${T[1]} voicing ${v + 1}.gen`, bpm: e.bpm, band, sections: secs,
      keyInfo: { label: `${pretty(name)} · ${T[1].toUpperCase()}`, scale: lesson.notesText, sharps: e.sharps }, key: { pc: e.pc, minor: e.q.startsWith('m') && !e.q.startsWith('maj') }, lesson, seed: 17000 + e.n, shapesFor });
    VOICE = {}; out.voice = { [name]: v };
    return out;
  }
  const sc = SCALES.find(s => s.id === e.sc), band = BANDS[e.st], sharps = e.sharps, d = sharps ? SH : FLT;
  const prog = expand(sc.prog.map(x => [x]), e.pc, sharps);
  const formBars = prog.length < 8 ? [...prog, ...prog].slice(0, prog.length < 4 ? 8 : prog.length * (prog.length < 8 ? 2 : 1)) : prog;
  const barSec = 4 * 60 / e.bpm, choruses = Math.max(4, Math.min(14, Math.round(200 / (formBars.length * barSec))));
  const position = scalePosition(e.pc, sc.iv, e.pos);
  const asc = [], seen = new Set();
  for (const n of [...position.notes].sort((a, b) => a.m - b.m || a.s - b.s)) if (!seen.has(n.m)) { seen.add(n.m); asc.push(n); }
  const run = [...asc, ...asc.slice(0, -1).reverse()];
  const degName = i => (sc.deg && sc.deg[i]) || DEG[i];
  const k = pretty(d[e.pc]);
  const lesson = { scaleName: sc.name, root: k, rootPc: e.pc, iv: sc.iv, pos: e.pos, position, run, barsPerChorus: formBars.length,
    degText: sc.iv.map(degName).join('  '), notesText: sc.iv.map(i => pretty(d[(e.pc + i) % 12])).join('  '), degName: Object.fromEntries(sc.iv.map(i => [i, degName(i)])),
    backing: `${band.name}: ${formBars.slice(0, 4).map(b => pretty(b[0])).join(' – ')}${formBars.length > 4 ? ' …' : ''}`, fit: sc.fit,
    steps: [`Chorus 1 · Listen: the demo climbs and falls through position ${e.pos} (frets ${position.lo}–${position.hi}). Then play it along.`,
      `Chorus 2 · Target: the demo plays chord tones on each change. Play the ringed notes as each chord arrives.`,
      `Chorus 3 on · Your turn: ${sc.idea}`] };
  const secs = [];
  for (let c = 0; c < choruses; c++) secs.push({ name: c === 0 ? 'CHORUS 1 · LISTEN' : c === 1 ? 'CHORUS 2 · TARGET' : `CHORUS ${c + 1} · YOUR TURN`, bars: formBars, crash: c > 0, demo: c === 0 ? 'scale' : c === 1 ? 'tones' : null });
  secs.push({ name: 'END', bars: [[formBars[0][0]]], final: true });
  return generate({ title: e.title, artist: `Scale lesson · ${band.name} backing`, fileName: `Lesson ${String(e.n).padStart(3, '0')} - ${k} ${sc.name} position ${e.pos}.gen`, bpm: e.bpm, band, sections: secs,
    keyInfo: { label: `${k} ${sc.name.toUpperCase()}`, scale: lesson.notesText, sharps }, key: { pc: e.pc, minor: sc.minor }, lesson, seed: 5000 + e.n, shapesFor });
}
