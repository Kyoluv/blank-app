'use strict';
/* ============ MUSIFY – Klang-Engine & Bedienung ============ */
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const vizBars = $$('.bar');

const SCALES = [
  { name: 'A-Moll', root: 220.00, rs: 9, notes: [0,2,3,5,7,8,10,12] },
  { name: 'C-Dur', root: 261.63, rs: 0, notes: [0,2,4,5,7,9,11,12] },
  { name: 'F-Dur', root: 174.61, rs: 5, notes: [0,2,4,5,7,9,11,12] },
  { name: 'E-Phrygisch', root: 164.81, rs: 4, notes: [0,1,3,5,7,8,10,12] },
  { name: 'D-Moll', root: 146.83, rs: 2, notes: [0,2,3,5,7,8,10,12] },
  { name: 'G-Moll', root: 196.00, rs: 7, notes: [0,2,3,5,7,8,10,12] },
  { name: 'E-Moll', root: 164.81, rs: 4, notes: [0,2,3,5,7,8,10,12] },
  { name: 'C-Moll', root: 130.81, rs: 0, notes: [0,2,3,5,7,8,10,12] },
  { name: 'D-Dur', root: 146.83, rs: 2, notes: [0,2,4,5,7,9,11,12] },
  { name: 'G-Dur', root: 196.00, rs: 7, notes: [0,2,4,5,7,9,11,12] },
  { name: 'B-Dur', root: 233.08, rs: 10, notes: [0,2,4,5,7,9,11,12] },
  { name: 'D-Dorisch', root: 146.83, rs: 2, notes: [0,2,3,5,7,9,10,12] },
  { name: 'G-Mixolydisch', root: 196.00, rs: 7, notes: [0,2,4,5,7,9,10,12] },
  { name: 'F-Lydisch', root: 174.61, rs: 5, notes: [0,2,4,6,7,9,11,12] },
  { name: 'A-Harmonisch-Moll', root: 220.00, rs: 9, notes: [0,2,3,5,7,8,11,12] }
];
const REST = -99, DEG_MIN = -7, DEG_MAX = 14, MAX_NOTES = 32;
const NOTE_NAMES = ['C','C#','D','D#','E','F','F#','G','G#','A','B','H'];
// Akkordfolgen als Stufen der Tonleiter (0 = Grundton)
const CHORDS = [[0,5,3,4],[0,3,4,3],[5,3,0,4],[0,2,3,4],[0,4,5,3],
  [0,6,5,6],[0,2,6,3],[5,6,0,0],[0,5,2,6],[3,4,0,5],
  [0,0,5,5,3,3,4,4],[0,5,3,4,0,5,6,6],[0,2,5,4,0,2,3,4]];
const EXTRA = [5,6,7,8,9,10,11,12];
function fixDeg(sc, d) { return (((d % 7) + 7) % 7 === 6 && sc.notes[2] === 4) ? d - 2 : d; }
function H(seed, a, b) { let h = (seed ^ Math.imul(a + 1, 0x9E3779B1) ^ Math.imul((b || 0) + 7, 0x85EBCA6B)) >>> 0; h = Math.imul(h ^ (h >>> 16), 0x85EBCA6B) >>> 0; h = Math.imul(h ^ (h >>> 13), 0xC2B2AE35) >>> 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

const STYLES = {
  dance:  { name:'Dance-Pop', bpm:122, scales:[0,1,2], progs:[0,1,4], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'.xx..xx..xx..xx.', bassType:'saw', lead:'x..x..x.x..x..x.', leadType:'pluck', stab:'...x..x....x..x.' },
  techno: { name:'Techno', bpm:134, scales:[0,3,4], progs:[0,2,3], swing:0,
    kick:'x...x...x...x...', snare:'................', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'.x.x.x.x.x.x.x.x', bassType:'saw', lead:'x.x..x..x.x..x..', leadType:'square', stab:'................' },
  berlin: { name:'Berlin Club', bpm:132, scales:[3,0,4], progs:[5,0,3], swing:0, sub:1.4, bassMul:1.6, quiet:0.5, dark:0.55,
    kick:'x...x...x...x...', snare:'................', clap:true, hat:'.x.x.x.x.x.x.x.x', open:'..x...x...x...x.',
    bass:'.xxx.xxx.xxx.xxx', bassType:'saw', lead:'x.....x..x......', leadType:'square', stab:'..x.......x...x.' },
  western:{ name:'Western-Techno', bpm:128, scales:[3,4], progs:[2,3], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x..x', clap:true, hat:'..x...x...x...x.', open:'.x...x...x...x..',
    bass:'x.xxx.xxx.xxx.xx', bassType:'saw', lead:'x..x..x...x.x...', leadType:'twang', stab:'................' },
  summer: { name:'Summer House', bpm:124, scales:[1,2], progs:[0,1,4], swing:0.12,
    kick:'x...x...x...x...', snare:'................', clap:true, hat:'..x...x...x...x.', open:'.x.x.x.x.x.x.x.x',
    bass:'x..x..x.x..x..x.', bassType:'saw', lead:'x.x..x.x..x.x...', leadType:'marimba', stab:'..x...x...x...x.' },
  phonk:  { name:'Drift-Phonk', bpm:138, scales:[0,3,4], progs:[0,2,3], swing:0.06,
    kick:'x..x...x..x.x...', snare:'....x.......x...', clap:false, hat:'x.x.xxx.x.x.xxx.', open:'.......x.......x',
    bass:'x..x...x..x.x...', bassType:'808', lead:'x..x..x...x..x..', leadType:'cowbell', stab:'................' },
  tw20:   { name:'20er Charleston', bpm:148, scales:[1,2], progs:[1,0], swing:0.3, lp:4500,
    kick:'x.......x.......', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'................',
    bass:'x...x...x...x...', bassType:'walk', lead:'x..x....x.x.....', leadType:'brass', stab:'..x...x...x...x.' },
  organ:  { name:'Orgel-Trio Soul', bpm:116, scales:[7,5,4], progs:[0,1,4], swing:0.12, lp:6500,
    kick:'x.....x...x..x..', snare:'....x.......x..x', clap:false, hat:'x.xxx.xxx.xxx.xx', open:'..............x.',
    bass:'x..x..x.x..x..x.', bassType:'walk', lead:'x..x.x..x.x..x..', leadType:'square', stab:'..x...x..x..x...' },
  sw30:   { name:'30er Swing', bpm:132, scales:[1,2], progs:[1,0], swing:0.33, lp:5500,
    kick:'x...x...x...x...', snare:'................', clap:false, hat:'..x...x...x...x.', open:'................',
    bass:'x...x...x...x...', bassType:'walk', lead:'x.x..x..x...x...', leadType:'brass', stab:'..x.....x.......' },
  big40:  { name:'40er Big Band', bpm:120, scales:[2,1], progs:[0,1], swing:0.28, lp:6500,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'................',
    bass:'x...x...x...x...', bassType:'walk', lead:'x..x..x.x..x....', leadType:'brass', stab:'..x.....x.....x.' },
  rock50: { name:"50er Rock'n'Roll", bpm:156, scales:[1,2], progs:[0,1], swing:0.2, lp:8000,
    kick:'x.....x.x.....x.', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'................',
    bass:'x.x.x.x.x.x.x.x.', bassType:'walk', lead:'x..x..x.x..x..x.', leadType:'twang', stab:'................' },
  disco70:{ name:'70er Disco', bpm:118, scales:[0,4], progs:[0,2,3], swing:0.04,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'x.x.x.x.x.x.x.x.', open:'.x.x.x.x.x.x.x.x',
    bass:'x.xxx.xxx.xxx.xx', bassType:'saw', lead:'x..x..x...x.x...', leadType:'brass', stab:'..x...x...x...x.' },
  euro90: { name:'90er Eurodance', bpm:138, scales:[0,1], progs:[0,1,4], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'.xx..xx..xx..xx.', bassType:'saw', lead:'x.x.x..x.x.x..x.', leadType:'square', stab:'x..x..x.x..x..x.' },
  y2000:  { name:'2000er Club', bpm:130, scales:[0,3], progs:[0,2,3], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'..x...x...x...x.', open:'.x.x.x.x.x.x.x.x',
    bass:'.x.x.x.x.x.x.x.x', bassType:'saw', lead:'x.x..x..x.x..x..', leadType:'square', stab:'..x...x...x...x.' },
  y2010:  { name:'2010er EDM', bpm:128, scales:[1,2,0], progs:[0,4,1], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'x..x..x.x..x..x.', bassType:'saw', lead:'x..x..x.x..x..x.', leadType:'pluck', stab:'x..x..x.x.x...x.' },
  y2020:  { name:'2020er Tropical Pop', bpm:118, scales:[0,1,3], progs:[0,1,4], swing:0.1,
    kick:'x...x...x...x...', snare:'................', clap:true, hat:'..x..x..x..x..x.', open:'.......x.......x',
    bass:'x..x..x...x.x...', bassType:'808', lead:'x.x..x..x..x.x..', leadType:'marimba', stab:'..x...x...x...x.' },
  s60:    { name:'60er Beat & Motown', bpm:128, scales:[1,2], progs:[0,1,3], swing:0.05, lp:10000,
    kick:'x.....x.x.......', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'................',
    bass:'x.x.x.x.x.x.x.x.', bassType:'walk', lead:'x..x..x.x..x....', leadType:'twang', stab:'..x...x...x...x.' },
  trap:   { name:'Hip-Hop / Trap', bpm:140, scales:[0,3,4], progs:[0,2,3], swing:0,
    kick:'x.....x...x.....', snare:'........x.......', clap:true, hat:'x.x.x.x.xxx.x.xx', open:'..............x.',
    bass:'x.....x...x.....', bassType:'808', lead:'x..x....x..x....', leadType:'bell', stab:'................' },
  reggaeton:{ name:'Reggaeton', bpm:96, scales:[0,4,1], progs:[0,2,3], swing:0,
    kick:'x...x...x...x...', snare:'...x..x....x..x.', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'x..x..x.x..x..x.', bassType:'808', lead:'x..x..x...x.x...', leadType:'pluck', stab:'..x...x...x...x.' },
  afro:   { name:'Afrobeats', bpm:106, scales:[2,1,0], progs:[0,1,4], swing:0.1,
    kick:'x.....x...x.....', snare:'....x.......x...', clap:true, hat:'.x.x.x.x.x.x.x.x', open:'..x...x...x...x.',
    bass:'x..x..x...x..x..', bassType:'808', lead:'x.x..x..x..x.x..', leadType:'marimba', stab:'..x..x....x..x..' },
  melodic:{ name:'Melodic House', bpm:122, scales:[5,6,4], progs:[0,1,4], swing:0,
    kick:'x...x...x...x...', snare:false, clap:true, hat:'..x...x...x...x.', open:'..x...x...x...x.',
    bass:'.x..x..x.x..x..x', bassType:'saw', lead:'x.x.x.x.x.x.x.x.', leadType:'pluck', stab:'..x...x...x...x.' },
  french: { name:'French Touch', bpm:123, scales:[1,9,2], progs:[0,1,4], swing:0.06, lp:7000,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'.x.x.x.x.x.x.x.x', open:'..x...x...x...x.',
    bass:'x.x.x.x.x.x.x.x.', bassType:'saw', lead:'x..x..x...x..x..', leadType:'supersaw', stab:'.x..x..x.x..x..x' },
  ukg:    { name:'Speed Garage', bpm:132, scales:[0,4,6], progs:[0,2,3], swing:0.2,
    kick:'x.....x...x.....', snare:'....x..x....x...', clap:false, hat:'x.xxx.xxx.xxx.xx', open:'..x...x...x...x.',
    bass:'x..x....x..x..x.', bassType:'808', lead:'x..x.x....x..x..', leadType:'bell', stab:'..x..x..x....x..' },
  hyper:  { name:'Hyperpop', bpm:160, scales:[1,9,8], progs:[0,1,4], swing:0,
    kick:'x...x...x...x..x', snare:'....x.......x...', clap:true, hat:'xxxxxxxxxxxxxxxx', open:'..x...x...x...x.',
    bass:'x..x..x...x.x...', bassType:'808', lead:'x.x.x.xx.x.x.xx.', leadType:'supersaw', stab:'x...x...x...x...' },
  dnb:    { name:'Drum & Bass', bpm:174, scales:[0,4,3], progs:[0,2,3], swing:0,
    kick:'x.........x.....', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...xx',
    bass:'x..x.....x.x....', bassType:'saw', lead:'x..x..x...x.x...', leadType:'pluck', stab:'................' },
  lofi:   { name:'Lo-Fi Chill', bpm:78, scales:[1,2,0], progs:[0,1,4], swing:0.16, lp:5200,
    kick:'x.....x..x......', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'................',
    bass:'x.....x.x.....x.', bassType:'808', lead:'x...x.x...x...x.', leadType:'bell', stab:'..x.......x.....' },
  schlager:{ name:'Schlager', bpm:124, scales:[1,2], progs:[0,1,3], swing:0, lp:12000,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:true, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'x.x.x.x.x.x.x.x.', bassType:'walk', lead:'x..x..x.x..x..x.', leadType:'brass', stab:'..x...x...x...x.' },
  synth80:{ name:'80s Hit', bpm:112, scales:[0,4], progs:[0,1,3], swing:0,
    kick:'x...x...x...x...', snare:'....x.......x...', clap:false, hat:'x.x.x.x.x.x.x.x.', open:'..x...x...x...x.',
    bass:'.xx.xx.xx.xx.xx.', bassType:'saw', lead:'x.x.x..x.x.x..x.', leadType:'square', stab:'x.....x.......x.' }
};
const FX_NAMES = ['autodj','acid','vocal','arp','sub','echo','gate','trem','phone','sweep','boom','laser','half','straight','build','scratch','stutter'];
const FX_BUTTONS = { autodj:'btn-autodj', acid:'btn-acid', vocal:'btn-vocal', arp:'btn-arp', sub:'btn-sub', echo:'btn-echo',
  gate:'btn-gate', trem:'btn-trem', phone:'btn-phone', half:'btn-half', straight:'btn-groove', stutter:'btn-stutter' };

/* ---------- Zustand ---------- */
const st = {
  style: 'dance', bpm: 122, px: 0.65, py: 0.28, oct: '0', chaos: false,
  fx: { autodj:false, acid:false, vocal:false, arp:false, sub:false, echo:false, gate:false, trem:false, phone:false, half:false, straight:false, stutter:false },
  chill: false, seed: 20261120, playing: false, build: null,
  scaleIdx: 0, prog: [0,5,3,4], prog2: [0,3,4,3], melody: [], acidLine: [], vox: [], autoOff: {},
  songMode: false, songDone: false, melodyLock: false, scaleLock: false, form: 'stream', formPick: null, beat: null, chordA: null, chordB: null, leadType: null, padWave: 'sawtooth', melodyB: [], voiceRaw: null, voiceWet: null, voiceFx: 'hall', nudge: 40,
  mix: { tone: 0.8, kick: 1, snare: 1, cl: 1, hat: 1, open: 1, tom: 1, drums: 0.85, bass: 0.72, lead: 1.0, pad: 0.4, pump: 0.5, hall: 0.3, loud: 0.75, vox: 0.8, vary: 0.6, gtr: 0.75, horn: 0.75, tuba: 0.8, bone: 0.8 },
  tracks: noTracks(), blank: false
};
const ST0 = { style: st.style, bpm: st.bpm, px: st.px, py: st.py, oct: st.oct, mix: { ...st.mix } };
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function regen() {
  const r = rng(st.seed), sty = STYLES[st.style];
  const sIdx = sty.scales[Math.floor(r() * sty.scales.length)]; if (!st.scaleLock) st.scaleIdx = sIdx;
  const pool = r() < 0.55 ? sty.progs : EXTRA, pi = pool[Math.floor(r() * pool.length)];
  st.prog = CHORDS[pi];
  const others = CHORDS.map((_, i) => i).filter(i => i !== pi); st.prog2 = CHORDS[others[Math.floor(r() * others.length)]];
  let d = 4; const m = [];
  for (let i = 0; i < 9; i++) { d = Math.max(0, Math.min(9, d + [-2,-1,-1,0,1,1,2][Math.floor(r() * 7)])); m.push(d); }
  m[8] = [0, 4][Math.floor(r() * 2)]; if (!st.melodyLock) st.melody = m;
  st.acidLine = Array.from({ length: 16 }, () => (r() < 0.3 ? -1 : [0,0,2,4,7,3,0,5][Math.floor(r() * 8)]));
  st.vox = Array.from({ length: 16 }, (_, i) => (i % 4 === 3 && r() < 0.8) || r() < 0.08);
  let d2 = 2; const mB = [];
  for (let i = 0; i < 9; i++) { d2 = Math.max(0, Math.min(9, d2 + [-2,-1,0,1,2,3][Math.floor(r() * 6)])); mB.push(d2); }
  mB[8] = [0, 4, 2][Math.floor(r() * 3)]; st.melodyB = mB;
  const pool2 = sty.lp ? ['brass','pluck','marimba','bell','twang'] : ['pluck','square','marimba','brass','bell','supersaw','twang'];
  st.leadType = r() < 0.5 ? null : pool2[Math.floor(r() * pool2.length)];
  st.padWave = ['sawtooth','sawtooth','triangle','square'][Math.floor(r() * 4)];
}
regen();

/* ---------- Hilfsfunktionen ---------- */
const hit = (str, s) => !!str && str[s] === 'x';
const countBefore = (str, s) => { let c = 0; if (!str) return 0; for (let i = 0; i < s; i++) if (str[i] === 'x') c++; return c; };
const countAll = str => countBefore(str, 16);
function noteFreq(sc, deg, oct) {
  const semi = sc.notes[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
  return sc.root * Math.pow(2, (semi + 12 * oct) / 12);
}
function octFor(S, s, bar, n) {
  let o;
  if (S.oct === 'jump') o = [0, 1, 0, 2][bar % 4];
  else if (S.oct === 'wave') o = [0, 1, 2, 1, 0, -1, -2, -1][(bar * 2 + (s >> 3)) % 8];
  else o = Number(S.oct);
  if (S.chaos) o += (((n * 2654435761) >>> 0) % 4) - 1;
  return Math.max(-3, Math.min(3, o));
}

/* ---------- Synthesizer-Stimmen ---------- */
const noiseCache = new WeakMap();
function noiseBuf(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) { b = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; noiseCache.set(ctx, b); }
  return b;
}
function envGain(ctx, t, a, peak, d) {
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(Math.max(peak, 0.0002), t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  return g;
}
function noiseSrc(ctx, t, dur) { const s = ctx.createBufferSource(); s.buffer = noiseBuf(ctx); s.loop = true; s.start(t, Math.random() * 1.5); s.stop(t + dur); return s; }

/* Gitarrensaite (Karplus-Strong), Puffer werden je Tonhöhe gemerkt */
const ksCache = new Map();
function ksBuf(ctx, freq, len, bright) {
  const sr = ctx.sampleRate, key = sr + '|' + Math.round(freq * 4) + '|' + Math.round(len * 10) + '|' + bright;
  let b = ksCache.get(key); if (b) return b;
  const N = Math.ceil(sr * len), L = Math.max(2, Math.round(sr / freq)), line = new Float32Array(L), out = new Float32Array(N);
  let seed = 12345; const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296 * 2 - 1; };
  let prev = 0; for (let i = 0; i < L; i++) { const w = rnd(); prev = prev + bright * (w - prev); line[i] = prev; }
  const decay = 0.9965 - Math.min(0.004, 40 / freq * 0.0001); let idx = 0;
  for (let i = 0; i < N; i++) { const nx = (idx + 1) % L; out[i] = line[idx]; line[idx] = decay * 0.5 * (line[idx] + line[nx]); idx = nx; }
  let pk = 0; for (let i = 0; i < N; i++) pk = Math.max(pk, Math.abs(out[i])); if (pk > 0) for (let i = 0; i < N; i++) out[i] /= pk;
  b = ctx.createBuffer(1, N, sr); b.copyToChannel(out, 0); ksCache.set(key, b); if (ksCache.size > 200) ksCache.delete(ksCache.keys().next().value);
  return b;
}
const DIST = (() => { const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; c[i] = Math.tanh(x * 1.7) / Math.tanh(1.7); } return c; })();
const STEPCURVE = (() => { const c = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1024 - 1; c[i] = Math.round(x * 6) / 6; } return c; })();

const V = {
  kick(ctx, out, t, v = 1) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.002, v, 0.32);
    o.frequency.setValueAtTime(165, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.12);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.42);
    const o2 = ctx.createOscillator(), g2 = envGain(ctx, t, 0.004, 0.3 * v, 0.34);
    o2.frequency.setValueAtTime(75, t); o2.frequency.exponentialRampToValueAtTime(48, t + 0.1); o2.connect(g2).connect(out); o2.start(t); o2.stop(t + 0.5);
    const n = noiseSrc(ctx, t, 0.03), hf = ctx.createBiquadFilter(), cg = envGain(ctx, t, 0.001, 0.25 * v, 0.012);
    hf.type = 'highpass'; hf.frequency.value = 2500; n.connect(hf).connect(cg).connect(out);
  },
  sub(ctx, out, t, v = 0.6) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.005, v, 0.5);
    o.frequency.value = 42; o.connect(g).connect(out); o.start(t); o.stop(t + 0.6);
  },
  snare(ctx, out, t, v = 1, clap = false) {
    const bursts = clap ? [0, 0.011, 0.022, 0.034] : [0];
    bursts.forEach((dt, i) => {
      const n = noiseSrc(ctx, t + dt, 0.3), f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = clap ? 1400 : 2000; f.Q.value = 0.8;
      const g = envGain(ctx, t + dt, 0.002, 0.9 * v, i === bursts.length - 1 ? 0.2 : 0.02);
      n.connect(f).connect(g).connect(out);
    });
    if (!clap) { const o = ctx.createOscillator(), g = envGain(ctx, t, 0.002, 0.4 * v, 0.09); o.type = 'triangle'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(130, t + 0.08); o.connect(g).connect(out); o.start(t); o.stop(t + 0.15); }
  },
  hat(ctx, out, t, v = 0.3, open = false) {
    const n = noiseSrc(ctx, t, 0.3), f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000;
    const g = envGain(ctx, t, 0.001, v, open ? 0.2 : 0.045); n.connect(f).connect(g).connect(out);
  },
  bass(ctx, out, t, freq, dur, type, v = 0.5, sub = 0) {
    if (sub) { const so = ctx.createOscillator(), sg = envGain(ctx, t, 0.006, v * sub, dur * 1.15); so.type = 'sine'; so.frequency.value = freq; so.connect(sg).connect(out); so.start(t); so.stop(t + dur * 1.15 + 0.05); }
    if (type === 'fing' || type === 'pick') {
      const pk = type === 'pick', len = Math.min(2, Math.max(0.35, dur * 1.5 + 0.25));
      const src = ctx.createBufferSource(); src.buffer = ksBuf(ctx, freq, len, pk ? 0.5 : 0.22);
      const f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.004, v * (pk ? 1.5 : 1.7), len);
      f.type = 'lowpass'; f.frequency.value = pk ? 1900 : 750; f.Q.value = 0.8; src.connect(f).connect(g).connect(out); src.start(t); src.stop(t + len + 0.05);
      const so = ctx.createOscillator(), sg = envGain(ctx, t, 0.006, v * 0.75, Math.max(dur * 1.1, 0.25));
      so.type = 'sine'; so.frequency.value = freq; so.connect(sg).connect(out); so.start(t); so.stop(t + Math.max(dur * 1.1, 0.25) + 0.1);
      if (pk) { const n = noiseSrc(ctx, t, 0.02), nf2 = ctx.createBiquadFilter(), ng = envGain(ctx, t, 0.001, 0.05 * v, 0.02); nf2.type = 'bandpass'; nf2.frequency.value = 1400; n.connect(nf2).connect(ng).connect(out); }
      return;
    }
    if (type === '808') {
      const o = ctx.createOscillator(), g = envGain(ctx, t, 0.004, v * 1.1, Math.max(dur, 0.35)), ws = ctx.createWaveShaper();
      ws.curve = DIST; o.frequency.setValueAtTime(freq * 2, t); o.frequency.exponentialRampToValueAtTime(freq, t + 0.05);
      o.connect(ws).connect(g).connect(out); o.start(t); o.stop(t + Math.max(dur, 0.35) + 0.1); return;
    }
    if (type === 'walk') {
      const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.008, v * 1.2, dur * 1.3);
      o.type = 'triangle'; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 700; o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur * 1.3 + 0.1); return;
    }
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.005, v, dur);
    o.type = 'sawtooth'; o.frequency.value = freq; f.type = 'lowpass'; f.Q.value = 4;
    f.frequency.setValueAtTime(900, t); f.frequency.exponentialRampToValueAtTime(160, t + dur);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
  },

  tom(ctx, out, t, v = 1) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.003, 0.75 * v, 0.28);
    o.type = 'sine'; o.frequency.setValueAtTime(210 * (0.75 + 0.25 * v), t); o.frequency.exponentialRampToValueAtTime(95, t + 0.2);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.4);
    const n = noiseSrc(ctx, t, 0.05), f = ctx.createBiquadFilter(), g2 = envGain(ctx, t, 0.001, 0.12 * v, 0.03); f.type = 'bandpass'; f.frequency.value = 1800; n.connect(f).connect(g2).connect(out);
  },
  guitar(ctx, out, t, freq, dur, type, v = 0.3) {
    const len = Math.min(2.2, Math.max(0.5, dur * 1.6 + 0.4)), el = type === 'el';
    const src = ctx.createBufferSource(); src.buffer = ksBuf(ctx, freq, len, el ? 0.55 : 0.4);
    const f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.002, v * (el ? 0.9 : 1.3), len);
    f.type = 'lowpass'; f.frequency.value = el ? 3600 : 5200; f.Q.value = 0.7;
    if (el) { const ws = ctx.createWaveShaper(); ws.curve = DIST; const pre = ctx.createGain(); pre.gain.value = 2.2; src.connect(pre).connect(ws).connect(f); }
    else src.connect(f);
    f.connect(g).connect(out); src.start(t); src.stop(t + len + 0.05);
  },
  horn(ctx, out, t, freq, dur, type, v = 0.2) {
    const len = Math.max(dur, 0.12), end = t + len, rel = 0.09;
    const g = ctx.createGain(), f = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t); lfo.frequency.value = type === 'flute' ? 5.2 : 5.6; lg.gain.value = 0; lfo.connect(lg);
    lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(type === 'sax' ? 9 : type === 'flute' ? 7 : 5, t + 0.25);
    let pk = v;
    if (type === 'tuba' || type === 'sousa') {
      const br = type === 'sousa'; f.type = 'lowpass'; f.Q.value = 0.9;
      f.frequency.setValueAtTime(br ? 380 : 260, t); f.frequency.linearRampToValueAtTime(br ? 1500 : 700, t + 0.08); f.frequency.linearRampToValueAtTime(br ? 900 : 480, t + len);
      pk = v * 1.25; g.gain.linearRampToValueAtTime(pk, t + 0.05);
      [-4, 4].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; o.connect(f); o.start(t); o.stop(end + rel + 0.05); });
      const so = ctx.createOscillator(), sg = ctx.createGain(); so.type = 'sine'; so.frequency.value = freq; sg.gain.value = 1.1; so.connect(sg).connect(f); so.start(t); so.stop(end + rel + 0.05);
    } else if (type === 'bone') {
      f.type = 'lowpass'; f.Q.value = 1.3; f.frequency.setValueAtTime(350, t); f.frequency.linearRampToValueAtTime(Math.min(2600, 700 + freq * 7), t + 0.07); f.frequency.linearRampToValueAtTime(Math.min(1500, 500 + freq * 4), t + len);
      pk = v * 1.1; g.gain.linearRampToValueAtTime(pk, t + 0.04);
      [-6, 6].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; lg.connect(o.detune); o.connect(f); o.start(t); o.stop(end + rel + 0.05); });
      const so = ctx.createOscillator(), sg = ctx.createGain(); so.type = 'sine'; so.frequency.value = freq; sg.gain.value = 0.7; so.connect(sg).connect(f); so.start(t); so.stop(end + rel + 0.05);
    } else if (type === 'bclar') {
      f.type = 'lowpass'; f.Q.value = 0.7; f.frequency.value = 1600; pk = v * 1.15; g.gain.linearRampToValueAtTime(pk, t + 0.04);
      [[1, 1], [3, 0.55], [5, 0.25], [7, 0.1]].forEach(([m, a]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = freq * m; og.gain.value = a; lg.connect(o.detune); o.connect(og).connect(f); o.start(t); o.stop(end + rel + 0.05); });
      const n = noiseSrc(ctx, t, len + rel), nf2 = ctx.createBiquadFilter(), ng = ctx.createGain(); nf2.type = 'bandpass'; nf2.frequency.value = 1200; nf2.Q.value = 0.8; ng.gain.value = 0.04; n.connect(nf2).connect(ng).connect(f);
    } else if (type === 'flute') {
      f.type = 'lowpass'; f.frequency.value = 4200; f.Q.value = 0.5; pk = v * 1.1;
      g.gain.linearRampToValueAtTime(pk, t + 0.05);
      [[1, 1], [2, 0.18], [3, 0.05]].forEach(([m, a]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sine'; o.frequency.value = freq * m; og.gain.value = a; lg.connect(o.detune); o.connect(og).connect(f); o.start(t); o.stop(end + rel + 0.05); });
      const n = noiseSrc(ctx, t, len + rel), nf2 = ctx.createBiquadFilter(), ng = ctx.createGain(); nf2.type = 'bandpass'; nf2.frequency.value = Math.min(6000, freq * 4); nf2.Q.value = 1.2; ng.gain.value = 0.05; n.connect(nf2).connect(ng).connect(f);
    } else if (type === 'sax') {
      f.type = 'lowpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(1400, t); f.frequency.linearRampToValueAtTime(2600, t + 0.07); f.frequency.linearRampToValueAtTime(1900, t + len);
      pk = v * 0.9; g.gain.linearRampToValueAtTime(pk, t + 0.035);
      [['sawtooth', 1], ['square', 0.45]].forEach(([w, a]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = w; o.frequency.value = freq; og.gain.value = a * 0.6; lg.connect(o.detune); o.connect(og).connect(f); o.start(t); o.stop(end + rel + 0.05); });
      const n = noiseSrc(ctx, t, 0.12), nf2 = ctx.createBiquadFilter(), ng = envGain(ctx, t, 0.005, 0.07, 0.1); nf2.type = 'bandpass'; nf2.frequency.value = 2500; nf2.Q.value = 0.8; n.connect(nf2).connect(ng).connect(out);
    } else {
      f.type = 'lowpass'; f.Q.value = 1.2; f.frequency.setValueAtTime(450, t); f.frequency.linearRampToValueAtTime(Math.min(5200, 900 + freq * 5), t + 0.06); f.frequency.linearRampToValueAtTime(Math.min(3400, 700 + freq * 3), t + len);
      pk = v * 1.05; g.gain.linearRampToValueAtTime(pk, t + 0.035);
      [-6, 6].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; lg.connect(o.detune); o.connect(f); o.start(t); o.stop(end + rel + 0.05); });
    }
    g.gain.setValueAtTime(pk, end); g.gain.exponentialRampToValueAtTime(0.0001, end + rel);
    f.connect(g).connect(out); lfo.start(t); lfo.stop(end + rel + 0.05);
  },
  acid(ctx, out, t, freq, dur, accent, cut) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.003, accent ? 0.32 : 0.2, dur * 1.2);
    o.type = 'sawtooth'; o.frequency.value = freq; f.type = 'lowpass'; f.Q.value = 15;
    f.frequency.setValueAtTime(Math.min(cut * (accent ? 1.6 : 1) + 400, 9000), t); f.frequency.exponentialRampToValueAtTime(140, t + dur * 1.2);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + dur * 1.3);
  },
  lead(ctx, out, t, freq, dur, type, cut, v = 0.2) {
    if (type === 'cowbell') {
      [1, 1.504].forEach(m => { const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.002, v * 0.8, 0.22);
        o.type = 'square'; o.frequency.value = freq * 2 * m; f.type = 'bandpass'; f.frequency.value = freq * 3; f.Q.value = 2; o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.3); });
      return;
    }
    if (type === 'bell') {
      [[1, 1], [2.76, 0.45], [5.4, 0.2]].forEach(([m, a]) => { const o = ctx.createOscillator(), g = envGain(ctx, t, 0.002, v * a * 1.2, 0.7); o.type = 'sine'; o.frequency.value = freq * m; o.connect(g).connect(out); o.start(t); o.stop(t + 0.8); });
      return;
    }
    if (type === 'supersaw') {
      const len = Math.max(dur * 1.8, 0.25), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.006, v * 0.7, len);
      f.type = 'lowpass'; f.Q.value = 1; f.frequency.setValueAtTime(Math.min(cut * 1.6, 12000), t); f.frequency.exponentialRampToValueAtTime(Math.max(cut * 0.5, 400), t + len);
      [-14, -7, 0, 7, 14].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + len + 0.05); });
      f.connect(g).connect(out); return;
    }
    if (type === 'brass') {
      const f = ctx.createBiquadFilter(), g = ctx.createGain(), len = Math.max(dur * 2.2, 0.3);
      f.type = 'lowpass'; f.Q.value = 1; f.frequency.setValueAtTime(400, t);
      f.frequency.linearRampToValueAtTime(Math.min(cut * 1.4 + 800, 6000), t + 0.05); f.frequency.exponentialRampToValueAtTime(900, t + len);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v * 1.1, t + 0.04); g.gain.setValueAtTime(v * 1.1, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
      [-5, 5].forEach(det => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = freq; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + len + 0.05); });
      f.connect(g).connect(out); return;
    }
    const wave = { pluck: 'sawtooth', square: 'square', twang: 'sawtooth', marimba: 'sine' }[type] || 'sawtooth';
    const len = type === 'marimba' ? 0.25 : type === 'pluck' ? 0.2 : Math.max(dur * 1.6, 0.22);
    const f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.004, v, len);
    f.type = 'lowpass'; f.Q.value = type === 'twang' ? 6 : 1.5;
    f.frequency.setValueAtTime(Math.min(cut * 1.5, 12000), t); f.frequency.exponentialRampToValueAtTime(Math.max(cut * 0.4, 300), t + len);
    [-7, 7].forEach(det => { const o = ctx.createOscillator(); o.type = wave; o.frequency.value = freq; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + len + 0.05); });
    f.connect(g).connect(out);
  },
  swell(ctx, out, t, dur) {
    const n = noiseSrc(ctx, t, dur + 0.05), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'highpass'; f.frequency.value = 2500; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.45, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.04);
    n.connect(f).connect(g).connect(out);
  },
  pad(ctx, out, t, freqs, dur, v, cut, wave = 'sawtooth') {
    const f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'lowpass'; f.frequency.value = Math.min(cut * 0.4 + 300, 3000);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.12); g.gain.setValueAtTime(v, t + dur * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    freqs.forEach(fr => [-9, 9].forEach(det => { const o = ctx.createOscillator(); o.type = wave; o.frequency.value = fr; o.detune.value = det; o.connect(f); o.start(t); o.stop(t + dur + 0.05); }));
    f.connect(g).connect(out);
  },
  stab(ctx, out, t, freqs, cut, v = 0.11) {
    const f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.004, v, 0.16);
    f.type = 'lowpass'; f.frequency.value = Math.min(cut + 800, 8000);
    freqs.forEach(fr => { const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = fr; o.connect(f); o.start(t); o.stop(t + 0.22); });
    f.connect(g).connect(out);
  },
  arp(ctx, out, t, freq, v = 0.1) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.002, v, 0.11); o.type = 'triangle'; o.frequency.value = freq; o.connect(g).connect(out); o.start(t); o.stop(t + 0.15);
  },
  vocal(ctx, out, t, freq, v = 0.16) {
    const vowels = [[800, 1150], [450, 800], [350, 2000], [325, 700]];
    const [f1, f2] = vowels[Math.floor(Math.random() * vowels.length)];
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.01, v, 0.14); o.type = 'sawtooth'; o.frequency.value = freq;
    [f1, f2].forEach(fc => { const b = ctx.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fc; b.Q.value = 7; o.connect(b).connect(g); });
    g.connect(out); o.start(t); o.stop(t + 0.2);
  },
  sweep(ctx, out, t) {
    const n = noiseSrc(ctx, t, 3.2), f = ctx.createBiquadFilter(), g = ctx.createGain(), o = ctx.createOscillator(), og = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(7500, t + 3);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.32, t + 2.9); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    n.connect(f).connect(g).connect(out);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + 3); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(0.07, t + 2.9); og.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
    o.connect(og).connect(out); o.start(t); o.stop(t + 3.3);
  },
  boom(ctx, out, t) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.003, 0.9, 1.6); o.type = 'sine';
    o.frequency.setValueAtTime(160, t); o.frequency.exponentialRampToValueAtTime(34, t + 0.7); o.connect(g).connect(out); o.start(t); o.stop(t + 1.7);
    const n = noiseSrc(ctx, t, 0.6), f = ctx.createBiquadFilter(), ng = envGain(ctx, t, 0.002, 0.35, 0.55); f.type = 'lowpass'; f.frequency.setValueAtTime(5000, t); f.frequency.exponentialRampToValueAtTime(200, t + 0.5);
    n.connect(f).connect(ng).connect(out);
  },
  laser(ctx, out, t) {
    const o = ctx.createOscillator(), g = envGain(ctx, t, 0.002, 0.22, 0.3); o.type = 'sawtooth';
    o.frequency.setValueAtTime(3200, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.28); o.connect(g).connect(out); o.start(t); o.stop(t + 0.4);
  },
  scratch(ctx, out, t) {
    const o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    o.type = 'sawtooth'; f.type = 'bandpass'; f.Q.value = 3; f.frequency.value = 1800;
    const pts = [220, 900, 160, 1100, 140, 700, 240]; o.frequency.setValueAtTime(pts[0], t);
    pts.forEach((p, i) => o.frequency.exponentialRampToValueAtTime(p, t + 0.07 * (i + 1)));
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22, t + 0.02); g.gain.setValueAtTime(0.22, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.6);
  },
  riser(ctx, out, t, dur) {
    const n = noiseSrc(ctx, t, dur + 0.1), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(300, t); f.frequency.exponentialRampToValueAtTime(9000, t + dur);
    g.gain.setValueAtTime(0.02, t); g.gain.linearRampToValueAtTime(0.5, t + dur); g.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05);
    n.connect(f).connect(g).connect(out);
    const o = ctx.createOscillator(), og = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(1500, t + dur);
    og.gain.setValueAtTime(0.01, t); og.gain.linearRampToValueAtTime(0.09, t + dur); og.gain.linearRampToValueAtTime(0.0001, t + dur + 0.05);
    o.connect(og).connect(out); o.start(t); o.stop(t + dur + 0.1);
  },
  crash(ctx, out, t) {
    const n = noiseSrc(ctx, t, 1.6), f = ctx.createBiquadFilter(), g = envGain(ctx, t, 0.002, 0.5, 1.3); f.type = 'highpass'; f.frequency.value = 3500; n.connect(f).connect(g).connect(out);
  }
};

/* ---------- Song-Aufbau ---------- */
const FORMS = {
  stream: { name: 'Streaming-Hit', plan: [['chorus','Hook',4],['verse','Strophe',8],['build','Aufbau',2],['chorus','Refrain',8],['verse','Strophe 2',8],['build','Aufbau',2],['chorus','Refrain',8],['outro','Schluss',2]] },
  standard: { name: 'Standard', plan: [['intro','Intro',8],['verse','Strophe',16],['build','Aufbau',4],['chorus','Refrain',16],['brk','Break',8],['build','Aufbau',4],['chorus','Refrain',16],['outro','Outro',8]] },
  radio: { name: 'Radio-Edit', plan: [['intro','Intro',4],['verse','Strophe',12],['build','Aufbau',4],['chorus','Refrain',12],['brk','Break',4],['build','Aufbau',4],['chorus','Refrain',12],['outro','Outro',4]] },
  club: { name: 'Club-Mix', plan: [['intro','Intro',16],['verse','Strophe',16],['build','Aufbau',8],['chorus','Refrain',16],['brk','Break',16],['build','Aufbau',8],['chorus','Refrain',16],['outro','Outro',16]] },
  bridge: { name: 'Mit Bridge', plan: [['intro','Intro',8],['verse','Strophe',16],['build','Aufbau',4],['chorus','Refrain',16],['verse','Strophe 2',8],['brk','Bridge',8],['build','Aufbau',4],['chorus','Refrain',16],['outro','Outro',8]] }
};
let SONG_SECS = [], SONG_BARS = 0, curForm = 'standard';
function activeForm() { return st.form === 'random' ? (st.formPick || 'standard') : st.form; }
function setForm(key) {
  if (!FORMS[key]) key = 'standard'; curForm = key; let b0 = 0;
  SONG_SECS = FORMS[key].plan.map(([kind, label, bars], i) => { const o = { kind, label, bars, bar0: b0, i }; b0 += bars; return o; });
  SONG_BARS = b0; let lc = -1; SONG_SECS.forEach(x => { if (x.kind === 'chorus') lc = x.i; });
  SONG_SECS.forEach(x => { x.final = x.i === lc || x.kind === 'outro'; });
  const tl = $('#song-tl'); if (tl) tl.innerHTML = '';
  if (!st.playing) updateTimeline(-1);
}
setForm('standard');
function sectionAt(bar) {
  const b = Math.min(bar, SONG_BARS - 1);
  for (const x of SONG_SECS) if (b < x.bar0 + x.bars) return { ...x, barIn: b - x.bar0 };
  return { ...SONG_SECS[SONG_SECS.length - 1], barIn: 0 };
}

/* ---------- Effektkette ---------- */
function makeImpulse(ctx) {
  const sr = ctx.sampleRate, len = Math.floor(sr * 2.2), b = ctx.createBuffer(2, len, sr);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
  return b;
}
const SAFE_CLIP = (() => { const c = new Float32Array(4096); for (let i = 0; i < 4096; i++) { const x = i / 2047.5 - 1, a = Math.abs(x), y = a < 0.8 ? a : 0.8 + 0.185 * Math.tanh((a - 0.8) / 0.185); c[i] = x < 0 ? -y : y; } return c; })();
const LIMIT = (() => { const c = new Float32Array(2048); for (let i = 0; i < 2048; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(x * 1.0) / Math.tanh(1.0); } return c; })();
function buildChain(ctx) {
  const mk = () => ctx.createGain();
  const vox = mk(), drums = mk(), bass = mk(), lead = mk(), pad = mk(), fx = mk(), dB = mk(), dL = mk(), dP = mk(), mixBus = mk(), gtr = mk(), horn = mk(), tuba = mk(), bone = mk(), dG = mk(), dH = mk();
  const trem = mk(), phHP = ctx.createBiquadFilter(), phLP = ctx.createBiquadFilter(), lfo = ctx.createOscillator(), lfoG = mk();
  phHP.type = 'highpass'; phHP.frequency.value = 20; phLP.type = 'lowpass'; phLP.frequency.value = 20000; lfo.frequency.value = 6; lfoG.gain.value = 0;
  const gate = mk(), crush = ctx.createWaveShaper(), filt = ctx.createBiquadFilter(), dry = mk();
  const delay = ctx.createDelay(1.5), fb = mk(), wet = mk();
  const rvSend = mk(), rv = ctx.createConvolver(); rv.buffer = makeImpulse(ctx);
  const eqHP = ctx.createBiquadFilter(), eqMud = ctx.createBiquadFilter(), eqPres = ctx.createBiquadFilter(), eqAir = ctx.createBiquadFilter();
  eqHP.type = 'highpass'; eqHP.frequency.value = 30; eqMud.type = 'peaking'; eqMud.frequency.value = 280; eqMud.Q.value = 0.9; eqMud.gain.value = -3;
  eqPres.type = 'peaking'; eqPres.frequency.value = 2800; eqPres.Q.value = 0.8; eqPres.gain.value = 2.5; eqAir.type = 'highshelf'; eqAir.frequency.value = 5500; eqAir.gain.value = 2.5;
  const bq = (t, f) => { const n = ctx.createBiquadFilter(); n.type = t; n.frequency.value = f; return n; };
  const W = { in: mk(), hp: bq('highpass', 20), lo: bq('lowshelf', 200), hi: bq('highshelf', 4500), lp: bq('lowpass', 20000), pre: mk(), sat: ctx.createWaveShaper(), post: mk(), q: ctx.createWaveShaper(), qd: mk(), qw: mk(), sum: mk(), dl: ctx.createDelay(0.05), lfo: ctx.createOscillator(), lfoG: mk(), out: mk(), hissG: mk(), crG: mk() };
  W.in.connect(W.hp); W.hp.connect(W.lo); W.lo.connect(W.hi); W.hi.connect(W.lp); W.lp.connect(W.pre); W.pre.connect(W.sat); W.sat.connect(W.post); W.post.connect(W.qd); W.post.connect(W.q); W.q.connect(W.qw); W.qd.connect(W.sum); W.qw.connect(W.sum); W.sum.connect(W.dl); W.dl.connect(W.out);
  W.dl.delayTime.value = 0.012; W.lfo.type = 'sine'; W.lfo.frequency.value = 0.5; W.lfoG.gain.value = 0; W.lfo.connect(W.lfoG); W.lfoG.connect(W.dl.delayTime); W.lfo.start();
  { const hb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate), hd = hb.getChannelData(0); for (let i = 0; i < hd.length; i++) hd[i] = Math.random() * 2 - 1; const hs = ctx.createBufferSource(); hs.buffer = hb; hs.loop = true; const hf = bq('highpass', 2500); hs.connect(hf); hf.connect(W.hissG); W.hissG.connect(W.out); hs.start(0);
    const cb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), cd = cb.getChannelData(0); for (let i = 0; i < 26; i++) { const p = Math.floor(Math.random() * cd.length), a = (Math.random() * 2 - 1) * (0.4 + Math.random() * 0.6); for (let k = 0; k < 6 && p + k < cd.length; k++) cd[p + k] = a * (1 - k / 6); } const cs = ctx.createBufferSource(); cs.buffer = cb; cs.loop = true; cs.connect(W.crG); W.crG.connect(W.out); cs.start(0); }
  const L = { in: mk(), lp: bq('lowpass', 20000), hp: bq('highpass', 20), pan: ctx.createStereoPanner(), sum: mk(), ringM: mk(), ringW: mk(), ringO: ctx.createOscillator(), flD: ctx.createDelay(0.05), flFb: mk(), flW: mk(), flL: ctx.createOscillator(), flLG: mk(), crQ: ctx.createWaveShaper(), crW: mk(), rvC: ctx.createConvolver(), rvW: mk(), pnL: ctx.createOscillator(), pnG: mk(), wbL: ctx.createOscillator(), wbG: mk(), kill: mk() };
  L.in.connect(L.lp); L.lp.connect(L.hp); L.hp.connect(L.pan); L.pan.connect(L.sum); L.sum.connect(L.kill);
  L.ringM.gain.value = 0; L.ringO.frequency.value = 330; L.ringO.connect(L.ringM.gain); L.hp.connect(L.ringM); L.ringM.connect(L.ringW); L.ringW.gain.value = 0; L.ringW.connect(L.sum); L.ringO.start();
  L.flD.delayTime.value = 0.004; L.flFb.gain.value = 0.5; L.hp.connect(L.flD); L.flD.connect(L.flFb); L.flFb.connect(L.flD); L.flD.connect(L.flW); L.flW.gain.value = 0; L.flW.connect(L.sum); L.flL.frequency.value = 0.35; L.flLG.gain.value = 0.003; L.flL.connect(L.flLG); L.flLG.connect(L.flD.delayTime); L.flL.start();
  L.crQ.curve = qCurve(4); L.hp.connect(L.crQ); L.crQ.connect(L.crW); L.crW.gain.value = 0; L.crW.connect(L.sum);
  L.rvC.buffer = makeImpulse(ctx); L.hp.connect(L.rvC); L.rvC.connect(L.rvW); L.rvW.gain.value = 0; L.rvW.connect(L.sum);
  L.pnL.frequency.value = 0.9; L.pnG.gain.value = 0; L.pnL.connect(L.pnG); L.pnG.connect(L.pan.pan); L.pnL.start();
  L.wbL.frequency.value = 2; L.wbG.gain.value = 0; L.wbL.connect(L.wbG); L.wbG.connect(L.lp.frequency); L.wbL.start();
  const comp = ctx.createDynamicsCompressor(), drive = mk(), lim = ctx.createWaveShaper(), fade = mk(), master = mk();
  filt.type = 'lowpass'; filt.frequency.value = 18000; fb.gain.value = 0.45; wet.gain.value = 0; delay.delayTime.value = 0.36;
  comp.threshold.value = -19; comp.knee.value = 12; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.16;
  lim.curve = LIMIT; try { lim.oversample = '2x'; } catch (e) {}
  master.gain.value = 0.9;
  { const sat = ctx.createWaveShaper(); sat.curve = SAFE_CLIP; try { sat.oversample = '2x'; } catch (e) {} const rawConnect = AudioNode.prototype.connect.bind(master); rawConnect(sat); master.connect = function (d, a, b) { return sat.connect(d, a, b); }; master.disconnect = function () { try { sat.disconnect.apply(sat, arguments); } catch (e) {} }; }
  const widen = (src, ms, amt) => { const m = ctx.createChannelMerger(2), d = ctx.createDelay(0.05), g = mk(); d.delayTime.value = ms / 1000; g.gain.value = amt; src.connect(m, 0, 0); src.connect(d); d.connect(m, 0, 1); src.connect(g); g.connect(m, 0, 1); m.connect(mixBus); };
  const dk = {}, PAN = { hat: 0.32, open: -0.3, tom: -0.22, cl: 0.14 }; ['kick', 'snare', 'cl', 'hat', 'open', 'tom'].forEach(k => { dk[k] = mk(); if (PAN[k]) { const pn = ctx.createStereoPanner(); pn.pan.value = PAN[k]; dk[k].connect(pn); pn.connect(drums); } else dk[k].connect(drums); });
  drums.connect(mixBus); bass.connect(dB); tuba.connect(dB); bone.connect(dB); dB.connect(mixBus); lead.connect(dL); widen(dL, 13, 0.6); pad.connect(dP); widen(dP, 19, 0.6); fx.connect(mixBus); gtr.connect(dG); widen(dG, 11, 0.55); horn.connect(dH); widen(dH, 15, 0.5);
  mixBus.connect(gate); gate.connect(crush); crush.connect(trem); trem.connect(phHP); phHP.connect(phLP); phLP.connect(filt); lfo.connect(lfoG); lfoG.connect(trem.gain); lfo.start(); filt.connect(dry); const pocket = ctx.createBiquadFilter(), duck = mk(); pocket.type = 'peaking'; pocket.frequency.value = 1900; pocket.Q.value = 0.9; pocket.gain.value = 0; dry.connect(pocket); pocket.connect(duck); duck.connect(comp);
  filt.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(comp);
  filt.connect(rvSend); rvSend.connect(rv); rv.connect(comp);
  vox.connect(comp); comp.connect(eqHP); eqHP.connect(eqMud); eqMud.connect(eqPres); eqPres.connect(eqAir); eqAir.connect(W.in); W.out.connect(L.in); L.kill.connect(drive); drive.connect(lim); lim.connect(fade); fade.connect(master);
  const c = { W, L, pocket, duck, trem, phHP, phLP, lfo, lfoG, eqAir, dk, vox, bus: fx, drums, bass, lead, pad, fx, gtr, horn, tuba, bone, dG, dH, dB, dL, dP, gate, crush, filt, delay, wet, rvSend, drive, fade, master };
  applyMix(c, st.mix, 0, false); applyWorld(c, st.world || 0, false); applyLive(c, false);
  return c;
}
/* ---------- Klangwelten: Klangcharakter der ganzen Mischung ---------- */
const WORLDS = [
  { n: 'Original', e: '🎛', d: 'Unverändert, so wie bisher.', hp: 20, lp: 20000, lo: 0, hi: 0, sat: 0, bits: 0, qw: 0, wow: 0, wowHz: 0.5, hiss: 0, crack: 0, hall: 0 },
  { n: 'Lo-Fi Kassette', e: '📼', d: 'Warm, leicht eiernd, mit Rauschen.', hp: 60, lp: 4800, lo: 3, hi: -4, sat: 2, bits: 0, qw: 0, wow: 0.0035, wowHz: 0.6, hiss: 0.012, crack: 0, hall: 0.05 },
  { n: 'Schallplatte', e: '💿', d: 'Knistern, gedämpfte Höhen.', hp: 80, lp: 7500, lo: 2, hi: -3, sat: 1.2, bits: 0, qw: 0, wow: 0.0012, wowHz: 0.55, hiss: 0.006, crack: 0.09, hall: 0 },
  { n: '8-Bit Spielhalle', e: '👾', d: 'Harter, grober Computer-Klang.', hp: 140, lp: 9500, lo: -2, hi: 2, sat: 0.4, bits: 6, qw: 0.5, wow: 0, wowHz: 0.5, hiss: 0, crack: 0, hall: 0 },
  { n: 'Radio / Telefon', e: '📻', d: 'Schmal und schnarrend.', hp: 480, lp: 3200, lo: 0, hi: 0, sat: 1.8, bits: 0, qw: 0, wow: 0.0008, wowHz: 2, hiss: 0.012, crack: 0.02, hall: 0 },
  { n: 'Unter Wasser', e: '🌊', d: 'Dumpf und schwimmend.', hp: 40, lp: 700, lo: 4, hi: -8, sat: 0, bits: 0, qw: 0, wow: 0.007, wowHz: 0.25, hiss: 0, crack: 0, hall: 0.25 },
  { n: 'Kathedrale', e: '⛪', d: 'Riesiger Hall, weich.', hp: 60, lp: 11000, lo: 0, hi: -3, sat: 0, bits: 0, qw: 0, wow: 0.0006, wowHz: 0.3, hiss: 0, crack: 0, hall: 0.8 },
  { n: 'Glas & Luft', e: '✨', d: 'Dünn, glitzernd, ganz hell.', hp: 220, lp: 20000, lo: -6, hi: 8, sat: 0.4, bits: 0, qw: 0, wow: 0.0015, wowHz: 4.5, hiss: 0.004, crack: 0, hall: 0.3 },
  { n: 'Industrial', e: '🔥', d: 'Dunkel, hart und metallisch, nur leicht angeraut.', hp: 100, lp: 9000, lo: 2, hi: 1, sat: 1.8, bits: 0, qw: 0, wow: 0, wowHz: 0.5, hiss: 0.004, crack: 0, hall: 0 },
  { n: 'Höhle', e: '🕳', d: 'Dunkel, dick, mit Hall.', hp: 30, lp: 1900, lo: 6, hi: -6, sat: 0.8, bits: 0, qw: 0, wow: 0.002, wowHz: 0.2, hiss: 0, crack: 0, hall: 0.65 },
  { n: 'Super-8 Film', e: '🎞', d: 'Alter Film: eiernd, knisternd.', hp: 90, lp: 6000, lo: 2, hi: -2, sat: 1.5, bits: 0, qw: 0, wow: 0.005, wowHz: 0.45, hiss: 0.018, crack: 0.05, hall: 0.1 },
  { n: 'Taschenradio', e: '📟', d: 'Winziger Lautsprecher, 6 Bit.', hp: 700, lp: 4200, lo: -4, hi: 2, sat: 2, bits: 7, qw: 0.4, wow: 0, wowHz: 0.5, hiss: 0.01, crack: 0, hall: 0 }
];
const _sc = {}, satCurve = k => _sc['s' + k] || (_sc['s' + k] = (() => { const c = new Float32Array(2048), t = Math.tanh(k); for (let i = 0; i < 2048; i++) { const x = i / 1023.5 - 1; c[i] = Math.tanh(k * x) / t; } return c; })()), qCurve = b => _sc['q' + b] || (_sc['q' + b] = (() => { const c = new Float32Array(4096), L = Math.pow(2, b - 1); for (let i = 0; i < 4096; i++) { const x = i / 2047.5 - 1; c[i] = Math.round(x * L) / L; } return c; })());
function liveBase(ch) { const l = st.live || {}; return { lp: l.wobble ? 900 : l.dull ? 650 : 20000, hp: l.thin ? 900 : 20 }; }
function applyLive(ch, ramp) {
  const L = ch.L; if (!L) return; const l = st.live || {}, now = ch.master.context.currentTime, set = (p, v) => { if (ramp) { p.cancelScheduledValues(now); p.setTargetAtTime(v, now, 0.05); } else p.value = v; }, b = liveBase(ch);
  set(L.lp.frequency, b.lp); set(L.hp.frequency, b.hp); set(L.wbG.gain, l.wobble ? 650 : 0); L.wbL.frequency.value = Math.max(0.5, st.bpm / 60 / 2);
  set(L.pnG.gain, l.pan ? 0.85 : 0); L.pnL.frequency.value = Math.max(0.2, st.bpm / 60 / 4); set(L.flW.gain, l.flange ? 0.65 : 0); set(L.ringW.gain, l.ring ? 0.8 : 0); set(L.crW.gain, l.crush ? 0.75 : 0); set(L.rvW.gain, l.wash ? 1.1 : 0);
}
function applyWorld(ch, id, ramp) {
  const w = WORLDS[id] || WORLDS[0], W = ch.W; if (!W) return; const now = ch.master.context.currentTime, set = (p, v) => { if (ramp) p.setTargetAtTime(v, now, 0.04); else p.value = v; };
  set(W.hp.frequency, w.hp); set(W.lp.frequency, Math.min(w.lp, 20000)); set(W.lo.gain, w.lo); set(W.hi.gain, w.hi);
  W.sat.curve = w.sat > 0 ? satCurve(w.sat) : null; set(W.pre.gain, w.sat > 0 ? 1 + w.sat * 0.08 : 1); set(W.post.gain, w.sat > 0 ? 1 / (1 + w.sat * 0.04) : 1);
  W.q.curve = w.bits ? qCurve(w.bits) : null; set(W.qw.gain, w.bits ? w.qw : 0); set(W.qd.gain, w.bits ? 1 - w.qw : 1);
  set(W.lfoG.gain, w.wow); set(W.lfo.frequency, w.wowHz); set(W.hissG.gain, w.hiss); set(W.crG.gain, w.crack); ch.worldHall = w.hall;
  set(ch.rvSend.gain, (st.mix.hall || 0) * 0.9 + w.hall);
}
function applyMix(ch, mix, now, ramp) {
  const set = (p, v) => { if (ramp) p.setTargetAtTime(v, now, 0.05); else p.value = v; };
  ['kick', 'snare', 'cl', 'hat', 'open', 'tom'].forEach(k => set(ch.dk[k].gain, mix[k] == null ? 1 : mix[k]));
  set(ch.eqAir.gain, -14 + 20 * (mix.tone == null ? 0.8 : mix.tone));
  set(ch.drums.gain, mix.drums * 0.68); set(ch.bass.gain, mix.bass * 1.1); set(ch.lead.gain, mix.lead); set(ch.pad.gain, mix.pad * 0.75);
  set(ch.gtr.gain, (mix.gtr == null ? 0.75 : mix.gtr) * 1.1); set(ch.horn.gain, (mix.horn == null ? 0.75 : mix.horn) * 1.1); set(ch.tuba.gain, (mix.tuba == null ? 0.8 : mix.tuba) * 1.1); set(ch.bone.gain, (mix.bone == null ? 0.8 : mix.bone) * 1.1);
  set(ch.rvSend.gain, mix.hall * 0.9 + (ch.worldHall || 0)); set(ch.vox.gain, (mix.vox == null ? 0.8 : mix.vox) * 1.3); set(ch.drive.gain, 0.65 + mix.loud * 0.95);
}
function duckAt(ch, t, S, dur) {
  const p = S.mix.pump; if (p <= 0.02) return;
  const len = Math.min(0.24, dur * 3.2);
  [[ch.dB, 0.9], [ch.dP, 1], [ch.dL, 0.6], [ch.dG, 0.5], [ch.dH, 0.4]].forEach(([g, k]) => {
    const lo = Math.max(0.05, 1 - p * 0.9 * k);
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(lo, t); g.gain.linearRampToValueAtTime(1, t + len);
  });
}
function baseCut(S) { return STYLES[S.style].lp || 18000; }
function echoAmount(S) { return Math.max(S.fx.echo ? 0.45 : 0, (S.px - 0.5) * 0.7, 0); }
function leadCut(S) { return 500 + Math.pow(S.px, 2) * 9000; }

/* ---------- Abwechslung ---------- */
function mutDeg(S, d, idx, bar) {
  if (d === REST) return d;
  const v = S.mix.vary == null ? 0.6 : S.mix.vary, grp = Math.floor(bar / 4), boost = bar % 4 === 3 ? 1.8 : 1, q = H(S.seed || 1, idx * 31 + grp * 7 + 1, 11);
  if (q < v * 0.1 * boost) return REST;
  if (q < v * 0.38 * boost) return Math.max(DEG_MIN, Math.min(DEG_MAX, d + [-2, -1, 1, 2][Math.floor(H(S.seed || 1, idx + grp, 13) * 4)]));
  return d;
}

/* ---------- Ein Schritt (1/16) ---------- */
function playTrack(ctx, ch, k, tr, s, tt, dur, nf, chordDeg) {
  const nn = tr.n[s]; if (nn == null || nn < 0) return;
  if (k === 'bass') V.bass(ctx, ch.bass, tt, nf(chordDeg + nn, -1 + tr.oct), dur * tr.len * (tr.type === '808' ? 1.5 : 0.8), tr.type, 0.5);
  else if (k === 'gtr') {
    if (tr.type === 'strum') [0, 2, 4].forEach((q, j) => V.guitar(ctx, ch.gtr, tt + j * 0.014, nf(chordDeg + q, tr.oct), dur * tr.len * 0.9, 'ac', 0.2 - j * 0.03));
    else V.guitar(ctx, ch.gtr, tt, nf(chordDeg + nn, tr.oct), dur * tr.len * 0.9, tr.type, 0.3);
  } else if (k === 'tuba' || k === 'bone') V.horn(ctx, ch[k], tt, nf(chordDeg + nn, tr.oct), dur * tr.len * 0.95, tr.type, 0.08);
  else V.horn(ctx, ch.horn, tt, nf(chordDeg + nn, tr.oct), dur * tr.len * 0.95, tr.type, 0.12);
}
/* ---------- v112: Akkord-Klangvielfalt je Stil ---------- */
const CHST = {
  dance: { t: 'add9', v: 'open', pad: 'strings', comp: 'off', stab: 'pluck' }, techno: { t: 'p5', v: 'open', pad: 'warm', comp: 'pluck', stab: 'saw' }, berlin: { t: 'sus2', v: 'open', pad: 'glass', comp: 'hold', stab: 'organ' },
  western: { t: 'p5', v: 'open', pad: 'warm', comp: 'strum', stab: 'gtr' }, summer: { t: 'add9', v: 'open', pad: 'epiano', comp: 'off', stab: 'bell' }, phonk: { t: 'sus4', v: 'open', pad: 'choir', comp: 'hold', stab: 'bell' },
  organ: { t: 'sev', v: 'drop2', pad: 'organ', comp: 'charl', stab: 'brass' }, tw20: { t: 'sev', v: 'drop2', pad: 'organ', comp: 'charl', stab: 'brass' }, sw30: { t: 'sev', v: 'drop2', pad: 'strings', comp: 'charl', stab: 'brass' }, big40: { t: 'sev', v: 'drop2', pad: 'brass', comp: 'off', stab: 'brass' },
  rock50: { t: 'tri', v: 'tri', pad: 'organ', comp: 'pluck', stab: 'gtr' }, s60: { t: 'tri', v: 'tri', pad: 'organ', comp: 'pluck', stab: 'gtr' }, disco70: { t: 'sev', v: 'open', pad: 'strings', comp: 'off', stab: 'epiano' },
  synth80: { t: 'sev', v: 'open', pad: 'supersaw', comp: 'pluck', stab: 'saw' }, euro90: { t: 'tri', v: 'tri', pad: 'supersaw', comp: 'pluck', stab: 'saw' }, y2000: { t: 'sev', v: 'open', pad: 'glass', comp: 'off', stab: 'pluck' },
  y2010: { t: 'add9', v: 'tri', pad: 'supersaw', comp: 'off', stab: 'saw' }, y2020: { t: 'add9', v: 'open', pad: 'epiano', comp: 'off', stab: 'bell' }, trap: { t: 'sus2', v: 'open', pad: 'glass', comp: 'hold', stab: 'bell' },
  melodic: { t: 'add9', v: 'open', pad: 'supersaw', comp: 'pluck', stab: 'pluck' }, french: { t: 'sev', v: 'open', pad: 'strings', comp: 'off', stab: 'saw' }, ukg: { t: 'sev', v: 'drop2', pad: 'epiano', comp: 'off', stab: 'epiano' }, hyper: { t: 'tri', v: 'tri', pad: 'supersaw', comp: 'pluck', stab: 'saw' },
  reggaeton: { t: 'tri', v: 'tri', pad: 'warm', comp: 'off', stab: 'pluck' }, afro: { t: 'add9', v: 'open', pad: 'epiano', comp: 'off', stab: 'bell' }, dnb: { t: 'sev', v: 'open', pad: 'strings', comp: 'hold', stab: 'pluck' },
  lofi: { t: 'cl', v: 'drop2', pad: 'epiano', comp: 'pluck', stab: 'epiano' }, schlager: { t: 'tri', v: 'tri', pad: 'strings', comp: 'pluck', stab: 'brass' }
};
const CHT = { tri: [0, 2, 4], sev: [0, 2, 4, 6], add9: [0, 2, 4, 8], sus2: [0, 1, 4], sus4: [0, 3, 4], p5: [0, 4, 7], cl: [0, 2, 4, 6, 8], m6: [0, 2, 4, 5] };
function chordOffs(type, voic, inv) {
  let k = (CHT[type] || CHT.tri).slice(); if (inv) k = k.map((x, i) => i < inv ? x + 7 : x);
  if (voic === 'open' && k.length >= 3) k = [k[0], k[2], k[1] + 7].concat(k.slice(3));
  if (voic === 'drop2' && k.length >= 4) { const q = k.slice().sort((a, b) => a - b), d = q[q.length - 2] - 7; k = [d].concat(q.filter((_, i) => i !== q.length - 2)); }
  return k;
}
V.padK = function (ctx, out, t, freqs, dur, v, cut, kind) {
  const n = freqs.length, att = { strings: 0.5, organ: 0.03, epiano: 0.005, warm: 0.3, glass: 0.7, brass: 0.07, choir: 0.45, supersaw: 0.1 }[kind] || 0.2, rel = Math.min(0.5, dur * 0.3);
  freqs.forEach((fr, i) => {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null; lp.type = 'lowpass'; lp.Q.value = 0.6;
    const vv = v * (kind === 'organ' ? 0.9 : kind === 'supersaw' ? 0.55 : 1) * (n > 3 ? 0.85 : 1), co = Math.min(cut * 0.4 + 300, 3000);
    let oscs = [], lfo = null, lg = null;
    const mo = (type, m, det, gn, dest) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = fr * m; o.detune.value = det; og.gain.value = gn; o.connect(og); og.connect(dest || lp); o.start(t); o.stop(t + dur + rel + 0.1); oscs.push(o); return og; };
    if (kind === 'strings') { lp.frequency.setValueAtTime(co * 0.5 + 200, t); lp.frequency.linearRampToValueAtTime(co + 500, t + dur * 0.5); [-14, 0, 14].forEach(d => mo('sawtooth', 1, d, 0.4)); }
    else if (kind === 'organ') { lp.frequency.value = 7000; [[1, 1], [2, 0.7], [3, 0.45], [4, 0.3], [6, 0.2]].forEach(([m, gn]) => mo('sine', m, 0, gn * 0.4)); lfo = ctx.createOscillator(); lg = ctx.createGain(); lfo.frequency.value = 6; lg.gain.value = v * 0.12; lfo.connect(lg); lg.connect(g.gain); lfo.start(t); lfo.stop(t + dur + rel + 0.1); }
    else if (kind === 'epiano') { lp.frequency.value = 5000; mo('sine', 1, 0, 0.6); const md = ctx.createOscillator(), mg = ctx.createGain(); md.type = 'sine'; md.frequency.value = fr; mg.gain.setValueAtTime(fr * 2.2, t); mg.gain.exponentialRampToValueAtTime(fr * 0.15, t + 0.4); md.connect(mg); const car = ctx.createOscillator(), cg = ctx.createGain(); car.type = 'sine'; car.frequency.value = fr; mg.connect(car.frequency); cg.gain.value = 0.7; car.connect(cg); cg.connect(lp); md.start(t); car.start(t); md.stop(t + dur + rel + 0.1); car.stop(t + dur + rel + 0.1); }
    else if (kind === 'warm') { lp.frequency.value = Math.min(co, 1100); mo('triangle', 1, -5, 0.5); mo('triangle', 1, 5, 0.5); mo('sine', 0.5, 0, 0.35); }
    else if (kind === 'glass') { lp.frequency.value = 6500; mo('sine', 1, 0, 0.5); mo('sine', 2, 3, 0.22); mo('sine', 3, -4, 0.12); mo('triangle', 0.5, 0, 0.2); lfo = ctx.createOscillator(); lg = ctx.createGain(); lfo.frequency.value = 0.25; lg.gain.value = 600; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t); lfo.stop(t + dur + rel + 0.1); }
    else if (kind === 'brass') { lp.frequency.setValueAtTime(350, t); lp.frequency.linearRampToValueAtTime(Math.min(2400, co + 900), t + 0.18); mo('sawtooth', 1, -5, 0.5); mo('sawtooth', 1, 5, 0.5); }
    else if (kind === 'choir') { lp.frequency.value = 6000; const mix = ctx.createGain(); mix.gain.value = 1; [[700, 6], [1100, 7], [2500, 8]].forEach(([fc, q], j) => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fc; bp.Q.value = q; const bg = ctx.createGain(); bg.gain.value = [1, 0.7, 0.4][j] * 1.6; bp.connect(bg); bg.connect(lp); [-8, 0, 8].forEach(d => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = d; o.connect(bp); o.start(t); o.stop(t + dur + rel + 0.1); }); }); }
    else if (kind === 'supersaw') { lp.frequency.value = 4800; [-24, -12, 0, 12, 24].forEach(d => mo('sawtooth', 1, d, 0.25)); }
    else { lp.frequency.value = co; [-9, 9].forEach(d => mo('sawtooth', 1, d, 0.5)); }
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vv, t + att);
    if (kind === 'epiano') { g.gain.setTargetAtTime(vv * 0.35, t + 0.05, 0.6); } else g.gain.setValueAtTime(vv, Math.max(t + att, t + dur * 0.8));
    g.gain.setTargetAtTime(0.0001, t + dur * (kind === 'epiano' ? 1 : 0.97), rel / 3);
    lp.connect(g); if (pn) { pn.pan.value = n > 1 ? (i / (n - 1) - 0.5) * 0.8 : 0; g.connect(pn); pn.connect(out); } else g.connect(out);
  });
};
V.stabK = function (ctx, out, t, freqs, cut, v, kind, len) {
  freqs.forEach((fr, i) => {
    const lp = ctx.createBiquadFilter(), g = ctx.createGain(), pn = ctx.createStereoPanner ? ctx.createStereoPanner() : null; lp.type = 'lowpass'; const L = len || 0.2, e = t + L + 0.12; let dv = v;
    const mo = (type, m, det, gn) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = type; o.frequency.value = fr * m; o.detune.value = det; og.gain.value = gn; o.connect(og); og.connect(lp); o.start(t); o.stop(e); };
    if (kind === 'pluck') { lp.frequency.setValueAtTime(Math.min(cut + 3000, 7000), t); lp.frequency.exponentialRampToValueAtTime(500, t + 0.18); mo('sawtooth', 1, -6, 0.5); mo('sawtooth', 1, 6, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25); }
    else if (kind === 'organ') { lp.frequency.value = 6000; [[1, 1], [2, 0.6], [3, 0.4], [4, 0.25]].forEach(([m, gn]) => mo('sine', m, 0, gn * 0.5)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv, t + 0.01); g.gain.setValueAtTime(dv, t + L * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + L); }
    else if (kind === 'brass') { lp.frequency.setValueAtTime(400, t); lp.frequency.linearRampToValueAtTime(Math.min(2800, cut + 1000), t + 0.06); mo('sawtooth', 1, -5, 0.5); mo('sawtooth', 1, 5, 0.5); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv * 1.1, t + 0.025); g.gain.setValueAtTime(dv, t + L * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + L * 1.1); }
    else if (kind === 'epiano') { lp.frequency.value = 5500; const md = ctx.createOscillator(), mg = ctx.createGain(), car = ctx.createOscillator(), cg = ctx.createGain(); md.frequency.value = fr; mg.gain.setValueAtTime(fr * 1.8, t); mg.gain.exponentialRampToValueAtTime(fr * 0.1, t + 0.3); md.connect(mg); car.frequency.value = fr; mg.connect(car.frequency); car.connect(cg); cg.gain.value = 0.8; cg.connect(lp); md.start(t); car.start(t); md.stop(e + 0.3); car.stop(e + 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); }
    else if (kind === 'bell') { lp.frequency.value = 8000; mo('sine', 2, 0, 0.5); mo('sine', 5.4, 0, 0.18); mo('sine', 1, 0, 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv * 0.8, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); }
    else { lp.frequency.value = Math.min(cut + 800, 8000); mo('sawtooth', 1, 0, 0.5); mo('square', 1, 7, 0.3); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(dv, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2); }
    lp.connect(g); if (pn) { pn.pan.value = freqs.length > 1 ? (i / (freqs.length - 1) - 0.5) * 0.7 : 0; g.connect(pn); pn.connect(out); } else g.connect(out);
  });
};
function scheduleStep(ctx, ch, S, n, t, dur, live) {
  const sty = STYLES[S.style], sc = SCALES[S.scaleIdx], pat = S.beat ? { ...sty, ...S.beat } : sty;
  const s = n % 16, bar = Math.floor(n / 16);
  const tt = t + ((s % 2 === 1 && !S.fx.straight) ? (S.swingX != null ? S.swingX : sty.swing) * dur : 0);
  const B = !!S.blank, cut = leadCut(S) * ((STYLES[S.style] || {}).dark || 1), vary = B ? 0 : (S.mix.vary == null ? 0.6 : S.mix.vary), seed = S.seed || 1, rr = (a, b) => H(seed, a, b);
  const song = !!S.songMode, sec = song ? sectionAt(bar) : null, K = song ? sec.kind : '';
  const tr = song && sec.final && vary > 0.25 ? Math.pow(2, 2 / 12) : 1;
  const nf = (d, o) => noteFreq(sc, d, o) * tr;
  const leadT = S.leadType || sty.leadType;
  const useB = song && (K === 'verse' || K === 'build' || K === 'brk');
  const prog = useB ? (S.chordB || S.chordA || S.prog2) : (S.chordA || S.prog);
  const fixD = (useB ? (S.chordB || S.chordA) : S.chordA) ? ((c, d) => d) : fixDeg;
  const chordDeg = fixD(sc, prog[bar % prog.length]), nextDeg = fixD(sc, prog[(bar + 1) % prog.length]);
  let e = song ? 0.9 : 1 - S.py;
  const chill = song ? K === 'brk' : S.chill;

  // Aufbau: Live-Drop-Build oder Song-Aufbau
  let bi = null;
  if (song) {
    if (K === 'build') {
      bi = (sec.barIn * 16 + s) / (sec.bars * 16);
      if (sec.barIn === 0 && s === 0 && !B) {
        V.riser(ctx, ch.fx, tt, dur * sec.bars * 16);
        if (vary > 0.2) { ch.filt.frequency.cancelScheduledValues(tt); ch.filt.frequency.setValueAtTime(baseCut(S), tt); ch.filt.frequency.exponentialRampToValueAtTime(2500, tt + dur * sec.bars * 16 * 0.92); }
      }
      if (vary > 0.2 && sec.barIn === sec.bars - 1 && s === 0) V.swell(ctx, ch.fx, tt, dur * 14);
      if (vary > 0.3 && sec.barIn === sec.bars - 1 && s === 15) ch.fade.gain.setTargetAtTime(0.0001, tt, 0.01);
    }
    if (K === 'chorus' && sec.barIn === 0 && s === 0 && !B) { V.crash(ctx, ch.fx, tt); V.kick(ctx, ch.dk.kick, tt, 1.1); }
    if (n === 0) { ch.fade.gain.cancelScheduledValues(0); ch.fade.gain.setValueAtTime(1, Math.max(0, tt - 0.01)); }
    if (s === 0 && sec.barIn === 0) {
      if (K !== 'build' || vary <= 0.2) ch.filt.frequency.setTargetAtTime(K === 'brk' ? 900 : baseCut(S), tt, 0.25);
      if (K === 'brk' && sec.i > 0 && !B) V.crash(ctx, ch.fx, tt);
      if (K !== 'outro') ch.fade.gain.setTargetAtTime({ intro: 0.78, verse: 0.88, build: 0.92, chorus: 1, brk: 0.82 }[K], tt, K === 'chorus' ? 0.02 : 0.12);
    }
    if (K === 'outro' && sec.barIn === 0 && s === 0) { ch.fade.gain.setValueAtTime(1, tt); ch.fade.gain.linearRampToValueAtTime(0.0001, tt + dur * 16 * sec.bars * 0.96); }
  } else if (live && S.build) {
    const k = n - S.build.start;
    if (k === 0) V.riser(ctx, ch.fx, tt, dur * S.build.len);
    if (k >= S.build.len) { V.crash(ctx, ch.fx, tt); V.kick(ctx, ch.dk.kick, tt, 1.1); duckAt(ch, tt, S, dur); S.build = null; setUIBuild(false); }
    else bi = k / S.build.len;
  }
  const inBuild = bi !== null;
  if (inBuild && !song) e = Math.max(e, 0.5);

  ch.delay.delayTime.setTargetAtTime(Math.min(dur * 3, 1.4), tt, 0.3);
  if (S.fx.gate) { ch.gate.gain.setValueAtTime(1, tt); ch.gate.gain.setValueAtTime(0.1, tt + dur * 0.5); }

  // Ebenen
  let kickOn, snareOn, hatOn, bassOn, leadOn, stabOn, arpOn, padV, leadSoft = false;
  if (song) {
    kickOn = K === 'intro' || K === 'verse' || K === 'chorus' || K === 'outro';
    snareOn = K === 'verse' || K === 'chorus';
    hatOn = K !== 'brk';
    bassOn = K === 'verse' || K === 'chorus';
    leadSoft = K === 'verse';
    leadOn = K === 'chorus' || K === 'brk' || (K === 'verse' && sec.barIn >= Math.min(4, sec.bars / 2));
    stabOn = K === 'chorus' || (K === 'verse' && sec.barIn >= sec.bars / 2);
    arpOn = S.fx.arp || K === 'chorus' || (K === 'intro' && sec.barIn >= sec.bars / 2);
    padV = chill ? 0.11 : (K === 'intro' || K === 'outro') ? 0.08 : 0.05 + 0.03 * (1 - e);
  } else {
    kickOn = !chill && e > 0.28 && !inBuild; snareOn = !chill && e > 0.45; hatOn = e > 0.15 || chill;
    bassOn = !chill && !inBuild && e > 0.55; leadOn = (e > 0.65 || chill) && !inBuild; stabOn = !chill && e > 0.4;
    arpOn = S.fx.arp && !chill && e > 0.4;
    padV = chill ? 0.1 : 0.05 + 0.03 * (1 - e);
  }

  if (B) arpOn = false;
  // Fills und Varianten (Schlagzeug)
  const barEnd4 = bar % 4 === 3, barEnd8 = bar % 8 === 7;
  const fillOn = vary > 0.1 && barEnd4 && !inBuild && !chill && K !== 'outro' && !(K === 'intro' && sec.barIn < 4) && rr(bar, 31) < Math.min(1, (0.25 + vary * 0.7) * (barEnd8 ? 1.4 : 1));
  const fillType = Math.floor(rr(bar, 32) * 3), inFill = fillOn && s >= 12;
  const grp = Math.floor(bar / 4);
  const extraKick = vary > 0.15 && !S.fx.straight && !S.fx.half && rr(grp, 41) < vary * 0.5 ? [10, 14, 7][Math.floor(rr(grp, 42) * 3)] : -1;
  if (s === 0 && bar > 0 && bar % 8 === 0 && vary > 0.3 && kickOn && (!song || K === 'verse' || (K === 'chorus' && sec.barIn > 0)) && rr(bar, 33) < 0.7) V.crash(ctx, ch.fx, tt);

  // v105: mehr Abwechslung im Song (zweiter Refrain größer, zweite Strophe anders, Stopps, bewegter Filter)
  const prior = k => song && SONG_SECS.slice(0, sec.i).some(x => x.kind === k);
  const rep = song && K === 'chorus' && prior('chorus'), repV = song && K === 'verse' && prior('verse');
  const stopT = song && vary > 0.3 && !B && (K === 'verse' || K === 'chorus') && bar % 8 === 7 && s >= 12 && !fillOn && sec.barIn > 0 && rr(bar, 91) < 0.55;
  if (stopT) { kickOn = false; snareOn = false; bassOn = false; if (s === 15) V.snare(ctx, ch.dk.snare, tt, 0.9, false); }
  if (song && vary > 0.3 && !B && K === 'verse' && bar % 4 === 3 && s >= 8) leadOn = false;
  if (song && vary > 0.25 && !B && s === 0 && bar % 4 === 0 && (K === 'verse' || K === 'chorus')) ch.filt.frequency.setTargetAtTime(baseCut(S) * (K === 'chorus' ? 1 + 0.2 * rr(bar, 95) : 0.7 + 0.45 * rr(bar, 95)), tt, 0.5);
  if (rep && hatOn && !inBuild && !B && s % 2 === 1) V.hat(ctx, ch.dk.hat, tt, 0.07 + 0.03 * rr(n, 96), false);
  if (rep && !B && s === 0 && bar % 4 === 0 && sec.barIn > 0) V.crash(ctx, ch.fx, tt);
  // Akkorde
  const inv = rr(bar, 5) < vary * 0.45, cs = CHST[S.style] || { t: 'tri', v: 'tri', pad: null, comp: null, stab: null };
  const cType = (song && vary > 0.3 && bar % 8 === 7 && K !== 'outro' && K !== 'intro' && cs.t !== 'p5') ? 'sus4' : cs.t;
  const triad = chordOffs(cType, cs.v, inv ? 1 : 0).map(k => nf(chordDeg + k, 0));
  if (!S.chordsOff && s === 0 && (!B || S.chordA)) { if (cs.pad && !B) { V.padK(ctx, ch.pad, tt, triad, dur * 16 * 0.97, padV, cut, cs.pad); if (song && K === 'chorus') V.padK(ctx, ch.pad, tt, triad.map(f => f * 2), dur * 16 * 0.97, padV * 0.4, cut, cs.pad); } else V.pad(ctx, ch.pad, tt, triad, dur * 16 * 0.97, padV, cut, S.padWave || 'sawtooth'); }
  { const cm = cs.comp, hit2 = !cm || B ? pat.stab[s] === 'x' : cm === 'off' ? s % 4 === 2 : cm === 'pluck' ? s % 4 === 0 : cm === 'strum' ? (s === 0 || s === 8) : cm === 'charl' ? (s === 0 || s === 6 || s === 8 || s === 14) : false;
    if (!S.chordsOff && stabOn && hit2) { const sv = 0.062 * (sty.quiet || 1) * ((S.mix && S.mix.pad != null ? S.mix.pad : 0.4) / 0.4); if (cs.stab === 'gtr' && !B) triad.forEach((f, j) => V.guitar(ctx, ch.lead, tt + j * 0.014, f, dur * 3, 'ac', 0.16 - j * 0.02)); else if (cs.stab && !B) V.stabK(ctx, ch.lead, tt, triad.map(f => f * 2), cut, sv, cs.stab, dur * (cm === 'strum' ? 3 : 1.6)); else V.stab(ctx, ch.lead, tt, triad.map(f => f * 2), cut, sv); } }

  // Schlagzeug
  if (kickOn) {
    let kickHit = S.fx.straight ? s % 4 === 0 : S.fx.half ? (s === 0 || s === 10) : (hit(pat.kick, s) || s === extraKick);
    if (inFill && s >= 14 && fillType < 2) kickHit = false;
    if (kickHit) { V.kick(ctx, ch.dk.kick, tt, s === extraKick && !hit(pat.kick, s) ? 0.8 : 1); if (S.fx.sub) V.sub(ctx, ch.dk.kick, tt); duckAt(ch, tt, S, dur); }
  }
  if (snareOn && !inBuild) {
    const sn = S.fx.half ? s === 8 : hit(pat.snare, s);
    if (sn && !(inFill && fillType === 0 && s >= 12)) V.snare(ctx, ch.dk.snare, tt + (rr(n, 72) - 0.5) * 0.006 * vary, 0.9 * (1 - 0.08 * vary * rr(n, 73)), sty.clap);
    if (sty.clap && !B && !S.fx.half && !hit(pat.snare, s) && pat.snare === '................' && (s === 4 || s === 12) && !inFill) V.snare(ctx, ch.dk.cl, tt, 0.8, true);
    if (vary > 0.2 && (s === 7 || s === 15) && !hit(pat.snare, s) && !inFill && rr(n, 51) < vary * 0.25) V.snare(ctx, ch.dk.snare, tt, 0.25, false);
    if (inFill) {
      if (fillType === 0) V.snare(ctx, ch.dk.snare, tt, 0.4 + 0.18 * (s - 12), false);
      else if (fillType === 1 && (s === 13 || s === 15)) V.snare(ctx, ch.dk.snare, tt, 0.8, false);
      else if (fillType === 2 && s === 15) V.snare(ctx, ch.dk.snare, tt, 1, false);
    }
  }
  if (inBuild && !B && bi > 0.25 && (bi > 0.5 || s % 2 === 0)) V.snare(ctx, ch.dk.snare, tt, 0.4 + bi * 0.7, false);
  if (hatOn && !(song && inBuild && bi > 0.75)) {
    if (chill) { if (s % 4 === 2) V.hat(ctx, ch.dk.hat, tt, 0.12, false); }
    else {
      const hv = 1 - vary * 0.35 + vary * 0.7 * rr(n, 61);
      const hj = (rr(n, 71) - 0.5) * 0.011 * vary; if (hit(pat.hat, s)) V.hat(ctx, ch.dk.hat, tt + hj, (s % 4 === 2 ? 0.26 : 0.16) * 1.25 * hv, false);
      if (hit(pat.open, s) && !(song && (K === 'intro' || K === 'outro')) || (inFill && fillType === 2 && (s === 12 || s === 14))) V.hat(ctx, ch.dk.open, tt, 0.28, true);
      if (vary > 0.25 && s % 4 === 3 && rr(n, 62) < vary * 0.18) V.hat(ctx, ch.dk.hat, tt + dur / 2, 0.14, false);
    }
  }

  // Eigene Zusatz-Schlagzeugspuren (Clap, Tom)
  const pk = k => pat[k] || '................';
  if (snareOn && !inBuild && hit(pk('cl'), s)) V.snare(ctx, ch.dk.cl, tt, 0.85, true);
  if (kickOn && !inBuild && hit(pk('tom'), s)) V.tom(ctx, ch.dk.tom, tt, s < 8 ? 1 : 0.75);

  // Eigene Spuren: Bass, Gitarre, Bläser (Töne relativ zum Akkord)
  const T = S.tracks || {};
  const gtrOn = song ? (K === 'verse' || K === 'chorus' || K === 'brk') : (!chill && !inBuild && e > 0.3);
  const hornOn = song ? (K === 'chorus' || K === 'verse' || K === 'brk') : (!chill && !inBuild && e > 0.3);
  if (T.gtr && gtrOn) playTrack(ctx, ch, 'gtr', T.gtr, s, tt, dur, nf, chordDeg);
  if (T.horn && hornOn) playTrack(ctx, ch, 'horn', T.horn, s, tt, dur, nf, chordDeg);
  if (T.tuba && hornOn) playTrack(ctx, ch, 'tuba', T.tuba, s, tt, dur, nf, chordDeg);
  if (T.bone && hornOn) playTrack(ctx, ch, 'bone', T.bone, s, tt, dur, nf, chordDeg);

  // Bass / Acid
  if (T.bass && bassOn && !S.fx.acid) playTrack(ctx, ch, 'bass', T.bass, s, tt, dur, nf, chordDeg);
  else if (bassOn && !S.fx.acid && hit(pat.bass, s)) {
    let bdeg = chordDeg, boct = -1; const q = rr(n, 71);
    if (repV && rr(n, 97) < 0.3) boct = 0; else if (q < vary * 0.18) boct = 0; else if (q < vary * 0.32) bdeg += 4; else if (s >= 14 && q < vary * 0.5) bdeg = nextDeg;
    if (sty.bassType === 'walk') bdeg += [0, 2, 4, 2][(s >> 2) % 4];
    V.bass(ctx, ch.bass, tt, nf(bdeg, boct), sty.bassType === '808' ? dur * 3 : dur * 1.6, sty.bassType, 0.5 * (sty.bassMul || 1), sty.sub || 0);
  }
  const acidOn = song ? (K === 'verse' || K === 'chorus') : (!chill && !inBuild && e > 0.3);
  if (S.fx.acid && acidOn) {
    const d = S.acidLine[s];
    if (d >= 0) V.acid(ctx, ch.bass, tt, nf(d + chordDeg, -1), dur, s % 4 === 0 || s === 7, cut);
  }

  // Melodie
  const per = countAll(pat.lead);
  if (leadOn && !inBuild && hit(pat.lead, s) && (!chill || s % 8 === 0)) {
    const idx = bar * per + countBefore(pat.lead, s);
    let M = S.melody, d0;
    if (song && K === 'verse') { if (S.melodyLock) { d0 = S.melody[idx % M.length]; if (d0 !== REST) d0 += [0, 2, -1, 1][idx % 4]; } else { M = S.melodyB && S.melodyB.length ? S.melodyB : S.melody; d0 = M[idx % M.length]; } }
    else d0 = M[idx % M.length];
    let deg = S.melodyLock ? d0 : mutDeg(S, d0, idx, bar);
    if (song && K === 'chorus' && !B && !S.melodyLock && vary > 0.15 && !chill) deg = chordDeg + hookOff(seed, bar, s >> 1, false);
    if (deg !== REST) V.lead(ctx, ch.lead, tt, nf(deg, 1 + octFor(S, s, bar, n)), dur, leadT, chill ? cut * 0.4 : cut, (chill ? 0.1 : leadSoft ? 0.11 : 0.17) * (sty.quiet || 1));
    if (rep && !chill && deg !== REST) V.lead(ctx, ch.lead, tt, nf(deg, 2 + octFor(S, s, bar, n)), dur, leadT, cut, 0.07 * (sty.quiet || 1));
  }
  // Gegenmelodie
  if (vary > 0.2 && (song ? (K === 'chorus' || repV) : (e > 0.65 && !chill && !inBuild)) && !hit(pat.lead, s) && s % 4 === 2 && rr(n, 21) < vary * 0.55)
    V.lead(ctx, ch.lead, tt, nf(chordDeg + [2, 4, 7][Math.floor(rr(n, 22) * 3)], 2), dur, 'pluck', cut, 0.06 * (sty.quiet || 1));
  if (S.fx.stutter && !chill && e > 0.3) {
    const deg0 = S.melody[Math.floor(n / 4) % S.melody.length], deg = deg0 === REST ? 0 : deg0, f = nf(deg, 1 + octFor(S, s, bar, n));
    V.lead(ctx, ch.lead, tt, f, dur * 0.4, 'square', cut, 0.12); V.lead(ctx, ch.lead, tt + dur / 2, f, dur * 0.4, 'square', cut, 0.1);
    V.hat(ctx, ch.dk.hat, tt + dur / 2, 0.15, false);
  }
  if (arpOn && !chill) V.arp(ctx, ch.lead, tt, nf(chordDeg + [0, 2, 4, 7][s % 4], 2), 0.09 * (sty.quiet || 1));
  if (S.fx.vocal && !chill && e > 0.35 && S.vox[s]) V.vocal(ctx, ch.lead, tt, nf(chordDeg + [0, 2, 4][(s >> 2) % 3], 1), 0.15);

  // Auto-DJ (nur live)
  if (live && s === 0) autoDJ(bar);
}

/* ---------- Live-Wiedergabe ---------- */
let songT0 = 0, voiceSrc = null;
let ctx = null, chain = null, analyser = null, timer = null, nextT = 0, stepN = 0, vizRAF = 0, wakeLock = null;
function initAudio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    (function trackSrc(c) { const live = c.__live = new Set(); ['createOscillator', 'createBufferSource'].forEach(k => { const o = c[k].bind(c); c[k] = function () { const n = o(); if (st.playing) { live.add(n); n.addEventListener('ended', () => live.delete(n)); } return n; }; }); })(ctx);
    chain = buildChain(ctx);
    analyser = ctx.createAnalyser(); analyser.fftSize = 64;
    chain.master.connect(analyser); analyser.connect(ctx.destination);
    applyChainSettings();
  }
  if (ctx.state === 'suspended') ctx.resume();
}
function applyFxNodes(ch, S, now, ramp) {
  const f = S.fx || {}, set = (p, v) => { if (ramp) p.setTargetAtTime(v, now, 0.04); else p.value = v; };
  set(ch.trem.gain, f.trem ? 0.55 : 1); set(ch.lfoG.gain, f.trem ? 0.42 : 0);
  if (ramp) ch.lfo.frequency.setTargetAtTime(Math.max(2, (S.bpm || st.bpm) / 60 * 2), now, 0.04); else ch.lfo.frequency.value = Math.max(2, (S.bpm || st.bpm) / 60 * 2);
  set(ch.phHP.frequency, f.phone ? 550 : 20); set(ch.phLP.frequency, f.phone ? 3200 : 20000);
}
function applyChainSettings() {
  if (!chain) return;
  const now = ctx.currentTime;
  chain.wet.gain.setTargetAtTime(echoAmount(st), now, 0.1);
  if (!st.songMode) chain.filt.frequency.setTargetAtTime(st.chill ? 700 : baseCut(st), now, 0.35);
  applyFxNodes(chain, st, now, true);
  if (!st.fx.gate) { chain.gate.gain.cancelScheduledValues(now); chain.gate.gain.setValueAtTime(1, now); }
}
function tick() {
  const dur = 60 / st.bpm / 4;
  while (nextT < ctx.currentTime + 0.25) {
    if (st.songMode && stepN >= SONG_BARS * 16) {
      if (!st.songDone) { st.songDone = true; setTimeout(() => { if (st.playing && st.songDone) stop(); }, Math.max(0, nextT - ctx.currentTime + 2.5) * 1000); }
      return;
    }
    scheduleStep(ctx, chain, st, stepN, nextT, dur, true);
    nextT += dur; stepN++;
  }
}
function applyPocket(c, cx, t0, buf, off) {
  if (!c.duck || !c.pocket) return; const d = buf.getChannelData(0), sr = buf.sampleRate, hop = Math.floor(sr / 20), n = Math.floor((d.length - off * sr) / hop); if (n < 4) return;
  const raw = new Float32Array(n); let mx = 0; for (let i = 0; i < n; i++) { let e = 0; const s0 = Math.floor(off * sr) + i * hop; for (let k = 0; k < hop; k += 4) e += d[s0 + k] * d[s0 + k]; raw[i] = Math.sqrt(e / (hop / 4)); mx = Math.max(mx, raw[i]); }
  const dc = new Float32Array(n), pc = new Float32Array(n); let y = 0; for (let i = 0; i < n; i++) { const v = Math.min(1, raw[i] / Math.max(1e-6, mx * 0.3)); y += (v - y) * (v > y ? 0.7 : 0.1); dc[i] = 1 - 0.3 * y; pc[i] = -6 * y; }
  const dur = n * hop / sr; c.duck.gain.cancelScheduledValues(t0); c.pocket.gain.cancelScheduledValues(t0); c.duck.gain.setValueAtTime(1, t0); c.duck.gain.setValueCurveAtTime(dc, t0 + 0.001, dur); c.pocket.gain.setValueCurveAtTime(pc, t0 + 0.001, dur);
}
function play(song) {
  if (st.playing) stop();
  if (song) setForm(activeForm());
  st.songMode = !!song; st.songDone = false;
  initAudio(); regenIfEmpty();
  chain.fade.gain.cancelScheduledValues(0); chain.fade.gain.setValueAtTime(1, ctx.currentTime);
  if (!song) chain.filt.frequency.setTargetAtTime(st.chill ? 700 : baseCut(st), ctx.currentTime, 0.1);
  stepN = 0; nextT = ctx.currentTime + 0.08; songT0 = nextT; st.playing = true;
  if (song && st.voiceWet && !st.voiceMute && !rec.active) {
    voiceSrc = ctx.createBufferSource(); voiceSrc.buffer = st.voiceWet; voiceSrc.connect(chain.vox); try { const vr = ctx.createGain(); vr.gain.value = 0.45; voiceSrc.connect(vr); vr.connect(chain.rvSend); } catch (e) {} voiceSrc.start(songT0, Math.min(st.nudge / 1000 + (st.voiceOff || 0), st.voiceWet.duration - 0.01)); try { applyPocket(chain, ctx, songT0, st.voiceWet, st.nudge / 1000 + (st.voiceOff || 0)); } catch (e) {}
  }
  timer = setInterval(tick, 25); tick();
  const b = $('#btn-play'), sb = $('#btn-song');
  if (song) { sb.textContent = '■ STOP'; sb.classList.add('stop'); } else { b.textContent = '■ STOP'; b.classList.add('stop'); }
  try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(l => { wakeLock = l; }).catch(() => {}); } catch (e) {}
  updateStatus(); vizLoop();
}
function stop() {
  if (rec.active) finishRec();
  try { if (voiceSrc) { voiceSrc.stop(); voiceSrc = null; } } catch (e) {}
  clearInterval(timer); st.playing = false; st.build = null; setUIBuild(false);
  const b = $('#btn-play'), sb = $('#btn-song');
  b.textContent = '▶ PLAY'; b.classList.remove('stop'); sb.textContent = '▶ Ganzen Song spielen'; sb.classList.remove('stop');
  if (chain && ctx.__live && ctx.__live.size) { const t0 = ctx.currentTime, g = chain.L.kill.gain; g.cancelScheduledValues(0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(0, t0 + 0.03); const dead = [...ctx.__live]; ctx.__live.clear(); setTimeout(() => { dead.forEach(n => { try { n.stop(); } catch (e) {} }); const t1 = ctx.currentTime; g.cancelScheduledValues(0); g.setValueAtTime(0, t1); g.linearRampToValueAtTime(1, t1 + 0.04); }, 60); }
  if (chain) { chain.fade.gain.cancelScheduledValues(0); chain.fade.gain.setValueAtTime(1, ctx.currentTime); try { chain.duck.gain.cancelScheduledValues(0); chain.duck.gain.setValueAtTime(1, ctx.currentTime); chain.pocket.gain.cancelScheduledValues(0); chain.pocket.gain.setValueAtTime(0, ctx.currentTime); } catch (e) {} chain.dB.gain.cancelScheduledValues(0); chain.dB.gain.value = 1; chain.dL.gain.cancelScheduledValues(0); chain.dL.gain.value = 1; chain.dP.gain.cancelScheduledValues(0); chain.dP.gain.value = 1; }
  st.songMode = false; updateTimeline(-1);
  try { if (wakeLock) { wakeLock.release(); wakeLock = null; } } catch (e) {}
  updateStatus();
}
function regenIfEmpty() { if (!st.melody.length) regen(); }
function vizLoop() {
  cancelAnimationFrame(vizRAF);
  const data = new Uint8Array(analyser.frequencyBinCount);
  (function frame() {
    analyser.getByteFrequencyData(data);
    vizBars.forEach((b, i) => { b.style.height = (st.playing ? 4 + (data[i + 1] / 255) * 20 : 6) + 'px'; });
    if (st.playing) { const dur0 = 60 / st.bpm / 4, cs = ((Math.floor(stepN - (nextT - ctx.currentTime) / dur0) % 16) + 16) % 16; if (cs !== bePrev) { const cells = document.querySelectorAll('.be-c, .rl-c'); cells.forEach(c => c.classList.toggle('ph', +c.dataset.i === cs)); bePrev = cs; } }
    else if (bePrev !== -1) { document.querySelectorAll('.be-c.ph, .rl-c.ph').forEach(c => c.classList.remove('ph')); bePrev = -1; }
    if (st.playing && st.songMode) { const dur = 60 / st.bpm / 4; updateTimeline(Math.max(0, Math.floor((stepN - (nextT - ctx.currentTime) / dur) / 16))); }
    if (st.playing) vizRAF = requestAnimationFrame(frame);
    else vizBars.forEach(b => { b.style.height = '6px'; });
  })();
}

/* ---------- Stimme aufnehmen ---------- */
const rec = { active: false, chunks: [], t0: 0, stream: null, src: null, proc: null };
const VFX = { clean: 'Natur', hall: 'Hall', echo: 'Echo', chorus: 'Chor', robot: 'Roboter', alien: 'Alien', radio: 'Radio' };
const OAC_ = () => window.OfflineAudioContext || window.webkitOfflineAudioContext;
function voiceFx(oc, src, kind) {
  const mkg = v => { const g = oc.createGain(); g.gain.value = v; return g; };
  const hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90;
  const pres = oc.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.gain.value = 3;
  const cp = oc.createDynamicsCompressor(); cp.threshold.value = -24; cp.ratio.value = 4; cp.attack.value = 0.005; cp.release.value = 0.15;
  src.connect(hp); hp.connect(pres); pres.connect(cp);
  const out = mkg(1), dur = 60 / st.bpm / 4;
  if (kind === 'hall') { const rv = oc.createConvolver(); rv.buffer = makeImpulse(oc); const w = mkg(0.6); cp.connect(out); cp.connect(rv); rv.connect(w); w.connect(out); }
  else if (kind === 'echo') { const d = oc.createDelay(2), fb = mkg(0.4), w = mkg(0.5); d.delayTime.value = dur * 3; cp.connect(out); cp.connect(d); d.connect(fb); fb.connect(d); d.connect(w); w.connect(out); }
  else if (kind === 'chorus') {
    const dg = mkg(0.7); cp.connect(dg); dg.connect(out);
    [[-1, 0.018, 0.35], [1, 0.026, 0.27]].forEach(([side, base, f]) => {
      const d = oc.createDelay(0.1), lfo = oc.createOscillator(), lg = mkg(0.004), pan = oc.createStereoPanner();
      d.delayTime.value = base; lfo.frequency.value = f; lfo.connect(lg); lg.connect(d.delayTime); lfo.start(0); pan.pan.value = side * 0.8;
      cp.connect(d); d.connect(pan); pan.connect(out);
    });
  }
  else if (kind === 'robot' || kind === 'alien') {
    const rm = mkg(0), o = oc.createOscillator(); o.type = kind === 'robot' ? 'square' : 'sine'; o.frequency.value = kind === 'robot' ? 55 : 330; o.connect(rm.gain); o.start(0);
    const post = mkg(kind === 'robot' ? 1.3 : 1.6); cp.connect(rm); rm.connect(post); post.connect(out);
    if (kind === 'alien') { const dg = mkg(0.25); cp.connect(dg); dg.connect(out); }
  }
  else if (kind === 'radio') {
    const h2 = oc.createBiquadFilter(), l2 = oc.createBiquadFilter(), ws = oc.createWaveShaper(), g = mkg(0.7);
    h2.type = 'highpass'; h2.frequency.value = 600; l2.type = 'lowpass'; l2.frequency.value = 3400;
    const c = new Float32Array(1024); for (let i = 0; i < 1024; i++) c[i] = Math.tanh((i / 512 - 1) * 5); ws.curve = c;
    cp.connect(h2); h2.connect(l2); l2.connect(ws); ws.connect(g); g.connect(out);
  }
  else cp.connect(out);
  return out;
}

/* ---------- Auto-Tune: Stimme auf die Töne der Tonart ziehen ---------- */
const TUNE = { off: ['Aus', 0, 0], soft: ['Sanft', 0.5, 0.25], mid: ['Normal', 0.85, 0.45], hard: ['Robo', 1, 0.85] };
st.tune = 'off'; st.tuneScale = -1;
function detectPitch(x, sr) {
  const D = 4, n = Math.floor(x.length / D), y = new Float32Array(n);
  for (let i = 0; i < n; i++) { let s = 0; for (let k = 0; k < D; k++) s += x[i * D + k]; y[i] = s / D; }
  const fs = sr / D, W = 256, tauMax = Math.min(Math.floor(fs / 70), 200), tauMin = Math.floor(fs / 900), hop = 64;
  const nf = Math.max(0, Math.floor((n - W - tauMax) / hop)), f0 = new Float32Array(nf), d = new Float32Array(tauMax + 1);
  for (let f = 0; f < nf; f++) {
    const o = f * hop; let e = 0; for (let i = 0; i < W; i++) e += y[o + i] * y[o + i];
    if (e / W < 1e-4) { f0[f] = 0; continue; }
    let run = 0; d[0] = 1;
    for (let t = 1; t <= tauMax; t++) {
      let s = 0; for (let i = 0; i < W; i++) { const q = y[o + i] - y[o + i + t]; s += q * q; }
      run += s; d[t] = run > 0 ? s * t / run : 1;
    }
    let best = -1;
    for (let t = tauMin; t < tauMax; t++) { if (d[t] < 0.18) { while (t + 1 < tauMax && d[t + 1] < d[t]) t++; best = t; break; } }
    if (best < 0) { f0[f] = 0; continue; }
    const a = d[best - 1], b = d[best], c = d[best + 1], den = a - 2 * b + c;
    const tau = den !== 0 ? best + 0.5 * (a - c) / den : best;
    f0[f] = fs / tau;
  }
  return { f0, hopS: hop * D };
}
function autoTune(x, sr, scaleIdx, mode, harm) {
  const [, strength, speed] = harm ? [0, 1, 0.4] : TUNE[mode]; if (!strength) return x;
  const sc = SCALES[scaleIdx], allowed = new Set(sc.notes.map(v => (v + sc.rs) % 12));
  const { f0, hopS } = detectPitch(x, sr), nf = f0.length; if (!nf) return x;
  // Zielton je Stück Stimme: Median glätten, nächsten erlaubten Ton wählen, mit Trägheit
  const ratio = new Float32Array(nf); let tgt = null, cur = 1;
  for (let f = 0; f < nf; f++) {
    const w = []; for (let k = -2; k <= 2; k++) { const v = f0[Math.min(nf - 1, Math.max(0, f + k))]; if (v > 0) w.push(v); }
    if (f0[f] <= 0 || w.length < 3) { tgt = null; cur += (1 - cur) * 0.5; ratio[f] = cur; continue; }
    w.sort((a, b) => a - b); const m = 69 + 12 * Math.log2(w[w.length >> 1] / 440);
    if (tgt === null || Math.abs(m - tgt) > 0.7 || !allowed.has(((tgt % 12) + 12) % 12)) {
      let bt = null, bd = 99; for (let k = -6; k <= 6; k++) { const t = Math.round(m) + k; if (!allowed.has(((t % 12) + 12) % 12)) continue; const dd = Math.abs(t - m); if (dd < bd) { bd = dd; bt = t; } }
      tgt = bt;
    }
    let tg = tgt; if (harm) { let c = 0; while (c < harm) { tg++; if (allowed.has(((tg % 12) + 12) % 12)) c++; } }
    const want = Math.pow(2, (tg - m) * strength / 12);
    cur += (Math.min(harm ? 1.9 : 1.5, Math.max(harm ? 0.6 : 0.66, want)) - cur) * speed; ratio[f] = cur;
  }
  const out = new Float32Array(x.length), N = x.length;
  const at = (arr, pos) => { const p = Math.min(arr.length - 1, Math.max(0, pos / hopS)), i = Math.floor(p), j = Math.min(arr.length - 1, i + 1); return arr[i] + (arr[j] - arr[i]) * (p - i); };
  let tOut = 0, tA = 0;
  while (tOut < N) {
    const fi = Math.min(nf - 1, Math.max(0, Math.round(tOut / hopS)));
    const voiced = f0[fi] > 0; const r = voiced ? at(ratio, tOut) : 1;
    const P = voiced ? Math.max(40, Math.round(sr / f0[fi])) : 256, Ps = P / r, g = 1 / r;
    // Analysemarke nahe am Ausgabe-Zeitpunkt halten (Stimme bleibt zeitlich am Platz)
    if (!voiced || Math.abs(tA - tOut) > 4 * P) tA = tOut; else { while (tA + P / 2 < tOut) tA += P; while (tA - P / 2 > tOut) tA -= P; }
    const cs = Math.round(tA), cd = Math.round(tOut);
    for (let k = -P; k < P; k++) {
      const si = cs + k, di = cd + k; if (si < 0 || si >= N || di < 0 || di >= N) continue;
      out[di] += x[si] * g * (0.5 + 0.5 * Math.cos(Math.PI * k / P));
    }
    tOut += Ps;
  }
  let pk = 0; for (let i = 0; i < N; i += 3) pk = Math.max(pk, Math.abs(out[i]));
  if (pk > 0.98) { const k = 0.95 / pk; for (let i = 0; i < N; i++) out[i] *= k; }
  return out;
}
function needsRetune() { return (st.tune !== 'off' || (st.harmony && st.harmony !== 'off')) && st.voiceRaw && st.tuneScale !== st.scaleIdx; }
async function renderVoice() {
  const raw = st.voiceRaw; if (!raw) return;
  await new Promise(r => setTimeout(r, 20));
  const sr = raw.sr, tail = (st.voiceFx === 'hall' || st.voiceFx === 'echo') ? 3 : 0.5;
  const oc = new (OAC_())(2, Math.ceil((raw.data.length / sr + tail) * sr), sr);
  const b = oc.createBuffer(1, raw.data.length, sr); let base = st.tune === 'off' ? raw.data : autoTune(raw.data, sr, st.scaleIdx, st.tune);
  if (st.harmony && st.harmony !== 'off') { const h3 = autoTune(raw.data, sr, st.scaleIdx, 'x', 2), h5 = st.harmony === '35' ? autoTune(raw.data, sr, st.scaleIdx, 'x', 4) : null, mx = new Float32Array(base.length); for (let i = 0; i < mx.length; i++) mx[i] = base[i] * 0.9 + (h3[i] || 0) * 0.5 + (h5 ? (h5[i] || 0) * 0.4 : 0); base = mx; }
  b.copyToChannel(base, 0); st.tuneScale = st.scaleIdx;
  const src = oc.createBufferSource(); src.buffer = b;
  voiceFx(oc, src, st.voiceFx).connect(oc.destination); src.start(0);
  st.voiceWet = await oc.startRendering();
}
function recMsg(t) { $('#rec-msg').textContent = t; }
function refreshVoiceUI() {
  $$('#tune-grid button,#sing-tune button').forEach(b => b.classList.toggle('active-pink', b.dataset.tune === st.tune)); $('#tune-key').textContent = 'Tonart: ' + SCALES[st.scaleIdx].name;
  $$('#vfx-grid button').forEach(b => b.classList.toggle('active-pink', b.dataset.vfx === st.voiceFx));
  const has = !!st.voiceWet;
  $('#btn-vdel').disabled = !has; $('#btn-wav-voice').disabled = !has;
}
/* ---------- Mikrofon-Freigabe ---------- */
const MIC_OPTS = { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } };
async function micState() {
  try { if (navigator.permissions && navigator.permissions.query) return (await navigator.permissions.query({ name: 'microphone' })).state; } catch (e) {}
  return 'unknown';
}
function micBlockReason() {
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return 'Dieses Gerät oder dieser Browser kann kein Mikrofon nutzen.';
  if (!window.isSecureContext) return 'Das Mikrofon geht nur über eine sichere Adresse (https). Öffne die App über ihren Netlify-Link oder installiere sie.';
  try { if (window.self !== window.top) return 'In dieser Vorschau ist das Mikrofon gesperrt. Öffne die installierte App oder den Netlify-Link direkt im Browser.'; } catch (e) { return 'In dieser Vorschau ist das Mikrofon gesperrt. Öffne die installierte App oder den Netlify-Link direkt im Browser.'; }
  return '';
}
function micErrText(e) {
  const n = e && e.name;
  if (n === 'NotAllowedError' || n === 'SecurityError') return 'denied';
  if (n === 'NotFoundError' || n === 'OverconstrainedError') return 'Es wurde kein Mikrofon gefunden. Schließe Kopfhörer mit Mikrofon an oder prüfe das Gerät.';
  if (n === 'NotReadableError' || n === 'AbortError') return 'Das Mikrofon wird gerade von einer anderen App benutzt. Schließe die andere App und versuche es noch einmal.';
  return 'Mikrofon-Fehler: ' + ((e && e.message) || n || 'unbekannt');
}
function micDialog(title, text, okLabel) {
  return new Promise(res => {
    $('#mic-t').textContent = title; $('#mic-x').textContent = text; $('#mic-ok').textContent = okLabel || 'Mikrofon erlauben';
    $('#mic-ok').classList.toggle('off', !okLabel && okLabel !== undefined);
    $('#mic-no').textContent = okLabel ? 'Abbrechen' : 'Schließen';
    $('#mic-dlg').classList.remove('off');
    const done = v => { $('#mic-dlg').classList.add('off'); $('#mic-ok').onclick = $('#mic-no').onclick = null; res(v); };
    $('#mic-ok').onclick = () => done(true); $('#mic-no').onclick = () => done(false);
  });
}
const MIC_HELP_DENIED = 'Das Gerät hat das Mikrofon nicht freigegeben. Zwei Stellen prüfen:\n\n1. Das Tablet selbst: Einstellungen → Apps → Chrome (und Musify, falls vorhanden) → Berechtigungen → Mikrofon → „Nur während der Nutzung der App zulassen“.\n\n2. Die Webseite in Chrome: Schloss-Symbol in der Adresszeile → Berechtigungen → Mikrofon → Zulassen. Oder Chrome-Menü → Einstellungen → Website-Einstellungen → Mikrofon.\n\nDanach die App ganz schließen und neu öffnen.';
// Gibt einen Mikrofon-Stream zurück oder null (mit Erklärung in der Meldung)
async function getMic() {
  const why = micBlockReason(); const inFrame = why.startsWith('In dieser Vorschau');
  if (why && !inFrame) { recMsg(why); await micDialog('Mikrofon nicht möglich', why, ''); return null; }
  const state = await micState();
  // Die Anzeige „gesperrt“ kann in installierten Apps falsch sein: wir versuchen es immer wirklich.
  if (state === 'prompt' || state === 'unknown') { const ok = await micDialog('Musify möchte dein Mikrofon nutzen', 'Zum Einsingen braucht Musify dein Mikrofon. Gleich fragt dein Gerät noch einmal. Tippe dort auf „Zulassen“ (bei Chrome: „Bei Nutzung der App zulassen“ oder „Dieses Mal“). Die Aufnahme bleibt auf deinem Gerät.', 'Mikrofon erlauben'); if (!ok) { recMsg('Ohne Mikrofon keine Aufnahme.'); return null; } }
  try { const s = await navigator.mediaDevices.getUserMedia(MIC_OPTS); refreshMicUI(); return s; }
  catch (e) {
    const m = micErrText(e); refreshMicUI(); const code = (e && e.name) ? '\n\n(Technischer Hinweis: ' + e.name + ')' : '';
    if (m === 'denied') { recMsg(inFrame ? why : 'Mikrofon wurde nicht erlaubt.'); await micDialog(inFrame ? 'Mikrofon in der Vorschau gesperrt' : 'Mikrofon nicht erlaubt', (inFrame ? why + '\n\n' : '') + MIC_HELP_DENIED + code, ''); }
    else { recMsg(m); await micDialog('Mikrofon-Problem', m + code, ''); }
    return null;
  }
}
async function refreshMicUI() {
  const s = await micState(), el = $('#mic-state'); if (!el) return;
  el.textContent = { granted: '✔ erlaubt', prompt: 'noch nicht erlaubt', denied: 'unklar, einfach testen', unknown: '' }[s] || '';
  el.style.color = s === 'granted' ? 'var(--green, #00e676)' : 'var(--muted)';
}
async function micTest() {
  const s = await getMic(); if (!s) return;
  initAudio(); await ctx.resume();
  const an = ctx.createAnalyser(); an.fftSize = 1024; const src = ctx.createMediaStreamSource(s); src.connect(an);
  const buf = new Float32Array(an.fftSize), bar = $('#mic-bar'), t0 = performance.now(); let peak = 0;
  recMsg('🎤 Sprich oder sing jetzt kurz …'); $('#mic-meter').classList.remove('off');
  await new Promise(res => { (function loop() {
    an.getFloatTimeDomainData(buf); let e = 0; for (let i = 0; i < buf.length; i++) e += buf[i] * buf[i]; const lv = Math.min(1, Math.sqrt(e / buf.length) * 6); peak = Math.max(peak, lv);
    bar.style.width = (lv * 100) + '%';
    if (performance.now() - t0 < 4000) requestAnimationFrame(loop); else res();
  })(); });
  s.getTracks().forEach(t => t.stop()); src.disconnect(); $('#mic-meter').classList.add('off');
  recMsg(peak > 0.08 ? '✔ Das Mikrofon funktioniert. Du kannst aufnehmen.' : 'Kaum Ton angekommen. Sprich lauter oder prüfe das Mikrofon.');
}
async function startRec() {
  const stream = await getMic(); if (!stream) return;
  initAudio(); await ctx.resume();
  play(true);
  rec.stream = stream; rec.chunks = []; rec.t0 = songT0;
  rec.src = ctx.createMediaStreamSource(stream);
  rec.proc = ctx.createScriptProcessor(4096, 1, 1);
  const mute = ctx.createGain(); mute.gain.value = 0;
  rec.proc.onaudioprocess = e => { rec.chunks.push({ t: e.playbackTime - 4096 / ctx.sampleRate, data: new Float32Array(e.inputBuffer.getChannelData(0)) }); };
  rec.src.connect(rec.proc); rec.proc.connect(mute); mute.connect(ctx.destination);
  rec.active = true;
  const b = $('#btn-rec'); b.textContent = '■ Aufnahme beenden'; b.classList.add('stop');
  recMsg('🔴 Aufnahme läuft – sing jetzt zum Song! Kopfhörer tragen.');
}
async function finishRec() {
  if (!rec.active) return; rec.active = false;
  try { rec.proc.onaudioprocess = null; rec.proc.disconnect(); rec.src.disconnect(); rec.stream.getTracks().forEach(t => t.stop()); } catch (e) {}
  const b = $('#btn-rec'); b.textContent = '🎙️ Aufnehmen'; b.classList.remove('stop');
  const sr = ctx.sampleRate; let end = 0;
  rec.chunks.forEach(c => { end = Math.max(end, Math.round((c.t - rec.t0) * sr) + c.data.length); });
  if (end < sr * 0.5) { recMsg('Aufnahme zu kurz – bitte noch einmal.'); return; }
  const data = new Float32Array(end);
  rec.chunks.forEach(c => { const i = Math.round((c.t - rec.t0) * sr); for (let k = 0; k < c.data.length; k++) { const j = i + k; if (j >= 0 && j < end) data[j] = c.data[k]; } });
  let pk = 0; for (let i = 0; i < data.length; i += 3) pk = Math.max(pk, Math.abs(data[i]));
  if (pk < 0.003) { recMsg('Es kam kein Ton an. Mikrofon prüfen und noch einmal versuchen.'); return; }
  const k = 0.9 / pk; for (let i = 0; i < data.length; i++) data[i] *= k;
  st.voiceRaw = { data, sr }; st.voiceOff = 0; recMsg('Verarbeite Stimme …');
  try { await renderVoice(); recMsg(`✔ Aufnahme gespeichert (${(end / sr).toFixed(0)} s). Tippe „Song mit Stimme anhören“.`); } catch (e) { recMsg('Fehler: ' + e.message); }
  refreshVoiceUI();
}
async function setTune(k) {
  st.tune = k; refreshVoiceUI();
  if (!st.voiceRaw) return;
  recMsg('Auto-Tune „' + TUNE[k][0] + '“ wird berechnet …');
  try { await renderVoice(); recMsg('✔ Auto-Tune: ' + TUNE[k][0] + ' (' + SCALES[st.scaleIdx].name + ')'); } catch (e) { recMsg('Fehler: ' + e.message); }
}
async function setVoiceFx(k) {
  st.voiceFx = k; refreshVoiceUI();
  if (!st.voiceRaw) return;
  recMsg('Effekt „' + VFX[k] + '“ wird berechnet …');
  try { await renderVoice(); recMsg('✔ Effekt: ' + VFX[k]); } catch (e) { recMsg('Fehler: ' + e.message); }
}
function exportVoice() {
  if (!st.voiceWet) return;
  const blob = encodeWav(st.voiceWet, wavMeta(false, true)), url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = `musify-stimme-${st.voiceFx}.wav`; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000); recMsg('✔ Nur-Stimme-WAV gespeichert. Siehe Downloads.');
}

/* ---------- Oberfläche ---------- */
function updateTimeline(bar) {
  const tl = $('#song-tl'), lbl = $('#song-lbl');
  if (!tl.children.length) SONG_SECS.forEach(s => { const d = document.createElement('div'); d.className = 'tl-seg tl-' + s.kind; d.style.flex = s.bars; d.title = s.label; d.textContent = s.label.slice(0, 3); tl.appendChild(d); });
  if (bar < 0) { [...tl.children].forEach(c => c.classList.remove('on')); lbl.textContent = `${FORMS[curForm].name}: ${SONG_BARS} Takte`; return; }
  const sec = sectionAt(bar);
  [...tl.children].forEach((c, i) => c.classList.toggle('on', i === sec.i));
  lbl.textContent = `${sec.label} • Takt ${sec.barIn + 1}/${sec.bars}`;
}
function setMix(key, v) {
  st.mix[key] = v;
  const el = $('#mix-' + key); if (el && +el.value !== Math.round(v * 100)) el.value = Math.round(v * 100);
  if (chain) applyMix(chain, st.mix, ctx.currentTime, true);
}
function updateStatus() {
  if (typeof renderChords === 'function' && document.getElementById('ce-row')) { renderChords(); if (!st.beat) renderBeat(); if (!st.tracks.bass) renderRoll('bass'); }
  $('#status-txt').textContent = `${st.playing ? 'Läuft' : 'Bereit'} • ${STYLES[st.style].name} • ${Math.round(st.bpm)} BPM • ${SCALES[st.scaleIdx].name}`;
  $('#style-badge').textContent = STYLES[st.style].name.toUpperCase();
}
function updateNotes() {
  const sc = SCALES[st.scaleIdx];
  const names = st.melody.map(d => d === REST ? '–' : NOTE_NAMES[(sc.rs + sc.notes[d % 7] + 12 * Math.floor(d / 7)) % 12]);
  $('#btn-notes').textContent = `🎶 Tonfolge (${names.length})`;
  return names.join(' – ');
}
let notesShown = false;
function refreshNotesMsg() { $('#notes-msg').textContent = notesShown ? `${SCALES[st.scaleIdx].name}: ${updateNotes()}` : ''; if (!notesShown) updateNotes(); }
function setPad(px, py) {
  st.px = Math.max(0, Math.min(1, px)); st.py = Math.max(0, Math.min(1, py));
  const p = $('#puck'); p.style.left = st.px * 100 + '%'; p.style.top = st.py * 100 + '%';
  $('#energy-lbl').textContent = `Drop: ${Math.round((1 - st.py) * 100)}%`;
  if (chain) chain.wet.gain.setTargetAtTime(echoAmount(st), ctx.currentTime, 0.1);
}
function setStyle(key, keepBpm) { st.swingX = null; if (!STYLES[key]) key = 'dance';
  st.style = key; st.scaleLock = false; if (!keepBpm) { st.bpm = STYLES[key].bpm; $('#bpm-slider').value = st.bpm; $('#bpm-val').textContent = Math.round(st.bpm); }
  $$('#style-grid button').forEach(b => b.classList.toggle('active', b.dataset.style === key));
  regen(); updateStatus(); refreshNotesMsg(); applyChainSettings(); if (document.getElementById('ne-grid')) renderEditor();
}
function setOct(o) {
  st.oct = String(o);
  $$('#oct-grid .oct-btn[data-oct]').forEach(b => b.classList.toggle('active-gold', b.dataset.oct === st.oct));
  $('#oct-lbl').textContent = st.oct === 'jump' ? 'Sprung' : st.oct === 'wave' ? 'Welle' : (Number(st.oct) > 0 ? '+' + st.oct : st.oct) + (st.chaos ? ' • Morph' : '');
}
function setFx(name, on) {
  st.fx[name] = on;
  const b = $('#' + FX_BUTTONS[name]); if (b) b.classList.toggle(name === 'autodj' ? 'active-purple' : 'active-pink', on);
  applyChainSettings();
}
function setChill(on) {
  st.chill = on;
  const b = $('#btn-chillbreak'); b.classList.toggle('active-sunset', on);
  b.textContent = on ? '☀️ Zurück zum Drop' : '🌅 Chill-Break';
  applyChainSettings();
}
function setUIBuild(on) { $('#btn-build').classList.toggle('active-pink', on); }
function newHit(noUndo) { if (!noUndo) undoPoint(); if (st.blank) { st.blank = false; st.beat = null; st.tracks = noTracks(); st.chordA = null; st.chordB = null; st.melodyLock = false; Object.keys(ST0.mix).forEach(k => setMix(k, ST0.mix[k])); setPad(ST0.px, ST0.py); st.nudge = 40; $('#nudge').value = 40; $('#nudge-val').textContent = '40 ms'; renderEditor(); renderBeat(); renderAllRolls(); renderChords(); } st.seed = (Math.random() * 4294967295) >>> 0; if (st.form === 'random') { st.formPick = ['stream', 'standard', 'radio', 'club', 'bridge'][Math.floor(Math.random() * 5)]; if (!(st.playing && st.songMode)) setForm(activeForm()); } regen(); updateStatus(); refreshNotesMsg(); renderEditor(); }

/* Auto-DJ: verändert alle paar Takte Energie, Oktave und Effekte */
function autoDJ(bar) {
  if (!st.fx.autodj || st.songMode) return;
  Object.keys(st.autoOff).forEach(k => { if (bar >= st.autoOff[k]) { setFx(k, false); delete st.autoOff[k]; } });
  if (bar === 0) return;
  const pick = a => a[Math.floor(Math.random() * a.length)];
  if (bar % 2 === 0) setPad(Math.random() * 0.9 + 0.05, pick([0.12, 0.3, 0.5, 0.72, 0.9]));
  if (bar % 4 === 0) {
    setOct(pick(['0', '0', '1', '-1', '2', 'jump', 'wave']));
    const name = pick(['acid', 'vocal', 'arp', 'sub', 'echo', 'gate', 'half']);
    setFx(name, !st.fx[name]);
    const quick = pick(['trem', 'stutter']); setFx(quick, true); st.autoOff[quick] = bar + 1;
  }
  if (bar % 8 === 0) newHit(true);
  if (bar % 32 === 0) setStyle(pick(Object.keys(STYLES)));
}

/* Einmal-Effekte */
function oneShot(fn) { initAudio(); fn(ctx.currentTime + 0.02); }

/* ---------- Favoriten-Slots ---------- */
function loadSlots() { try { return JSON.parse(localStorage.getItem('musify-slots') || '[null,null,null]'); } catch (e) { return [null, null, null]; } }
function saveSlots(a) { try { localStorage.setItem('musify-slots', JSON.stringify(a)); } catch (e) {} }
let slots = loadSlots();
function refreshSlotButtons() {
  $$('.slot-btn').forEach(b => { const i = +b.dataset.slot, s = slots[i]; b.textContent = `💾 Slot ${i + 1} (${s ? STYLES[s.style].name.split(' ')[0] : 'Leer'})`; });
}
function snapshotState() { return { style: st.style, bpm: st.bpm, px: st.px, py: st.py, oct: st.oct, chaos: st.chaos, fx: { ...st.fx, autodj: false }, seed: st.seed, mix: { ...st.mix }, melody: st.melody.slice(), melodyLock: st.melodyLock, scaleIdx: st.scaleIdx, scaleLock: st.scaleLock, form: st.form, beat: st.beat ? { ...st.beat } : null, chordA: st.chordA ? st.chordA.slice() : null, chordB: st.chordB ? st.chordB.slice() : null, tracks: cloneTracks(), blank: st.blank }; }
function noTracks() { return { bass: null, gtr: null, horn: null, tuba: null, bone: null }; }
function cloneTracks() { return JSON.parse(JSON.stringify(st.tracks)); }
function applySlot(s) {
  st.seed = s.seed; setStyle(s.style, true);
  st.bpm = s.bpm; $('#bpm-slider').value = s.bpm; $('#bpm-val').textContent = Math.round(s.bpm);
  setPad(s.px, s.py); st.chaos = !!s.chaos; $('#btn-chaos').classList.toggle('active-pink', st.chaos); setOct(s.oct);
  Object.keys(st.fx).forEach(k => setFx(k, !!s.fx[k]));
  if (s.mix) Object.keys(s.mix).forEach(k => setMix(k, s.mix[k]));
  st.melodyLock = !!s.melodyLock; st.scaleLock = !!s.scaleLock;
  if (s.form) { st.form = s.form; $('#song-form').value = s.form; if (!(st.playing && st.songMode)) setForm(activeForm()); }
  if (s.melodyLock && s.melody) st.melody = s.melody.slice(); if (s.scaleLock && s.scaleIdx != null) st.scaleIdx = s.scaleIdx;
  st.beat = s.beat ? { ...s.beat } : null; st.chordA = s.chordA ? s.chordA.slice() : null; st.chordB = s.chordB ? s.chordB.slice() : null;
  st.tracks = s.tracks ? JSON.parse(JSON.stringify(s.tracks)) : noTracks(); st.blank = !!s.blank;
  regen(); renderEditor(); renderBeat(); renderChords(); renderAllRolls(); updateStatus(); refreshNotesMsg();
}

/* ---------- WAV-Export (8 Takte, offline gerendert) ---------- */
function infoChunk(meta) {
  const enc = new TextEncoder(), parts = [];
  Object.entries(meta).forEach(([id, val]) => {
    if (!val) return;
    const b = enc.encode(String(val)), len = b.length + 1, pad = len % 2;
    const c = new Uint8Array(8 + len + pad); c.set(enc.encode(id), 0);
    new DataView(c.buffer).setUint32(4, len, true); c.set(b, 8); parts.push(c);
  });
  const body = parts.reduce((n, p) => n + p.length, 0);
  if (!body) return new Uint8Array(0);
  const out = new Uint8Array(12 + body), dv = new DataView(out.buffer);
  out.set(enc.encode('LIST'), 0); dv.setUint32(4, 4 + body, true); out.set(enc.encode('INFO'), 8);
  let o = 12; parts.forEach(p => { out.set(p, o); o += p.length; });
  return out;
}
function encodeWav(buf, meta) {
  const info = infoChunk(meta || {});
  const chs = buf.numberOfChannels, len = buf.length, sr = buf.sampleRate, dataLen = len * chs * 2, view = new DataView(new ArrayBuffer(44 + dataLen));
  const wr = (o, s) => { for (let i = 0; i < s.length; i++) view.setUint8(o + i, s.charCodeAt(i)); };
  wr(0, 'RIFF'); view.setUint32(4, 36 + dataLen + info.length, true); wr(8, 'WAVE'); wr(12, 'fmt '); view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); view.setUint16(22, chs, true); view.setUint32(24, sr, true); view.setUint32(28, sr * chs * 2, true);
  view.setUint16(32, chs * 2, true); view.setUint16(34, 16, true); wr(36, 'data'); view.setUint32(40, dataLen, true);
  const data = []; for (let c = 0; c < chs; c++) data.push(buf.getChannelData(c));
  let o = 44; for (let i = 0; i < len; i++) for (let c = 0; c < chs; c++) { const x = Math.max(-1, Math.min(1, data[c][i])); view.setInt16(o, x < 0 ? x * 0x8000 : x * 0x7FFF, true); o += 2; }
  return new Blob([view, info], { type: 'audio/wav' });
}
function getAuthor() { try { return (localStorage.getItem('musify-author') || '').trim(); } catch (e) { return ''; } }
function wavMeta(song, voice) {
  const a = getAuthor(), y = new Date().getFullYear();
  return { INAM: `Musify ${voice ? 'Stimme' : song ? 'Song' : 'Loop'} – ${STYLES[st.style].name} ${Math.round(st.bpm)} BPM`, IART: a, ICOP: a ? `© ${y} ${a}` : '', ICMT: a ? `Komponiert von ${a} mit Musify` : 'Erstellt mit Musify', ICRD: new Date().toISOString().slice(0, 10), ISFT: 'Musify' };
}
let lastExport = null;
const yieldUI = () => new Promise(r => setTimeout(r, 0));
function setProg(p, text) {
  const w = $('#prog-wrap'); w.classList.toggle('off', p == null); if (p == null) return;
  $('#prog-bar').style.width = Math.round(p * 100) + '%'; $('#prog-txt').textContent = text || '';
}
function id3Tag(meta) {
  const u16 = str => { const b = new Uint8Array(2 + str.length * 2); b[0] = 0xFF; b[1] = 0xFE; for (let i = 0; i < str.length; i++) { const c = str.charCodeAt(i); b[2 + i * 2] = c & 255; b[3 + i * 2] = c >> 8; } return b; };
  const frame = (id, body) => { const f = new Uint8Array(10 + body.length); for (let i = 0; i < 4; i++) f[i] = id.charCodeAt(i); new DataView(f.buffer).setUint32(4, body.length); f.set(body, 10); return f; };
  const txt = (id, v) => { if (!v) return null; const e = u16(v), b = new Uint8Array(1 + e.length); b[0] = 1; b.set(e, 1); return frame(id, b); };
  let comm = null;
  if (meta.ICMT) { const e = u16(meta.ICMT), d = [0xFF, 0xFE, 0, 0], b = new Uint8Array(4 + d.length + e.length); b[0] = 1; b.set([100, 101, 117], 1); b.set(d, 4); b.set(e, 4 + d.length); comm = frame('COMM', b); }
  const frames = [txt('TIT2', meta.INAM), txt('TPE1', meta.IART), txt('TCOP', meta.ICOP), txt('TYER', (meta.ICRD || '').slice(0, 4)), comm].filter(Boolean);
  const size = frames.reduce((n, f) => n + f.length, 0), out = new Uint8Array(10 + size);
  out.set([0x49, 0x44, 0x33, 3, 0, 0, (size >> 21) & 127, (size >> 14) & 127, (size >> 7) & 127, size & 127], 0);
  let o = 10; frames.forEach(f => { out.set(f, o); o += f.length; }); return out;
}
async function encodeMp3(buf, meta, onProg) {
  const enc = new lamejs.Mp3Encoder(2, buf.sampleRate, 192), L = buf.getChannelData(0), R = buf.numberOfChannels > 1 ? buf.getChannelData(1) : L, n = buf.length, parts = [id3Tag(meta)];
  const i16 = (src, i0, len) => { const o = new Int16Array(len); for (let i = 0; i < len; i++) { const x = Math.max(-1, Math.min(1, src[i0 + i])); o[i] = x < 0 ? x * 0x8000 : x * 0x7FFF; } return o; };
  const step = 1152 * 64;
  for (let i = 0; i < n; i += step) {
    const len = Math.min(step, n - i), l = i16(L, i, len), r = i16(R, i, len);
    for (let j = 0; j < len; j += 1152) { const out = enc.encodeBuffer(l.subarray(j, j + 1152), r.subarray(j, j + 1152)); if (out.length) parts.push(new Uint8Array(out.buffer.slice(out.byteOffset, out.byteOffset + out.length))); }
    onProg(i / n); await yieldUI();
  }
  const end = enc.flush(); if (end.length) parts.push(new Uint8Array(end.buffer.slice(end.byteOffset, end.byteOffset + end.length)));
  return new Blob(parts, { type: 'audio/mpeg' });
}
async function exportWav(song) {
  if (song && needsRetune()) { try { await renderVoice(); } catch (e) {} }
  const fmt = $('#fmt').value, mp3 = fmt === 'mp3', msg = $('#wav-msg'), btns = [$('#btn-wav'), $('#btn-wav-song'), $('#btn-easy-save')]; btns.forEach(b => { b.disabled = true; });
  if (song && !(st.playing && st.songMode)) setForm(activeForm());
  const US = window.__userSong; if (US) song = false;
  const bars = US ? Math.ceil(US.buf.duration / (240 / st.bpm)) + 1 : (song ? SONG_BARS : 8);
  msg.style.color = ''; msg.textContent = song ? 'Ein langer Song braucht 1 bis 3 Minuten. Bitte die App offen lassen.' : '';
  setProg(0, 'Vorbereiten …');
  try {
    if (mp3 && typeof lamejs === 'undefined') throw new Error('Der MP3-Baustein ist nicht geladen. Bitte WAV wählen.');
    const S = JSON.parse(JSON.stringify({ world: st.world || 0, swingX: st.swingX, style: st.style, px: st.px, py: st.py, oct: st.oct, chaos: st.chaos, fx: st.fx, chill: st.chill, scaleIdx: st.scaleIdx, prog: st.prog, prog2: st.prog2, melody: st.melody, melodyB: st.melodyB, melodyLock: st.melodyLock, leadType: st.leadType, padWave: st.padWave, seed: st.seed, beat: st.beat, chordA: st.chordA, chordB: st.chordB, tracks: st.tracks, blank: st.blank, chordsOff: st.chordsOff, acidLine: st.acidLine, vox: st.vox, mix: st.mix }));
    S.build = null; S.fx.autodj = false; S.songMode = !!song; if (song) S.chill = false;
    const dur = 60 / st.bpm / 4, sr = 44100, secs = bars * 16 * dur + 3;
    const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const octx = new OAC(2, Math.ceil(secs * sr), sr), ch = buildChain(octx);
    applyMix(ch, S.mix, 0, false);
    ch.master.connect(octx.destination);
    const withVoice = !!(song && st.voiceWet && !st.voiceMute);
    if (withVoice) { const vs = octx.createBufferSource(); vs.buffer = st.voiceWet; vs.connect(ch.vox); try { const vr = octx.createGain(); vr.gain.value = 0.45; vs.connect(vr); vr.connect(ch.rvSend); } catch (e) {} vs.start(0.05, Math.min(st.nudge / 1000 + (st.voiceOff || 0), st.voiceWet.duration - 0.01)); try { applyPocket(ch, octx, 0.05, st.voiceWet, st.nudge / 1000 + (st.voiceOff || 0)); } catch (e) {} }
    ch.wet.gain.value = echoAmount(S); ch.filt.frequency.value = S.chill ? 700 : baseCut(S); applyFxNodes(ch, S, 0, false);
    if (US) { const us = octx.createBufferSource(); us.buffer = US.buf; const ug = octx.createGain(); ug.gain.value = US.vol; us.connect(ug); ug.connect(ch.master); const wh = 0.05 - US.off; if (wh >= 0) us.start(wh); else us.start(0, -wh); }
    const total = bars * 16;
    for (let n = 0; n < total; n++) { scheduleStep(octx, ch, S, n, 0.05 + n * dur, dur, false); if (n % 48 === 47) { setProg(0.02 + 0.18 * n / total, 'Vorbereiten …'); await yieldUI(); } }
    const N = 20;
    for (let i = 1; i <= N; i++) octx.suspend(secs * i / (N + 1)).then(() => { setProg(0.2 + 0.65 * i / (N + 1), `Klang wird berechnet … ${Math.round(100 * i / (N + 1))} %`); octx.resume(); });
    setProg(0.2, 'Klang wird berechnet … 0 %');
    const rendered = await octx.startRendering();
    setProg(0.86, mp3 ? 'MP3 wird erstellt …' : 'Datei wird erstellt …'); await yieldUI();
    const meta = wavMeta(song);
    const blob = mp3 ? await encodeMp3(rendered, meta, p => setProg(0.86 + 0.13 * p, 'MP3 wird erstellt …')) : encodeWav(rendered, meta);
    const name = `Musify-${song ? 'Song' : 'Loop'}-${st.style}-${Math.round(st.bpm)}bpm.${mp3 ? 'mp3' : 'wav'}`;
    lastExport = { blob, name, type: mp3 ? 'audio/mpeg' : 'audio/wav' }; $('#btn-share').disabled = false;
    const url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
    const m = Math.floor(secs / 60), sc = Math.round(secs % 60);
    setProg(1, '✔ Fertig');
    msg.textContent = `✔ Gespeichert: ${m}:${String(sc).padStart(2, '0')} Minuten, ${mp3 ? 'MP3' : 'WAV'} (${(blob.size / 1048576).toFixed(1)} MB). Siehe Downloads oder tippe auf „Teilen".` + (withVoice ? ' Mit deiner Stimme.' : '') + (getAuthor() ? ` Urheber: ${getAuthor()}.` : ' Tipp: Trage bei „Urheber" deinen Namen ein, dann steht er in der Datei.');
    window.__lastWav = { size: blob.size, secs, fmt };
    setTimeout(() => { if (!btns[0].disabled) setProg(null); }, 4000);
  } catch (err) { setProg(null); msg.style.color = 'var(--accent2)'; msg.textContent = 'Export fehlgeschlagen: ' + err.message; setTimeout(() => { msg.style.color = ''; }, 6000); }
  btns.forEach(b => { b.disabled = false; });
}
async function shareLast() {
  const msg = $('#wav-msg');
  if (!lastExport) { msg.textContent = 'Speichere zuerst einen Song, dann kannst du ihn teilen.'; return; }
  try {
    const f = new File([lastExport.blob], lastExport.name, { type: lastExport.type });
    if (navigator.canShare && navigator.canShare({ files: [f] })) await navigator.share({ files: [f], title: 'Mein Musify-Song', text: getAuthor() ? `Ein Song von ${getAuthor()}, gemacht mit Musify` : 'Gemacht mit Musify' });
    else msg.textContent = 'Teilen wird hier nicht unterstützt. Die Datei liegt in „Downloads" und kann von dort verschickt werden.';
  } catch (e) { if (e && e.name !== 'AbortError') msg.textContent = 'Teilen nicht möglich: ' + e.message; }
}

/* ---------- Rückgängig / Wiederholen ---------- */
const undoStack = [], redoStack = [];
function undoSnap() { return { seed: st.seed, melody: st.melody.slice(), melodyLock: st.melodyLock, scaleIdx: st.scaleIdx, scaleLock: st.scaleLock, mix: { ...st.mix }, beat: st.beat ? { ...st.beat } : null, chordA: st.chordA ? st.chordA.slice() : null, chordB: st.chordB ? st.chordB.slice() : null, tracks: cloneTracks(), blank: st.blank, fx: { ...st.fx }, melodyB: st.melodyB ? st.melodyB.slice() : [] }; }
function undoPoint() { undoStack.push(undoSnap()); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; refreshUndoUI(); }
function restoreSnap(sn) {
  st.seed = sn.seed; st.melodyLock = sn.melodyLock; st.scaleLock = sn.scaleLock; st.scaleIdx = sn.scaleIdx; regen();
  st.melody = sn.melody.slice(); st.scaleIdx = sn.scaleIdx;
  Object.keys(sn.mix).forEach(k => setMix(k, sn.mix[k]));
  st.beat = sn.beat ? { ...sn.beat } : null; st.chordA = sn.chordA ? sn.chordA.slice() : null; st.chordB = sn.chordB ? sn.chordB.slice() : null;
  st.tracks = sn.tracks ? JSON.parse(JSON.stringify(sn.tracks)) : noTracks(); st.blank = !!sn.blank;
  if (sn.fx) Object.keys(sn.fx).forEach(k => { if (st.fx[k] !== sn.fx[k]) setFx(k, !!sn.fx[k]); }); if (sn.melodyB) st.melodyB = sn.melodyB.slice();
  updateStatus(); renderEditor(); renderBeat(); renderChords(); renderAllRolls();
}
function doUndo() { if (!undoStack.length) return; redoStack.push(undoSnap()); restoreSnap(undoStack.pop()); refreshUndoUI(); }
function doRedo() { if (!redoStack.length) return; undoStack.push(undoSnap()); restoreSnap(redoStack.pop()); refreshUndoUI(); }
function refreshUndoUI() { $$('.undo-btn').forEach(b => { b.disabled = !undoStack.length; }); $$('.redo-btn').forEach(b => { b.disabled = !redoStack.length; }); }

/* ---------- Projekte (Song, Melodie, Mixer, Stimme) ---------- */
function idb() { return new Promise((res, rej) => { const r = indexedDB.open('musify', 1); r.onupgradeneeded = () => r.result.createObjectStore('projects', { keyPath: 'id' }); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); }
async function dbAll() { const d = await idb(); return new Promise((res, rej) => { const q = d.transaction('projects').objectStore('projects').getAll(); q.onsuccess = () => res(q.result); q.onerror = () => rej(q.error); }); }
async function dbPut(o) { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('projects', 'readwrite'); t.objectStore('projects').put(o); t.oncomplete = () => res(); t.onerror = () => rej(t.error); t.onabort = () => rej(t.error || new Error('Speicher voll')); }); }
async function dbDel(id) { const d = await idb(); return new Promise((res, rej) => { const t = d.transaction('projects', 'readwrite'); t.objectStore('projects').delete(id); t.oncomplete = () => res(); t.onerror = () => rej(t.error); }); }
function projMsg(t) { $('#proj-msg').textContent = t; }
async function renderProjects() {
  const box = $('#proj-list'); box.innerHTML = '';
  let all = []; try { all = await dbAll(); } catch (e) { box.textContent = 'Projekte können auf diesem Gerät nicht gespeichert werden.'; return; }
  all.sort((a, b) => b.id - a.id);
  if (!all.length) { box.textContent = 'Noch kein Projekt gesichert.'; return; }
  all.forEach(p => {
    const row = document.createElement('div'); row.className = 'mel-row';
    const t = document.createElement('span'); t.textContent = `${p.name} • ${p.date} • ${STYLES[p.snap.style] ? STYLES[p.snap.style].name : ''}${p.voice ? ' • mit Stimme' : ''}`;
    const l = document.createElement('button'); l.textContent = 'Laden'; l.addEventListener('click', () => loadProject(p));
    const d = document.createElement('button'); d.textContent = '✕'; let armed = false;
    d.addEventListener('click', async () => { if (!armed) { armed = true; d.textContent = 'Sicher?'; setTimeout(() => { armed = false; d.textContent = '✕'; }, 3000); return; } try { await dbDel(p.id); } catch (e) {} renderProjects(); });
    row.append(t, l, d); box.appendChild(row);
  });
}
async function saveProject() {
  const nm = $('#proj-name').value.trim() || `Projekt ${new Date().toLocaleDateString('de-DE')}`;
  const snap = snapshotState(); snap.voiceFx = st.voiceFx; snap.nudge = st.nudge; snap.tune = st.tune;
  const o = { id: Date.now(), name: nm, date: new Date().toISOString().slice(0, 10), snap, voiceOff: st.voiceOff || 0, voice: st.voiceRaw ? { data: st.voiceRaw.data, sr: st.voiceRaw.sr } : null };
  projMsg('Sichere …');
  try { await dbPut(o); projMsg(`✔ „${nm}" gesichert${o.voice ? ' (mit Stimme)' : ''}.`); $('#proj-name').value = ''; } catch (e) { projMsg('Sichern nicht möglich: ' + (e && e.message ? e.message : 'Speicher voll oder gesperrt')); }
  renderProjects();
}
async function loadProject(p) {
  if (st.playing) stop();
  undoPoint();
  applySlot(p.snap);
  st.voiceFx = p.snap.voiceFx || 'hall'; st.tune = p.snap.tune || 'off'; st.nudge = p.snap.nudge == null ? 40 : p.snap.nudge; $('#nudge').value = st.nudge; $('#nudge-val').textContent = st.nudge + ' ms';
  st.voiceOff = p.voiceOff || 0; if (p.voice) { st.voiceRaw = { data: p.voice.data, sr: p.voice.sr }; projMsg('Stimme wird geladen …'); try { await renderVoice(); } catch (e) {} } else { st.voiceRaw = null; st.voiceWet = null; }
  refreshVoiceUI(); projMsg(`✔ „${p.name}" geladen.`);
}

/* ---------- Noten-Editor ---------- */
function degName(d) { if (d === REST) return '–'; const sc = SCALES[st.scaleIdx], o = Math.floor(d / 7); return NOTE_NAMES[(sc.rs + sc.notes[((d % 7) + 7) % 7] + 12 * o + 120) % 12] + (o > 0 ? "'".repeat(o) : o < 0 ? '_'.repeat(-o) : ''); }
function previewNote(deg) {
  if (deg === REST) return;
  initAudio(); const dur = 60 / st.bpm / 4;
  V.lead(ctx, chain.lead, ctx.currentTime + 0.02, noteFreq(SCALES[st.scaleIdx], deg, 1), dur * 2, st.leadType || STYLES[st.style].leadType, leadCut(st), 0.2);
}
function renderEditor() {
  const g = $('#ne-grid'); if (!g) return;
  const wrap = $('#ne-wrap'), sT = wrap.scrollTop, sL = wrap.scrollLeft, first = !wrap.dataset.init;
  const len = st.melody.length; g.style.gridTemplateColumns = `40px repeat(${len}, minmax(22px, 1fr))`; g.style.minWidth = (40 + len * 24) + 'px'; g.innerHTML = '';
  for (let row = DEG_MAX; row >= DEG_MIN - 1; row--) {
    const r = row < DEG_MIN ? REST : row;
    const lab = document.createElement('div'); lab.className = 'ne-l' + (r !== REST && ((r % 7) + 7) % 7 === 0 ? ' root' : ''); lab.textContent = r === REST ? 'Pause' : degName(r); g.appendChild(lab);
    for (let col = 0; col < len; col++) {
      const c = document.createElement('div'); c.className = 'ne-c' + (r === REST ? ' rest' : '') + (st.melody[col] === r ? ' on' : '') + (r !== REST && ((r % 7) + 7) % 7 === 0 ? ' root' : '');
      c.dataset.col = col; c.dataset.row = r; g.appendChild(c);
    }
  }
  if (first) { wrap.dataset.init = '1'; wrap.scrollTop = 4 * 19; } else { wrap.scrollTop = sT; wrap.scrollLeft = sL; }
  $('#ne-len').textContent = len + ' Noten';
  const lk = $('#ne-lock'); lk.textContent = st.melodyLock ? '🔒 Melodie bleibt' : '🔓 Melodie wechselt'; lk.classList.toggle('active-gold', st.melodyLock);
  const sel = $('#ne-scale'); if (sel.value !== String(st.scaleIdx)) sel.value = String(st.scaleIdx);
  $('#ne-txt').placeholder = 'z. B. ' + [0, 2, 4, 2, 0].map(degName).join(' ');
  refreshNotesMsg(); saveCur();
}
function setNote(col, row) { undoPoint(); st.melody[col] = row; st.melodyLock = true; previewNote(row); renderEditor(); }
function parseNotes(txt) {
  const sc = SCALES[st.scaleIdx], out = [];
  txt.replace(/[,;]/g, ' ').trim().split(/\s+/).filter(Boolean).forEach(tok => {
    if (/^[-–.]$/.test(tok)) { out.push(REST); return; }
    const m = tok.match(/^([A-Ha-h])([#♯bB♭]?)(['’+_]*)$/); if (!m) return;
    let L = m[1].toUpperCase(), acc = m[2];
    if (L === 'B' && !acc) L = 'H'; else if (L === 'H' && acc === 'b') { L = 'H'; }
    const base = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, H: 11 }[L]; if (base == null) return;
    let pc = base + (acc === '#' || acc === '♯' ? 1 : acc ? -1 : 0); if (L === 'B' && acc) pc = 10 + 0; pc = (pc + 12) % 12;
    let best = 0, bd = 99;
    for (let d = 0; d < 7; d++) { const p = (sc.rs + sc.notes[d]) % 12, dist = Math.min((pc - p + 12) % 12, (p - pc + 12) % 12); if (dist < bd) { bd = dist; best = d; } }
    const up = (m[3].match(/['’+]/g) || []).length, dn = (m[3].match(/_/g) || []).length;
    best = Math.max(DEG_MIN, Math.min(DEG_MAX, best + 7 * (up - dn)));
    out.push(best);
  });
  return out.slice(0, MAX_NOTES);
}
function applyTyped() {
  const arr = parseNotes($('#ne-txt').value);
  if (!arr.length) { $('#ne-msg').textContent = 'Keine Noten erkannt. Beispiel: ' + [0, 2, 4, 2, 0].map(degName).join(' '); return; }
  undoPoint(); st.melody = arr; st.melodyLock = true; renderEditor(); $('#ne-msg').textContent = `✔ ${arr.length} Noten übernommen (an die Tonart angepasst).`;
}
function playMelody() {
  initAudio(); const dur = 60 / st.bpm / 4, t0 = ctx.currentTime + 0.05, sty = STYLES[st.style];
  st.melody.forEach((d, i) => { if (d !== REST) V.lead(ctx, chain.lead, t0 + i * dur * 3, noteFreq(SCALES[st.scaleIdx], d, 1), dur * 2.5, st.leadType || sty.leadType, leadCut(st), 0.2); });
}

/* ---------- Zufallsgenerator für eigene Melodien ---------- */
function smartMelody(n, restP, lo, hi) {
  const prog = progOf('A'), pick = a => a[Math.floor(Math.random() * a.length)], cl = d => Math.max(lo, Math.min(hi, d)), mid = Math.round((lo + hi) / 2);
  const contour = pick([[0, 1, 2, 1], [0, 2, 1, 0], [0, -1, 0, 2], [2, 1, 0, 1]]), form = pick([[0, 0, 1, 0], [0, 1, 0, 1], [0, 0, 1, 2]]), out = [];
  for (let p = 0; p * 8 < n; p++) {
    const cr = prog[p % prog.length], tones = []; for (let o = -14; o <= 14; o += 7) [0, 2, 4].forEach(t => { const d = cr + t + o; if (d >= lo && d <= hi) tones.push(d); });
    const near = x => tones.reduce((b, t) => (Math.abs(t - x) < Math.abs(b - x) ? t : b), tones[0] == null ? mid : tones[0]), v = form[p % form.length]; let anchor = near(mid);
    for (let i = 0; i < 8 && out.length < n; i++) {
      if (i % 4 === 0) { anchor = near(mid + (v === 1 ? 2 : v === 2 ? -2 : 0) + (i === 4 ? pick([-2, 0, 2]) : 0)); out.push(anchor); }
      else out.push(Math.random() < restP ? REST : cl(anchor + contour[i % 4] + (v === 2 ? 1 : 0)));
    }
  }
  out[n - 1] = near0(prog, lo, hi); return out.slice(0, n);
}
function near0(prog, lo, hi) { const c = [0, 7, -7].find(d => d >= lo && d <= hi); return c == null ? 0 : c; }
function genMelody(n, restP, rangeKey, kind) {
  const [lo, hi] = { 1: [0, 7], 2: [-3, 10], 3: [-7, 14] }[rangeKey] || [0, 7];
  const cl = d => Math.max(lo, Math.min(hi, d)), pick = a => a[Math.floor(Math.random() * a.length)], mid = Math.round((lo + hi) / 2);
  let out = [];
  if (kind === 'smart') return smartMelody(n, restP, lo, hi);
  if (kind === 'hook') {
    let d = mid; const mot = [];
    for (let i = 0; i < 4; i++) { d = cl(d + pick([-2, -1, 1, 2, 3])); mot.push(d); }
    const shifts = [0, 0, pick([1, 2, -1]), pick([-1, -2, 0])];
    for (let i = 0; i < n; i++) out.push(cl(mot[i % 4] + shifts[Math.floor(i / 8) % 4]));
    out[n - 1] = cl(0);
  } else if (kind === 'arp') {
    const tones = [0, 2, 4, 7, 9, 11, 14].filter(x => x >= lo && x <= hi), roots = [0, 5, 3, 4];
    const seq = tones.concat(tones.slice(1, -1).reverse());
    for (let i = 0; i < n; i++) out.push(cl(seq[i % seq.length] + [0, 0, -2, -3][Math.floor(i / 8) % 4] * (Math.floor(i / 8) % 2)));
  } else if (kind === 'wave') {
    const amp = (hi - lo) / 2.4, ph = Math.random() * 6;
    for (let i = 0; i < n; i++) out.push(cl(Math.round(mid + amp * Math.sin(i * 0.5 + ph) + (Math.random() - 0.5) * 2)));
  } else {
    let d = mid; for (let i = 0; i < n; i++) { d = cl(d + pick([-3, -2, -1, -1, 0, 1, 1, 2, 3])); out.push(d); }
  }
  return out.map((d, i) => (i > 0 && i < n - 1 && Math.random() < restP ? REST : d));
}

/* ---------- Melodien sichern ---------- */
function loadMel() { try { return JSON.parse(localStorage.getItem('musify-melodies') || '[]'); } catch (e) { return []; } }
function saveMel(a) { try { localStorage.setItem('musify-melodies', JSON.stringify(a)); return true; } catch (e) { return false; } }
let melodies = loadMel();
function saveCur() { try { localStorage.setItem('musify-current', JSON.stringify({ melody: st.melody, melodyLock: st.melodyLock, scaleIdx: st.scaleIdx, scaleLock: st.scaleLock })); } catch (e) {} }
function restoreCur() {
  try { const c = JSON.parse(localStorage.getItem('musify-current') || 'null'); if (c && c.melodyLock && Array.isArray(c.melody) && c.melody.length) { st.melody = c.melody.slice(0, MAX_NOTES); st.melodyLock = true; if (c.scaleLock && SCALES[c.scaleIdx]) { st.scaleIdx = c.scaleIdx; st.scaleLock = true; } } } catch (e) {}
}
function melText(m) { return m.map(d => degName(d)).join(' '); }
function renderMelList() {
  const box = $('#ne-saved'); box.innerHTML = '';
  if (!melodies.length) { box.textContent = 'Noch keine Melodie gesichert.'; return; }
  melodies.forEach((m, i) => {
    const row = document.createElement('div'); row.className = 'mel-row';
    const t = document.createElement('span'); t.textContent = `${m.name} • ${m.melody.length} Noten • ${SCALES[m.scaleIdx] ? SCALES[m.scaleIdx].name : ''}`;
    const l = document.createElement('button'); l.textContent = 'Laden';
    l.addEventListener('click', () => { undoPoint(); st.melody = m.melody.slice(); st.scaleIdx = m.scaleIdx; st.scaleLock = true; st.melodyLock = true; updateStatus(); renderEditor(); $('#ne-msg').textContent = `✔ „${m.name}“ geladen.`; playMelody(); });
    const d = document.createElement('button'); d.textContent = '✕'; let armed = false;
    d.addEventListener('click', () => { if (!armed) { armed = true; d.textContent = 'Sicher?'; setTimeout(() => { armed = false; d.textContent = '✕'; }, 3000); return; } melodies.splice(i, 1); saveMel(melodies); renderMelList(); });
    row.append(t, l, d); box.appendChild(row);
  });
}
function sichernMelodie() {
  if (melodies.length >= 30) { $('#ne-msg').textContent = 'Du hast 30 Melodien gesichert. Bitte erst eine löschen (✕).'; return; }
  const nm = $('#ne-name').value.trim() || `Melodie ${melodies.length + 1}`;
  melodies.push({ name: nm, melody: st.melody.slice(), scaleIdx: st.scaleIdx, date: new Date().toISOString().slice(0, 10) });
  if (saveMel(melodies)) { $('#ne-msg').textContent = `✔ „${nm}“ gesichert (${st.melody.length} Noten).`; $('#ne-name').value = ''; } else $('#ne-msg').textContent = 'Sichern nicht möglich (Speicher gesperrt).';
  renderMelList();
}

/* ---------- Beat-Editor (Drums) ---------- */
const EMPTY16 = '.'.repeat(16);
const DRUM_ROWS = [['kick', 'Kick'], ['snare', 'Snare'], ['cl', 'Clap'], ['hat', 'Hi-Hat'], ['open', 'Offen'], ['tom', 'Tom']];
const RHY_ROWS = [['lead', 'Melodie'], ['stab', 'Akkord']];
const BEAT_ROWS = [...DRUM_ROWS, ['bass', 'Bass'], ...RHY_ROWS];
function styleBeat() { const sy = STYLES[st.style], o = {}; BEAT_ROWS.forEach(([k]) => { o[k] = sy[k] || EMPTY16; }); return o; }
function curBeat() { return st.beat || styleBeat(); }
let bePrev = -1;
function fillBeat(g, rows, b) {
  g.innerHTML = '';
  rows.forEach(([k, lab]) => {
    const l = document.createElement('div'); l.className = 'be-l'; l.textContent = lab; g.appendChild(l);
    const p = b[k] || EMPTY16;
    for (let i = 0; i < 16; i++) { const c = document.createElement('div'); c.className = 'be-c' + (p[i] === 'x' ? ' on' : '') + (i % 4 === 0 ? ' g' : ''); c.dataset.k = k; c.dataset.i = i; g.appendChild(c); }
  });
}
function renderBeat() {
  const g = $('#be-grid'); if (!g) return; const b = curBeat();
  fillBeat(g, DRUM_ROWS, b); fillBeat($('#be-grid2'), RHY_ROWS, b);
  bePrev = -1;
  $('#be-state').textContent = st.beat ? '🔒 Eigener Beat' : 'Beat vom Stil';
  const r = $('#be-reset'); r.disabled = !st.beat;
}
function previewBeat(k) {
  initAudio(); const t = ctx.currentTime + 0.02, sc = SCALES[st.scaleIdx], dur = 60 / st.bpm / 4;
  if (k === 'kick') V.kick(ctx, chain.dk.kick, t, 1); else if (k === 'snare') V.snare(ctx, chain.dk.snare, t, 0.9, STYLES[st.style].clap);
  else if (k === 'cl') V.snare(ctx, chain.dk.cl, t, 0.85, true); else if (k === 'tom') V.tom(ctx, chain.dk.tom, t, 1);
  else if (k === 'hat') V.hat(ctx, chain.dk.hat, t, 0.3, false); else if (k === 'open') V.hat(ctx, chain.dk.open, t, 0.3, true);
  else if (k === 'lead') V.lead(ctx, chain.lead, t, noteFreq(sc, 4, 1), dur, st.leadType || STYLES[st.style].leadType, leadCut(st), 0.2);
  else V.stab(ctx, chain.lead, t, [0, 2, 4].map(x => noteFreq(sc, x, 1)), leadCut(st));
}
function toggleBeat(k, i) {
  undoPoint(); if (!st.beat) st.beat = styleBeat();
  const a = (st.beat[k] || EMPTY16).split(''); a[i] = a[i] === 'x' ? '.' : 'x'; st.beat[k] = a.join(''); renderBeat(); if (a[i] === 'x') previewBeat(k);
}
function randomBeat() {
  const pr = (p) => Array.from({ length: 16 }, (_, i) => (Math.random() < p(i) ? 'x' : '.')).join('');
  const b = { ...styleBeat() };
  Object.assign(b, {
    kick: pr(i => (i % 4 === 0 ? 0.92 : i % 2 === 1 ? 0.04 : 0.14)), snare: pr(i => (i === 4 || i === 12 ? 0.95 : i % 4 === 3 ? 0.08 : 0.02)),
    cl: pr(i => (i === 4 || i === 12 ? 0.25 : i % 4 === 3 ? 0.05 : 0.02)),
    hat: pr(i => (i % 2 === 0 ? 0.9 : 0.35)), open: pr(i => (i % 4 === 2 ? 0.45 : 0.04)),
    tom: pr(i => (i >= 12 ? 0.18 : 0.02))
  });
  return b;
}
/* ---------- Spur-Editoren: Bass, Gitarre, Bläser ---------- */
const RL = {
  bass: { name: 'Bass', defType: () => ({ walk: 'walk', '808': '808' }[STYLES[st.style].bassType] || 'saw'), oct: 0, len: 2 },
  gtr: { name: 'Gitarre', defType: () => 'ac', oct: 0, len: 2 },
  horn: { name: 'Bläser', defType: () => 'brass', oct: 1, len: 2 },
  tuba: { name: 'Tuba', defType: () => 'tuba', oct: -1, len: 2 },
  bone: { name: 'Bassposaune', defType: () => 'bone', oct: -1, len: 2 }
};
const RL_LABEL = { 7: '8 · Okt.', 6: '7', 5: '6', 4: '5 · Quint', 3: '4', 2: '3 · Terz', 1: '2', 0: '1 · Grund' };
function bassFromBeat() { const p = curBeat().bass || EMPTY16, n = []; for (let i = 0; i < 16; i++) n.push(p[i] === 'x' ? 0 : -1); return { n, oct: 0, len: 2, type: RL.bass.defType() }; }
function emptyTrack(k) { return { n: Array(16).fill(-1), oct: RL[k].oct, len: RL[k].len, type: RL[k].defType() }; }
function viewTrack(k) { return st.tracks[k] || (k === 'bass' ? bassFromBeat() : emptyTrack(k)); }
function ensureTrack(k) { if (!st.tracks[k]) st.tracks[k] = k === 'bass' ? bassFromBeat() : emptyTrack(k); return st.tracks[k]; }
function renderRoll(k) {
  const g = $('#rl-' + k); if (!g) return; const tr = viewTrack(k), strum = k === 'gtr' && tr.type === 'strum';
  g.innerHTML = '';
  const rows = strum ? [0] : [7, 6, 5, 4, 3, 2, 1, 0];
  rows.forEach(d => {
    const l = document.createElement('div'); l.className = 'be-l'; l.textContent = strum ? 'Anschlag' : RL_LABEL[d]; g.appendChild(l);
    for (let i = 0; i < 16; i++) { const c = document.createElement('div'); c.className = 'rl-c' + (tr.n[i] === d || (strum && tr.n[i] >= 0) ? ' on' : '') + (i % 4 === 0 ? ' g' : ''); c.dataset.k = k; c.dataset.i = i; c.dataset.d = d; g.appendChild(c); }
  });
  $('#tp-' + k).value = tr.type; $('#ln-' + k).value = tr.len; $('#ov-' + k).textContent = (tr.oct > 0 ? '+' : '') + tr.oct;
  const has = !!st.tracks[k];
  $('#st-' + k).textContent = has ? '🔒 Eigene Spur' : (k === 'bass' ? 'Bass vom Stil' : 'aus');
  $('#rs-' + k).disabled = !has;
}
function renderAllRolls() { Object.keys(RL).forEach(renderRoll); }
function rollPreviewNote(k, d) {
  initAudio(); const tr = viewTrack(k), sc = SCALES[st.scaleIdx], dur = 60 / st.bpm / 4, t = ctx.currentTime + 0.02, cd = progOf('A')[0];
  const fake = { n: Array(16).fill(-1), oct: tr.oct, len: Math.max(2, tr.len), type: tr.type }; fake.n[0] = d;
  playTrack(ctx, chain, k, fake, 0, t, dur, (dd, o) => noteFreq(sc, dd, o), cd);
}
function rollClick(k, i, d) {
  undoPoint(); const tr = ensureTrack(k), strum = k === 'gtr' && tr.type === 'strum';
  if (strum) tr.n[i] = tr.n[i] >= 0 ? -1 : 0; else tr.n[i] = tr.n[i] === d ? -1 : d;
  renderRoll(k); if (tr.n[i] >= 0) rollPreviewNote(k, tr.n[i]);
}
function randomTrack(k) {
  const tr = ensureTrack(k), pick = a => a[Math.floor(Math.random() * a.length)], n = Array(16).fill(-1);
  if (k === 'bass') { for (let i = 0; i < 16; i++) if (i % 4 === 0 ? Math.random() < 0.85 : Math.random() < 0.28) n[i] = i % 4 === 0 ? pick([0, 0, 0, 4]) : pick([0, 4, 7, 2, 4]); }
  else if (k === 'gtr') { if (tr.type === 'strum') { for (let i = 0; i < 16; i++) if ([0, 3, 6, 8, 11, 14].includes(i) ? Math.random() < 0.7 : Math.random() < 0.08) n[i] = 0; } else for (let i = 0; i < 16; i++) if (i % 2 === 0 ? Math.random() < 0.75 : Math.random() < 0.25) n[i] = pick([0, 2, 4, 7, 4, 2]); }
  else { for (let i = 0; i < 16; i += 2) if (Math.random() < (i % 8 === 0 ? 0.8 : 0.35)) n[i] = pick([0, 2, 4, 4, 7, 5]); }
  tr.n = n; renderRoll(k);
}
function previewTrack(k) {
  initAudio(); const tr = viewTrack(k), sc = SCALES[st.scaleIdx], dur = 60 / st.bpm / 4, t0 = ctx.currentTime + 0.08, prog = progOf('A');
  const nf = (d, o) => noteFreq(sc, d, o);
  for (let s = 0; s < 32; s++) {
    const t = t0 + s * dur, bar = Math.floor(s / 16), cd = prog[bar % prog.length];
    if (s % 4 === 0) V.kick(ctx, chain.dk.kick, t, 0.8);
    if (s % 16 === 0) V.pad(ctx, chain.pad, t, [0, 2, 4].map(q => nf(cd + q, 0)), dur * 15, 0.06, leadCut(st), st.padWave || 'sawtooth');
    playTrack(ctx, chain, k, tr, s % 16, t, dur, nf, cd);
  }
}
function initRolls() {
  Object.keys(RL).forEach(k => {
    $('#rl-' + k).addEventListener('click', ev => { const c = ev.target.closest('.rl-c'); if (c) rollClick(k, +c.dataset.i, +c.dataset.d); });
    $('#tp-' + k).addEventListener('change', ev => { undoPoint(); const tr = ensureTrack(k); tr.type = ev.target.value; if (k === 'gtr' && tr.type === 'strum') tr.n = tr.n.map(v => (v >= 0 ? 0 : -1)); renderRoll(k); previewTrack(k); });
    $('#ln-' + k).addEventListener('change', ev => { undoPoint(); ensureTrack(k).len = +ev.target.value; renderRoll(k); });
    $('#om-' + k).addEventListener('click', () => { undoPoint(); const tr = ensureTrack(k); tr.oct = Math.max(-2, tr.oct - 1); renderRoll(k); });
    $('#op-' + k).addEventListener('click', () => { undoPoint(); const tr = ensureTrack(k); tr.oct = Math.min(2, tr.oct + 1); renderRoll(k); });
    $('#rr-' + k).addEventListener('click', () => { undoPoint(); randomTrack(k); });
    $('#rc-' + k).addEventListener('click', () => { undoPoint(); const tr = ensureTrack(k); tr.n = Array(16).fill(-1); renderRoll(k); });
    $('#rs-' + k).addEventListener('click', () => { undoPoint(); st.tracks[k] = null; renderRoll(k); });
    $('#rp-' + k).addEventListener('click', () => previewTrack(k));
  });
}
/* ---------- Akkord-Editor ---------- */
const ce = { which: 'A', sel: 0 };
function semi(sc, i) { return sc.notes[((i % 7) + 7) % 7] + 12 * Math.floor(i / 7); }
function chordName(d) {
  const sc = SCALES[st.scaleIdx], third = semi(sc, d + 2) - semi(sc, d), fifth = semi(sc, d + 4) - semi(sc, d);
  const root = NOTE_NAMES[(sc.rs + semi(sc, d)) % 12];
  return root + (third === 3 ? (fifth === 6 ? 'dim' : 'm') : fifth === 8 ? '+' : '');
}
function progOf(w) {
  if (w === 'A') return st.chordA || st.prog.map(d => fixDeg(SCALES[st.scaleIdx], d));
  return st.chordB || st.chordA || st.prog2.map(d => fixDeg(SCALES[st.scaleIdx], d));
}
function ensureProg(w) { if (w === 'A') { if (!st.chordA) st.chordA = progOf('A').slice(); return st.chordA; } if (!st.chordB) st.chordB = progOf('B').slice(); return st.chordB; }
function renderChords() {
  const row = $('#ce-row'); if (!row) return; row.innerHTML = '';
  const arr = progOf(ce.which); if (ce.sel >= arr.length) ce.sel = arr.length - 1;
  arr.forEach((d, i) => { const b = document.createElement('button'); b.textContent = chordName(d); b.dataset.i = i; if (i === ce.sel) b.classList.add('active'); row.appendChild(b); });
  const pal = $('#ce-pal'); pal.innerHTML = '';
  for (let d = 0; d < 7; d++) { const b = document.createElement('button'); b.textContent = chordName(d); b.dataset.d = d; pal.appendChild(b); }
  $('#ce-A').classList.toggle('active-gold', ce.which === 'A'); $('#ce-B').classList.toggle('active-gold', ce.which === 'B');
  const custom = ce.which === 'A' ? !!st.chordA : !!(st.chordB || st.chordA);
  $('#ce-state').textContent = (ce.which === 'A' ? (st.chordA ? '🔒 Eigene Akkorde' : 'Akkorde vom Song') : (st.chordB ? '🔒 Eigene Akkorde' : st.chordA ? 'wie Refrain' : 'Akkorde vom Song')) ;
  $('#ce-reset').disabled = !(ce.which === 'A' ? st.chordA : st.chordB);
}
function previewChord(d) { initAudio(); const sc = SCALES[st.scaleIdx], dur = 60 / st.bpm / 4, t = ctx.currentTime + 0.02; V.pad(ctx, chain.pad, t, [0, 2, 4].map(k => noteFreq(sc, d + k, 0)), dur * 8, 0.1, leadCut(st), st.padWave || 'sawtooth'); V.bass(ctx, chain.bass, t, noteFreq(sc, d, -1), dur * 6, STYLES[st.style].bassType === '808' ? '808' : 'saw', 0.5); }
function playChords() {
  initAudio(); const sc = SCALES[st.scaleIdx], dur = 60 / st.bpm / 4, arr = progOf(ce.which), t0 = ctx.currentTime + 0.05;
  arr.forEach((d, i) => { const t = t0 + i * dur * 8; V.pad(ctx, chain.pad, t, [0, 2, 4].map(k => noteFreq(sc, d + k, 0)), dur * 7.6, 0.1, leadCut(st), st.padWave || 'sawtooth'); V.bass(ctx, chain.bass, t, noteFreq(sc, d, -1), dur * 6, STYLES[st.style].bassType === '808' ? '808' : 'saw', 0.5); });
}

/* ---------- Ereignisse ---------- */
$$('#style-grid button').forEach(b => b.addEventListener('click', () => setStyle(b.dataset.style)));
$$('#oct-grid .oct-btn[data-oct]').forEach(b => b.addEventListener('click', () => setOct(b.dataset.oct)));
$('#btn-chaos').addEventListener('click', () => { st.chaos = !st.chaos; $('#btn-chaos').classList.toggle('active-pink', st.chaos); setOct(st.oct); });

const pad = $('#pad');
function padMove(ev) { const r = pad.getBoundingClientRect(); setPad((ev.clientX - r.left) / r.width, (ev.clientY - r.top) / r.height); }
pad.addEventListener('pointerdown', ev => { pad.setPointerCapture(ev.pointerId); padMove(ev); });
pad.addEventListener('pointermove', ev => { if (pad.hasPointerCapture(ev.pointerId)) padMove(ev); });

$('#bpm-slider').addEventListener('input', ev => { st.bpm = +ev.target.value; $('#bpm-val').textContent = Math.round(st.bpm); updateStatus(); });

['autodj', 'acid', 'vocal', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'half', 'straight', 'stutter'].forEach(name =>
  $('#' + FX_BUTTONS[name]).addEventListener('click', () => { setFx(name, !st.fx[name]); if (name === 'autodj' && !st.fx.autodj) st.autoOff = {}; }));
$('#btn-siren').addEventListener('click', () => oneShot(t => V.sweep(ctx, chain.bus, t)));
$('#btn-boom').addEventListener('click', () => oneShot(t => V.boom(ctx, chain.bus, t)));
$('#btn-laser').addEventListener('click', () => oneShot(t => V.laser(ctx, chain.bus, t)));
$('#btn-scratch').addEventListener('click', () => oneShot(t => V.scratch(ctx, chain.bus, t)));
$('#btn-build').addEventListener('click', () => {
  if (!st.playing) play(false);
  if (st.songMode) return;
  const start = Math.ceil(stepN / 16) * 16;
  st.build = { start, len: 64 }; setUIBuild(true);
});

$('#btn-play').addEventListener('click', () => (st.playing ? stop() : play(false)));
$('#btn-song').addEventListener('click', () => (st.playing && st.songMode ? stop() : play(true)));
let delOne = false;
$('#ne-delone').addEventListener('click', () => { delOne = !delOne; const b = $('#ne-delone'); b.classList.toggle('active-pink', delOne); b.textContent = delOne ? '⌫ Tippe eine Note zum Löschen (nochmal tippen = aus)' : '⌫ Einzelne Note löschen'; });
$('#ne-delall').addEventListener('click', () => { undoPoint(); st.melody = Array(MAX_NOTES).fill(REST); st.melodyLock = true; renderEditor(); $('#ne-msg').textContent = '🧹 Alle Noten gelöscht. „↶ Rückgängig“ holt sie zurück.'; });
$('#ne-grid').addEventListener('click', ev => { const c = ev.target.closest('.ne-c'); if (!c) return; if (delOne) { undoPoint(); st.melody[+c.dataset.col] = REST; st.melodyLock = true; renderEditor(); return; } setNote(+c.dataset.col, +c.dataset.row); });
$('#ne-add').addEventListener('click', () => { if (st.melody.length < MAX_NOTES) { undoPoint(); st.melody.push(st.melody[st.melody.length - 1] ?? 0); st.melodyLock = true; renderEditor(); } });
$('#ne-del').addEventListener('click', () => { if (st.melody.length > 1) { undoPoint(); st.melody.pop(); st.melodyLock = true; renderEditor(); } });
$('#ne-rand').addEventListener('click', () => { audibleMelody(); undoPoint(); const n = st.melody.length; let d = 4; st.melody = Array.from({ length: n }, () => (d = Math.max(0, Math.min(9, d + [-2, -1, -1, 0, 1, 1, 2][Math.floor(Math.random() * 7)])))); st.melodyLock = true; renderEditor(); playMelody(); });
function resetSettings() {
  const fx = {}; Object.keys(st.fx).forEach(k => { fx[k] = false; });
  st.blank = false;
  applySlot({ style: ST0.style, bpm: ST0.bpm, px: ST0.px, py: ST0.py, oct: ST0.oct, chaos: false, fx, seed: (Math.random() * 4294967295) >>> 0, mix: { ...ST0.mix }, melody: [], melodyLock: false, scaleLock: false, form: 'stream', beat: null, chordA: null, chordB: null, tracks: noTracks(), blank: false });
}
let resetArm = 0;
$('#btn-resetall').addEventListener('click', () => {
  const b = $('#btn-resetall'), label = '↺ Alles zurücksetzen (wie beim ersten Start)';
  if (Date.now() > resetArm) { resetArm = Date.now() + 4000; b.textContent = '⚠️ Wirklich alles zurücksetzen? Nochmal tippen'; b.classList.add('active-pink'); setTimeout(() => { if (Date.now() >= resetArm) { b.textContent = label; b.classList.remove('active-pink'); } }, 4100); return; }
  resetArm = 0; undoPoint();
  resetSettings();
  b.textContent = label; b.classList.remove('active-pink');
  $('#clearall-msg').textContent = '✔ Alles ist wieder wie beim ersten Start: Stil, Tempo, Effekte, Mixer, Beat, Spuren, Akkorde und Melodie. Favoriten, Projekte und deine Aufnahme bleiben. „↶ Rückgängig“ holt Beat, Spuren, Akkorde, Melodie und Mixer zurück. Den Stil wählst du neu.';
  setTimeout(() => { $('#clearall-msg').textContent = ''; }, 12000);
});
let clearArm = 0;
$('#btn-clearall').addEventListener('click', () => {
  const b = $('#btn-clearall');
  if (false) { clearArm = Date.now() + 4000; b.textContent = '⚠️ Wirklich alles löschen? Nochmal tippen'; b.classList.add('active-pink'); setTimeout(() => { if (Date.now() >= clearArm) { b.textContent = '🗑 Alles löschen (eigene Spuren)'; b.classList.remove('active-pink'); } }, 4100); return; }
  clearArm = 0; const errs = [], T = f => { try { f(); } catch (e) { errs.push(String(e && e.message || e)); } };
  T(() => undoPoint());
  T(() => { if (st.playing) stop(); });
  T(() => { if (chain && ctx) { const now = ctx.currentTime, g = chain.master.gain; g.cancelScheduledValues(now); g.setValueAtTime(0, now); g.setValueAtTime(0, now + 1.6); g.setTargetAtTime(0.82, now + 1.6, 0.04); } });
  T(() => resetSettings()); T(() => setChordsOff(false));
  T(() => { Object.keys(st.mix).forEach(k => setMix(k, 0)); setPad(0, 1); });
  T(() => { st.nudge = 0; $('#nudge').value = 0; $('#nudge-val').textContent = '0 ms'; $('#gen-rest').value = 0; st.bpm = 85; $('#bpm-slider').value = 85; $('#bpm-val').textContent = '85'; $('#song-form').value = 'standard'; st.form = 'standard'; });
  st.blank = true;
  T(() => { const eb = {}; BEAT_ROWS.forEach(([k]) => { eb[k] = EMPTY16; }); eb.lead = EMPTY16; st.beat = eb; });
  T(() => { st.tracks = noTracks(); Object.keys(RL).forEach(k => { const t = emptyTrack(k), s = $('#tp-' + k); t.len = 0; t.oct = 0; if (s && s.options.length) t.type = s.options[0].value; st.tracks[k] = t; }); st.chordA = null; st.chordB = null; });
  T(() => { st.melody = Array(MAX_NOTES).fill(REST); st.melodyB = Array(MAX_NOTES).fill(REST); st.melodyLock = true; st.scaleLock = false; });
  T(() => { $('#ne-txt').value = ''; $('#ne-name').value = ''; $('#ne-msg').textContent = ''; $('#gen-kind').selectedIndex = 0; $('#gen-range').value = '2'; $('#ne-scale').value = String(st.scaleIdx); });
  T(renderEditor); T(renderBeat); T(renderChords); T(renderAllRolls); T(updateStatus); T(refreshNotesMsg);
  T(() => { $$('input[type=range]').forEach(r => { r.value = r.min || 0; r.dispatchEvent(new Event('input', { bubbles: true })); }); });
  T(() => { Object.keys(st.mix).forEach(k => { st.mix[k] = 0; }); if (chain) applyMix(chain, st.mix, ctx.currentTime, true); });
  T(saveCur);

  b.textContent = '🗑 Alles löschen (eigene Spuren)'; b.classList.remove('active-pink');
  $('#clearall-msg').textContent = '✔ Der Song ist jetzt ganz leer, es klingt nichts, und alle Mixer-Regler stehen auf 0. Baue ihn in den Editoren neu auf und schiebe die Regler hoch, wenn du etwas hören willst. „Shuffle“ holt den Stil zurück, „↶ Rückgängig“ deinen alten Song.';
  { const bad = $$('input[type=range]').filter(r => +r.value > +r.min).map(r => r.id + '=' + r.value); $('#clearall-msg').textContent += ' [Prüfung: ' + (bad.length ? 'NICHT auf 0: ' + bad.join(', ') : 'alle Regler auf 0') + (errs.length ? '; Fehler: ' + errs.join(' | ') : '') + ']'; }
  setTimeout(() => { $('#clearall-msg').textContent = ''; }, 12000);
});
$('#ne-lock').addEventListener('click', () => { undoPoint(); st.melodyLock = !st.melodyLock; if (!st.melodyLock) { regen(); } renderEditor(); });
$('#ne-play').addEventListener('click', playMelody);
$('#ne-save').addEventListener('click', sichernMelodie);
function audibleMelody() {
  if (!st.beat) st.beat = { ...styleBeat() };
  if (!/x/.test(st.beat.lead || '')) { st.beat.lead = STYLES[st.style].lead || 'x.x.x.x.x.x.x.x.'; renderBeat(); }
  if ((st.mix.lead || 0) < 0.3) setMix('lead', 1);
}
$('#ne-toprand').addEventListener('click', () => { $('#ne-gen').click(); });
$('#ne-gen').addEventListener('click', () => { audibleMelody(); undoPoint(); st.melody = genMelody(MAX_NOTES, +$('#gen-rest').value / 100, $('#gen-range').value, $('#gen-kind').value); st.melodyLock = true; renderEditor(); $('#ne-msg').textContent = '🎲 32 neue Noten gewürfelt. Gefällt es dir nicht, würfle noch einmal.'; playMelody(); });
$('#ne-copy').addEventListener('click', () => { $('#ne-txt').value = melText(st.melody); try { navigator.clipboard.writeText($('#ne-txt').value).then(() => { $('#ne-msg').textContent = '✔ Noten kopiert und ins Textfeld gesetzt.'; }).catch(() => { $('#ne-msg').textContent = 'Noten stehen im Textfeld (zum Kopieren markieren).'; }); } catch (e) { $('#ne-msg').textContent = 'Noten stehen im Textfeld.'; } });
$('#ne-new32').addEventListener('click', () => { undoPoint(); st.melody = Array(MAX_NOTES).fill(REST); st.melodyLock = true; renderEditor(); $('#ne-msg').textContent = 'Leere Melodie mit 32 Feldern. Tippe die Noten ins Feld, die Pausen bleiben still.'; });
$('#ne-ext32').addEventListener('click', () => { undoPoint(); const m = st.melody.slice(), n0 = m.length; while (st.melody.length < MAX_NOTES) st.melody.push(m[st.melody.length % n0]); st.melodyLock = true; renderEditor(); $('#ne-msg').textContent = 'Auf 32 Noten verlängert (Melodie wiederholt, jetzt änderbar).'; });
$('#ne-apply').addEventListener('click', applyTyped);
$('#ne-scale').addEventListener('change', ev => { undoPoint(); st.scaleIdx = +ev.target.value; st.scaleLock = true; updateStatus(); renderEditor(); playMelody(); });
$('#song-form').addEventListener('change', ev => { st.form = ev.target.value; if (st.form === 'random') st.formPick = ['stream', 'standard', 'radio', 'club', 'bridge'][Math.floor(Math.random() * 5)]; if (!(st.playing && st.songMode)) setForm(activeForm()); });
$('#btn-rec').addEventListener('click', () => (rec.active ? stop() : startRec()));
$('#btn-mictest').addEventListener('click', micTest);
refreshMicUI(); try { navigator.permissions.query({ name: 'microphone' }).then(p => { p.onchange = refreshMicUI; }); } catch (e) {}
$('#btn-vplay').addEventListener('click', async () => { if (!st.voiceWet) { recMsg('Erst eine Aufnahme machen.'); return; } if (needsRetune()) { recMsg('Stimme wird auf die neue Tonart angepasst …'); await renderVoice(); recMsg('✔ Bereit'); } play(true); });
$$('#tune-grid button').forEach(b => b.addEventListener('click', () => setTune(b.dataset.tune)));
$('#btn-vdel').addEventListener('click', () => { if (st.playing) stop(); st.voiceRaw = null; st.voiceWet = null; refreshVoiceUI(); recMsg('Aufnahme gelöscht.'); });
$('#btn-wav-voice').addEventListener('click', exportVoice);
$$('#vfx-grid button').forEach(b => b.addEventListener('click', () => setVoiceFx(b.dataset.vfx)));
let mixBefore = null;
$$('input[id^="mix-"]').forEach(el => {
  const grab = () => { mixBefore = undoSnap(); };
  el.addEventListener('pointerdown', grab); el.addEventListener('keydown', grab);
  el.addEventListener('change', () => { if (mixBefore) { undoStack.push(mixBefore); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; mixBefore = null; refreshUndoUI(); } });
});
$$('.undo-btn').forEach(b => b.addEventListener('click', doUndo)); $$('.redo-btn').forEach(b => b.addEventListener('click', doRedo));
$('#btn-share').addEventListener('click', shareLast);
$$('#be-grid, #be-grid2').forEach(g => g.addEventListener('click', ev => { const c = ev.target.closest('.be-c'); if (c) toggleBeat(c.dataset.k, +c.dataset.i); }));
$('#be-clear').addEventListener('click', () => { undoPoint(); st.beat = { ...curBeat() }; DRUM_ROWS.forEach(([k]) => { st.beat[k] = EMPTY16; }); renderBeat(); });
$('#be-rand').addEventListener('click', () => { undoPoint(); st.beat = randomBeat(); renderBeat(); });
$('#be-reset').addEventListener('click', () => { undoPoint(); st.beat = null; renderBeat(); });
$('#be-copy').addEventListener('click', () => { undoPoint(); st.beat = styleBeat(); renderBeat(); });
$('#ce-row').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; ce.sel = +b.dataset.i; renderChords(); previewChord(progOf(ce.which)[ce.sel]); });
$('#ce-pal').addEventListener('click', ev => { const b = ev.target.closest('button'); if (!b) return; undoPoint(); const arr = ensureProg(ce.which), d = +b.dataset.d; arr[ce.sel] = d; ce.sel = (ce.sel + 1) % arr.length; renderChords(); previewChord(d); });
$('#ce-A').addEventListener('click', () => { ce.which = 'A'; ce.sel = 0; renderChords(); });
$('#ce-B').addEventListener('click', () => { ce.which = 'B'; ce.sel = 0; renderChords(); });
$('#ce-add').addEventListener('click', () => { const a0 = progOf(ce.which); if (a0.length >= 8) return; undoPoint(); const arr = ensureProg(ce.which); arr.push(arr[arr.length - 1]); renderChords(); });
$('#ce-del').addEventListener('click', () => { const a0 = progOf(ce.which); if (a0.length <= 1) return; undoPoint(); const arr = ensureProg(ce.which); arr.pop(); renderChords(); });
$('#ce-reset').addEventListener('click', () => { undoPoint(); if (ce.which === 'A') st.chordA = null; else st.chordB = null; renderChords(); });
$('#ce-play').addEventListener('click', playChords);
$('#fmt').addEventListener('change', ev => lsSet('musify-fmt', ev.target.value));
$('#btn-proj-save').addEventListener('click', saveProject);
$('#nudge').addEventListener('input', ev => { st.nudge = +ev.target.value; $('#nudge-val').textContent = st.nudge + ' ms'; });
$('#btn-wav-song').addEventListener('click', () => exportWav(true));
['kick', 'snare', 'cl', 'hat', 'open', 'tom', 'drums', 'bass', 'gtr', 'horn', 'tuba', 'bone', 'lead', 'pad', 'tone', 'pump', 'hall', 'loud', 'vox', 'vary'].forEach(k => $('#mix-' + k).addEventListener('input', ev => setMix(k, +ev.target.value / 100)));

const pickR = a => a[Math.floor(Math.random() * a.length)], rngR = (a, b) => a + Math.random() * (b - a);
$('#ce-rand').addEventListener('click', () => {
  undoPoint(); const n = pickR([4, 4, 6, 8]), pool = [0, 0, 1, 2, 3, 3, 4, 4, 5, 5, 6];
  const arr = []; let last = -1; for (let i = 0; i < n; i++) { let d; do { d = pickR(pool); } while (d === last); arr.push(d); last = d; }
  st[ce.which === 'B' ? 'chordB' : 'chordA'] = arr; if (!st.chordA) st.chordA = arr.slice();
  st.padWave = pickR(['sawtooth', 'triangle', 'square', 'sawtooth']);
  if (st.blank) st.blank = false;
  if ((st.mix.pad || 0) < 0.35) setMix('pad', 0.55);
  renderChords(); T0(() => $('#ce-play').click());
});
function T0(f) { try { f(); } catch (e) {} }
let learn = {}; try { learn = JSON.parse(localStorage.getItem('musify-learn') || '{}'); } catch (e) { learn = {}; }
const saveLearn = () => { try { localStorage.setItem('musify-learn', JSON.stringify(learn)); } catch (e) {} };
const wOf = k => Math.max(0.12, 1 + (learn[k] || 0));
function wPick(items, prefix) { const w = items.map(i => wOf(prefix + i)); let r = Math.random() * w.reduce((a, b) => a + b, 0); for (let i = 0; i < items.length; i++) { r -= w[i]; if (r <= 0) return items[i]; } return items[items.length - 1]; }
/* ---------- Shuffle-Stimmungen: jede Runde bekommt eine klare Richtung ---------- */
const RECIPES = [
  { n: 'Club-Banger', e: '🔥', styles: ['dance', 'techno', 'berlin', 'euro90', 'y2000', 'y2010'], bpm: [124, 140], mix: { drums: [0.9, 1], bass: [0.75, 0.95], pump: [0.6, 0.9], hall: [0.1, 0.3], pad: [0.12, 0.3] }, fx: [['gate'], ['sub', 'gate'], ['acid'], ['sub'], ['arp', 'gate']], world: [0, 0, 7, 8], lead: ['square', 'supersaw', 'pluck'], tracks: 'none', live: [[], ['flange'], ['pan']] },
  { n: 'Lo-Fi Chill', e: '🌙', styles: ['lofi', 'summer', 'disco70', 'sw30'], bpm: [70, 88], mix: { drums: [0.5, 0.7], hat: [0.2, 0.5], pad: [0.25, 0.45], hall: [0.35, 0.55], pump: [0, 0.2], lead: [0.5, 0.75], tone: [0.2, 0.45] }, fx: [['echo'], ['echo', 'vocal'], []], world: [1, 2, 10], lead: ['marimba', 'bell', 'pluck'], scales: [4, 11, 0, 7], tracks: 'few', live: [['dull'], [], ['wash']] },
  { n: 'Episch-Filmisch', e: '🏛', styles: ['synth80', 'big40', 'dance'], bpm: [72, 100], mix: { drums: [0.65, 0.85], pad: [0.4, 0.55], hall: [0.65, 0.85], pump: [0, 0.15], tom: [0.9, 1], horn: [0.7, 0.9], vary: [0.2, 0.45] }, fx: [[], ['half']], world: [6, 6, 9], lead: ['brass', 'bell'], pad: ['sawtooth'], scales: [7, 4, 5, 14], tracks: 'brass', live: [['wash'], []] },
  { n: 'Chiptune-Spielhalle', e: '👾', styles: ['euro90', 'dance', 'techno'], bpm: [118, 160], mix: { pad: [0.05, 0.18], hall: [0.05, 0.2], lead: [0.8, 1], drums: [0.7, 0.9] }, fx: [['arp'], ['arp', 'stutter'], ['arp', 'gate']], world: [3, 3, 11], lead: ['square', 'square', 'pluck'], pad: ['square'], scales: [1, 9, 8, 12], tracks: 'none', live: [['crush'], []] },
  { n: 'Industrial-Dunkel', e: '⚙️', styles: ['techno', 'berlin', 'phonk', 'dnb'], bpm: [128, 150], mix: { drums: [0.9, 1], pump: [0.7, 0.9], hall: [0.2, 0.4], pad: [0.08, 0.25], tone: [0.3, 0.6], loud: [0.45, 0.65] }, fx: [['gate', 'stutter'], ['sub', 'gate'], ['acid', 'gate']], world: [8, 9, 9], lead: ['square', 'supersaw'], scales: [3, 0, 7, 14], tracks: 'none', live: [[], ['wobble'], ['flange']] },
  { n: 'Live-Band', e: '🎷', styles: ['tw20', 'sw30', 'big40', 'rock50', 'disco70', 's60'], mix: { drums: [0.6, 0.85], gtr: [0.7, 0.95], horn: [0.7, 0.95], hall: [0.15, 0.35], pump: [0, 0.1], pad: [0.08, 0.2] }, fx: [[]], world: [0, 2, 10], lead: ['brass', 'twang', 'marimba'], tracks: 'band', live: [[]] },
  { n: 'Ambient-Traum', e: '☁️', styles: ['lofi', 'summer', 'synth80'], bpm: [70, 90], mix: { drums: [0.1, 0.3], hat: [0, 0.2], pad: [0.45, 0.58], hall: [0.75, 0.9], pump: [0, 0.1], lead: [0.45, 0.7], vary: [0.7, 1] }, fx: [['echo'], ['echo', 'trem']], world: [6, 7, 5], lead: ['bell', 'marimba'], pad: ['sine', 'triangle'], scales: [1, 13, 9, 2], tracks: 'few', live: [['wash'], ['wash', 'pan']] },
  { n: 'Maximal-Chaos', e: '🎪', styles: ['dance', 'phonk', 'euro90', 'y2010', 'trap', 'reggaeton'], mix: { vary: [0.8, 1], hall: [0.2, 0.6] }, fx: [['acid', 'arp', 'stutter', 'echo'], ['gate', 'vocal', 'arp', 'phone'], ['sub', 'acid', 'trem', 'stutter']], world: [11, 8, 5, 3, 10, 4], lead: ['supersaw', 'bell', 'twang', 'brass'], tracks: 'all', chaos: true, live: [['flange', 'pan'], ['ring', 'crush'], ['wobble', 'wash']] },
  { n: 'Minimal', e: '🧊', styles: ['techno', 'berlin', 'y2000', 'dance'], bpm: [116, 132], mix: { pad: [0.03, 0.1], hall: [0.1, 0.25], vary: [0.1, 0.3], lead: [0.45, 0.7], bass: [0.75, 0.95], drums: [0.7, 0.9] }, fx: [[]], world: [0, 0, 7], lead: ['pluck', 'marimba'], tracks: 'none', live: [[]] },
  { n: 'Bass-Monster', e: '🔊', styles: ['phonk', 'trap', 'dnb', 'reggaeton'], bpm: [130, 150], mix: { bass: [0.88, 1], pump: [0.5, 0.8], hall: [0.1, 0.3], pad: [0.05, 0.2], drums: [0.85, 1] }, fx: [['sub'], ['sub', 'stutter'], ['sub', 'gate']], world: [0, 8, 11], lead: ['square', 'pluck'], tracks: 'bass808', live: [[], ['crush']] },
  { n: 'Tropical-Sommer', e: '🌴', styles: ['y2020', 'afro', 'reggaeton', 'summer'], bpm: [96, 118], mix: { pad: [0.2, 0.35], hall: [0.2, 0.4], lead: [0.7, 0.95], pump: [0.1, 0.4], drums: [0.7, 0.9] }, fx: [['vocal'], ['echo'], []], world: [0, 0, 7], lead: ['marimba', 'pluck', 'bell'], scales: [1, 9, 2, 12], tracks: 'few', live: [[], ['pan']] },
  { n: 'Retro-Radio', e: '📻', styles: ['s60', 'disco70', 'synth80', 'schlager', 'rock50'], mix: { hall: [0.15, 0.35], pad: [0.1, 0.25], tone: [0.25, 0.5] }, fx: [[], ['phone']], world: [4, 2, 11, 10], lead: ['twang', 'brass', 'marimba'], tracks: 'few', live: [[], ['flange']] }
];
let lastRecipe = -1;
function pickRecipe() { let i; do { i = Math.floor(Math.random() * RECIPES.length); } while (i === lastRecipe && RECIPES.length > 1); lastRecipe = i; return RECIPES[i]; }
function setLive(list) { st.live = st.live || {}; document.querySelectorAll('[id^="live-"]').forEach(b => { const k = b.id.slice(5); st.live[k] = list.includes(k); b.classList.toggle('active-pink', !!st.live[k]); }); try { if (chain) applyLive(chain, true); } catch (e) {} }
function showRecipe(rc) {
  let el = document.getElementById('recipe-toast'); if (!el) { el = document.createElement('div'); el.id = 'recipe-toast'; el.style.cssText = 'position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 64px);transform:translateX(-50%);z-index:130;background:#0c1220f2;border:1px solid var(--accent);border-radius:14px;padding:10px 16px;font-weight:700;font-size:.95rem;color:var(--text);box-shadow:0 6px 24px #0008;transition:opacity .4s;pointer-events:none;'; document.body.appendChild(el); }
  el.textContent = rc.e + ' Stimmung: ' + rc.n + (st.world ? ' · ' + WORLDS[st.world].e + ' ' + WORLDS[st.world].n : ''); el.style.opacity = 1; clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = 0; }, 3200);
}
function applyRecipe(rc) {
  const rr = ([a, b]) => rngR(a, b);
  if (rc.bpm) { const b = Math.round(rr(rc.bpm)); st.bpm = b; $('#bpm-slider').value = b; $('#bpm-val').textContent = b; }
  if (rc.scales) { st.scaleIdx = pickR(rc.scales); st.scaleLock = true; }
  Object.keys(rc.mix || {}).forEach(k => setMix(k, rr(rc.mix[k])));
  const fx = pickR(rc.fx || [[]]); ['acid', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'stutter', 'half', 'straight', 'vocal'].forEach(k => { if (k in st.fx) setFx(k, fx.includes(k)); });
  if (rc.lead) st.leadType = pickR(rc.lead); if (rc.pad) st.padWave = pickR(rc.pad);
  const fill = (k, dens) => T0(() => { const t = emptyTrack(k), sel = $('#tp-' + k); t.n = Array.from({ length: 16 }, (_, i) => (Math.random() < (i % 4 === 0 ? 0.6 : dens) ? pickR([0, 0, 2, 4, 4, 7]) : -1)); if (sel && sel.options.length) t.type = sel.options[Math.floor(Math.random() * sel.options.length)].value; st.tracks[k] = t; });
  if (rc.tracks === 'none') ['gtr', 'horn', 'tuba', 'bone'].forEach(k => { st.tracks[k] = null; });
  else if (rc.tracks === 'band') { ['tuba', 'bone'].forEach(k => { st.tracks[k] = null; }); fill('gtr', 0.3); fill('horn', 0.28); }
  else if (rc.tracks === 'brass') { ['gtr', 'tuba'].forEach(k => { st.tracks[k] = null; }); fill('horn', 0.3); fill('bone', 0.2); }
  else if (rc.tracks === 'all') ['gtr', 'horn', 'tuba', 'bone'].forEach(k => fill(k, 0.25));
  else if (rc.tracks === 'few') { ['gtr', 'horn', 'tuba', 'bone'].forEach(k => { st.tracks[k] = null; }); fill(pickR(['gtr', 'horn']), 0.2); }
  else if (rc.tracks === 'bass808') { ['gtr', 'horn', 'tuba', 'bone'].forEach(k => { st.tracks[k] = null; }); if (st.tracks.bass) st.tracks.bass.type = '808'; }
  if (rc.chaos != null) { st.chaos = !!rc.chaos; $('#btn-chaos').classList.toggle('active-pink', st.chaos); }
  if (typeof setWorld === 'function' && !st.worldOff) { let w = pickR(rc.world || [0]); if ([3, 4, 8, 11].includes(w) && Math.random() > 0.2) w = pickR([0, 0, 0, 7, 6, 10]); setWorld(w); }
  setLive(pickR(rc.live || [[]]).filter(k => !['crush', 'ring'].includes(k) || Math.random() < 0.2));
}
function megaHit() {
  undoPoint(); stopIfNeeded(); setChordsOff(false); const RC = pickRecipe();
  st.blank = false; st.tracks = noTracks(); st.chordA = null; st.chordB = null; st.beat = null; st.melodyLock = false; st.scaleLock = false;
  setStyle(RC.styles && Math.random() < 0.85 ? pickR(RC.styles.filter(k => STYLES[k])) : wPick(Object.keys(STYLES), 'style:'));
  const pr0 = Math.random(), padL = pr0 < 0.15 ? rngR(0.03, 0.14) : pr0 < 0.85 ? rngR(0.14, 0.4) : rngR(0.4, 0.55);
  const M = { drums: rngR(0.6, 1), bass: rngR(0.4, 0.95), lead: rngR(0.45, 1), pad: padL, pump: Math.random() < 0.2 ? rngR(0, 0.12) : rngR(0.15, 0.9), hall: Math.random() < 0.25 ? rngR(0.55, 0.85) : rngR(0, 0.5), tone: rngR(0.3, 1), loud: rngR(0.5, 0.9), vox: 0.8, vary: rngR(0.08, 1), gtr: rngR(0.35, 0.9), horn: rngR(0.35, 0.9), tuba: rngR(0.35, 0.9), bone: rngR(0.35, 0.9) };
  Object.keys(M).forEach(k => setMix(k, M[k])); ['kick', 'snare', 'cl', 'hat', 'open', 'tom'].forEach(k => setMix(k, rngR(0.55, 1))); if (Math.random() < 0.3) setMix(pickR(['cl', 'open', 'tom', 'hat']), rngR(0, 0.2));
  setPad(Math.random(), rngR(0.08, 0.55)); setOct(wPick(['0', '1', '-1', '2', '0', '1'], 'oct:'));
  const on = [], want = pickR([0, 1, 1, 2, 2, 3, 4]); while (on.length < want) { const f = wPick(['acid', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'half', 'straight', 'stutter', 'vocal'], 'fx:'); if (!on.includes(f) && !(f === 'half' && on.includes('straight')) && !(f === 'straight' && on.includes('half'))) on.push(f); }
  ['acid', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'stutter', 'half', 'straight', 'vocal'].forEach(k => { if (k in st.fx) setFx(k, on.includes(k)); });
  st.seed = (Math.random() * 4294967295) >>> 0; regen();
  if (Math.random() < 0.65) st.beat = randomBeat();
  { const RP = { 0: [3, 4, 5, 2, 0], 3: [0, 4, 1, 5], 4: [0, 5, 3], 5: [3, 4, 1, 2], 1: [4, 3, 0], 2: [5, 3, 1] }, mk = () => { const len = pickR([4, 4, 4, 2, 3, 6, 8]), p = [Math.random() < 0.7 ? 0 : 5]; while (p.length < len) { const o = RP[p[p.length - 1]].filter(x => x !== p[p.length - 1]); p.push(pickR(o)); } return p; }; if (Math.random() < 0.7) { st.chordA = mk(); st.chordB = Math.random() < 0.6 ? mk() : null; } if (Math.random() < 0.1) setChordsOff(true); }
  st.melodyLock = false;
  T0(() => { const bpm = Math.round(rngR(76, 168)); st.bpm = bpm; $('#bpm-slider').value = bpm; $('#bpm-val').textContent = bpm; });
  T0(() => { st.scaleIdx = wPick(SCALES.map((_, i) => i), 'scale:'); st.scaleLock = true; });
  T0(() => { st.leadType = pickR(['pluck', 'square', 'marimba', 'brass', 'bell', 'supersaw', 'twang']); st.padWave = pickR(['triangle', 'triangle', 'sawtooth', 'sine', 'square']); });
  T0(() => { const f = ['stream', 'stream', 'standard', 'radio', 'club', 'bridge', 'random'][Math.floor(Math.random() * 7)]; $('#song-form').value = f; st.form = f; if (f === 'random') st.formPick = ['stream', 'standard', 'radio', 'club', 'bridge'][Math.floor(Math.random() * 5)]; });
  T0(() => { const r = Math.round(rngR(0, 60)); $('#gen-rest').value = r; st.swingX = Math.random() < 0.45 ? rngR(0, 0.38) : null; });
  T0(() => { const t = emptyTrack('bass'); const bt = bassFromBeat(); if (Math.random() < 0.35) { const rb = randomBeat(); st.beat = { ...(st.beat || styleBeat()), kick: rb.kick, hat: rb.hat, snare: rb.snare }; } t.n = bt.n; t.type = pickR(['fing', 'pick', '808', 'walk', 'saw']); st.tracks.bass = t; });
  ['gtr', 'horn', 'tuba', 'bone'].forEach(k => T0(() => {
    if (Math.random() > 0.55) return; const t = emptyTrack(k), s = $('#tp-' + k);
    t.n = Array.from({ length: 16 }, (_, i) => (Math.random() < (i % 4 === 0 ? 0.6 : 0.22) ? pickR([0, 0, 2, 4, 4, 7]) : -1));
    if (s && s.options.length) t.type = s.options[Math.floor(Math.random() * s.options.length)].value; st.tracks[k] = t;
  }));
  T0(() => { setMix('vox', rngR(0.55, 1)); const n = Math.round(rngR(10, 90)); st.nudge = n; $('#nudge').value = n; $('#nudge-val').textContent = n + ' ms'; });
  T0(() => { const gk = $('#gen-kind'), gr = $('#gen-range'); gk.selectedIndex = Math.floor(Math.random() * gk.options.length); gr.selectedIndex = Math.floor(Math.random() * gr.options.length); });
  T0(() => { ['bass', 'gtr', 'horn', 'tuba', 'bone'].forEach(k => { const t = st.tracks[k], s = $('#ln-' + k); if (t && s && s.options.length) { const o = s.options[Math.floor(Math.random() * s.options.length)].value; s.value = o; t.len = Number.isNaN(+o) ? o : +o; } }); });
  T0(() => { st.chaos = Math.random() < 0.35; $('#btn-chaos').classList.toggle('active-pink', st.chaos); setOct(st.oct); });
  T0(() => pickR($$('#vfx-grid button')).click()); T0(() => pickR($$('#tune-grid button')).click());
  T0(() => applyRecipe(RC)); T0(() => showRecipe(RC));
  st.lastHit = { style: st.style, scale: st.scaleIdx, oct: String(st.oct), fx: Object.keys(st.fx).filter(k => st.fx[k] && k !== 'autodj') };
  renderBeat(); renderAllRolls(); renderChords(); updateStatus(); refreshNotesMsg(); renderEditor();
}
function stopIfNeeded() { }
$('#btn-newhit').removeEventListener('click', newHit); $('#btn-newhit').addEventListener('click', megaHit);

$('#btn-chillbreak').addEventListener('click', () => { initAudio(); setChill(!st.chill); });
$('#btn-notes').addEventListener('click', () => { notesShown = !notesShown; refreshNotesMsg(); });
$('#btn-wav').addEventListener('click', () => exportWav(false));

$$('.slot-btn').forEach(b => {
  let pressTimer = null, longDone = false; const i = +b.dataset.slot;
  const start = ev => { longDone = false; pressTimer = setTimeout(() => { longDone = true; slots[i] = snapshotState(); saveSlots(slots); refreshSlotButtons(); b.classList.add('active-gold'); setTimeout(() => b.classList.remove('active-gold'), 600); if (navigator.vibrate) navigator.vibrate(40); }, 600); };
  const end = () => { clearTimeout(pressTimer); };
  b.addEventListener('pointerdown', start); b.addEventListener('pointerup', end); b.addEventListener('pointerleave', end); b.addEventListener('pointercancel', end);
  b.addEventListener('click', () => { if (longDone) { longDone = false; return; } if (slots[i]) applySlot(slots[i]); });
  b.addEventListener('contextmenu', ev => ev.preventDefault());
});

document.addEventListener('visibilitychange', () => { if (!document.hidden && st.playing && ctx && ctx.state === 'suspended') ctx.resume(); });

/* Installation als App */
let deferredPrompt = null;
window.addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); deferredPrompt = ev; $('#btn-install').hidden = false; });
$('#btn-install').addEventListener('click', async () => { if (!deferredPrompt) return; deferredPrompt.prompt(); try { await deferredPrompt.userChoice; } catch (e) {} deferredPrompt = null; $('#btn-install').hidden = true; });
window.addEventListener('appinstalled', () => { $('#btn-install').hidden = true; });
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});

$('#author').value = getAuthor(); $('#author').addEventListener('input', ev => { try { localStorage.setItem('musify-author', ev.target.value.trim()); } catch (e) {} });
setPad(st.px, st.py); setOct('0'); updateTimeline(-1); refreshVoiceUI(); $('#ne-scale').innerHTML = SCALES.map((c, i) => `<option value="${i}">${c.name}</option>`).join(''); restoreCur(); renderEditor(); renderMelList(); Object.keys(st.mix).forEach(k => setMix(k, st.mix[k])); refreshSlotButtons(); updateStatus(); refreshNotesMsg();

/* ---------- Bedienung: Reiter, Einfach/Profi, Hilfe, Einführung ---------- */
const UI = { tab: 'play', easy: true };
const TABS = ['play', 'song', 'mel', 'voice', 'save'];
function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
const TAB_TARGET = { play: 'c-style', song: 'c-song', mel: 'c-notes', voice: 'c-voice', save: 'c-save' };
function applyView() {
  $$('.card[data-tab]').forEach(c => {
    const hideMode = (UI.easy && c.classList.contains('pro')) || (!UI.easy && c.classList.contains('easy-only'));
    c.classList.toggle('off', hideMode);
  });
  $('#mode-btn').textContent = UI.easy ? '🙂 Einfach' : '🛠 Profi';
  markActive();
}
function markActive() {
  let cur = 'play';
  Object.entries(TAB_TARGET).forEach(([k, id]) => { const el = document.getElementById(id); if (el && !el.classList.contains('off') && el.getBoundingClientRect().top < 190) cur = k; });
  if (window.innerHeight + window.scrollY >= document.body.scrollHeight - 4) cur = 'save';
  UI.tab = cur; $$('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.go === cur));
}
function setTab(t) { const el = document.getElementById(TAB_TARGET[t]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
function setMode(easy) { UI.easy = easy; lsSet('musify-mode', easy ? 'easy' : 'pro'); applyView(); }
let scrollTick = false;
window.addEventListener('scroll', () => { if (scrollTick) return; scrollTick = true; requestAnimationFrame(() => { scrollTick = false; markActive(); }); }, { passive: true });
const HELP = {
  'c-style': 'Wähle den Musikstil. Jeder Stil hat sein eigenes Tempo, seine Rhythmen und Klänge, von 20er-Charleston über Disco und Trap bis Drum & Bass, Lo-Fi und Schlager.',
  'c-easy': 'Der schnellste Weg: Stil wählen, Song erzeugen, anhören, speichern. Alles Weitere findest du weiter unten auf der Seite.',
  'c-pad': 'Zieh den Punkt: nach oben = mehr Energie (voller Beat), nach unten = ruhiger. Nach rechts wird der Klang heller und es kommt mehr Echo.',
  'c-oct': 'Hier änderst du, wie hoch oder tief die Melodie spielt. „Sprung" und „Welle" wechseln automatisch, „Morph" würfelt die Tonhöhe.',
  'c-fx': 'Effekte, die du beim Spielen zuschaltest. Leuchtet ein Knopf, ist er an. Der KI-Auto-DJ verändert alles von selbst, Drop-Build baut Spannung auf und endet mit einem Knall.',
  'c-notes': 'Tippe in die Felder, um eigene Noten zu setzen. Unten ist tief, oben hoch. Die Noten laufen der Reihe nach über den Rhythmus des Stils. „Melodie bleibt" schützt deine Melodie vor „Shuffle".',
  'c-beat': 'Hier setzt du dein Schlagzeug selbst: Tippe auf ein Feld, um einen Schlag ein- oder auszuschalten. Kick, Snare, Clap, Hi-Hat, Offen und Tom haben je eine Zeile. Die beiden unteren Zeilen bestimmen, wann Melodie und Akkorde erklingen. Drücke oben ▶ PLAY, dann hörst du jede Änderung sofort.',
  'c-bass': 'Spiele deinen eigenen Bass. Tippe in das Raster: oben sind hohe Töne, unten der Grundton des Akkords. Der Bass folgt automatisch deinen Akkorden. Mit „Klang“ wählst du Sub, weich oder Säge. „Zurück zum Stil“ gibt dir den Bass des Stils zurück.',
  'c-gtr': 'Eine eigene Gitarre. Tippe in das Raster, wo sie spielen soll. Bei „Akkord-Anschlag“ schlägt sie den ganzen Akkord an, sonst spielt sie einzelne Töne. Die Gitarre ist zuerst aus, bis du ein Feld setzt. Die Lautstärke findest du im Mixer unter „Gitarre“.',
  'c-tuba': 'Eine Tuba oder ein Sousaphon, tief und rund. Tippe ins Raster, wo ein Ton erklingen soll. Die Töne folgen deinen Akkorden. Die Tuba ist zuerst aus, bis du ein Feld setzt. Die Lautstärke findest du im Mixer unter „Tuba“.',
  'c-bone': 'Eine Bassposaune oder Bassklarinette, tief und warm. Tippe ins Raster, wo ein Ton erklingen soll. Sie ist zuerst aus, bis du ein Feld setzt. Die Lautstärke findest du im Mixer unter „Bassposaune“.',
  'c-horn': 'Trompete, Saxofon oder Flöte. Tippe ins Raster, wo ein Ton erklingen soll. Mit „Länge“ machst du die Töne kurz oder lang. Die Bläser sind zuerst aus, bis du ein Feld setzt. Die Lautstärke findest du im Mixer unter „Bläser“.',
  'c-chords': 'Wähle die Akkorde deines Songs. Tippe unten auf einen Akkord, um den markierten Platz zu belegen. Der Song spielt die Folge Takt für Takt und beginnt danach von vorn. „Refrain" gilt für Refrain, Intro und Live-Spiel, „Strophe" für Strophe, Aufbau und Break. Die Namen passen sich der Tonart an.',
  'c-song': 'Spielt einen kompletten Song mit Intro, Strophe, Refrain, Break und Outro. Die Regler mischen die Lautstärken. „Pump" lässt Bass und Flächen beim Kick atmen, „Abwechslung" bestimmt, wie stark sich der Song verändert.',
  'c-voice': 'Kopfhörer aufsetzen, „Aufnehmen" tippen und zum Song singen. Danach kannst du den Effekt noch wechseln. Kommt die Stimme zu spät, den Ausgleich erhöhen.',
  'c-save': 'Speichert den Song als WAV-Datei. Dein Name steht als Urheber in der Datei. Ein langer Song braucht 1 bis 3 Minuten, die App dabei offen lassen.',
  'c-slots': 'Halte einen Slot gedrückt, um den aktuellen Sound zu speichern. Tippen lädt ihn wieder.'
};
function buildHelp() {
  Object.entries(HELP).forEach(([id, txt]) => {
    const c = document.getElementById(id); if (!c) return; const lab = c.querySelector('.label'); if (!lab) return;
    const b = document.createElement('button'); b.className = 'info'; b.textContent = 'ⓘ'; b.setAttribute('aria-label', 'Hilfe');
    const box = document.createElement('div'); box.className = 'help off'; box.textContent = txt;
    lab.appendChild(b); lab.after(box); b.addEventListener('click', () => box.classList.toggle('off'));
  });
}
const TOUR = [
  ['Willkommen bei Musify 🎶', 'Mit einem Fingertipp entstehen Songs. Alle Klänge kommen aus Synthesizern, deine Stimme nimmst du selbst auf.'],
  ['So entsteht ein Song', '① Stil wählen\n② „Neuen Song erzeugen" tippen\n③ Gefällt er dir? Dann speichern.\nMit „Shuffle" oben würfelst du jederzeit neu.'],
  ['Die Leiste unten', 'Alles steht untereinander: einfach nach oben und unten scrollen. Die Leiste unten springt direkt zu Spielen, Song (ganzer Song und Mixer), Melodie (eigene Noten), Stimme (einsingen) und Speichern.'],
  ['Einfach oder Profi', 'Oben wechselst du zwischen Einfach (wenige Knöpfe) und Profi (alle Effekte). Hinter jedem ⓘ steht eine kurze Erklärung. Die Einführung findest du jederzeit unter ❓.']
];
let tourI = 0;
function renderTour() {
  const [t, x] = TOUR[tourI]; $('#tour-t').textContent = t; $('#tour-x').textContent = x; $('#tour-x').style.whiteSpace = 'pre-line';
  $('#tour-dots').textContent = TOUR.map((_, i) => (i === tourI ? '●' : '○')).join(' ');
  $('#tour-next').textContent = tourI === TOUR.length - 1 ? "Los geht's" : 'Weiter';
}
function showTour(i) { tourI = i; $('#tour').classList.remove('off'); renderTour(); }
function endTour() { $('#tour').classList.add('off'); lsSet('musify-tour', '1'); }
$$('#tabs button').forEach(b => b.addEventListener('click', () => setTab(b.dataset.go)));
$('#mode-btn').addEventListener('click', () => setMode(!UI.easy));
$('#help-btn').addEventListener('click', () => showTour(0));
$('#tour-next').addEventListener('click', () => (tourI >= TOUR.length - 1 ? endTour() : showTour(tourI + 1)));
$('#tour-skip').addEventListener('click', endTour);
$('#btn-easy-make').addEventListener('click', () => { if (st.playing) stop(); megaHit(); play(true); });
$('#btn-easy-save').addEventListener('click', () => { setTab('save'); exportWav(true); });
UI.easy = lsGet('musify-mode') === 'easy';
buildHelp(); applyView();

/* ---------- Übersicht: Abschnitte und einklappbare Karten ---------- */
const SECS = { play: ['1', 'Spielen', 'Stil, Energie, Effekte'], song: ['2', 'Ganzer Song & Regler', 'Aufbau, Tempo, alle Schieberegler'], mel: ['3', 'Editoren', 'Melodie, Drums, Bass, Gitarre, Bläser, Tuba, Posaune, Akkorde'], voice: ['4', 'Stimme', 'einsingen'], save: ['5', 'Speichern', 'Datei, Projekte, Favoriten'] };
const OPEN_DEFAULT = ['c-style', 'c-easy', 'c-pad', 'c-song', 'c-save'];
let openSet; try { openSet = JSON.parse(lsGet('musify-open') || 'null'); } catch (e) { openSet = null; }
if (!Array.isArray(openSet)) openSet = OPEN_DEFAULT.slice();
function saveOpen() { lsSet('musify-open', JSON.stringify($$('.card.fold:not(.shut)').map(c => c.id))); }
function setOpen(c, open) { c.classList.toggle('shut', !open); saveOpen(); }
function buildFolds() {
  const seen = {};
  $$('.card[data-tab]').forEach(c => {
    const lab = c.querySelector(':scope > .label'); if (!lab) return;
    const t = c.dataset.tab;
    if (!seen[t]) { seen[t] = 1; const s = SECS[t]; const h = document.createElement('div'); h.className = 'sec'; h.dataset.sec = t; h.innerHTML = '<b>' + s[0] + '</b>' + s[1] + '<small>' + s[2] + '</small>'; c.before(h); }
    const body = document.createElement('div'); body.className = 'cbody';
    let n = lab.nextElementSibling; if (n && n.classList.contains('help')) n = n.nextElementSibling;
    while (n) { const nx = n.nextElementSibling; body.appendChild(n); n = nx; }
    c.appendChild(body);
    if (c.id === 'c-easy') return;
    c.classList.add('fold'); if (!openSet.includes(c.id)) c.classList.add('shut');
    lab.addEventListener('click', e => { if (e.target.closest('button')) return; setOpen(c, c.classList.contains('shut')); });
  });
  const bar = document.createElement('div'); bar.style.cssText = 'display:flex;gap:6px;margin:6px 0 0;';
  bar.innerHTML = '<button id="fold-all" style="flex:1">▾ Alles aufklappen</button><button id="fold-none" style="flex:1">▸ Alles zuklappen</button>';
  $('#c-style').closest('.sec, .card') && $('.sec[data-sec="play"]').before(bar);
  bar.after($('#c-clear'));
  $('#fold-all').addEventListener('click', () => { $$('.card.fold').forEach(c => c.classList.remove('shut')); saveOpen(); });
  $('#fold-none').addEventListener('click', () => { $$('.card.fold').forEach(c => c.classList.add('shut')); saveOpen(); });
}
buildFolds();
const _applyView = applyView;
applyView = function () { _applyView(); $$('.sec').forEach(s => { const cs = $$('.card[data-tab="' + s.dataset.sec + '"]'); s.classList.toggle('off', cs.every(c => c.classList.contains('off'))); }); };
setTab = function (t) { const el = document.getElementById(TAB_TARGET[t]); if (!el) return; if (el.classList.contains('fold')) setOpen(el, true); const s = document.querySelector('.sec[data-sec="' + t + '"]'); (s || el).scrollIntoView({ behavior: 'smooth', block: 'start' }); };
applyView();
if (!lsGet('musify-tour')) showTour(0);

if (lsGet('musify-fmt') === 'mp3') $('#fmt').value = 'mp3';
refreshUndoUI(); renderProjects(); renderBeat(); renderChords(); initRolls(); renderAllRolls();

$('#btn-reload').addEventListener('click', async () => {
  const b = $('#btn-reload'); b.textContent = '⏳ Lade neu …';
  try { const rs = await navigator.serviceWorker.getRegistrations(); for (const r of rs) await r.unregister(); } catch (e) {}
  try { const ks = await caches.keys(); for (const k of ks) await caches.delete(k); } catch (e) {}
  location.reload();
});

(function vScroll() {
  const bar = document.getElementById('vsb'), th = bar && bar.firstElementChild; if (!bar) return;
  const se = () => document.scrollingElement || document.documentElement;
  function upd() {
    const e = se(), total = e.scrollHeight, view = window.innerHeight, h = bar.clientHeight;
    if (total <= view + 4) { bar.style.display = 'none'; return; } bar.style.display = '';
    const tl = Math.max(80, h * view / total), max = total - view, top = (h - tl) * (e.scrollTop / max);
    th.style.height = tl + 'px'; th.style.top = top + 'px';
  }
  let drag = false;
  function moveTo(y) {
    const r = bar.getBoundingClientRect(), tl = th.offsetHeight, f = Math.max(0, Math.min(1, (y - r.top - tl / 2) / Math.max(1, r.height - tl)));
    const e = se(); e.scrollTop = f * (e.scrollHeight - window.innerHeight);
  }
  bar.addEventListener('pointerdown', ev => { drag = true; bar.classList.add('drag'); try { bar.setPointerCapture(ev.pointerId); } catch (e) {} moveTo(ev.clientY); ev.preventDefault(); });
  bar.addEventListener('pointermove', ev => { if (drag) moveTo(ev.clientY); });
  const end = () => { drag = false; bar.classList.remove('drag'); };
  bar.addEventListener('pointerup', end); bar.addEventListener('pointercancel', end);
  window.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd);
  new MutationObserver(upd).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'open'] });
  setInterval(upd, 1000); upd();
})();

function setChordsOff(on) { st.chordsOff = !!on; const b = $('#ce-off'); if (!b) return; b.classList.toggle('active-pink', !!on); b.textContent = on ? '🔊 Akkorde sind AUS – antippen zum Einschalten' : '🔇 Akkorde ausschalten'; }
$('#ce-off').addEventListener('click', () => setChordsOff(!st.chordsOff));

/* ---------- Bedienung: Sprungmarken, Rückgängig-Knöpfe, Tipps, Favoriten ---------- */
(function ux() {
  const sticky = $('#sticky');
  // 2) Sprungmarken
  const jump = document.createElement('div'); jump.id = 'jump';
  [['⭐ Favoriten', 'c-favs'], ['🤖 KI', 'c-ki'], ['🗣 Natürlich', 'c-talk'], ['🎛 Remix', 'c-remix'], ['🎤 Gesang', 'c-sing'], ['🌍 Klangwelt', 'c-world'], ['🎭 Stimmung', 'c-mood'], ['🎹 Jam', 'c-jam'], ['👥 Band', 'c-band'], ['🎙 Beatbox', 'c-bbox'], ['🧬 Evolution', 'c-evo'], ['🎚 Regler', 'c-sliders'], ['🎛 Live-FX', 'c-fx'], ['🎧 DJ', 'c-dj'], ['🥁 Editoren', 'c-notes'], ['🎤 Stimme', 'c-voice'], ['💾 Speichern', 'c-save'], ['🗑 Löschen', 'c-clear']].forEach(([t, id]) => {
    const b = document.createElement('button'); b.textContent = t;
    b.addEventListener('click', () => {
      const el = document.getElementById(id); if (!el) return; el.classList.remove('shut');
      const y = el.getBoundingClientRect().top + window.scrollY - sticky.offsetHeight - 8; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
    });
    jump.appendChild(b);
  });
  sticky.appendChild(jump);
  // 5) feste Rückgängig-Knöpfe
  const fab = document.createElement('div'); fab.id = 'fab';
  const bu = document.createElement('button'); bu.className = 'undo-btn'; bu.textContent = '↶'; bu.setAttribute('aria-label', 'Rückgängig'); bu.addEventListener('click', doUndo);
  const br = document.createElement('button'); br.className = 'redo-btn'; br.textContent = '↷'; br.setAttribute('aria-label', 'Wiederholen'); br.addEventListener('click', doRedo);
  fab.append(bu, br); document.body.appendChild(fab); refreshUndoUI();
  // 4) Tipps beim langen Drücken
  const TIPS = {
    'btn-play': 'Startet und stoppt die Musik.', 'btn-newhit': 'Mischt alles komplett neu: Stil, Tempo, Regler, Töne, Melodie.',
    'mode-btn': 'Wechselt zwischen Einfach und Profi.', 'btn-clearall': 'Löscht alles: Song leer, alle Regler auf 0.', 'btn-resetall': 'Zurück zum Anfang, wie beim ersten Start.',
    'btn-reload': 'Lädt die neueste Version der App.', 'ne-toprand': 'Würfelt eine neue Zufalls-Melodie.', 'ce-rand': 'Würfelt neue Akkorde und einen neuen Klang für die Flächen.',
    'ce-off': 'Schaltet alle Akkorde und Flächen aus oder an.', 'ne-delone': 'Dann löscht jede angetippte Note.', 'ne-delall': 'Löscht alle Noten der Melodie.',
    'btn-autodj': 'Ändert alle paar Takte selbst Energie und Effekte.', 'btn-acid': 'Fügt eine Acid-Bassline hinzu.', 'btn-vocal': 'Kurze Stimm-Schnipsel im Rhythmus.',
    'btn-arp': 'Schnelle Tonfolge aus dem Akkord.', 'btn-sub': 'Mehr Wumms im Tiefbass.', 'btn-echo': 'Langes Echo mit viel Raum.', 'btn-gate': 'Hackt den Klang rhythmisch ab.',
    'btn-trem': 'Die Lautstärke zittert im Takt.', 'btn-phone': 'Klingt wie durch ein altes Telefon.', 'btn-siren': 'Ein Rauschen steigt auf, wie vor einem Drop.',
    'btn-boom': 'Ein tiefer Einschlag-Wumms.', 'btn-laser': 'Ein kurzer Laser-Ton.', 'btn-half': 'Halbes Tempo-Gefühl.', 'btn-groove': 'Gerader Rhythmus ohne Swing.',
    'btn-build': 'Baut Spannung für den Drop auf.', 'btn-scratch': 'Ein DJ-Scratch.', 'btn-stutter': 'Stottert in schnellen Sechzehnteln.'
  };
  const tip = document.createElement('div'); tip.id = 'tip'; document.body.appendChild(tip);
  let tt = null, held = false, tm = null;
  document.addEventListener('pointerdown', ev => {
    const b = ev.target.closest && ev.target.closest('button'); if (!b || !TIPS[b.id]) return;
    clearTimeout(tt); tt = setTimeout(() => { held = true; tip.textContent = TIPS[b.id]; tip.style.display = 'block'; clearTimeout(tm); tm = setTimeout(() => { tip.style.display = 'none'; }, 3500); }, 600);
  }, true);
  const cancel = () => clearTimeout(tt);
  document.addEventListener('pointerup', cancel, true); document.addEventListener('pointercancel', cancel, true); document.addEventListener('pointermove', cancel, true);
  document.addEventListener('click', ev => { if (held) { held = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  Object.keys(TIPS).forEach(id => { const b = document.getElementById(id); if (b) b.title = TIPS[id]; });
  // 6) Favoriten
  let favs = []; try { favs = JSON.parse(localStorage.getItem('musify-favs') || '[]'); } catch (e) { favs = []; }
  const saveFavs = () => { try { localStorage.setItem('musify-favs', JSON.stringify(favs)); } catch (e) {} };
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-favs'; card.style.padding = '10px';
  card.innerHTML = '<div class="label"><span>⭐ Meine Favoriten</span></div><button id="fav-edit" style="width:100%;margin-bottom:6px;">✏️ Favoriten auswählen</button><div id="fav-hint" style="font-size:.72rem;color:var(--muted);margin-bottom:6px;"></div><div id="fav-list"></div>';
  const first = $('#c-sliders'); first.parentNode.insertBefore(card, first);
  let editMode = false;
  const idOfLabel = lab => { let n = lab.nextElementSibling; return n && n.tagName === 'INPUT' ? n.id : null; };
  const markFavs = () => { $$('.isfav').forEach(e => e.classList.remove('isfav')); favs.forEach(id => { const el = document.getElementById(id); if (!el) return; (el.tagName === 'INPUT' ? el.previousElementSibling : el).classList.add('isfav'); }); };
  const proxies = [];
  function renderFavs() {
    const list = $('#fav-list'); list.innerHTML = ''; proxies.length = 0;
    $('#fav-hint').textContent = editMode ? 'Tippe unten bei den Reglern auf den NAMEN oder bei den Effekten auf den Knopf, um ihn hier anzuheften oder zu entfernen.' : (favs.length ? '' : 'Noch leer. Tippe auf „Favoriten auswählen“.');
    const btns = document.createElement('div'); btns.className = 'fav-btns';
    favs.forEach(id => {
      const src = document.getElementById(id); if (!src) return;
      if (src.tagName === 'INPUT') {
        const row = document.createElement('div'); row.className = 'fav-row';
        const l = document.createElement('label'); l.textContent = src.previousElementSibling ? src.previousElementSibling.textContent : id;
        const p = document.createElement('input'); p.type = 'range'; p.min = src.min; p.max = src.max; p.value = src.value;
        p.addEventListener('input', () => { src.value = p.value; src.dispatchEvent(new Event('input', { bubbles: true })); });
        p.addEventListener('change', () => { src.dispatchEvent(new Event('change', { bubbles: true })); });
        p.addEventListener('pointerdown', () => src.dispatchEvent(new Event('pointerdown', { bubbles: true })));
        row.append(l, p); list.appendChild(row); proxies.push([src, p]);
      } else {
        const p = document.createElement('button'); p.textContent = src.textContent; p.addEventListener('click', () => src.click()); btns.appendChild(p); proxies.push([src, p]);
      }
    });
    if (btns.children.length) list.appendChild(btns);
    markFavs();
  }
  setInterval(() => { proxies.forEach(([s, p]) => { if (s.tagName === 'INPUT') { if (document.activeElement !== p && p.value !== s.value) p.value = s.value; } else { if (p.className !== s.className.replace('isfav', '').trim()) p.className = s.className.replace('isfav', '').trim(); } }); }, 400);
  $('#fav-edit').addEventListener('click', () => { editMode = !editMode; document.body.classList.toggle('favedit', editMode); $('#fav-edit').textContent = editMode ? '✔ Fertig' : '✏️ Favoriten auswählen'; renderFavs(); });
  document.addEventListener('click', ev => {
    if (!editMode) return; const t = ev.target; let id = null;
    const lab = t.closest('#c-sliders label'); if (lab) id = idOfLabel(lab);
    const btn = t.closest('#c-fx button'); if (btn && btn.id) id = btn.id;
    if (!id) return; ev.stopPropagation(); ev.preventDefault();
    const i = favs.indexOf(id); if (i >= 0) favs.splice(i, 1); else favs.push(id); saveFavs(); renderFavs();
  }, true);
  renderFavs();
})();

/* ---------- KI-Werkstatt ---------- */
(function kiLab() {
  const pickK = a => a[Math.floor(Math.random() * a.length)], rngK = (a, b) => a + Math.random() * (b - a);
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-ki'; card.style.padding = '10px';
  card.innerHTML = `<div class="label"><span>🤖 KI-Werkstatt</span></div>
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;">Alles läuft in der App, ohne Internet.</div>
  <div style="font-size:.78rem;margin:4px 0;">🎭 Stimmung wählen:</div>
  <div id="ki-moods" style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-bottom:8px;"></div>
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;">
    <button id="ki-accomp">🎤 Begleitung zur Stimme</button>
    <button id="ki-harm">🎶 Harmonie: Aus</button>
    <button id="ki-mixas">🎚 Mix-Assistent</button>
    <button id="ki-master">🪄 Auto-Mastering</button>
    <button id="ki-smart">🎼 Smarte Melodie</button>
    <button id="ki-arr">🏗 Auto-Arrangement</button>
    <button id="ki-up">👍 Gefällt mir</button>
    <button id="ki-down">👎 Nicht so</button>
    <button id="ki-title" style="grid-column:1/3;">✍️ Songtitel ausdenken</button>
  </div>
  <div id="ki-msg" style="font-size:.8rem;margin-top:8px;line-height:1.4;"></div>
  <button id="ki-useTitle" style="width:100%;margin-top:6px;display:none;">📝 Als Projektname übernehmen</button>
  <button id="ki-forget" style="width:100%;margin-top:6px;font-size:.72rem;">🧽 Gelerntes vergessen</button>`;
  const anchor = $('#c-sliders'); anchor.parentNode.insertBefore(card, anchor);
  const msg = t => { $('#ki-msg').textContent = t; };
  const setBpmK = v => { v = Math.round(Math.max(70, Math.min(175, v))); const e = $('#bpm-slider'); e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); };
  const setScaleK = i => { st.scaleIdx = i; st.scaleLock = true; };
  const smartInto = () => { st.melody = smartMelody(MAX_NOTES, 0.15, -3, 10); st.melodyLock = true; if (!/x/.test((st.beat && st.beat.lead) || '')) { st.beat = st.beat || styleBeat(); if (!st.beat.lead || !/x/.test(st.beat.lead)) st.beat.lead = STYLES[st.style].lead; } if ((st.mix.lead || 0) < 0.3) setMix('lead', 1); };
  const allRender = () => { renderBeat(); renderAllRolls(); renderChords(); updateStatus(); refreshNotesMsg(); renderEditor(); };

  // 1) Stimmungen
  const MOODS = {
    '😢 traurig': { styles: ['lofi', 'schlager', 'synth80'], scale: [0, 4], bpm: [85, 100], mix: { tone: 0.45, hall: 0.45, drums: 0.6, pump: 0.15 }, fx: ['echo'], oct: '0' },
    '🔥 wild': { styles: ['dnb', 'phonk', 'techno', 'trap'], scale: [0, 3, 4], bpm: [135, 160], mix: { tone: 0.9, hall: 0.15, drums: 0.95, pump: 0.6 }, fx: ['gate', 'stutter', 'acid'], oct: '1' },
    '😌 entspannt': { styles: ['lofi', 'summer', 'afro', 'reggaeton'], scale: [1, 2], bpm: [85, 105], mix: { tone: 0.6, hall: 0.4, drums: 0.6, pump: 0.2 }, fx: ['echo'], oct: '0' },
    '☀️ Sommer': { styles: ['summer', 'y2020', 'afro', 'dance'], scale: [1, 2], bpm: [100, 125], mix: { tone: 0.85, hall: 0.3, drums: 0.8, pump: 0.4 }, fx: ['arp'], oct: '0' },
    '🌑 düster': { styles: ['berlin', 'techno', 'western', 'phonk'], scale: [3, 4, 0], bpm: [120, 135], mix: { tone: 0.35, hall: 0.4, drums: 0.85, pump: 0.5 }, fx: ['sub', 'phone'], oct: '-1' },
    '🚀 episch': { styles: ['y2010', 'synth80', 'big40', 'euro90'], scale: [2, 4, 0], bpm: [110, 130], mix: { tone: 0.8, hall: 0.55, drums: 0.9, pump: 0.5 }, fx: ['arp', 'echo'], oct: '0' }
  };
  Object.keys(MOODS).forEach(name => {
    const b = document.createElement('button'); b.textContent = name;
    b.addEventListener('click', () => {
      const m = MOODS[name]; if (st.playing) stop();
      megaHit(); setStyle(pickK(m.styles).replace(/^$/, 'dance')); setScaleK(pickK(m.scale)); regen(); setBpmK(rngK(m.bpm[0], m.bpm[1]));
      Object.keys(m.mix).forEach(k => setMix(k, m.mix[k]));
      Object.keys(st.fx).forEach(k => { if (k !== 'autodj') setFx(k, m.fx.includes(k)); }); setOct(m.oct);
      st.chordA = null; st.chordB = null; smartInto(); allRender();
      msg(`${name}: ${STYLES[st.style].name}, ${Math.round(st.bpm)} BPM, ${SCALES[st.scaleIdx].name}. Drück PLAY.`);
    });
    $('#ki-moods').appendChild(b);
  });

  // 2) Begleitung zur Stimme
  function analyseVoice(raw) {
    const { f0, hopS } = detectPitch(raw.data, raw.sr), pcw = new Array(12).fill(0), notes = [];
    for (let f = 0; f < f0.length; f++) if (f0[f] > 0) { const m = 69 + 12 * Math.log2(f0[f] / 440), pc = ((Math.round(m) % 12) + 12) % 12; pcw[pc]++; notes.push([f * hopS / raw.sr, pc]); }
    let best = 0, bs = -1e9;
    SCALES.forEach((sc, i) => { const set = new Set(sc.notes.map(v => (v + sc.rs) % 12)); let s = 0; for (let p = 0; p < 12; p++) s += set.has(p) ? pcw[p] : -0.8 * pcw[p]; s += 0.6 * pcw[sc.rs]; if (s > bs) { bs = s; best = i; } });
    // Tempo aus der Lautstärke-Hüllkurve
    const x = raw.data, hop = Math.round(raw.sr / 100), env = []; for (let i = 0; i + hop < x.length; i += hop) { let e = 0; for (let k = 0; k < hop; k++) e += Math.abs(x[i + k]); env.push(e / hop); }
    const on = env.map((v, i) => Math.max(0, v - (env[i - 1] || 0))); let bb = 110, bsc = -1;
    for (let bpm = 85; bpm <= 160; bpm++) { const lag = 6000 / bpm; let s = 0; for (let k = 1; k <= 3; k++) { const L = Math.round(lag * k); for (let i = 0; i + L < on.length; i++) s += on[i] * on[i + L]; } if (s > bsc) { bsc = s; bb = bpm; } }
    return { scale: best, bpm: bb, notes, dur: x.length / raw.sr };
  }
  $('#ki-accomp').addEventListener('click', async () => {
    if (!st.voiceRaw) { msg('Erst unter „Stimme“ etwas einsingen oder summen. Dann baue ich dir die Begleitung dazu.'); return; }
    msg('🔎 Ich höre deine Aufnahme ab …'); await new Promise(r => setTimeout(r, 40));
    const a = analyseVoice(st.voiceRaw), sc = SCALES[a.scale], set = [0, 2, 4].map(() => 0);
    if (st.playing) stop(); if (st.blank) megaHit();
    const nch = a.dur > 12 ? 8 : 4, seg = a.dur / nch, arr = [];
    for (let s = 0; s < nch; s++) {
      const h = new Array(12).fill(0); a.notes.forEach(([t, pc]) => { if (t >= s * seg && t < (s + 1) * seg) h[pc]++; });
      let bd = 0, bsc = -1; for (let d = 0; d < 7; d++) { let sum = 0; [0, 2, 4].forEach(o => { const idx = d + o; sum += h[(sc.notes[idx % 7] + sc.rs) % 12]; }); if (d === 0) sum += 0.5; if (sum > bsc) { bsc = sum; bd = d; } }
      arr.push(fixDeg(sc, bd));
    }
    const styleKey = Object.keys(STYLES).filter(k => !['dnb', 'tw20', 'sw30'].includes(k)).reduce((b, k) => (Math.abs(STYLES[k].bpm - a.bpm) < Math.abs(STYLES[b].bpm - a.bpm) ? k : b));
    setStyle(styleKey, true); setScaleK(a.scale); regen(); setBpmK(a.bpm); st.chordA = arr; st.chordB = null; st.blank = false;
    allRender(); try { if (needsRetune()) await renderVoice(); } catch (e) {}
    msg(`✔ Erkannt: ${sc.name}, ca. ${a.bpm} BPM. Ich habe ${STYLES[st.style].name} mit den Akkorden ${arr.map(chordName).join(' – ')} dazugebaut. Drück PLAY.`);
  });

  // 7) Harmonie
  $('#ki-harm').addEventListener('click', async () => {
    const order = ['off', '3', '35']; st.harmony = order[(order.indexOf(st.harmony || 'off') + 1) % 3];
    $('#ki-harm').textContent = '🎶 Harmonie: ' + { off: 'Aus', 3: 'Terz', 35: 'Terz + Quinte' }[st.harmony];
    if (!st.voiceRaw) { msg('Harmonie ist eingestellt. Sie wird zu deiner nächsten Aufnahme dazugerechnet.'); return; }
    msg('🎶 Ich rechne die Harmonie-Stimmen aus … (kann kurz dauern)'); await new Promise(r => setTimeout(r, 40));
    try { await renderVoice(); msg(st.harmony === 'off' ? '✔ Harmonie ausgeschaltet.' : '✔ Fertig. Hör dir die Aufnahme mit „Anhören“ an.'); } catch (e) { try { console.warn('SING ' + e.stack); } catch (x) {} msg('Das hat nicht geklappt: ' + e.message); }
  });

  // 3) + 4) Mix-Assistent und Mastering: Abhören
  let kiAn = null;
  async function measure(secs) {
    if (!ctx || !chain) initAudio();
    if (!st.playing) $('#btn-play').click();
    if (!kiAn || kiAn.context !== ctx) { kiAn = ctx.createAnalyser(); kiAn.fftSize = 4096; kiAn.smoothingTimeConstant = 0; chain.master.connect(kiAn); }
    const fb = new Float32Array(kiAn.frequencyBinCount), tb = new Float32Array(kiAn.fftSize), hz = ctx.sampleRate / kiAn.fftSize, band = [0, 0, 0, 0]; let peak = 0, n = 0;
    await new Promise(r => setTimeout(r, 1500));
    const t0 = performance.now();
    while (performance.now() - t0 < secs * 1000) {
      await new Promise(r => setTimeout(r, 100)); kiAn.getFloatFrequencyData(fb); kiAn.getFloatTimeDomainData(tb);
      for (const v of tb) peak = Math.max(peak, Math.abs(v));
      for (let i = 1; i < fb.length; i++) { const f = i * hz, p = Math.pow(10, fb[i] / 10); if (f < 150) band[0] += p; else if (f < 500) band[1] += p; else if (f < 2500) band[2] += p; else if (f < 10000) band[3] += p; }
      n++;
    }
    const tot = band.reduce((a, b) => a + b, 0) || 1; return { low: band[0] / tot, lowmid: band[1] / tot, mid: band[2] / tot, high: band[3] / tot, peak };
  }
  const bump = (k, f) => { const v = Math.max(0, Math.min(1, (st.mix[k] == null ? 0.7 : st.mix[k]) * f)); setMix(k, v); };
  const bumpAdd = (k, d) => setMix(k, Math.max(0, Math.min(1, (st.mix[k] == null ? 0.7 : st.mix[k]) + d)));
  $('#ki-mixas').addEventListener('click', async () => {
    msg('👂 Ich höre 4 Sekunden zu …'); const m = await measure(4), said = [];
    if (m.low > 0.62) { bump('bass', 0.85); bump('kick', 0.9); said.push('zu viel Bass → Bass leiser'); } else if (m.low < 0.3) { bump('bass', 1.2); said.push('zu wenig Bass → Bass lauter'); }
    if (m.high > 0.12) { bumpAdd('tone', -0.12); said.push('zu schrill → Helligkeit runter'); } else if (m.high < 0.03) { bumpAdd('tone', 0.12); said.push('zu dumpf → Helligkeit hoch'); }
    if (m.mid < 0.12) { bumpAdd('lead', 0.12); bumpAdd('pad', 0.05); said.push('Melodie geht unter → Melodie lauter'); } else if (m.mid > 0.38) { bumpAdd('lead', -0.1); said.push('Mitten zu dick → Melodie leiser'); }
    if (m.peak > 0.95) { bumpAdd('loud', -0.1); said.push('zu laut, es übersteuert → Lautheit runter'); } else if (m.peak < 0.45) { bumpAdd('loud', 0.12); said.push('zu leise → Lautheit hoch'); }
    msg(said.length ? '✔ Das habe ich geändert: ' + said.join('; ') + '. Hör nochmal rein.' : '✔ Dein Mix klingt ausgewogen. Ich ändere nichts.');
  });
  $('#ki-master').addEventListener('click', async () => {
    msg('👂 Ich messe den Song (4 Sekunden) …'); const m = await measure(4);
    const target = 0.88, dl = Math.max(-0.25, Math.min(0.25, (target - m.peak) * 0.6)); bumpAdd('loud', dl);
    bumpAdd('tone', Math.max(-0.15, Math.min(0.15, (0.06 - m.high) * 3))); if (m.low > 0.55) bump('bass', 0.92);
    msg(`🪄 Fertig gemastert: Spitze war ${m.peak.toFixed(2)}, Ziel ${target}. Lautheit ${dl >= 0 ? '+' : ''}${Math.round(dl * 100)} %, Helligkeit und Bass sind ausgeglichen.`);
  });

  // 6) Smarte Melodie
  $('#ki-smart').addEventListener('click', () => { undoPoint(); smartInto(); allRender(); msg('🎼 Neue Melodie, die zu deinen Akkorden passt, mit Motiv und Wiederholung. Drück PLAY.'); try { playMelody(); } catch (e) {} });

  // 8) Auto-Arrangement
  $('#ki-arr').addEventListener('click', () => {
    if (st.playing) stop(); if (st.blank) megaHit();
    const club = ['techno', 'berlin', 'western', 'phonk', 'dnb', 'y2000', 'euro90', 'y2010'], pop = ['dance', 'y2020', 'schlager', 'synth80', 'summer'];
    const f = club.includes(st.style) ? 'club' : pop.includes(st.style) ? 'radio' : 'bridge';
    st.form = f; $('#song-form').value = f; setForm(f); if (!st.melodyLock) smartInto(); allRender();
    const bars = FORMS[f].plan.reduce((a, p) => a + p[2], 0);
    msg(`🏗 ${FORMS[f].name}: ${FORMS[f].plan.map(p => p[1]).join(' → ')} (${bars} Takte, etwa ${Math.round(bars * 4 * 60 / st.bpm)} Sekunden). Starte „Ganzen Song spielen“.`);
    setTimeout(() => { if (!st.playing) play(true); }, 300);
  });

  // 5) Lernen
  const learnNow = d => { const h = st.lastHit; if (!h) { msg('Drück erst auf „Shuffle“, dann sage ich dir, was ich mir merken soll.'); return false; } const keys = ['style:' + h.style, 'scale:' + h.scale, 'oct:' + h.oct].concat(h.fx.map(f => 'fx:' + f)); keys.forEach(k => { learn[k] = Math.max(-0.85, Math.min(3, (learn[k] || 0) + d)); }); saveLearn(); return true; };
  const favText = () => { const top = Object.keys(learn).filter(k => k.startsWith('style:') && learn[k] > 0).sort((a, b) => learn[b] - learn[a]).slice(0, 2).map(k => STYLES[k.slice(6)] && STYLES[k.slice(6)].name).filter(Boolean); return top.length ? ' Dein Lieblingsstil: ' + top.join(', ') + '.' : ''; };
  $('#ki-up').addEventListener('click', () => { if (learnNow(0.5)) msg('👍 Gemerkt! Solche Kombinationen kommen jetzt öfter.' + favText()); });
  $('#ki-down').addEventListener('click', () => { if (learnNow(-0.5)) msg('👎 Gemerkt! So etwas kommt jetzt seltener. Ich mische neu.'); if (st.lastHit) $('#btn-newhit').click(); });
  $('#ki-forget').addEventListener('click', () => { learn = {}; saveLearn(); msg('🧽 Ich habe alles vergessen, was ich über deinen Geschmack gelernt hatte.'); });

  // 9) Titel
  const WORDS = {
    club: [['Dunkle', 'Neon', 'Nächtliche', 'Elektrische', 'Rastlose'], ['Maschine', 'Halle', 'Pulse', 'Kathedrale', 'Fabrik']],
    pop: [['Goldene', 'Heller', 'Ewiger', 'Süßer', 'Wilder'], ['Sommer', 'Traum', 'Funke', 'Moment', 'Herzschlag']],
    chill: [['Leiser', 'Sanfter', 'Müder', 'Blauer', 'Weicher'], ['Regen', 'Sonntag', 'Nebel', 'Abend', 'Gedanke']],
    retro: [['Verlorene', 'Alte', 'Glänzende', 'Tanzende', 'Letzte'], ['Platte', 'Tanzfläche', 'Bar', 'Straße', 'Show']]
  };
  $('#ki-title').addEventListener('click', () => {
    const s = st.style, g = ['techno', 'berlin', 'western', 'phonk', 'dnb', 'trap', 'y2000'].includes(s) ? 'club' : ['lofi', 'reggaeton', 'afro'].includes(s) ? 'chill' : ['tw20', 'sw30', 'big40', 'disco70', 's60', 'synth80', 'schlager'].includes(s) ? 'retro' : 'pop';
    const [a, n] = WORDS[g], t = pickK(a) + ' ' + pickK(n) + (Math.random() < 0.35 ? ' in ' + SCALES[st.scaleIdx].name.split('-')[0] : '');
    msg('✍️ Wie wäre es mit: „' + t + '“'); $('#ki-useTitle').style.display = ''; $('#ki-useTitle').dataset.t = t;
  });
  $('#ki-useTitle').addEventListener('click', () => { const t = $('#ki-useTitle').dataset.t; const p = $('#proj-name'); if (p) { p.value = t; p.dispatchEvent(new Event('input', { bubbles: true })); } msg('📝 Übernommen: „' + t + '“ (steht jetzt bei „Speichern“ als Name).'); });
})();

/* ---------- Text zu Gesang (Formant-Synthese, offline) ---------- */
/* ---------- v113: Ohrwurm-Motiv (Lead im Refrain + Gesang) ---------- */
const HOOKS = [[0, 2, 4, 2, 0, 2, 4, 5], [4, 4, 5, 4, 2, 2, 4, 2], [2, 4, 7, 4, 2, 4, 2, 0], [4, 5, 4, 2, 0, 2, 4, 4], [0, 0, 2, 4, 4, 5, 4, 2], [7, 5, 4, 5, 2, 4, 2, 0], [4, 2, 4, 7, 5, 4, 2, 4], [0, 2, 0, 4, 2, 4, 5, 4]];
function hookOff(seed, bar, slot, alt) {
  const n = HOOKS.length, i = Math.floor(H(seed, 901, alt ? 1 : 0) * n), j = (i + 1 + Math.floor(H(seed, 902, 0) * (n - 1))) % n, h = alt ? HOOKS[j] : HOOKS[i], ph = bar % 4;
  let o = h[slot & 7];
  if (ph === 2) o += 1;                 /* Antwort: eine Stufe höher */
  if (ph === 3 && slot >= 6) o = slot === 7 ? 0 : 2;  /* Ende: Auflösung zum Grundton */
  if (!alt && ph === 1 && slot === 7) o = 4;
  return o;
}
function hookDeg(bar, slot) { const S = st, sec = sectionAt(bar), main = sec.kind === 'chorus' || sec.kind === 'outro'; return chordAt(bar) + hookOff(S.seed || 1, bar, slot, !main) + (main ? 0 : -1); }
function chordAt(bar) {
  const sc = SCALES[st.scaleIdx], sec = sectionAt(Math.max(0, bar)), K = sec.kind, useB = (K === 'verse' || K === 'build' || K === 'brk');
  const prog = useB ? (st.chordB || st.chordA || st.prog2) : (st.chordA || st.prog), fx = (useB ? (st.chordB || st.chordA) : st.chordA) ? ((c, d) => d) : fixDeg;
  return fx(sc, prog[Math.max(0, bar) % prog.length]);
}
const VOFF = 0.2;
const SING = (function () {
  const V = { a: [800, 1200, 2800], e: [500, 1900, 2600], i: [300, 2300, 3000], o: [500, 900, 2600], u: [320, 800, 2500], ae: [650, 1700, 2600], oe: [450, 1500, 2500], ue: [300, 1700, 2300], sw: [500, 1500, 2500], uh: [700, 1200, 2600] };
  const isV = c => 'aeiouäöüy'.includes(c);
  const NOISE = { s: [6800, 1, 0.5], sh: [3500, 1.2, 0.45], f: [5200, 0.5, 0.22], ch: [4300, 1, 0.35], h: [1800, 0.7, 0.15], th: [5500, 0.5, 0.18] };
  const PLO = { p: 900, t: 4500, k: 2200 };
  const VC = { m: [[250, 1000, 2400], 0.5], n: [[250, 1500, 2500], 0.5], ng: [[250, 1900, 2600], 0.5], l: [[350, 1100, 2900], 0.7], r: [[400, 1300, 1700], 0.7], j: [[300, 2300, 3000], 0.7], w: [[300, 800, 2300], 0.6], v: [[300, 900, 2300], 0.5], z: [[250, 1200, 2500], 0.4] };
  function detect(t) {
    const x = ' ' + t.toLowerCase() + ' ', de = (x.match(/[äöüß]|sch|ei|eu|ich | und | der | die | das | nicht | du | ein |ung /g) || []).length, en = (x.match(/ the | and | you | i | is | to | my | love |th|ough|ing /g) || []).length;
    return de >= en ? 'de' : 'en';
  }
  function g2p(w, lang) {
    const de = lang === 'de'; w = w.toLowerCase().replace(/ß/g, 'ss').replace(/[^a-zäöü]/g, ''); const out = []; let i = 0;
    const T = (k, o) => out.push(Object.assign({ k }, o));
    const nv = s => i + s.length <= w.length && w.substr(i, s.length) === s;
    if (!de) { if (w.startsWith('kn')) w = w.slice(1); if (w.startsWith('wr')) w = w.slice(1); }
    if (!de && w.length > 2 && w.endsWith('e') && !isV(w[w.length - 2]) && /[aeiouy]/.test(w.slice(0, -1))) w = w.slice(0, -1);
    while (i < w.length) {
      const c = w[i], nx = w[i + 1] || '';
      let m;
      if (nv('sch')) { T('n', { n: 'sh' }); i += 3; continue; }
      if (nv('tsch')) { T('p', { p: 't' }); T('n', { n: 'sh' }); i += 4; continue; }
      if (nv('tion') && !de) { T('n', { n: 'sh' }); T('v', { f: V.sw }); T('c', { c: 'n' }); i += 4; continue; }
      if (nv('ch')) { if (de) T('n', { n: 'ch' }); else { T('p', { p: 't' }); T('n', { n: 'sh' }); } i += 2; continue; }
      if (nv('sh')) { T('n', { n: 'sh' }); i += 2; continue; }
      if (nv('ck')) { T('p', { p: 'k' }); i += 2; continue; }
      if (nv('ph')) { T('n', { n: 'f' }); i += 2; continue; }
      if (nv('th')) { if (de) T('p', { p: 't' }); else T('n', { n: 'th' }); i += 2; continue; }
      if (nv('qu')) { T('p', { p: 'k' }); T('c', { c: 'w' }); i += 2; continue; }
      if (nv('ng')) { T('c', { c: 'ng' }); i += 2; continue; }
      if (nv('gh') && !de) { i += 2; continue; }
      if (nv('wh') && !de) { T('c', { c: 'w' }); i += 2; continue; }
      if (c === 'h' && i > 0 && isV(w[i - 1])) { i++; continue; }
      if (i === 0 && de && (nv('sp') || nv('st'))) { T('n', { n: 'sh' }); i++; continue; }
      // Selbstlaute
      if (de) {
        if (nv('ei') || nv('ai') || nv('ey') || nv('ay')) { T('v', { f: V.a, f2: V.i }); i += 2; continue; }
        if (nv('eu') || nv('äu') || nv('oi')) { T('v', { f: V.o, f2: V.ue }); i += 2; continue; }
        if (nv('au')) { T('v', { f: V.a, f2: V.u }); i += 2; continue; }
        if (nv('ie') || nv('ee') || nv('aa') || nv('oo') || nv('uu')) { T('v', { f: V[c === 'i' ? 'i' : c] }); i += 2; continue; }
        if (c === 'e' && (i === w.length - 1 && w.length > 2 || (nv('er') && i === w.length - 2) || (nv('en') && i === w.length - 2) || (nv('el') && i === w.length - 2))) { T('v', { f: V.sw }); i++; if (nv('r')) { i++; } continue; }
        if (c === 'e') { T('v', { f: V.e }); i++; continue; } if (c === 'a') { T('v', { f: V.a }); i++; continue; } if (c === 'i') { T('v', { f: V.i }); i++; continue; }
        if (c === 'o') { T('v', { f: V.o }); i++; continue; } if (c === 'u') { T('v', { f: V.u }); i++; continue; }
        if (c === 'ä') { T('v', { f: V.ae }); i++; continue; } if (c === 'ö') { T('v', { f: V.oe }); i++; continue; } if (c === 'ü' || c === 'y') { T('v', { f: V.ue }); i++; continue; }
      } else {
        if (nv('ee') || nv('ea') || nv('ie')) { T('v', { f: V.i }); i += 2; continue; }
        if (nv('oo')) { T('v', { f: V.u }); i += 2; continue; }
        if (nv('ou') || nv('ow')) { T('v', { f: V.a, f2: V.u }); i += 2; continue; }
        if (nv('oa') || nv('oe')) { T('v', { f: V.o }); i += 2; continue; }
        if (nv('ai') || nv('ay') || nv('ei') || nv('ey')) { T('v', { f: V.e, f2: V.i }); i += 2; continue; }
        if (nv('oi') || nv('oy')) { T('v', { f: V.o, f2: V.i }); i += 2; continue; }
        if (nv('igh')) { T('v', { f: V.a, f2: V.i }); i += 3; continue; }
        if (nv('ir') || nv('er') || nv('ur')) { T('v', { f: V.sw }); i += 2; continue; }
        if (c === 'a') { T('v', { f: V.ae }); i++; continue; } if (c === 'e') { T('v', { f: V.e }); i++; continue; } if (c === 'i') { T('v', { f: V.i }); i++; continue; }
        if (c === 'o') { T('v', { f: V.o }); i++; continue; } if (c === 'u') { T('v', { f: V.uh }); i++; continue; }
        if (c === 'y') { if (i === 0) T('c', { c: 'j' }); else T('v', { f: V.i }); i++; continue; }
      }
      // Mitlaute
      if (c === nx && 'bcdfgklmnprstz'.includes(c)) { i++; continue; }
      if ('bdg'.includes(c)) { T('p', { p: c === 'b' ? 'p' : c === 'd' ? 't' : 'k', vc: true }); }
      else if ('ptk'.includes(c)) T('p', { p: c });
      else if (c === 'c') { if (!de && 'eiy'.includes(nx)) T('n', { n: 's' }); else T('p', { p: 'k' }); }
      else if (c === 'f') T('n', { n: 'f' });
      else if (c === 'v') { if (de) T('n', { n: 'f' }); else T('c', { c: 'v' }); }
      else if (c === 'w') T('c', { c: de ? 'v' : 'w' });
      else if (c === 's') { if (isV(nx) && (i === 0 || isV(w[i - 1]) || !de)) T('n', { n: 's', vc: true }); else T('n', { n: 's' }); }
      else if (c === 'z') { if (de) { T('p', { p: 't' }); T('n', { n: 's' }); } else T('n', { n: 's', vc: true }); }
      else if (c === 'x') { T('p', { p: 'k' }); T('n', { n: 's' }); }
      else if (c === 'j') { if (de) T('c', { c: 'j' }); else { T('p', { p: 't' }); T('n', { n: 'sh' }); } }
      else if (c === 'h') T('n', { n: 'h' });
      else if ('mnlr'.includes(c)) T('c', { c });
      i++;
    }
    return out;
  }
  function syllables(text, lang) {
    const syl = [], lines = text.replace(/\r/g, '').split(/(\n|[.!?;,:])/);
    lines.forEach(seg => {
      if (seg === '\n' || /^[.!?;:]$/.test(seg)) { syl.push({ pause: 2 }); return; } if (seg === ',') { syl.push({ pause: 1 }); return; }
      const words = seg.split(/\s+/).filter(w => /[a-zA-ZäöüÄÖÜß]/.test(w));
      words.forEach((w, wi) => {
        const l = lang === 'auto' ? detect(text) : lang, tk = g2p(w, l); if (!tk.length) return;
        const vi = []; tk.forEach((t, k) => { if (t.k === 'v') vi.push(k); });
        if (!vi.length) { tk.push({ k: 'v', f: V.sw }); vi.push(tk.length - 1); }
        const parts = vi.map(() => ({ on: [], nuc: null, coda: [] }));
        const first = tk.slice(0, vi[0]); parts[0].on = first;
        for (let s = 0; s < vi.length; s++) {
          parts[s].nuc = tk[vi[s]];
          const run = tk.slice(vi[s] + 1, s + 1 < vi.length ? vi[s + 1] : tk.length);
          if (s + 1 === vi.length) { parts[s].coda = run; }
          else if (run.length <= 1) { parts[s + 1].on = run; }
          else { const a = run[run.length - 2], b = run[run.length - 1], two = (a.k === 'p' && b.k === 'c' && 'lr'.includes(b.c)) || (a.k === 'n' && (a.n === 'sh' || a.n === 's') && b.k === 'p'); const cut = two ? run.length - 2 : run.length - 1; parts[s].coda = run.slice(0, cut); parts[s + 1].on = run.slice(cut); }
        }
        parts.forEach((p, pi) => { p.wordEnd = pi === parts.length - 1; p.first = pi === 0; p.word = w.replace(/[^a-zA-ZäöüÄÖÜß]/g, ''); syl.push(p); });
      });
      if (words.length) syl.push({ lineEnd: true });
    });
    return syl.filter((s, i, a) => !(s.lineEnd && false));
  }

  // ===== Echte Sprachsynthese (eSpeak) + Tonhöhen-Umformung (PSOLA) =====
  let esP = null;
  function esLoad() {
    if (window.__ES) return Promise.resolve();
    if (esP) return esP;
    esP = new Promise((res, rej) => { const sc = document.createElement('script'); sc.src = 'espeak.js?v=97'; sc.onload = () => window.__ES ? res() : rej(new Error('Sprachmodul leer')); sc.onerror = () => { esP = null; rej(new Error('Das Sprachmodul konnte nicht geladen werden. Bitte einmal mit Internet öffnen und es noch mal versuchen.')); }; document.head.appendChild(sc); });
    return esP;
  }
  window.__esReset = () => { window.__ES = null; esP = null; document.querySelectorAll('script[src^="espeak.js"]').forEach(x => x.remove()); };
  function wavDecode(arr) {
    const u = Uint8Array.from(arr), dv = new DataView(u.buffer); const sr = dv.getUint32(24, true); let p = 12, off = 44, len = u.length - 44;
    while (p + 8 <= u.length) { const id = String.fromCharCode(u[p], u[p + 1], u[p + 2], u[p + 3]), sz = dv.getUint32(p + 4, true); if (id === 'data') { off = p + 8; len = Math.min(sz, u.length - off); break; } p += 8 + sz; }
    const n = len >> 1, x = new Float32Array(n); for (let i = 0; i < n; i++) x[i] = dv.getInt16(off + 2 * i, true) / 32768; return { x, sr };
  }
  function resampleLin(x, r) { const n = Math.floor(x.length / r), y = new Float32Array(n); for (let i = 0; i < n; i++) { const p = i * r, k = Math.floor(p), f = p - k; y[i] = (x[k] || 0) * (1 - f) + (x[k + 1] || 0) * f; } return y; }
  function analyze(x, sr) {
    const hop = Math.round(sr * 0.006), win = Math.round(sr * 0.026), lo = Math.floor(sr / 330), hi = Math.ceil(sr / 70), nf = Math.max(0, Math.floor((x.length - win - hi) / hop));
    let mx = 0; for (let i = 0; i < x.length; i++) mx = Math.max(mx, Math.abs(x[i]));
    const vo = new Uint8Array(nf), per = new Float32Array(nf), rs = new Float32Array(hi - lo + 2), xs = new Float32Array(x.length); for (let i = 2; i < x.length - 2; i++) xs[i] = (x[i - 2] + x[i - 1] + x[i] + x[i + 1] + x[i + 2]) / 5;
    for (let f = 0; f < nf; f++) {
      const s0 = f * hop; let e0 = 0; for (let i = 0; i < win; i++) e0 += x[s0 + i] * x[s0 + i]; if (Math.sqrt(e0 / win) < 0.03 * mx) continue;
      let best = 0, bl = 0, e1 = 0; for (let i = 0; i < win; i++) e1 += x[s0 + lo + i] * x[s0 + lo + i];
      for (let l = lo; l <= hi; l++) { let c = 0; for (let i = 0; i < win; i += 2) c += x[s0 + i] * x[s0 + i + l]; c *= 2; e1 += x[s0 + l + win - 1] * x[s0 + l + win - 1] - (l > lo ? x[s0 + l - 1] * x[s0 + l - 1] : 0); const r = c / Math.sqrt(Math.max(1e-9, e0 * Math.max(e1, 1e-9))); rs[l - lo] = r; if (r > best) { best = r; bl = l; } }
      if (bl) for (let l = lo + 1; l < bl - 1; l++) { const q = rs[l - lo]; if (q >= 0.9 * best && q >= rs[l - lo - 1] && q >= rs[l - lo + 1]) { bl = l; break; } }
      if (best > 0.55 && bl) { vo[f] = 1; per[f] = bl; }
    }
    for (let f = 1; f < nf - 1; f++) { if (!vo[f] && vo[f - 1] && vo[f + 1]) { vo[f] = 1; per[f] = (per[f - 1] + per[f + 1]) / 2; } if (vo[f] && !vo[f - 1] && !vo[f + 1]) vo[f] = 0; }
    { const p2 = per.slice(); for (let f = 2; f < nf - 2; f++) { if (!vo[f]) continue; const a = []; for (let k = -2; k <= 2; k++) if (vo[f + k]) a.push(p2[f + k]); a.sort((u, v) => u - v); per[f] = a[a.length >> 1]; } }
    const segs = []; let st = -1; for (let f = 0; f <= nf; f++) { const v = f < nf && vo[f]; if (v && st < 0) st = f; if (!v && st >= 0) { if (f - st >= 3) segs.push([st, f]); st = -1; } }
    // Abschnitte: stimmhaft/stimmlos
    const parts = []; let cur = 0;
    segs.forEach(([a, b]) => { const A = a * hop + (win >> 1), B = Math.min(x.length, b * hop + (win >> 1)); if (A > cur) parts.push({ v: false, a: cur, b: A }); parts.push({ v: true, a: A, b: B, f0: a, f1: b }); cur = B; });
    if (cur < x.length) parts.push({ v: false, a: cur, b: x.length });
    parts.forEach(p => {
      if (!p.v) return; const P = fi => { fi = Math.max(0, Math.min(nf - 1, fi)); let k = fi; while (k > 0 && !per[k]) k--; return per[k] || per[Math.min(nf - 1, fi + 1)] || (sr / 120); };
      const marks = []; let pos = p.a; { const P0 = P(p.f0); let bi = pos, bv = -9; for (let i = p.a; i < Math.min(p.b, p.a + P0); i++) if (xs[i] > bv) { bv = x[i]; bi = i; } pos = bi; }
      while (pos < p.b - 2) { marks.push(pos); const Pl = P(Math.round((pos - (win >> 1)) / hop)); const nx = pos + Pl, r = Math.round(Pl * 0.25); let bi = Math.min(x.length - 1, Math.round(nx)), bv = -9; for (let i = Math.round(nx) - r; i <= Math.round(nx) + r; i++) if (i > 0 && i < x.length && xs[i] > bv) { bv = x[i]; bi = i; } pos = bi <= pos ? Math.round(nx) : bi; }
      p.marks = marks; p.valid = marks.length >= 3;
    });
    parts.forEach(p => { if (p.v && !p.valid) p.v = false; });
    return parts;
  }
  const wcache = {}; window.__wcache = wcache;
  function wordAudio(word, lang, r) {
    const key = lang + '|' + word.toLowerCase() + '|' + r; if (wcache[key]) return wcache[key];
    const sp = () => window.__ES.speak(word.toLowerCase(), { rawdata: 'array', voice: lang === 'de' ? 'de' : 'en/en-us', speed: 100, pitch: 50, amplitude: 100 });
    let arr = null; for (let k = 0; k < 3 && !arr; k++) { try { arr = sp(); } catch (e) { try { window.__ES.speak('a', { rawdata: 'array', voice: lang === 'de' ? 'de' : 'en/en-us' }); } catch (e2) {} } }
    if (!arr || !arr.length) return (wcache[key] = null); let { x, sr } = wavDecode(arr); if (r !== 1) x = resampleLin(x, r);
    const th = Math.max(0.004, 0.02 * x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)); let a = 0, b = x.length; while (a < b && Math.abs(x[a]) < th) a++; while (b > a && Math.abs(x[b - 1]) < th) b--; x = x.slice(Math.max(0, a - 110), Math.min(x.length, b + 110));
    return (wcache[key] = { x, sr, parts: analyze(x, sr) });
  }
  let aiMod = null; const AIV = { de: { male: 'de_DE-thorsten-medium', female: 'de_DE-ramona-low' }, en: { male: 'en_US-ryan-medium', female: 'en_US-hfc_female-medium' } };
  let kokoro = null;
  async function kokoroPrefetch(words, voice, prog) {
    if (!kokoro) { const M = await import('https://cdn.jsdelivr.net/npm/kokoro-js@1.2.0/+esm'); kokoro = await M.KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'wasm', progress_callback: p => { if (prog && p && p.status === 'progress' && p.progress != null) prog('Kokoro-Stimme wird einmalig geladen: ' + Math.round(p.progress) + ' % (ca. 90 MB)'); } }); }
    const vid = voice === 'female' ? 'af_heart' : 'am_michael', id = 'kokoro-' + vid; let n = 0; const uniq = [...new Set(words.map(w => w.toLowerCase()))];
    for (const w of uniq) {
      const key = 'ai|' + id + '|' + w; if (wcache[key]) { n++; continue; }
      const out = await kokoro.generate(w, { voice: vid }), au = out.audio || out.data || out, sr = out.sampling_rate || out.sampleRate || 24000; let x = Float32Array.from(au);
      const th = Math.max(0.004, 0.02 * x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)); let a0 = 0, b0 = x.length; while (a0 < b0 && Math.abs(x[a0]) < th) a0++; while (b0 > a0 && Math.abs(x[b0 - 1]) < th) b0--; x = x.slice(Math.max(0, a0 - 110), Math.min(x.length, b0 + 110));
      wcache[key] = { x, sr, parts: analyze(x, sr) }; n++; if (prog) prog('Kokoro-Stimme übt Wort ' + n + ' von ' + uniq.length + ' …'); await new Promise(r => setTimeout(r, 0));
    }
    return id;
  }
  async function aiPrefetch(words, lang, voice, prog) {
    if (api.useKokoro && lang === 'en') return await kokoroPrefetch(words, voice, prog);
    aiMod = aiMod || await import('./vits-web.js?v=97'); const id = AIV[lang][voice === 'female' ? 'female' : 'male'];
    let have = []; try { have = await aiMod.stored(); } catch (e) {}
    if (!have.includes(id)) await aiMod.download(id, p => prog && prog('KI-Stimme wird einmalig geladen: ' + (p.total ? Math.round(p.loaded * 100 / p.total) : '…') + ' % (ca. 60 MB)'));
    let n = 0; const uniq = [...new Set(words.map(w => w.toLowerCase()))];
    for (const w of uniq) {
      const key = 'ai|' + id + '|' + w; if (wcache[key]) { n++; continue; }
      const blob = await aiMod.predict({ text: w, voiceId: id }), dec = wavDecode(new Uint8Array(await blob.arrayBuffer())); let x = dec.x; if (dec.sr !== 22050) x = resampleLin(x, dec.sr / 22050);
      const th = Math.max(0.004, 0.02 * x.reduce((m, v) => Math.max(m, Math.abs(v)), 0)); let a = 0, b = x.length; while (a < b && Math.abs(x[a]) < th) a++; while (b > a && Math.abs(x[b - 1]) < th) b--; x = x.slice(Math.max(0, a - 110), Math.min(x.length, b + 110));
      wcache[key] = { x, sr: 22050, parts: analyze(x, 22050) }; n++; if (prog) prog('KI-Stimme übt Wort ' + n + ' von ' + uniq.length + ' …'); await new Promise(r => setTimeout(r, 0));
    }
    return id;
  }
  // ===== Vocoder: Sprache steuert einen Synthesizer-Klang (neue Klangfarben) =====
  function buildVoc(oc, buf, ev, kind) {
    const sp = oc.createBufferSource(); sp.buffer = buf; sp.start(0);
    const out = oc.createGain(), car = oc.createGain(), srt = ev.slice().sort((a, b) => a.t - b.t);
    const osc = (type, mul, det, g, lfo) => { const o = oc.createOscillator(), gg = oc.createGain(); o.type = type; o.detune.value = det; gg.gain.value = g; o.frequency.value = (srt.length ? srt[0].f : 150) * mul; srt.forEach(e => o.frequency.setTargetAtTime(Math.max(40, e.f * mul), Math.max(0, e.t - 0.01), 0.025)); if (lfo) lfo.connect(o.detune); o.connect(gg); gg.connect(car); o.start(0); };
    if (kind === 'whisper') { const nb = oc.createBuffer(1, 44100 * 2, 44100), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; const ns = oc.createBufferSource(); ns.buffer = nb; ns.loop = true; const g = oc.createGain(); g.gain.value = 1.2; ns.connect(g); g.connect(car); ns.start(0); }
    else if (kind === 'choir') { const lf = oc.createOscillator(), lg = oc.createGain(); lf.frequency.value = 5.1; lg.gain.value = 9; lf.connect(lg); lf.start(0); osc('sawtooth', 1, 0, 0.45, lg); osc('sawtooth', 1, 11, 0.35, lg); osc('sawtooth', 1.498, -6, 0.3, lg); osc('sawtooth', 0.5, 4, 0.3, lg); osc('sawtooth', 2, 7, 0.15, lg); }
    else if (kind === 'organ') { [[1, .5], [2, .42], [3, .28], [4, .2], [6, .1]].forEach(([m, g]) => osc('sine', m, 0, g)); osc('sine', 0.5, 0, 0.35); }
    else { osc('sawtooth', 1, 0, 0.5); osc('sawtooth', 1, 13, 0.35); osc('square', 0.5, 0, 0.25); }
    const N = 18, lo = 180, hi = 7500, Q = kind === 'whisper' ? 6 : 8, abs = new Float32Array([1, 0, 1]);
    for (let i = 0; i < N; i++) {
      const fc = lo * Math.pow(hi / lo, i / (N - 1)), a = oc.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = fc; a.Q.value = Q; sp.connect(a);
      const ws = oc.createWaveShaper(); ws.curve = abs; a.connect(ws); const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 38; ws.connect(lp);
      const eg = oc.createGain(); eg.gain.value = 9; lp.connect(eg);
      const b = oc.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = fc; b.Q.value = Q; car.connect(b);
      const vg = oc.createGain(); vg.gain.value = 0; eg.connect(vg.gain); b.connect(vg); vg.connect(out);
    }
    const hpS = oc.createBiquadFilter(); hpS.type = 'highpass'; hpS.frequency.value = 5200; const gS = oc.createGain(); gS.gain.value = kind === 'whisper' ? 0.5 : 0.7; sp.connect(hpS); hpS.connect(gS); gS.connect(out);
    const og = oc.createGain(); og.gain.value = 1.4; out.connect(og); return og;
  }
  async function TTSR(ev, tEnd, voice, cfg, lang, mode, rap, timbre) {
    let aiId = null, r = voice === 'female' ? 1.17 : voice === 'robot' ? 1 : 0.97; const SR = 22050;
    if (mode === 'ai') { try { aiId = await aiPrefetch(ev.map(e => e.s.word).filter(Boolean), lang, voice, SING.progress); r = 1; } catch (e) { console.warn(e); if (SING.progress) SING.progress('KI-Stimme nicht erreichbar (' + (e && e.message || e) + '). Ich nehme die einfache Sprachsynthese.'); aiId = null; SING.fell = true; } }
    if (!aiId) await esLoad();
    const out = new Float32Array(Math.ceil((tEnd + 1) * SR)); let words = [], cur = null;
    ev.forEach(e => { if (e.s.first || !cur) { cur = []; words.push(cur); } cur.push(e); });
    const vibD = (voice === 'robot' || rap) ? 0 : voice === 'female' ? 30 : 24; let nw = 0;
    for (const W of words) {
      const wd = W[0].s.word; if (!wd) continue; const A = aiId ? wcache['ai|' + aiId + '|' + wd.toLowerCase()] : wordAudio(wd, lang, r); if (!A || !A.parts.length) continue;
      const t0 = W[0].t, last = W[W.length - 1]; let D = Math.round((last.t + last.d - t0 - (last.d > 0.3 ? 0.03 : 0)) * SR);
      let ratio = 1; if (rap) { const nat = A.x.length * SR / A.sr; D = Math.round(Math.max(Math.min(nat * 1.1, D), nat * 0.85)); let sp = 0, sc = 0; A.parts.forEach(p => { if (p.v && p.marks) for (let q = 1; q < p.marks.length; q++) { sp += p.marks[q] - p.marks[q - 1]; sc++; } }); const f0n = sc ? A.sr / (sp / sc) : 150; ratio = Math.max(0.82, Math.min(1.25, W[0].f / f0n)); }
      const sa = A.sr, k = SR / sa; let V = 0, U = 0; A.parts.forEach(p => { const l = p.b - p.a; if (p.v) V += l; else U += l; });
      if (V <= 0) continue; let su = 1, sv = (D - U) / V; if (sv < 0.7) { sv = 0.7; su = Math.max(0.45, (D - V * sv) / Math.max(1, U)); }
      // Silbengrenzen im stimmhaften Teil
      const totD = W.reduce((a, e) => a + e.d, 0), vOut = V * sv, bnd = []; let acc = 0; W.forEach(e => { acc += e.d / totD; bnd.push(acc * vOut); });
      const fAt = (vt) => { let i = 0; while (i < W.length - 1 && vt > bnd[i]) i++; const sBeg = i ? bnd[i - 1] : 0; let f = W[i].f; const gl = 0.075 * SR * 0.5; if (i > 0 && vt - sBeg < gl) { const q = (vt - sBeg + gl) / (2 * gl), m = q * q * (3 - 2 * q); f = W[i - 1].f * (1 - m) + f * m; } else if (i < W.length - 1 && bnd[i] - vt < gl) { const q = (vt - bnd[i] + gl) / (2 * gl), m = q * q * (3 - 2 * q); f = f * (1 - m) + W[i + 1].f * m; } return { f, sBeg, i }; };
      const lead = A.parts[0].v ? 0 : (A.parts[0].b - A.parts[0].a) * su; let o = Math.round((t0 + (voice === 'robot' ? 0 : (Math.random() - 0.5) * 0.006)) * SR - lead * k * 1 + 0); if (o < 0) o = 0; let vt = 0, op = o;
      A.parts.forEach(p => {
        const x = A.x;
        if (!p.v) { const n = Math.round((p.b - p.a) * su), nb = p.b - p.a; for (let i = 0; i < n; i++) { const sp = i * nb / Math.max(1, n), s0 = p.a + Math.min(nb - 1, Math.floor(sp)), s1 = Math.min(p.b - 1, s0 + 1), fr = sp - Math.floor(sp), fd = Math.min(1, i / 110, (n - i) / 110); const idx = op + i; if (idx < out.length) { const y = (x[s0] * (1 - fr) + x[s1] * fr) * 0.9; out[idx] += y * fd; } } op += n; return; }
        const m = p.marks, n = Math.round((p.b - p.a) * sv); let tau = 0, safety = 0;
        while (tau < n && safety++ < 200000) {
          const ta = p.a + tau / sv; let mi = 0, bd = 1e9; for (let q = 0; q < m.length; q++) { const d = Math.abs(m[q] - ta); if (d < bd) { bd = d; mi = q; } else if (m[q] > ta) break; }
          const Pa = Math.max(20, Math.round(((m[Math.min(m.length - 1, mi + 1)] - m[Math.max(0, mi - 1)]) / Math.max(1, Math.min(m.length - 1, mi + 1) - Math.max(0, mi - 1))))), c = m[mi];
          const { f, sBeg, i: si0 } = fAt(vt + tau); const amp = (0.8 + 0.2 * Math.min(1, W[si0].d / 0.5) + (si0 === 0 ? 0.08 : 0)) * 1; const sinceNote = vt + tau - sBeg; let fm = f; if (vibD) { const ramp = Math.max(0, Math.min(1, (sinceNote / SR - 0.32) / 0.4)); fm *= Math.pow(2, (vibD * ramp * Math.sin(2 * Math.PI * 5.4 * (op + tau) / SR) + 6 * Math.sin(2 * Math.PI * 0.8 * (op + tau) / SR)) / 1200); }
          if (voice !== 'robot' && !rap) { const sc0 = 0.09 * SR; if (sinceNote < sc0 && sinceNote >= 0) fm *= Math.pow(2, -38 * Math.pow(1 - sinceNote / sc0, 2) / 1200); fm *= 1 + (Math.random() - 0.5) * 0.004; }
          if (rap) fm = (SR / Pa) * ratio; const Ps = SR / fm, g = Ps / Pa * amp * (1 + (Math.random() - 0.5) * 0.02); for (let i = -Pa; i < Pa; i++) { const si = c + i, di = op + Math.round(tau) + i; if (si < 0 || si >= x.length || di < 0 || di >= out.length) continue; out[di] += x[si] * (0.5 + 0.5 * Math.cos(Math.PI * i / Pa)) * g; }
          tau += Ps;
        }
        vt += n; op += n;
      });
      nw++;
    }
    try { let bp = 0; for (let i = 0; i < out.length; i += 2) bp = Math.max(bp, Math.abs(out[i])); const sorted = ev.slice().sort((a, b) => a.t - b.t); for (let k = 0; k + 1 < sorted.length; k++) { const gap = sorted[k + 1].t - (sorted[k].t + sorted[k].d); if (gap > 0.32 && !rap) { const bl = Math.min(0.22, gap * 0.6), st0 = Math.floor((sorted[k + 1].t - bl - 0.04) * SR), n = Math.floor(bl * SR); let pv2 = 0, lp2 = 0; for (let i = 0; i < n; i++) { const j = st0 + i; if (j < 0 || j >= out.length) continue; const w = Math.random() * 2 - 1; lp2 += 0.35 * (w - lp2); const e = Math.sin(Math.PI * i / n); out[j] += (lp2 - pv2 * 0.3) * e * e * bp * 0.07; pv2 = lp2; } } } } catch (e) {}
    if (voice !== 'robot') { let env = 0, pv = 0; const ka = Math.exp(-1 / (SR * 0.02)); for (let i = 0; i < out.length; i++) { const a = Math.abs(out[i]); env = a > env ? a : env * ka; const n = Math.random() * 2 - 1, hpn = n - pv; pv = n; out[i] += hpn * env * 0.035; } }
    // Pegel + Klangformung (Wärme, Präsenz, Kompressor, Hall)
    let pk = 0; for (let i = 0; i < out.length; i += 2) pk = Math.max(pk, Math.abs(out[i])); if (pk > 0) { const kk = 0.8 / pk; for (let i = 0; i < out.length; i++) out[i] *= kk; }
    const OA = OAC_(), oc = new OA(1, Math.ceil((tEnd + 1) * 44100), 44100), buf = oc.createBuffer(1, out.length, SR); buf.copyToChannel(out, 0);
    const src = oc.createBufferSource(); src.buffer = buf; const vocN = timbre && timbre !== 'normal' ? buildVoc(oc, buf, ev, timbre) : null; const dub = []; [[0, 0.019, 0.26, 0.41, 0.0021], [0, 0.029, 0.2, 0.57, 0.0026]].forEach(([dc, dl, dg, lf, la]) => { const s2 = oc.createBufferSource(); s2.buffer = buf; s2.detune.value = dc; const dd = oc.createDelay(0.1); dd.delayTime.value = dl; const lo = oc.createOscillator(), lg = oc.createGain(); lo.frequency.value = lf; lg.gain.value = la; lo.connect(lg); lg.connect(dd.delayTime); lo.start(0); const g2 = oc.createGain(); g2.gain.value = dg; s2.connect(dd); dd.connect(g2); dub.push([s2, g2]); }); { const vl = oc.createOscillator(), vg = oc.createGain(); vl.frequency.value = 5.4; vg.gain.value = 16; vl.connect(vg); vg.connect(src.detune); vl.start(0); } const hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 80;
    const pres = oc.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3000; pres.gain.value = 2; pres.Q.value = 0.8; const air = oc.createBiquadFilter(); air.type = 'highshelf'; air.frequency.value = 5000; air.gain.value = 0.5; const warm = oc.createBiquadFilter(); warm.type = 'lowshelf'; warm.frequency.value = 250; warm.gain.value = 1; const sf = oc.createBiquadFilter(); sf.type = 'peaking'; sf.frequency.value = 2700; sf.Q.value = 1.2; sf.gain.value = 1;
    const cmp = oc.createDynamicsCompressor(); cmp.threshold.value = -24; cmp.ratio.value = 3; cmp.attack.value = 0.004; cmp.release.value = 0.12;
    const fin = oc.createGain(), cv = oc.createConvolver(), irl = Math.floor(44100 * 0.4), ir = oc.createBuffer(1, irl, 44100), ird = ir.getChannelData(0); for (let i = 0; i < irl; i++) ird[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irl, 2.6); cv.buffer = ir;
    const wg = oc.createGain(); wg.gain.value = 0.08; (vocN || src).connect(hp); hp.connect(warm); warm.connect(sf); sf.connect(pres); pres.connect(air); const lp = oc.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 9500; lp.Q.value = 0.5; air.connect(lp); lp.connect(cmp); cmp.connect(fin); fin.connect(oc.destination); fin.connect(cv); cv.connect(wg); wg.connect(oc.destination); src.start(0); if (!vocN) dub.forEach(([s2, g2]) => { g2.connect(hp); s2.start(0); });
    const rb = await oc.startRendering(), data = new Float32Array(rb.getChannelData(0)); let p2 = 0; for (let i = 0; i < data.length; i += 2) p2 = Math.max(p2, Math.abs(data[i])); if (p2 > 0) { const kk = 0.8 / p2; for (let i = 0; i < data.length; i++) data[i] *= kk; }
    return { data, sr: 44100, syl: ev.length, off: VOFF };
  }
  // ===== Rap / Sprechgesang: natürliche Wörter im Takt, Tonhöhe auf Akkordtönen =====
  function rapPlan(sy, bpm, fit, fDeg, cfg) {
    const barSec = 240 / bpm, sx = barSec / 16, lines = []; let cur = [];
    sy.forEach(s => { if (s.pause === 2) { if (cur.length) lines.push(cur); cur = []; return; } if (s.pause || s.lineEnd || !s.word) return; if (s.first || !cur.length) cur.push({ word: s.word, n: 0 }); cur[cur.length - 1].n++; });
    if (cur.length) lines.push(cur);
    const items = []; let bar = 0;
    lines.forEach(L => { const S = L.reduce((a, w) => a + w.n, 0), B = Math.max(1, Math.ceil(S / 9), Math.ceil(S * 0.27 / barSec)), step = Math.min(4, 16 * B / S); let k = 0; L.forEach((w, wi) => { const p0 = Math.round(k * step); k += w.n; const p1 = wi + 1 < L.length ? Math.round(k * step) : Math.min(16 * B, p0 + 8); items.push({ word: w.word, b: bar, p0, span: Math.max(1, p1 - p0), first: wi === 0 }); }); bar += B; });
    const LB = Math.max(1, bar), tb = fit && fit.target > 0 ? Math.max(1, Math.floor(fit.target / barSec)) : 0;
    let reps = 1, spacing = LB; if (tb) { reps = Math.min(4, Math.max(1, Math.floor(tb / LB))); spacing = Math.max(LB, Math.floor(tb / reps)); }
    const base = cfg.med * 0.85, ev = []; let prev = base, tEnd = 0;
    for (let r = 0; r < reps; r++) items.forEach(it => {
      const gb = r * spacing + it.b; if (tb && gb >= tb) return;
      const t = (fit ? fit.lead : 0) + VOFF + (gb * 16 + it.p0) * sx, barIdx = Math.floor((t - VOFF) / barSec + 1e-6), root = chordAt(barIdx), c = [];
      for (let k = -2; k <= 2; k++) [0, 2, 4].forEach(q => { const f = fDeg(root + q + 7 * k); if (f > base * 0.72 && f < base * 1.55) c.push(f); });
      let f = base; if (c.length) { c.sort((a, b) => Math.abs(Math.log(a / (it.first ? base : prev))) - Math.abs(Math.log(b / (it.first ? base : prev)))); f = c[Math.random() < 0.7 || c.length < 2 ? 0 : 1]; }
      prev = f; const d = it.span * sx; ev.push({ s: { word: it.word, first: true, wordEnd: true, on: [], coda: [], nuc: null }, t, d, f }); tEnd = Math.max(tEnd, t + d);
    });
    return { ev, tEnd: tEnd + 0.4, reps };
  }
  async function render(text, lang, voice, notesDeg, sc, bpm, fit, tts, style, timbre) {
    const sr = 44100, u0 = 60 / bpm / 2, sy = syllables(text, lang), RHY = [1, 1, 2, 1, 1, 1, 2, 1];
    const ev = []; let ni = 0, out_off = 0;
    const cfg = { male: { med: 135, fs: 0.9, vib: 14, port: 0.03 }, female: { med: 215, fs: 1.14, vib: 20, port: 0.03 }, robot: { med: 160, fs: 1, vib: 0, port: 0.002 } }[voice] || { med: 135, fs: 0.9, vib: 14, port: 0.03 };
    const sh = Math.pow(2, Math.round(Math.log2(cfg.med / (noteFreq(sc, 2, 0) * 1))));
    const fDeg = d => { let f = noteFreq(sc, d, 0) * sh; while (f > cfg.med * 1.45) f /= 2; while (f < cfg.med * 0.72) f *= 2; return f; };
    // Zeilen-Info: Position der Silbe in ihrer Zeile
    const lineOf = []; { let cur = [], all = []; sy.forEach((s, i) => { if (s.pause || s.lineEnd) { if (cur.length) all.push(cur); cur = []; } else cur.push(i); }); if (cur.length) all.push(cur); all.forEach((ln, li) => ln.forEach((i, p) => { lineOf[i] = { li, p, n: ln.length }; })); }
    const BASE = [1, 3, 2, 4, 0, 3, 2, 5], CT = [0, 2, 4, 7, 9, -3, -1];
    let prevDeg = 2, lineCount = 0;
    const degFor = (idx, rep) => {
      const L = lineOf[idx]; if (!L) return prevDeg; let sd = (L.li % 4) * 977 + L.p * 131 + 17; const R = () => { sd = (Math.imul(sd, 1103515245) + 12345) & 0x7fffffff; return sd / 0x7fffffff; }; const first = L.p === 0, last = L.p === L.n - 1, ph = L.n > 1 ? L.p / (L.n - 1) : 0;
      const base = BASE[(L.li % 4) * 2 % BASE.length]; let d;
      if (last) { d = CT.reduce((b, c) => Math.abs(c + (L.li % 2 ? 0 : 0) - (base + 1)) < Math.abs(b - (base + 1)) ? c : b, 0); if (L.li % 2 === 1) d = [0, 7].reduce((b, c) => Math.abs(c - prevDeg) < Math.abs(b - prevDeg) ? c : b, 0); }
      else { const arc = Math.round(3.2 * Math.sin(Math.PI * ph)); d = base + arc + (R() < 0.35 ? (R() < 0.5 ? -1 : 1) : 0) + (R() < 0.12 ? (R() < 0.5 ? -3 : 3) : 0); }
      if (first && R() < 0.4) d = base - 1; d = Math.max(-3, Math.min(9, d)); if (!last && d === prevDeg && R() < 0.6) d += R() < 0.5 ? 1 : -1; prevDeg = d; return d;
    };
    let repNo = 0; const barSec = 240 / bpm;
    const pass = (u, t0, ni0, ri0) => {
      let t = t0, ri = ri0, n = ni0;
      sy.forEach((s, idx) => {
        if (s.pause) { t += s.pause * u; return; } if (s.lineEnd) { if (ev.length) ev[ev.length - 1].d += u * 1.5, t += u * 1.5; return; }
        let units = RHY[ri++ % RHY.length]; const nextIsEnd = sy[idx + 1] && (sy[idx + 1].pause || sy[idx + 1].lineEnd); if (s.wordEnd && !nextIsEnd) units = Math.max(units, 1); if (nextIsEnd) units = Math.max(units, 2);
        const d = units * u; let dg = degFor(idx, repNo);
        if (barSec) { const gt = t - VOFF, bar = Math.floor(gt / barSec + 1e-6), e8 = Math.round(gt / (barSec / 8)); if (st.songMode !== false && SONG_SECS && SONG_SECS.length) dg = Math.max(-3, Math.min(9, hookDeg(Math.max(0, bar), ((e8 % 8) + 8) % 8))); if (d >= barSec / 8 * 1.5 || e8 % 2 === 0) { const root = chordAt(bar); let best = dg, bd = 99; for (let k = -3; k <= 3; k++) [0, 2, 4].forEach(q => { const tn = root + q + 7 * k, dd = Math.abs(tn - dg); if (dd < bd || (dd === bd && tn > best)) { bd = dd; best = tn; } }); dg = Math.max(-4, Math.min(10, best)); prevDeg = dg; } }
        ev.push({ s, t, d, f: fDeg(dg) }); n++; t += d;
      });
      repNo++; return { t, ni: n, ri };
    };
    if (tts && style === 'rap') { const rp = rapPlan(sy, bpm, fit, fDeg, cfg); if (fit) fit.reps = rp.reps; return await TTSR(rp.ev, rp.tEnd, voice, cfg, lang === 'auto' ? detect(text) : lang, tts, true, timbre); }
    let t = VOFF;
    if (fit && fit.target > 0) {
      const probe = pass(1, 0, 0, 0); ev.length = 0; repNo = 0; const units = Math.max(1, probe.t), targetBars = Math.max(1, Math.floor(fit.target / barSec));
      const calc = mm => { const pb = Math.max(1, Math.ceil(units * mm / 8)); return { pb, reps: Math.max(1, Math.floor(targetBars / pb)) }; };
      let m = 1, c = calc(1); for (const mm of [3, 2]) { const q = calc(mm); if (q.reps >= 3) { m = mm; c = q; break; } }
      const reps = Math.min(8, c.reps), spacing = Math.max(c.pb, Math.floor(targetBars / reps)); let ni2 = 0, ri2 = 0; t = fit.lead + VOFF;
      for (let r = 0; r < reps; r++) { const o = pass(u0 * m, fit.lead + VOFF + r * spacing * barSec, ni2, ri2); t = o.t; ni2 = o.ni; ri2 = o.ri; }
      fit.reps = reps;
    } else { const o = pass(u0, t, 0, 0); t = o.t; }
    out_off = VOFF;
    if (tts) return await TTSR(ev, t, voice, cfg, lang === 'auto' ? detect(text) : lang, tts, false, timbre);
    const T = t + 0.6, oc = new (OAC_())(1, Math.ceil(T * sr), sr), mk = v => { const g = oc.createGain(); g.gain.value = v; return g; };
    const osc = oc.createOscillator(); osc.type = 'sawtooth'; const lfo = oc.createOscillator(), lg = mk(0); lfo.frequency.value = 5.3; lfo.connect(lg).connect(osc.detune); const dr = oc.createOscillator(), drg = mk(9), dr2 = oc.createOscillator(), drg2 = mk(4); dr.frequency.value = 0.7; dr2.frequency.value = 9.3; dr.connect(drg).connect(osc.detune); dr2.connect(drg2).connect(osc.detune); dr.start(0); dr2.start(0);
    const vamp = mk(0), out = mk(1), fl = [0, 1, 2, 3].map(k => { const b = oc.createBiquadFilter(); b.type = 'bandpass'; b.Q.value = [5, 7, 9, 10][k]; if (k === 3) b.frequency.value = 3700; const g = mk([1, 1.5, 1.3, 0.5][k]); osc.connect(b); b.connect(g).connect(vamp); return b; });
    vamp.connect(out);
    const hp = oc.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 90; const pres = oc.createBiquadFilter(); pres.type = 'peaking'; pres.frequency.value = 3200; pres.Q.value = 0.8; pres.gain.value = 3.5;
    const lpf = oc.createBiquadFilter(); lpf.type = 'lowpass'; lpf.frequency.value = 9500; const cmp = oc.createDynamicsCompressor(); cmp.threshold.value = -26; cmp.ratio.value = 3.5; cmp.attack.value = 0.004; cmp.release.value = 0.12;
    const fin = mk(1), cv = oc.createConvolver(), irl = Math.floor(sr * 0.45), ir = oc.createBuffer(1, irl, sr), ird = ir.getChannelData(0); for (let i = 0; i < irl; i++) ird[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irl, 2.6); cv.buffer = ir;
    out.connect(hp); hp.connect(pres); pres.connect(lpf); lpf.connect(cmp); cmp.connect(fin); fin.connect(oc.destination); fin.connect(cv); cv.connect(mk(0.2)).connect(oc.destination);
    const nbuf = oc.createBuffer(1, sr * 2, sr), nd = nbuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
    const nmix = mk(1.8), ns = oc.createBufferSource(); ns.buffer = nbuf; ns.loop = true; const nbp = oc.createBiquadFilter(); nbp.type = 'bandpass'; const ng = mk(0); ns.connect(nbp).connect(ng).connect(nmix).connect(out);
    osc.frequency.value = 130; osc.start(0); lfo.start(0); ns.start(0);
    const setF = (F, at, tc) => F.forEach((v, k) => fl[k].frequency.setTargetAtTime(v * cfg.fs, at, tc));
    ev.forEach(e => {
      const on = e.s.on, co = e.s.coda; let cons = 0; const dur = x => (x.k === 'n' ? 0.11 : x.k === 'p' ? 0.06 : 0.07);
      on.concat(co).forEach(x => { cons += dur(x); }); const sc2 = Math.min(1, (e.d * 0.5) / Math.max(0.001, cons)); let pos = Math.max(0.005, e.t - on.reduce((a, x) => a + dur(x) * sc2, 0));
      osc.frequency.setTargetAtTime(e.f * Math.pow(2, (Math.random() - 0.5) * 0.012), Math.max(0, e.t - 0.03), cfg.port * 1.4); lg.gain.setValueAtTime(0, Math.max(0, e.t)); lg.gain.linearRampToValueAtTime(cfg.vib * Math.min(1, e.d / 0.45), e.t + Math.min(0.45, e.d * 0.95));
      const unv = (x, at, d2) => {
        if (x.k === 'n') { const [fr, q, a] = NOISE[x.n]; nbp.frequency.setValueAtTime(fr, at); nbp.Q.setValueAtTime(q, at); ng.gain.setTargetAtTime(a * (x.vc ? 0.6 : 1), at, 0.005); ng.gain.setTargetAtTime(0, at + d2, 0.008); if (x.vc) { setF([250, 1200, 2500], at, 0.01); vamp.gain.setTargetAtTime(0.25, at, 0.01); vamp.gain.setTargetAtTime(0, at + d2, 0.01); } }
        else { const clo = d2 * 0.55; nbp.frequency.setValueAtTime(PLO[x.p], at + clo); nbp.Q.setValueAtTime(1.2, at + clo); ng.gain.setTargetAtTime(0.9, at + clo, 0.002); ng.gain.setTargetAtTime(0, at + d2, 0.006); if (x.vc) { setF([250, 900, 2400], at, 0.01); vamp.gain.setTargetAtTime(0.22, at, 0.008); vamp.gain.setTargetAtTime(0, at + clo, 0.006); } }
      };
      const voc = (x, at, d2) => { const [F, a] = VC[x.c] || VC.n; setF(F, at, 0.012); vamp.gain.setTargetAtTime(a, at, 0.01); };
      on.forEach(x => { const d2 = dur(x) * sc2; if (x.k === 'c') voc(x, pos, d2); else unv(x, pos, d2); pos += d2; });
      let cEnd = e.t + e.d; const codaD = co.reduce((a, x) => a + dur(x) * sc2, 0), nEnd = cEnd - codaD - 0.01;
      const nucD = Math.max(0.06, nEnd - pos); setF(e.s.nuc.f, pos, 0.015); vamp.gain.setTargetAtTime(1, pos, 0.02);
      if (e.s.nuc.f2) { setF(e.s.nuc.f2, pos + nucD * 0.45, 0.07); }
      let p2 = nEnd; vamp.gain.setTargetAtTime(co.length ? 0.5 : 0, nEnd, 0.025);
      co.forEach(x => { const d2 = dur(x) * sc2; if (x.k === 'c') { voc(x, p2, d2); } else unv(x, p2, d2); p2 += d2; });
      vamp.gain.setTargetAtTime(0, Math.min(cEnd - 0.012, p2), 0.012);
    });
    const buf = await oc.startRendering(), data = new Float32Array(buf.getChannelData(0)); let pk = 0; for (let i = 0; i < data.length; i += 2) pk = Math.max(pk, Math.abs(data[i])); if (pk > 0) { const k = 0.8 / pk; for (let i = 0; i < data.length; i++) data[i] *= k; }
    return { data, sr, syl: ev.length, off: VOFF };
  }
  const api = { render, detect, syllables, progress: null }; return api;
})();
(function singCard() {
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-sing'; card.style.padding = '10px';
  card.innerHTML = `<div class="label"><span>🎤 Gesang &amp; Stimme</span></div>
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;"><b>Schritt 1:</b> Text schreiben (oder Autotext). <b>Schritt 2:</b> Stil wählen. <b>Schritt 3:</b> Gesang erzeugen. Das ist eine Computerstimme. Für eine <b>natürliche Stimme</b> nimm die Karte „🗣 Natürliche Stimme“ direkt darüber.</div>
  <textarea id="sing-txt" rows="4" maxlength="400" placeholder="Zum Beispiel: Heute Nacht tanzen wir bis zum Morgen&#10;Oder: We dance all night under the stars" style="width:100%;padding:10px;border-radius:10px;border:1px solid #333a50;background:var(--panel2);color:var(--text);font-size:.95rem;"></textarea>
  <div class="mixgrid" style="margin-top:8px;"><label>🎭 Stil</label><select id="sing-style" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="sing">🎶 Singen (wie vorher, am besten verständlich)</option><option value="rap">🗣 Rap / Sprechgesang (neu, Test)</option><option value="robot">🤖 Roboter</option></select>
  <label>🎛 Klangfarbe</label><select id="sing-timbre" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="normal">Natürlich (Sprachsynthese)</option><option value="voc">🤖 Vocoder (Roboter-Pop)</option><option value="choir">👥 Chor (Engel-Vocoder)</option><option value="organ">⛪ Orgel-Stimme</option><option value="whisper">🌬 Flüstern</option></select>
  <label>🌍 Sprache</label><select id="sing-lang" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="auto">Automatisch erkennen</option><option value="de">Deutsch</option><option value="en">Englisch</option></select>
  <label>📏 Länge</label><select id="sing-fit" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="song">Über den ganzen Song strecken</option><option value="once">Nur einmal singen</option></select>
  <label>🔊 Klang</label><select id="sing-eng" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="kokoro">⭐ Kokoro (nur Englisch, sehr natürlich, online, einmal ca. 90 MB)</option><option value="ai">KI-Stimme (klingt wie ein Mensch, online, einmal ca. 60 MB)</option><option value="tts">Computerstimme (sofort, ohne Internet)</option><option value="old">Synthesizer (alt)</option></select>
  <label>🧑 Stimme</label><select id="sing-voice" style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><option value="male">Männlich (tief)</option><option value="female">Weiblich (hoch)</option></select></div>
  <div style="font-size:.72rem;color:var(--muted);margin:10px 0 4px;">🎯 Auto-Tune (zieht den Gesang auf die Töne der Tonart)</div>
  <div class="grid-oct" id="sing-tune" style="grid-template-columns:repeat(4,1fr);"><button class="oct-btn" data-tune="off">Aus</button><button class="oct-btn" data-tune="soft">Sanft</button><button class="oct-btn" data-tune="mid">Normal</button><button class="oct-btn" data-tune="hard">Robo</button></div>
  <div style="display:flex;gap:6px;margin-top:8px;"><button id="sing-auto" class="oct-btn" style="flex:1;">✍️ Autotext Deutsch</button><button id="sing-auto-en" class="oct-btn" style="flex:1;">✍️ Auto text English</button></div>
  <button id="sing-go" class="sunset-btn" style="width:100%;margin-top:8px;">🎤 Gesang erzeugen</button>
  <button id="sing-mute" class="oct-btn" style="width:100%;margin-top:8px;">🔊 Gesang ist AN (tippen zum Ausschalten)</button>
  <div style="display:flex;gap:8px;margin-top:8px;"><button id="sing-solo" class="oct-btn" style="flex:1;">▶ Nur Gesang anhören</button><button id="sing-song" class="oct-btn" style="flex:1;">🎵 Mit Song anhören</button></div>
  <div id="sing-msg" style="font-size:.8rem;margin-top:8px;line-height:1.4;"></div>`;
  const anchor = $('#c-sliders'); anchor.parentNode.insertBefore(card, anchor);
  const AUTO = {
    de: {
      'Liebe': { hook: 'Du und ich, nur du und ich', c: [['Dein Lächeln macht den Tag so hell', 'Mein Herz schlägt laut und es schlägt schnell'], ['Ich seh dich an und bin zu Haus', 'Die ganze Welt da draußen ist aus'], ['Halt mich fest in dieser Nacht', 'Du hast mich zum Träumen gebracht'], ['Wo du bist, da will ich sein', 'Du und ich, wir sind nicht allein'], ['Deine Hand in meiner Hand', 'Wir sind frei in jedem Land'], ['Alles was ich will, bist du', 'Komm und hör mir einmal zu']] },
      'Party': { hook: 'Lauter, lauter, lass uns tanzen', c: [['Die Lichter gehen an im Saal', 'Wir tanzen heut zum ersten Mal'], ['Der Bass geht tief in Herz und Bein', 'Heute Nacht darf alles sein'], ['Hände hoch und lasst es krachen', 'Wir bringen alle Welt zum Lachen'], ['Alle singen laut mit mir', 'Diese Nacht gehört nur dir'], ['Wir tanzen bis die Sonne scheint', 'Und keiner hier hat je geweint'], ['Die Musik ist unser Feuer', 'Jeder Schritt ein Abenteuer']] },
      'Sommer': { hook: 'Sommer, Sonne, wir sind frei', c: [['Die Sonne taucht ins Wasser ein', 'Der Sommer soll für immer sein'], ['Barfuß laufen wir durch den Sand', 'Dein Lachen hält mich an der Hand'], ['Der Himmel brennt in Rot und Gold', 'Genau so hab ich es gewollt'], ['Wir fahren los mit offenem Dach', 'Der ganze Tag ist hellwach'], ['Das Meer singt leise unser Lied', 'Und alles, was uns heute blieb']] },
      'Freiheit': { hook: 'Wir sind frei, wir sind frei', c: [['Ich werfe alle Sorgen fort', 'Wir fliegen an den fernen Ort'], ['Hoch am Himmel, weit und frei', 'Fliegen wir an allem vorbei'], ['Jeder Traum ist nur ein Schritt', 'Komm, ich nehm dich einfach mit'], ['Heute fang ich einfach an', 'Weil ich alles schaffen kann'], ['Kein Weg ist mir zu weit', 'Ich bin bereit, ich bin bereit']] },
      'Nacht': { hook: 'Heute Nacht, heute Nacht', c: [['Die Stadt schläft nie, sie leuchtet hell', 'Und wir sind unterwegs, ganz schnell'], ['Neonlicht auf nassem Stein', 'Heute Nacht bin ich nicht allein'], ['Sterne zählen wir zu zweit', 'Die Nacht hat heute alle Zeit'], ['Der Mond schaut still auf uns herab', 'Wir geben alles, was ich hab']] },
      'Hoffnung': { hook: 'Ich geb nicht auf, ich geb nicht auf', c: [['Auch wenn der Regen fällt und fällt', 'Ich glaub an uns und diese Welt'], ['Nach jedem Sturm kommt wieder Licht', 'Und ich geb niemals auf, ich nicht'], ['Ich geh den Weg, auch wenn er weit', 'Ich hab für dich noch immer Zeit']] },
      'Regen': { hook: 'Lass es regnen, lass es fließen', c: [['Tropfen tanzen auf dem Dach', 'Ich bleib heute lieber wach'], ['Pfützen glänzen im Laternenlicht', 'Regen wäscht das Grau vom Gesicht'], ['Donner rollt am Himmel her', 'Und das Herz wird nicht mehr schwer'], ['Barfuß tanzen wir im Nass', 'Heute macht der Regen Spaß'], ['Alles Alte wird gespült', 'Weil man es im Regen fühlt']] },
      'Stadt': { hook: 'Die Stadt die schläft nie mehr', c: [['Neonlicht und laute Nacht', 'Alles ist für uns gemacht'], ['Auf dem Dach hoch über Stadt', 'Sehen wir was keiner hat'], ['Jede Straße spielt ein Lied', 'Das uns in die Zukunft zieht'], ['Bahnen rollen unterm Grund', 'Und die Stadt ist wach und bunt'], ['Skyline glüht im Morgenrot', 'Wir sind frei, wir sind nicht tot']] },
      'Traum': { hook: 'Schließ die Augen, träum mit mir', c: [['Auf der Wolke fliegen wir', 'Alle Sorgen bleiben hier'], ['Sterne malen in die Nacht', 'Jeder Wunsch wird mitgebracht'], ['Farben die ich nie gekannt', 'Hab ich in die Luft gespannt'], ['Weck mich nicht, ich will noch bleiben', 'Wo die Träume Reigen treiben'], ['Fliegen wir ans andre Meer', 'Alles ist so leicht und leer']] },
      'Reise': { hook: 'Nimm mich mit auf die Reise', c: [['Fenster auf und Wind im Haar', 'Heute ist der Himmel klar'], ['Weite Felder, Berge, Meer', 'Alles ist so groß und leer'], ['Karten liegen längst im Schrank', 'Ich folge nur dem Herzensklang'], ['Sonne malt die Straße rot', 'Hinter uns ist keine Not'], ['Radio spielt unser Lied', 'Und das Glück das mit uns zieht']] }
    },
    en: {
      'Love': { hook: 'Just you and me, only you and me', c: [['Your smile can light the darkest sky', 'With you I feel like I can fly'], ['Hold me close and don\'t let go', 'You are all I need to know'], ['Every moment feels so right', 'Dancing in the pale moonlight'], ['Take my hand and stay with me', 'Where you are is where I\'ll be']] },
      'Party': { hook: 'Turn it up, let\'s dance tonight', c: [['The lights go down, the bass is loud', 'We are dancing with the crowd'], ['Hands up high, feel the beat', 'Nothing can stop our feet'], ['All night long we\'re on our feet', 'Moving to the rhythm and the beat'], ['Sing it with me, sing it loud', 'We are young and we are proud']] },
      'Summer': { hook: 'Summer sun, we are free', c: [['Sun is sinking in the sea', 'Summer\'s waiting just for me'], ['Barefoot running on the shore', 'Who could ask for something more'], ['Windows down, the road is long', 'Singing every single song'], ['Golden light and ocean air', 'Summer days beyond compare']] },
      'Freedom': { hook: 'We are free, we are free', c: [['I throw my worries to the wind', 'A brand new day is set to begin'], ['High above the clouds we ride', 'With the whole wide world inside'], ['Every dream is just a start', 'Follow me and trust your heart'], ['Today I rise, I\'m standing tall', 'Nothing\'s gonna make me fall']] },
      'Night': { hook: 'Tonight, tonight, tonight', c: [['The city never sleeps tonight', 'Neon signs and silver light'], ['Stars are counting out the time', 'Tonight the whole world is mine'], ['Moon above the quiet street', 'Every heart begins to beat']] },
      'Hope': { hook: 'I won\'t give up, I won\'t give up', c: [['Even when the rain falls down', 'We will rise and turn around'], ['After every storm there\'s light', 'We will make it through the night'], ['I will walk the road with you', 'Whatever comes, we\'ll see it through']] },
      'Rain': { hook: 'Let it rain, let it fall', c: [['Silver drops on window glass', 'Quiet moments slowly pass'], ['Puddles shine in streetlight gold', 'Stories that were never told'], ['Thunder rolls across the sky', 'Let the clouds go rolling by'], ['Dancing barefoot in the street', 'Rhythm of the rain is sweet'], ['Wash away the yesterday', 'Rain will show another way']] },
      'City': { hook: 'City lights are calling me', c: [['Taxi horns and neon signs', 'Midnight crowds in endless lines'], ['Rooftops high above the town', 'We can see the sun go down'], ['Every corner holds a song', 'In this place we all belong'], ['Subway trains beneath our feet', 'Heartbeat of the busy street'], ['Skyline glowing in the haze', 'Live it up for all your days']] },
      'Dream': { hook: 'Close your eyes and dream with me', c: [['Floating on a silver cloud', 'Singing soft and singing loud'], ['Stars are painting up the dark', 'Every wish begins a spark'], ['Colors that I never knew', 'Open up and carry through'], ['Wake me not, I want to stay', 'Where the dreams are here to play'], ['Fly with me beyond the sea', 'Everything is meant to be']] },
      'Road': { hook: 'Take me down the open road', c: [['Windows down and engine hum', 'Wonder where the day will come'], ['Endless fields and mountain air', 'Freedom blowing in my hair'], ['Maps are folded, left behind', 'Only open skies to find'], ['Sunset paints the highway red', 'Good things waiting up ahead'], ['Radio plays our favorite song', 'Singing as we drive along']] }
    }
  };
  const pk = arr => arr[Math.floor(Math.random() * arr.length)], shuf = arr => arr.slice().sort(() => Math.random() - 0.5);
  let lastTheme = '';
  function autoText(l) {
    const D = AUTO[l], names = Object.keys(D).filter(n => n !== lastTheme), th = pk(names); lastTheme = th; const T = D[th], cs = shuf(T.c);
    const v1 = cs[0].concat(cs[1 % cs.length]), ch = [T.hook].concat(cs[2 % cs.length], [T.hook]), v2 = cs[3 % cs.length].concat(cs[4 % cs.length] || cs[0]);
    return { th, text: [v1.join('\n'), ch.join('\n'), v2.join('\n'), ch.join('\n')].join('\n\n') };
  }
  const doAuto = l0 => { const l = l0; $('#sing-lang').value = l; const r = autoText(l); $('#sing-txt').value = r.text; $('#sing-msg').textContent = '✍️ Neuer Text zum Thema „' + r.th + '“. Tippe auf „Gesang erzeugen“ oder noch mal auf Autotext für ein anderes Thema.';  }; $('#sing-auto').addEventListener('click', () => doAuto('de')); $('#sing-auto-en').addEventListener('click', () => doAuto('en'));
  let soloCtx = null, soloSrc = null;
  function soloStop() { try { if (soloSrc) { soloSrc.onended = null; soloSrc.stop(); } } catch (e) {} soloSrc = null; $('#sing-solo').textContent = '▶ Nur Gesang anhören'; }
  async function soloPlay() {
    if (soloSrc) { soloStop(); return; }
    soloCtx = soloCtx || new (window.AudioContext || window.webkitAudioContext)(); try { soloCtx.resume(); } catch (e) {}
    if (!st.voiceRaw) { $('#sing-msg').textContent = 'Erst einen Text singen lassen.'; return; }
    if (st.playing) stop();
    if (needsRetune()) { $('#sing-msg').textContent = 'Stimme wird angepasst …'; await renderVoice(); }
    if (!st.voiceWet) return;
    try { if (soloCtx.state === 'suspended') await soloCtx.resume(); } catch (e) {}
    const src = soloCtx.createBufferSource(), g = soloCtx.createGain(); g.gain.value = 0.9; src.buffer = st.voiceWet; src.connect(g); g.connect(soloCtx.destination);
    const d0 = st.voiceWet.getChannelData(0); let fs = 0; while (fs < d0.length && Math.abs(d0[fs]) < 0.02) fs++; const off = Math.max(0, fs / st.voiceWet.sampleRate - 0.15);
    src.onended = () => { if (soloSrc === src) soloStop(); }; src.start(0, off); soloSrc = src; $('#sing-solo').textContent = '⏹ Stopp';
  }
  function syncMute() { const m = !!st.voiceMute; $('#sing-mute').textContent = m ? '🔇 Gesang ist AUS (tippen zum Einschalten)' : '🔊 Gesang ist AN (tippen zum Ausschalten)'; $('#sing-mute').style.borderColor = m ? '#ff5d73' : ''; const b2 = document.getElementById('btn-vmute'); if (b2) b2.textContent = m ? '🔇 Gesang AUS' : '🔊 Gesang AN'; }
  window.toggleVoiceMute = () => { st.voiceMute = !st.voiceMute; soloStop(); syncMute(); const again = st.playing && st.songMode; if (again) { stop(); setTimeout(() => { try { document.getElementById('btn-song').click(); } catch (e) {} }, 200); } $('#sing-msg').textContent = st.voiceMute ? 'Gesang ist aus. Der Song spielt nur mit Musik, auch beim Export als WAV oder MP3.' : 'Gesang ist wieder an.'; };
  $('#sing-mute').addEventListener('click', window.toggleVoiceMute);
  const vb = document.getElementById('btn-vplay'); if (vb && !document.getElementById('btn-vmute')) { const nb = document.createElement('button'); nb.id = 'btn-vmute'; nb.addEventListener('click', window.toggleVoiceMute); vb.parentNode.insertBefore(nb, vb.nextSibling); }
  syncMute();
  $('#sing-solo').addEventListener('click', soloPlay);
  $('#sing-song').addEventListener('click', () => { soloStop(); $('#btn-vplay').click(); });
  $$('#sing-tune button').forEach(b => b.addEventListener('click', () => setTune(b.dataset.tune)));
  $('#sing-go').addEventListener('click', async () => {
    const txt = $('#sing-txt').value.trim(), msg = t => { $('#sing-msg').textContent = t; };
    if (!txt) { msg('Schreibe zuerst einen Text.'); return; }
    try { soloCtx = soloCtx || new (window.AudioContext || window.webkitAudioContext)(); soloCtx.resume(); } catch (e) {}
    try { for (const k in window.__wcache) if (!/^ai\|/.test(k)) delete window.__wcache[k]; window.__esReset(); } catch (e) {}
    SING.useKokoro = $('#sing-eng').value === 'kokoro'; SING.fell = false; SING.progress = t => msg('🎤 ' + t); msg($('#sing-eng').value === 'kokoro' ? '🎤 Kokoro-Stimme wird vorbereitet. Beim ersten Mal lädt sie ca. 90 MB (nur Englisch, danach geht es schnell). Bitte warten und die App offen lassen.' : $('#sing-eng').value === 'ai' ? '🎤 KI-Stimme wird vorbereitet. Beim ersten Mal lädt sie ca. 60 MB. Bitte warten und die App offen lassen.' : $('#sing-eng').value === 'tts' ? '🎤 Ich lade die Sprache (beim ersten Mal ca. 5 MB) und übe den Text … das kann eine halbe Minute dauern.' : '🎤 Ich übe den Text …'); $('#sing-go').disabled = true; await new Promise(r => setTimeout(r, 30));
    try {
      let notes = st.melody.filter(d => d !== REST); if (notes.length < 4) notes = smartMelody(MAX_NOTES, 0, -3, 10).filter(d => d !== REST);
      const lang = $('#sing-lang').value, fit = $('#sing-fit').value === 'song' ? (() => { const bar = 240 / st.bpm, P = FORMS[activeForm()].plan, a = P[0][2], z = P[P.length - 1][2]; return { lead: a * bar, target: Math.max(8, (SONG_BARS - a - z) * bar - 1), reps: 1 }; })() : null,
        r = await SING.render(txt, lang, ($('#sing-style').value === 'robot' ? 'robot' : $('#sing-voice').value), notes, SCALES[st.scaleIdx], st.bpm, fit, ({ tts: 'tts', ai: 'ai', kokoro: 'ai', old: false })[$('#sing-eng').value], $('#sing-style').value === 'rap' ? 'rap' : 'sing', $('#sing-timbre').value);
      if (st.playing) stop(); st.voiceRaw = { data: r.data, sr: r.sr }; st.voiceOff = r.off || 0; await renderVoice(); refreshVoiceUI();
      const l = lang === 'auto' ? SING.detect(txt) : lang;
      msg(`✔ Fertig: ${r.syl} Silben auf ${SCALES[st.scaleIdx].name}, ${Math.round(st.bpm)} BPM, Sprache: ${l === 'de' ? 'Deutsch' : 'Englisch'}.${fit ? ' Der Text ist über den ganzen Song verteilt' + (fit.reps > 1 ? ' und wird ' + fit.reps + '-mal gesungen.' : '.') : ''} Der Gesang ist jetzt deine Stimmaufnahme. Unter „Stimme“ kannst du Effekte und Auto-Tune dazugeben. ${SING.fell && $('#sing-eng').value === 'ai' ? ' ⚠️ Die KI-Stimme war nicht erreichbar (Internet oder Seite?). Ich habe die einfache Sprachsynthese genommen.' : ''} Du hörst ihn jetzt solo. Mit „🎵 Mit Song anhören“ hörst du ihn zur Musik. Er spielt auch bei „Ganzen Song spielen“ mit.`);
      soloStop(); if (soloCtx && soloCtx.state === 'running') soloPlay(); else $('#sing-msg').textContent += ' 👉 Tippe jetzt auf „▶ Nur Gesang anhören“ oder „🎵 Mit Song anhören“.';
    } catch (e) { try { console.warn('SING ' + e.stack); } catch (x) {} msg('Das hat nicht geklappt: ' + e.message); }
    $('#sing-go').disabled = false;
  });
})();

/* ---------- v70: Suche, Bühne, Neigung, Cover, Tap-Tempo, Kürzel, Sitzung ---------- */
(function v70() {
  const css = document.createElement('style');
  css.textContent = `
  @media (min-width:700px){ body{max-width:780px;} #tabs{max-width:780px;} }
  #stage{display:block;width:100%;height:26px;margin:-2px 0 6px;border-radius:10px;background:linear-gradient(#0b0f19,#0f1522);border:1px solid #1b2234;}
  #header-icon{transition:transform .06s;}
  #srch{position:fixed;inset:0;z-index:300;background:#05080fdd;display:none;padding:calc(env(safe-area-inset-top,0px) + 12px) 12px 12px;}
  #srch.on{display:block;}
  #srch .box{max-width:560px;margin:0 auto;}
  #srch input{width:100%;padding:14px;font-size:1.05rem;border-radius:12px;border:2px solid var(--accent);background:var(--panel);color:var(--text);user-select:text;}
  #srch .res{margin-top:8px;display:grid;gap:6px;max-height:64vh;overflow:auto;}
  #srch .res button{text-align:left;padding:12px;border-radius:10px;background:var(--panel);border:1px solid #2b3347;color:var(--text);font-size:.95rem;}
  #srch .res small{display:block;color:var(--muted);font-size:.7rem;margin-top:2px;}
  #srch .hint{color:var(--muted);font-size:.78rem;margin:8px 2px;}
  .flash{animation:flashA 1.8s ease-out 1;outline:3px solid var(--accent);outline-offset:3px;border-radius:10px;}
  @keyframes flashA{0%,60%{outline-color:var(--accent);box-shadow:0 0 22px var(--accent);}100%{outline-color:transparent;box-shadow:none;}}
  #resume{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(env(safe-area-inset-bottom,0px) + 86px);z-index:120;display:none;gap:8px;align-items:center;background:#0c1220f2;border:1px solid var(--accent);border-radius:14px;padding:8px 10px;max-width:92vw;box-shadow:0 6px 24px #000a;}
  #resume.on{display:flex;}
  #resume button{padding:10px 12px;border-radius:10px;font-weight:700;}
  #cvs{width:100%;border-radius:14px;display:block;background:#000;}
  `; document.head.appendChild(css);
  const lsG = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const norm = s => (s || '').toLowerCase().replace(/ä/g, 'a').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/ß/g, 'ss').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();

  // ===== 1) Suche =====
  const srch = document.createElement('div'); srch.id = 'srch';
  srch.innerHTML = '<div class="box"><input id="srch-in" type="search" placeholder="Was suchst du? z. B. Bass, Hall, Tempo, Gitarre …" autocomplete="off"><div class="hint">Tippe ein Wort. Du springst direkt zur richtigen Stelle. Zum Schließen tippe daneben.</div><div class="res" id="srch-res"></div></div>';
  document.body.appendChild(srch);
  let idx = null;
  const cardTitle = c => { const l = c.querySelector(':scope > .label span'); return l ? l.textContent.trim() : ''; };
  function buildIdx() {
    idx = []; $$('.card').forEach(c => {
      const ct = cardTitle(c); idx.push({ t: ct, ct: '', el: c, c });
      c.querySelectorAll('label, button, .label span, h3, .sub').forEach(e => { const t = (e.textContent || '').replace(/\s+/g, ' ').trim(); if (t && t.length < 60 && e.closest('.card') === c && !e.closest('#srch')) idx.push({ t, ct, el: e, c }); });
    });
    ['btn-play', 'btn-newhit', 'mode-btn'].forEach(id => { const e = document.getElementById(id); if (e) idx.push({ t: e.textContent.trim(), ct: 'Oben', el: e, c: null }); });
  }
  function showRes(q) {
    const res = $('#srch-res'); res.innerHTML = ''; q = norm(q); if (!q) return; if (!idx) buildIdx();
    const seen = new Set(), out = [];
    idx.forEach(it => { const n = norm(it.t); if (!n || !n.includes(q)) return; const key = n + '|' + it.ct; if (seen.has(key)) return; seen.add(key); out.push({ it, sc: (n.startsWith(q) ? 0 : 1) + (it.ct === '' ? 0 : 0.5) + n.length / 200 }); });
    out.sort((a, b) => a.sc - b.sc).slice(0, 14).forEach(({ it }) => {
      const b = document.createElement('button'); b.innerHTML = ''; const s = document.createElement('span'); s.textContent = it.t; const sm = document.createElement('small'); sm.textContent = it.ct ? 'in: ' + it.ct : 'Karte'; b.append(s, sm);
      b.addEventListener('click', () => { goTo(it); }); res.appendChild(b);
    });
    if (!res.children.length) res.innerHTML = '<div class="hint">Nichts gefunden. Versuche ein anderes Wort.</div>';
  }
  function goTo(it) {
    closeSearch(); const c = it.c || it.el.closest('.card'); if (c) c.classList.remove('shut');
    let target = it.el; if (it.el.offsetParent === null && c) target = c;
    setTimeout(() => { const sticky = $('#sticky'), y = target.getBoundingClientRect().top + window.scrollY - (sticky ? sticky.offsetHeight : 0) - 70; window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' }); target.classList.remove('flash'); void target.offsetWidth; target.classList.add('flash'); setTimeout(() => target.classList.remove('flash'), 2000); }, 120);
  }
  function openSearch() { idx = null; srch.classList.add('on'); const i = $('#srch-in'); i.value = ''; $('#srch-res').innerHTML = ''; setTimeout(() => i.focus(), 50); }
  function closeSearch() { srch.classList.remove('on'); $('#srch-in').blur(); }
  $('#srch-in').addEventListener('input', e => showRes(e.target.value));
  srch.addEventListener('pointerdown', e => { if (e.target === srch) closeSearch(); });
  const jump = $('#jump'); if (jump) { const b = document.createElement('button'); b.textContent = '🔍 Suchen'; b.id = 'btn-search'; b.addEventListener('click', openSearch); jump.prepend(b); }

  // ===== 2) Bühne: Live-Visualizer =====
  const hdr = $('#sticky header'), cv = document.createElement('canvas'); cv.id = 'stage'; cv.width = 720; cv.height = 68; if (hdr) hdr.after(cv);
  const g = cv.getContext('2d'); let bass = 0, fbuf = null, raf = 0;
  function stageLoop() {
    raf = requestAnimationFrame(stageLoop); const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H);
    const col = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#00e5ff', an = (typeof analyser !== 'undefined') ? analyser : null;
    const N = 56; let e = 0;
    if (an && st.playing) { if (!fbuf || fbuf.length !== an.frequencyBinCount) fbuf = new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(fbuf); }
    for (let i = 0; i < N; i++) {
      let v = 0; if (an && st.playing && fbuf) { const a = Math.floor(Math.pow(i / N, 1.7) * fbuf.length * 0.45) + 1; v = fbuf[a] / 255; if (i < 5) e += v; } else v = 0.04 + 0.03 * Math.sin(Date.now() / 700 + i * 0.5);
      const bw = W / N, h = Math.max(2, v * H * 0.95); g.fillStyle = col; g.globalAlpha = 0.35 + v * 0.65; g.fillRect(i * bw + 1, (H - h) / 2, bw - 2, h);
    }
    g.globalAlpha = 1; bass = bass * 0.8 + (e / 5) * 0.2; const ic = $('#header-icon'); if (ic) ic.style.transform = 'scale(' + (1 + bass * 0.14).toFixed(3) + ')';
  }
  stageLoop(); document.addEventListener('visibilitychange', () => { cancelAnimationFrame(raf); if (!document.hidden) stageLoop(); });

  // ===== 3) Magic-Pad: Alternativen (Regler / Szenen) =====
  const padBody = $('#c-pad .cbody') || $('#c-pad'), padEl = $('#pad');
  const seg = document.createElement('div'); seg.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:8px;';
  seg.innerHTML = '<button data-v="pad">🎯 Pad</button><button data-v="sl">🎚 Regler</button><button data-v="sc">🎬 Szenen</button>';
  const slP = document.createElement('div'); slP.style.display = 'none'; slP.innerHTML = '<div class="mixgrid"><label>⚡ Energie <b id="pe-v"></b></label><input type="range" id="pe-e" min="0" max="100"><label>✨ Hell &amp; Echo <b id="pe-v2"></b></label><input type="range" id="pe-h" min="0" max="100"></div><div style="font-size:.7rem;color:var(--muted);margin-top:6px;">Energie: unten sanft, oben voller Drop. Hell &amp; Echo: links dunkel und trocken, rechts hell mit Echo.</div>';
  const scP = document.createElement('div'); scP.style.display = 'none';
  const SC = [['😴 Intro', 0.2, 0.92], ['🌙 Chill', 0.35, 0.72], ['🎶 Groove', 0.5, 0.45], ['🔥 Drop', 0.6, 0.15], ['🚀 Rave', 0.9, 0.05], ['🫧 Echo-Welt', 0.97, 0.55]];
  scP.innerHTML = '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' + SC.map((x, i) => `<button data-i="${i}" style="padding:14px 4px;">${x[0]}</button>`).join('') + '</div><div style="font-size:.7rem;color:var(--muted);margin-top:6px;">Tippe eine Szene, die Energie und Klang setzt. Du kannst danach mit Pad oder Reglern nachjustieren.</div>';
  padEl.before(seg); padEl.after(slP, scP);
  const padSync = () => { const e = $('#pe-e'), h = $('#pe-h'); if (!e) return; e.value = Math.round((1 - st.py) * 100); h.value = Math.round(st.px * 100); $('#pe-v').textContent = e.value + ' %'; $('#pe-v2').textContent = h.value + ' %'; let bi = -1, bd = 9; SC.forEach((x, i) => { const d = Math.hypot(x[1] - st.px, x[2] - st.py); if (d < bd) { bd = d; bi = i; } }); scP.querySelectorAll('button').forEach(b => b.classList.toggle('active-pink', +b.dataset.i === bi && bd < 0.16)); };
  const _setPad = setPad; setPad = function (px, py) { _setPad(px, py); padSync(); };
  const showPadView = v => { padEl.style.display = v === 'pad' ? '' : 'none'; slP.style.display = v === 'sl' ? '' : 'none'; scP.style.display = v === 'sc' ? '' : 'none'; seg.querySelectorAll('button').forEach(b => b.classList.toggle('active-pink', b.dataset.v === v)); try { localStorage.setItem('musify-padview', v); } catch (e) {} padSync(); };
  seg.querySelectorAll('button').forEach(b => b.addEventListener('click', () => showPadView(b.dataset.v)));
  $('#pe-e').addEventListener('input', e => setPad(st.px, 1 - e.target.value / 100)); $('#pe-h').addEventListener('input', e => setPad(e.target.value / 100, st.py));
  scP.querySelectorAll('button').forEach(b => b.addEventListener('click', () => { const x = SC[+b.dataset.i]; setPad(x[1], x[2]); }));
  showPadView(lsG('musify-padview') || 'pad');

  // ===== 4) Tap-Tempo =====
  const bs = $('#bpm-slider'); if (bs) { const tt = document.createElement('button'); tt.id = 'btn-tap'; tt.textContent = '👆 Tempo antippen'; tt.style.cssText = 'width:100%;margin-top:2px;grid-column:1/-1;'; bs.after(tt);
    let taps = []; tt.addEventListener('pointerdown', () => { const n = performance.now(); if (taps.length && n - taps[taps.length - 1] > 2200) taps = []; taps.push(n); taps = taps.slice(-6); if (taps.length >= 3) { const d = []; for (let i = 1; i < taps.length; i++) d.push(taps[i] - taps[i - 1]); let bpm = 60000 / (d.reduce((a, b) => a + b, 0) / d.length); while (bpm > 175) bpm /= 2; while (bpm < 70) bpm *= 2; bs.value = Math.round(bpm); bs.dispatchEvent(new Event('input', { bubbles: true })); tt.textContent = '👆 ' + Math.round(bpm) + ' BPM – weiter antippen'; } else tt.textContent = '👆 Noch ' + (3 - taps.length) + ' Mal im Takt tippen'; }); }

  // ===== 5) Tastenkürzel =====
  document.addEventListener('keydown', e => {
    const t = e.target, tag = (t && t.tagName) || ''; if (/INPUT|TEXTAREA|SELECT/.test(tag) && !(e.key === 'Escape')) return;
    if (e.key === 'Escape') { closeSearch(); return; }
    if (e.ctrlKey || e.metaKey || e.altKey) { if ((e.key === 'k' || e.key === 'K')) { e.preventDefault(); openSearch(); } return; }
    if (e.key === ' ') { e.preventDefault(); $('#btn-play').click(); } else if (e.key === 's' || e.key === 'S') $('#btn-newhit').click(); else if (e.key === 'z' || e.key === 'Z') doUndo(); else if (e.key === 'y' || e.key === 'Y') doRedo(); else if (e.key === '/') { e.preventDefault(); openSearch(); }
  });

  // ===== 6) Haptik =====
  document.addEventListener('pointerdown', e => { if (e.target.closest && e.target.closest('button') && navigator.vibrate) { try { navigator.vibrate(7); } catch (x) {} } }, true);

  // ===== 7) Cover & Teilen =====
  const cov = document.createElement('div'); cov.className = 'card fold shut'; cov.id = 'c-cover'; cov.dataset.tab = 'save';
  cov.innerHTML = `<div class="label"><span>🖼 Cover &amp; Teilen</span></div><div class="cbody">
    <canvas id="cvs" width="1080" height="1080"></canvas>
    <input type="text" id="cv-title" maxlength="40" placeholder="Titel (leer = Vorschlag)" style="width:100%;margin-top:8px;padding:10px;border-radius:10px;border:1px solid #333a50;background:var(--panel2);color:var(--text);user-select:text;">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"><button id="cv-new">🎨 Neues Bild</button><button id="cv-save" class="sunset-btn">💾 Bild speichern / teilen</button></div>
    <div id="cv-msg" style="font-size:.78rem;color:var(--muted);margin-top:6px;">Aus deinem Song (Stil, Tempo, Tonart) entsteht ein einzigartiges Cover.</div></div>`;
  const saveCard = $('#c-save'); if (saveCard) saveCard.before(cov); else document.body.appendChild(cov);
  cov.querySelector('.label').addEventListener('click', () => { const open = cov.classList.contains('shut'); setOpen(cov, open); if (open) drawCover(); });
  let artSeed = 1; const hash = s => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = sd => () => { sd = (sd + 0x6D2B79F5) | 0; let t = Math.imul(sd ^ (sd >>> 15), 1 | sd); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  function titleNow() { const n = ($('#cv-title').value || ($('#proj-name') && $('#proj-name').value) || '').trim(); if (n) return n; const sn = (STYLES[st.style] && STYLES[st.style].name) || 'Musify'; return sn + ' in ' + SCALES[st.scaleIdx].name.split('-')[0]; }
  function drawCover() {
    const c = $('#cvs'), x = c.getContext('2d'), W = c.width, H = c.height, R = rng(hash(st.style + st.scaleIdx + st.seed + artSeed)), hue = (hash(st.style) % 360 + R() * 40) | 0, hue2 = (hue + 40 + R() * 90) | 0;
    let gr = x.createLinearGradient(0, 0, W * 0.6, H); gr.addColorStop(0, `hsl(${hue},70%,14%)`); gr.addColorStop(1, `hsl(${hue2},75%,32%)`); x.fillStyle = gr; x.fillRect(0, 0, W, H);
    for (let i = 0; i < 140; i++) { x.globalAlpha = 0.15 + R() * 0.6; x.fillStyle = '#fff'; const r = R() * 2.4; x.beginPath(); x.arc(R() * W, R() * H * 0.7, r, 0, 7); x.fill(); } x.globalAlpha = 1;
    const sx = W * (0.3 + R() * 0.4), sy = H * (0.3 + R() * 0.15), sr = W * (0.14 + R() * 0.08); const rg = x.createRadialGradient(sx, sy, 0, sx, sy, sr * 2.2); rg.addColorStop(0, `hsla(${hue2 + 30},100%,70%,.95)`); rg.addColorStop(0.35, `hsla(${hue2},100%,60%,.5)`); rg.addColorStop(1, 'transparent'); x.fillStyle = rg; x.fillRect(0, 0, W, H);
    x.fillStyle = `hsl(${hue2 + 30},95%,78%)`; x.beginPath(); x.arc(sx, sy, sr, 0, 7); x.fill();
    const L = 7 + (R() * 4 | 0), bpmF = st.bpm / 122;
    for (let l = 0; l < L; l++) { const y0 = H * 0.5 + l * (H * 0.05), A = 16 + l * 7 + R() * 26, f1 = (2 + R() * 5) * bpmF, f2 = 5 + R() * 9, ph = R() * 6.28; x.beginPath(); for (let px = 0; px <= W; px += 6) { const t = px / W; const y = y0 + Math.sin(t * Math.PI * f1 + ph) * A * Math.sin(t * Math.PI) + Math.sin(t * Math.PI * f2 + ph * 2) * A * 0.3; px ? x.lineTo(px, y) : x.moveTo(px, y); } x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.fillStyle = `hsla(${hue + l * 7},70%,${8 + l * 3}%,${0.55 + l * 0.04})`; x.fill(); x.strokeStyle = `hsla(${hue2 + l * 6},100%,${60 + l * 3}%,${0.9 - l * 0.08})`; x.lineWidth = 3; x.stroke(); }
    const T = titleNow(); x.textAlign = 'center'; x.fillStyle = '#fff'; x.shadowColor = '#000a'; x.shadowBlur = 24; let fs = 120; x.font = `800 ${fs}px system-ui, sans-serif`; while (x.measureText(T).width > W * 0.86 && fs > 40) { fs -= 6; x.font = `800 ${fs}px system-ui, sans-serif`; }
    const words = T.split(' '); if (x.measureText(T).width > W * 0.86 || fs < 60) { /* bleibt einzeilig */ } x.fillText(T, W / 2, H * 0.9); x.shadowBlur = 0;
    x.font = '600 34px system-ui, sans-serif'; x.fillStyle = '#ffffffcc'; x.fillText(`MUSIFY  •  ${Math.round(st.bpm)} BPM  •  ${SCALES[st.scaleIdx].name}`, W / 2, H * 0.96);
  }
  $('#cv-new').addEventListener('click', () => { artSeed++; drawCover(); });
  $('#cv-title').addEventListener('input', drawCover);
  $('#cv-save').addEventListener('click', () => {
    drawCover(); $('#cvs').toBlob(async b => {
      const name = (titleNow().replace(/[^\w\- äöüÄÖÜß]+/g, '').trim().replace(/\s+/g, '_') || 'musify') + '_cover.png', file = new File([b], name, { type: 'image/png' });
      try { if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: titleNow() }); $('#cv-msg').textContent = '✔ Geteilt.'; return; } } catch (e) { if (e && e.name === 'AbortError') return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove(); $('#cv-msg').textContent = '✔ Bild gespeichert (' + name + ').';
    }, 'image/png');
  });

  // ===== 8) Letzte Sitzung fortsetzen =====
  const rs = document.createElement('div'); rs.id = 'resume'; rs.innerHTML = '<span style="font-size:.82rem;">Weitermachen wo du aufgehört hast?</span><button id="rs-go" class="sunset-btn">↩ Letzte Sitzung</button><button id="rs-x" aria-label="Schließen">✕</button>'; document.body.appendChild(rs);
  let touched = false; ['pointerdown', 'keydown'].forEach(ev => document.addEventListener(ev, () => { touched = true; }, { once: true, capture: true }));
  try { const raw = lsG('musify-last'); if (raw) { const o = JSON.parse(raw); if (o && o.s && Date.now() - o.t < 30 * 86400000) { rs.classList.add('on'); setTimeout(() => rs.classList.remove('on'), 16000); $('#rs-go').addEventListener('click', () => { try { applySlot(o.s); if (o.title && $('#proj-name')) $('#proj-name').value = o.title; } catch (e) {} rs.classList.remove('on'); }); } } } catch (e) {}
  $('#rs-x').addEventListener('click', () => rs.classList.remove('on'));
  let lastJ = ''; setInterval(() => { if (!touched || st.blank) return; try { const s = snapshotState(), j = JSON.stringify(s); if (j !== lastJ) { lastJ = j; localStorage.setItem('musify-last', JSON.stringify({ t: Date.now(), s, title: ($('#proj-name') && $('#proj-name').value) || '' })); } } catch (e) {} }, 4000);
})();


/* ---------- v81: Klangwelten-Karte ---------- */
function setWorld(id, quiet, off) {
  st.worldOff = !!off; try { localStorage.setItem('musify-worldoff', off ? '1' : ''); } catch (e) {}
  id = Math.max(0, Math.min(WORLDS.length - 1, id | 0)); st.world = id; try { localStorage.setItem('musify-world', String(id)); } catch (e) {}
  try { if (chain) applyWorld(chain, id, true); } catch (e) {}
  const w = WORLDS[id]; document.querySelectorAll('#world-grid button').forEach(b => b.classList.toggle('active-pink', +b.dataset.w === id));
  const m = document.getElementById('world-msg'); if (m) m.textContent = off ? '⛔ Klangwelt ist aus. Auch der Shuffle-Knopf ändert sie nicht mehr.' : w.e + ' ' + w.n + ': ' + w.d;
  const ob = document.getElementById('world-off'); if (ob) { ob.classList.toggle('active-pink', !!off); ob.textContent = off ? '⛔ Klangwelt ist AUS' : '⛔ Klangwelt aus'; }
}
(function worldCard() {
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-world'; card.style.padding = '10px';
  card.innerHTML = '<div class="label"><span>🌍 Klangwelt</span></div><div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;">Verändert den Klangcharakter der ganzen Musik auf einmal: Kassette, Schallplatte, 8-Bit, Radio, Unterwasser, Kathedrale und mehr. Probiere sie beim Abspielen durch. Wirkt auch beim Export.</div><div class="grid-oct" id="world-grid" style="grid-template-columns:repeat(3,1fr);">' + WORLDS.map((w, i) => '<button class="oct-btn" data-w="' + i + '" style="font-size:.78rem;padding:10px 4px;">' + w.e + '<br>' + w.n + '</button>').join('') + '</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"><button id="world-rnd" class="oct-btn">🎲 Zufällige Klangwelt</button><button id="world-off" class="oct-btn">⛔ Klangwelt aus</button></div><div id="world-msg" style="font-size:.78rem;margin-top:8px;color:var(--gold);min-height:1.2em;"></div>';
  const anchor = document.getElementById('c-sing') || document.getElementById('c-sliders'); anchor.parentNode.insertBefore(card, anchor);
  card.querySelectorAll('#world-grid button').forEach(b => b.addEventListener('click', () => setWorld(+b.dataset.w)));
  document.getElementById('world-off').addEventListener('click', () => setWorld(0, false, !st.worldOff));
  document.getElementById('world-rnd').addEventListener('click', () => setWorld(1 + Math.floor(Math.random() * (WORLDS.length - 1))));
  let w0 = 0; try { w0 = +localStorage.getItem('musify-world') || 0; } catch (e) {}
  let wo = false; try { wo = !!localStorage.getItem('musify-worldoff'); } catch (e) {} st.world = wo ? 0 : w0; setWorld(st.world, false, wo); const m = document.getElementById('world-msg'); if (m && !w0) m.textContent = '';
})();


/* ---------- v82: Live-Effekte und DJ-Performance getrennt, mehr Auswahl ---------- */
(function liveDj() {
  st.live = st.live || {};
  const LIVE = [['pan', '🔀 Auto-Pan'], ['flange', '🌊 Flanger'], ['ring', '🔔 Ring-Roboter'], ['crush', '👾 Bit-Crush'], ['wash', '☁️ Hall-Wolke'], ['dull', '🌫 Dumpf'], ['thin', '🥽 Dünn'], ['wobble', '🎛 Wobble-Filter']];
  const fxg = document.getElementById('fx-grid'), djg = document.getElementById('dj-grid');
  const mkB = (g, id, txt) => { const b = document.createElement('button'); b.id = id; b.textContent = txt; g.appendChild(b); return b; };
  LIVE.forEach(([k, t]) => { const b = mkB(fxg, 'live-' + k, t); b.addEventListener('click', () => { initAudio(); st.live[k] = !st.live[k]; b.classList.toggle('active-pink', !!st.live[k]); applyLive(chain, true); }); });
  const kills = { bass: ['🎸 Bass raus', ['bass']], drums: ['🥁 Drums raus', ['drums']], mel: ['🎹 Melodie raus', ['lead', 'pad', 'gtr', 'horn']] };
  const killed = {};
  Object.keys(kills).forEach(k => { const b = mkB(djg, 'dj-' + k, kills[k][0]); b.addEventListener('click', () => { initAudio(); killed[k] = !killed[k]; b.classList.toggle('active-pink', killed[k]); const now = ctx.currentTime;
    if (killed[k]) kills[k][1].forEach(n => { chain[n].gain.cancelScheduledValues(now); chain[n].gain.setTargetAtTime(0, now, 0.06); }); else applyMix(chain, st.mix, now, true); }); });
  const bar = () => 240 / Math.max(60, st.bpm);
  mkB(djg, 'dj-rise', '🌪 Filter-Aufbau').addEventListener('click', () => { initAudio(); const t = ctx.currentTime + 0.05, T = bar() * 2, L = chain.L, b = liveBase(chain);
    L.hp.frequency.cancelScheduledValues(t); L.hp.frequency.setValueAtTime(Math.max(20, b.hp), t); L.hp.frequency.exponentialRampToValueAtTime(4200, t + T); L.hp.frequency.setValueAtTime(b.hp, t + T + 0.01);
    V.riser(ctx, chain.fx, t, T); V.crash(ctx, chain.fx, t + T); V.kick(ctx, chain.dk.kick, t + T, 1.1); });
  mkB(djg, 'dj-brake', '🛑 Bremse').addEventListener('click', () => { initAudio(); const t = ctx.currentTime + 0.03, L = chain.L, b = liveBase(chain), D = 1.3;
    L.lp.frequency.cancelScheduledValues(t); L.lp.frequency.setValueAtTime(Math.min(b.lp, 12000), t); L.lp.frequency.exponentialRampToValueAtTime(120, t + D); L.lp.frequency.setValueAtTime(b.lp, t + D + 0.25);
    L.kill.gain.cancelScheduledValues(t); L.kill.gain.setValueAtTime(1, t); L.kill.gain.linearRampToValueAtTime(0.02, t + D); L.kill.gain.setValueAtTime(1, t + D + 0.25);
    V.crash(ctx, chain.fx, t + D + 0.25); V.kick(ctx, chain.dk.kick, t + D + 0.25, 1.15); });
  mkB(djg, 'dj-drop', '🕳 Stille-Drop').addEventListener('click', () => { initAudio(); const t = ctx.currentTime + 0.03, L = chain.L, g = L.kill.gain, W = 120 / Math.max(60, st.bpm);
    g.cancelScheduledValues(t); g.setValueAtTime(1, t); g.linearRampToValueAtTime(0, t + 0.04); g.setValueAtTime(0, t + W); g.setValueAtTime(1, t + W + 0.005); V.boom(ctx, chain.fx, t + W); V.crash(ctx, chain.fx, t + W); V.kick(ctx, chain.dk.kick, t + W, 1.2); });
  mkB(djg, 'dj-zap', '🛸 Zap-Serie').addEventListener('click', () => { initAudio(); const t = ctx.currentTime + 0.03, sp = 60 / Math.max(60, st.bpm) / 2; for (let i = 0; i < 6; i++) V.laser(ctx, chain.bus, t + i * sp); });
  mkB(djg, 'dj-scr2', '💿 Scratch-Salve').addEventListener('click', () => { initAudio(); const t = ctx.currentTime + 0.03, sp = 60 / Math.max(60, st.bpm) / 2; [0, 1, 2, 3.5].forEach(i => V.scratch(ctx, chain.bus, t + i * sp)); });
  const chips = document.querySelectorAll('#jump button, .jump button'); 
  try { const have = [...document.querySelectorAll('button')].find(b => /Effekte/.test(b.textContent) && b.dataset && b.closest('#jump,.jumpbar,#chips')); } catch (e) {}
})();


/* ---------- v91: Evolution – Song-Zucht (Kinder erzeugen, anhören, weiterzüchten, kreuzen) ---------- */
(function evolution() {
  const rr = (a, b) => a + Math.random() * (b - a), pk = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dna = () => { const d = snapshotState(); d.world = st.world || 0; d.live = Object.keys(st.live || {}).filter(k => st.live[k]); d.leadType = st.leadType; d.padWave = st.padWave; return d; };
  const CLEAN = [0, 0, 0, 1, 2, 6, 7, 9, 10];
  const MIXK = ['drums', 'bass', 'lead', 'pad', 'hall', 'pump', 'tone', 'vary', 'gtr', 'horn'];
  const FXK = ['acid', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'stutter', 'half', 'straight', 'vocal'];
  function mutate(p, S) {
    const c = JSON.parse(JSON.stringify(p));
    c.bpm = Math.round(clamp(p.bpm * (1 + rr(-0.14, 0.14) * S), 70, 175));
    if (Math.random() < 0.55 * S + 0.1) { c.scaleIdx = pk(SCALES.map((_, i) => i).filter(i => i !== p.scaleIdx)); c.scaleLock = true; }
    if (Math.random() < 0.3 * S) c.style = pk(Object.keys(STYLES));
    c.mix = c.mix || {}; MIXK.forEach(k => { if (c.mix[k] != null && Math.random() < 0.6) c.mix[k] = clamp(c.mix[k] + rr(-0.28, 0.28) * S, 0, 1); });
    if (Math.random() < 0.7) c.seed = (Math.random() * 4294967295) >>> 0;
    c.melodyLock = false;
    c.fx = { ...c.fx }; const nf = Math.random() < 0.5 * S + 0.15 ? 1 + (Math.random() < S * 0.5 ? 1 : 0) : 0; for (let i = 0; i < nf; i++) { const k = pk(FXK); c.fx[k] = !c.fx[k]; } if (c.fx.half && c.fx.straight) c.fx.straight = false;
    const bt = c.beat ? { ...c.beat } : (() => { const sy = STYLES[c.style]; const o = {}; BEAT_ROWS.forEach(([k]) => { o[k] = sy[k] || EMPTY16; }); return o; })();
    ['hat', 'open', 'snare', 'cl', 'tom'].forEach(k => { if (typeof bt[k] === 'string' && bt[k].length === 16 && Math.random() < 0.6 * S + 0.1) { const a = bt[k].split(''), n = 1 + Math.floor(S * 3); for (let i = 0; i < n; i++) { const j = Math.floor(Math.random() * 16); a[j] = a[j] === '.' ? 'x' : '.'; } bt[k] = a.join(''); } });
    if (typeof bt.kick === 'string' && bt.kick.length === 16 && Math.random() < 0.45 * S) { const a = bt.kick.split(''), j = 1 + Math.floor(Math.random() * 15); a[j] = a[j] === '.' ? 'x' : '.'; bt.kick = a.join(''); }
    c.beat = bt;
    if (Math.random() < 0.4 * S + 0.1) c.world = pk(CLEAN);
    c.live = Math.random() < 0.3 * S ? [pk(['pan', 'flange', 'wash', 'dull', 'wobble'])] : c.live;
    if (Math.random() < 0.4 * S) c.leadType = pk(['pluck', 'square', 'marimba', 'brass', 'bell', 'supersaw', 'twang']);
    if (Math.random() < 0.3 * S) c.padWave = pk(['triangle', 'sawtooth', 'sine', 'square']);
    return c;
  }
  const OPP = { 0: 1, 1: 0, 2: 4, 4: 2, 5: 10, 10: 5, 6: 9, 9: 6, 7: 8, 8: 7, 3: 13, 13: 3, 11: 12, 12: 11, 14: 1 };
  const FAST = ['techno', 'berlin', 'dnb', 'phonk', 'trap', 'y2010', 'euro90', 'dance', 'y2000'], SLOW = ['melodic', 'french', 'lofi', 'schlager', 'synth80', 's60', 'sw30', 'big40', 'tw20', 'disco70', 'summer', 'afro', 'reggaeton', 'y2020', 'rock50', 'western'];
  function revolt(p, full) {
    const c = JSON.parse(JSON.stringify(p)), ax = () => full || Math.random() < 0.7;
    if (ax()) c.bpm = Math.round(clamp(240 - p.bpm + (full ? 0 : rr(-8, 8)), 70, 175));
    if (ax()) { const o = OPP[p.scaleIdx != null ? p.scaleIdx : st.scaleIdx]; c.scaleIdx = o != null ? o : 0; c.scaleLock = true; c.chordA = null; c.chordB = null; }
    if (ax()) { c.mix = c.mix || {}; ['drums', 'bass', 'lead', 'pad', 'hall', 'pump', 'vary', 'tone'].forEach(k => { if (c.mix[k] != null) c.mix[k] = clamp(1 - c.mix[k], k === 'drums' ? 0.18 : k === 'bass' ? 0.4 : 0.04, 0.95); }); }
    if (ax()) c.style = pk(FAST.includes(p.style) ? SLOW : FAST);
    if (ax()) { const bt = c.beat ? { ...c.beat } : (() => { const sy = STYLES[c.style]; const o = {}; BEAT_ROWS.forEach(([k]) => { o[k] = sy[k] || EMPTY16; }); return o; })(); ['hat', 'open'].forEach(k => { if (typeof bt[k] === 'string' && bt[k].length === 16) bt[k] = bt[k].split('').map(ch => ch === '.' ? 'x' : '.').join(''); }); ['snare', 'cl'].forEach(k => { if (typeof bt[k] === 'string' && bt[k].length === 16) bt[k] = bt[k].slice(2) + bt[k].slice(0, 2); }); c.beat = bt; }
    if (ax()) { const on = FXK.filter(k => p.fx && p.fx[k]), off = FXK.filter(k => !(p.fx && p.fx[k])); c.fx = { ...c.fx }; FXK.forEach(k => { c.fx[k] = false; }); for (let i = 0; i < 1 + Math.floor(Math.random() * 2); i++) c.fx[pk(off)] = true; if (c.fx.half) c.fx.straight = false; }
    if (ax()) c.world = (p.world || 0) === 0 ? pk(CLEAN.filter(w => w)) : 0;
    if (ax()) { c.leadType = pk(['pluck', 'square', 'marimba', 'brass', 'bell', 'supersaw', 'twang'].filter(x => x !== p.leadType)); c.padWave = pk(['triangle', 'sawtooth', 'sine', 'square'].filter(x => x !== p.padWave)); }
    c.seed = (Math.random() * 4294967295) >>> 0; c.melodyLock = false; c.live = [];
    return c;
  }
  function cross(a, b) {
    const pick = (k, g) => g ? a : b, c = JSON.parse(JSON.stringify(a)), g = () => Math.random() < 0.5;
    if (g()) { c.style = b.style; c.bpm = b.bpm; c.px = b.px; c.py = b.py; c.oct = b.oct; c.chaos = b.chaos; }
    if (g()) { c.scaleIdx = b.scaleIdx; c.scaleLock = b.scaleLock; c.chordA = b.chordA; c.chordB = b.chordB; }
    if (g()) c.mix = JSON.parse(JSON.stringify(b.mix || {}));
    if (g()) { c.beat = b.beat; c.tracks = JSON.parse(JSON.stringify(b.tracks)); }
    if (g()) c.fx = JSON.parse(JSON.stringify(b.fx));
    if (g()) { c.seed = b.seed; c.melody = b.melody; c.melodyLock = b.melodyLock; }
    if (g()) { c.world = b.world != null ? b.world : 0; c.live = b.live || []; c.leadType = b.leadType; c.padWave = b.padWave; }
    return c;
  }
  function applyDna(d) {
    applySlot(d); st.world = d.world || 0; if (!st.worldOff) setWorld(st.world); try { setLive(d.live || []); } catch (e) {}
    if (d.leadType) st.leadType = d.leadType; if (d.padWave) st.padWave = d.padWave; updateStatus();
  }
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-evo'; card.style.padding = '10px';
  card.innerHTML = '<div class="label"><span>🧬 Evolution (Song-Zucht)</span></div><div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;">So geht es: 1. Kinder erzeugen. 2. Ein Kind antippen und anhören. 3. Gefällt es dir, tippe wieder auf „Kinder erzeugen“. Dann entstehen sechs neue Varianten von genau diesem Song. So züchtest du Schritt für Schritt deinen Lieblingssound.</div>'
    + '<div class="grid-oct" id="evo-str" style="grid-template-columns:repeat(3,1fr);"><button class="oct-btn" data-s="0.3">Sanft</button><button class="oct-btn" data-s="0.6">Mittel</button><button class="oct-btn" data-s="1">Wild</button></div>'
    + '<button id="evo-go" class="sunset-btn" style="width:100%;margin-top:8px;">🧬 6 Kinder erzeugen</button><button id="evo-rev" class="oct-btn" style="width:100%;margin-top:6px;border-color:#ff5d73;">💥 Revolution: alles auf den Kopf stellen</button><div id="evo-kids" style="display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin-top:8px;"></div>'
    + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px;"><select id="evo-slot" style="padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"></select><button id="evo-x" class="oct-btn">💞 Kreuzen</button></div><button id="evo-back" class="oct-btn" style="width:100%;margin-top:8px;" hidden>↩ Zurück zum Ausgangssong</button><div id="evo-msg" style="font-size:.78rem;margin-top:8px;color:var(--gold);min-height:1.2em;"></div>';
  const anchor = document.getElementById('c-world') || document.getElementById('c-sing'); anchor.parentNode.insertBefore(card, anchor);
  let S = 0.6, kids = [], parent = null, cur = -1;
  const msg = t => { document.getElementById('evo-msg').textContent = t; };
  const tag = d => '🎵 ' + Math.round(d.bpm) + ' BPM · ' + SCALES[d.scaleIdx != null ? d.scaleIdx : st.scaleIdx].name.split('-')[0] + '<br>' + STYLES[d.style].name.split(' ')[0] + ' · ' + WORLDS[d.world || 0].e + (d.live && d.live.length ? ' ✦' : '');
  const setS = v => { S = +v; document.querySelectorAll('#evo-str button').forEach(b => b.classList.toggle('active-pink', +b.dataset.s === S)); };
  document.querySelectorAll('#evo-str button').forEach(b => b.addEventListener('click', () => setS(b.dataset.s))); setS(0.6);
  function show() {
    const g = document.getElementById('evo-kids'); g.innerHTML = '';
    kids.forEach((k, i) => { const b = document.createElement('button'); b.className = 'oct-btn' + (i === cur ? ' active-pink' : ''); b.style.cssText = 'padding:10px 6px;font-size:.78rem;line-height:1.35;'; b.innerHTML = '<b>Kind ' + (i + 1) + '</b><br>' + tag(k); b.addEventListener('click', () => { undoPoint(); cur = i; applyDna(k); show(); if (!st.playing) document.getElementById('btn-play').click(); msg('Du hörst Kind ' + (i + 1) + '. Gefällt es dir? Dann tippe auf „Kinder erzeugen“ und züchte davon weiter.'); }); g.appendChild(b); });
  }
  document.getElementById('evo-go').addEventListener('click', () => { if (!parent) parent = dna(); document.getElementById('evo-back').hidden = false; const p = dna(); kids = Array.from({ length: 6 }, () => mutate(p, S)); cur = -1; show(); msg('Sechs neue Kinder von deinem aktuellen Song. Tippe eins an.'); });
  document.getElementById('evo-rev').addEventListener('click', () => { if (!parent) parent = dna(); document.getElementById('evo-back').hidden = false; const p = dna(); kids = [revolt(p, true)].concat(Array.from({ length: 5 }, () => revolt(p, false))); cur = -1; show(); msg('💥 Revolution! Kind 1 ist das totale Gegenteil: Tempo, Tonart, Stil, Rhythmus, Lautstärken und Effekte sind umgekehrt. Kind 2 bis 6 drehen nur einen Teil um.'); });
  document.getElementById('evo-back').addEventListener('click', () => { if (!parent) return; undoPoint(); applyDna(parent); cur = -1; show(); msg('Zurück beim Ausgangssong.'); });
  const fillSlots = () => { const sel = document.getElementById('evo-slot'); sel.innerHTML = slots.map((s, i) => '<option value="' + i + '"' + (s ? '' : ' disabled') + '>' + (s ? '💾 Slot ' + (i + 1) + ' (' + STYLES[s.style].name.split(' ')[0] + ')' : 'Slot ' + (i + 1) + ' leer') + '</option>').join(''); const f = slots.findIndex(x => x); if (f >= 0) sel.value = f; };
  fillSlots(); document.getElementById('evo-slot').addEventListener('focus', fillSlots); document.getElementById('evo-slot').addEventListener('pointerdown', fillSlots);
  document.getElementById('evo-x').addEventListener('click', () => { fillSlots(); const i = +document.getElementById('evo-slot').value, b = slots[i]; if (!b) { msg('Speichere zuerst einen Song in einem Slot (Slot-Knopf lange drücken). Dann kannst du ihn mit dem aktuellen Song kreuzen.'); return; } if (!parent) parent = dna(); document.getElementById('evo-back').hidden = false; const a = dna(); kids = Array.from({ length: 6 }, () => cross(a, b)); cur = -1; show(); msg('Sechs Mischungen aus deinem Song und Slot ' + (i + 1) + '. Tippe eins an.'); });
})();


/* ---------- v94: Stimmung & Geschichte, Jam-Pad, Beatbox ---------- */
(function v94() {
  const pk = a => a[Math.floor(Math.random() * a.length)], clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const FASTS = ['techno', 'berlin', 'dnb', 'phonk', 'y2010'], BRIGHT = ['dance', 'euro90', 'y2000'], WARM = ['summer', 'afro', 'y2020', 'reggaeton'], SLOWS = ['lofi', 'synth80', 'schlager', 's60'];
  const MINOR = [4, 5, 7, 0, 6], MIDS = [11, 12, 0, 6], MAJOR = [1, 9, 8, 2, 13];
  function applyMood(v, e, extra) {
    extra = extra || {}; undoPoint();
    const pool = v < 0.34 ? MINOR : v < 0.67 ? MIDS : MAJOR;
    const sty = extra.style || (v < 0.45 ? (e > 0.6 ? pk(FASTS) : pk(SLOWS)) : (e > 0.6 ? pk(BRIGHT) : pk(WARM)));
    setStyle(STYLES[sty] ? sty : 'dance', true);
    st.bpm = Math.round(clamp(72 + e * 58 + v * 14, 70, 165)); $('#bpm-slider').value = st.bpm; $('#bpm-val').textContent = st.bpm;
    st.scaleIdx = pk(pool); st.scaleLock = true; st.chordA = null; st.chordB = null; st.beat = null; st.melodyLock = false; st.seed = (Math.random() * 4294967295) >>> 0;
    const M = { drums: 0.25 + 0.7 * e, bass: 0.5 + 0.4 * e, pad: clamp(0.52 - 0.28 * e, 0.12, 0.55), hall: clamp(0.8 - 0.5 * e - 0.15 * v, 0.1, 0.9), pump: 0.1 + 0.7 * e * (0.5 + v * 0.5), tone: 0.25 + 0.65 * (v * 0.6 + e * 0.4), lead: 0.5 + 0.35 * v, vary: 0.3 + 0.4 * e };
    Object.keys(M).forEach(k => setMix(k, clamp(M[k], 0, 1)));
    st.leadType = extra.lead || (v < 0.3 ? pk(['bell', 'marimba']) : v < 0.6 ? pk(['pluck', 'brass', 'marimba']) : e > 0.6 ? pk(['supersaw', 'square', 'pluck']) : pk(['pluck', 'bell']));
    st.padWave = v < 0.4 ? pk(['sine', 'triangle']) : pk(['sawtooth', 'triangle']);
    const fx = extra.fx || (v < 0.3 && e < 0.6 ? ['echo'] : e > 0.75 ? [pk(['gate', 'arp'])] : v > 0.7 && e > 0.5 ? ['arp'] : []);
    ['acid', 'arp', 'sub', 'echo', 'gate', 'trem', 'phone', 'stutter', 'half', 'straight', 'vocal'].forEach(k => { if (k in st.fx) setFx(k, fx.includes(k)); });
    if (typeof setWorld === 'function' && !st.worldOff) setWorld(extra.world != null ? extra.world : (v < 0.25 && e < 0.4 ? 1 : v > 0.75 && e < 0.5 ? 7 : 0));
    try { setLive([]); } catch (x) {}
    if (extra.form) { st.form = extra.form; const sf = $('#song-form'); if (sf) sf.value = extra.form; if (!(st.playing && st.songMode)) setForm(activeForm()); }
    regen(); renderBeat(); renderChords(); renderAllRolls(); renderEditor(); updateStatus(); refreshNotesMsg();
  }
  const moodName = (v, e) => (v < 0.25 ? 'traurig' : v < 0.45 ? 'wehmütig' : v < 0.65 ? 'neutral' : v < 0.85 ? 'fröhlich' : 'euphorisch') + ', ' + (e < 0.3 ? 'sehr ruhig' : e < 0.55 ? 'ruhig' : e < 0.8 ? 'kraftvoll' : 'explosiv');
  // ===== Karte Stimmung & Geschichte =====
  const STORY = [
    [/regen|tr(ä|ae)ne|weinen|traurig|einsam|allein|abschied|vermiss|rain|tears|lonely|sad|goodbye/, 0.12, 0.25, 'sad'], [/nacht|dunkel|mond|schatten|night|dark|moon/, 0.3, 0.35, 'night'],
    [/sommer|sonne|strand|urlaub|meer|summer|sun|beach|holiday/, 0.88, 0.6, 'sun'], [/party|tanz|feier|club|disco|dance|celebrat/, 0.85, 0.9, 'party'], [/liebe|herz|kuss|verliebt|love|heart|kiss/, 0.7, 0.45, 'love'],
    [/weltall|raum|stern|galaxie|planet|space|star|galaxy|cosmos/, 0.5, 0.35, 'space'], [/roboter|zukunft|maschine|computer|cyber|robot|future|machine/, 0.45, 0.7, 'robot'],
    [/held|kampf|krieg|schlacht|drache|sieg|epic|hero|battle|war|dragon|victory/, 0.4, 0.85, 'epic'], [/wald|natur|berg|fluss|see|forest|nature|mountain|river|lake/, 0.62, 0.3, 'nature'],
    [/stadt|auto|nacht.*stadt|neon|city|street|neon|taxi/, 0.45, 0.6, 'city'], [/retro|80er|achtziger|nostalg|vintage|oldschool|80s/, 0.6, 0.55, 'retro'], [/traum|schlaf|wolke|ruhe|entspann|dream|sleep|cloud|calm|relax/, 0.55, 0.15, 'dream'],
    [/wut|hass|angst|gefahr|rage|hate|fear|danger/, 0.15, 0.9, 'rage'], [/gl(ü|ue)ck|freude|lachen|frei|happy|joy|laugh|free/, 0.92, 0.65, 'joy'], [/zirkus|jahrmarkt|clown|circus|fair/, 0.8, 0.6, 'circus']
  ];
  const TAGX = { space: { world: 7, fx: ['echo'], style: 'synth80', lead: 'bell' }, robot: { world: 3, fx: ['arp'], style: 'techno', lead: 'square' }, epic: { world: 6, form: 'bridge', lead: 'brass' }, retro: { style: 'synth80', world: 10 }, dream: { world: 6, fx: ['echo'], lead: 'bell' }, rage: { world: 9, style: 'phonk' }, sad: { world: 1 }, party: { style: 'dance', fx: ['gate'] }, sun: { style: 'summer', lead: 'marimba' }, circus: { style: 'tw20', lead: 'brass' }, nature: { world: 2, lead: 'marimba' }, night: { world: 9 }, city: { style: 'y2000' }, love: { style: 'disco70' }, joy: { fx: ['arp'] } };
  function story(text) {
    const t = text.toLowerCase(); let sv = 0, se = 0, n = 0; const tags = [];
    STORY.forEach(([re, v, e, tag]) => { if (re.test(t)) { sv += v; se += e; n++; tags.push(tag); } });
    const v = n ? sv / n : 0.5, e = n ? se / n : 0.5, extra = {}; tags.forEach(g => { const x = TAGX[g]; if (x) Object.keys(x).forEach(k => { if (extra[k] == null) extra[k] = x[k]; }); });
    if (extra.style && !STYLES[extra.style]) delete extra.style;
    applyMood(v, e, extra);
    const sl = document.getElementById('md-v'), el = document.getElementById('md-e'); if (sl) sl.value = Math.round(v * 100); if (el) el.value = Math.round(e * 100);
    const title = text.trim().replace(/\s+/g, ' ').replace(/^./, c => c.toUpperCase()), tx = document.getElementById('sing-txt'); if (tx && !tx.value.trim() && title) tx.value = title + '\n' + title;
    return { v, e, tags, title, n };
  }
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-mood'; card.style.padding = '10px';
  card.innerHTML = '<div class="label"><span>🎭 Stimmung & Geschichte</span></div><div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;">Schiebe die Regler oder erzähle eine Geschichte. Die App baut Tonart, Tempo, Klang und Effekte passend dazu.</div>'
    + '<div class="mixgrid"><label>😢 ↔ 🤩 Stimmung</label><input type="range" id="md-v" min="0" max="100" value="50"><label>😴 ↔ 💥 Energie</label><input type="range" id="md-e" min="0" max="100" value="50"></div><div id="md-now" style="font-size:.78rem;color:var(--gold);margin:4px 0 8px;min-height:1.2em;"></div>'
    + '<input id="st-in" type="text" maxlength="80" placeholder="Eine Geschichte, z. B. Regen in der Stadt, Strandparty, Raumschiff im Weltall" style="width:100%;padding:12px;border-radius:10px;border:1px solid #333a50;background:var(--panel2);color:var(--text);font-size:.95rem;user-select:text;"><button id="st-go" class="sunset-btn" style="width:100%;margin-top:8px;">📖 Song zur Geschichte bauen</button><div id="st-msg" style="font-size:.78rem;margin-top:8px;line-height:1.4;"></div>';
  const anchor = document.getElementById('c-evo') || document.getElementById('c-world'); anchor.parentNode.insertBefore(card, anchor);
  const mv = document.getElementById('md-v'), me = document.getElementById('md-e'), now = document.getElementById('md-now');
  const run = () => { const v = +mv.value / 100, e = +me.value / 100; applyMood(v, e); now.textContent = 'Jetzt: ' + moodName(v, e) + ' · ' + Math.round(st.bpm) + ' BPM · ' + SCALES[st.scaleIdx].name + ' · ' + STYLES[st.style].name; if (!st.playing) document.getElementById('btn-play').click(); };
  mv.addEventListener('change', run); me.addEventListener('change', run);
  document.getElementById('st-go').addEventListener('click', () => { const txt = document.getElementById('st-in').value.trim(), m = document.getElementById('st-msg'); if (!txt) { m.textContent = 'Schreibe zuerst eine kurze Geschichte oder ein Thema.'; return; } const r = story(txt);
    m.innerHTML = r.n ? 'Erkannt: <b>' + r.tags.join(', ') + '</b>. Das klingt ' + moodName(r.v, r.e) + '. Die App hat ' + Math.round(st.bpm) + ' BPM, ' + SCALES[st.scaleIdx].name + ' und den Stil ' + STYLES[st.style].name + ' gewählt. Dein Titel steht als Refrain auf der Gesangskarte.' : 'Ich kenne keines dieser Wörter, deshalb ist es neutral geworden. Probiere Wörter wie Regen, Nacht, Sommer, Party, Liebe, Weltall, Roboter, Held, Wald, Traum.';
    now.textContent = 'Jetzt: ' + moodName(r.v, r.e); if (!st.playing) document.getElementById('btn-play').click(); });
  window.__story = story;
  // ===== Jam-Pad 2.0 (gehaltene Töne, Klangfarben, Loop) =====
  const jc = document.createElement('div'); jc.className = 'card'; jc.id = 'c-jam'; jc.style.padding = '10px';
  jc.innerHTML = '<div class="label"><span>🎹 Jam-Pad (live spielen)</span></div>'
    + '<div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;line-height:1.4;">Finger <b>halten</b> = Ton klingt weiter. Mit dem Finger <b>über die Tasten wischen</b> = Töne gleiten. <b style="color:#3ddc84">Grüne Tasten</b> passen gerade perfekt zum Akkord.</div>'
    + '<div id="jam-pre" style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:6px;"></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;"><button id="jam-bg" class="oct-btn" style="flex:1;min-width:120px;">▶ Begleitung</button><button id="jam-new" class="oct-btn" style="flex:1;min-width:120px;">🎲 Neuer Song</button></div>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:.78rem;margin-bottom:4px;"><input type="checkbox" id="jam-help" checked> 🎯 Hilfe: nur passende Töne (springt zum nächsten Akkordton)</label>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:.78rem;margin-bottom:8px;"><input type="checkbox" id="jam-q" checked> Im Takt einrasten (wenn der Song läuft)</label>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px;align-items:center;"><label style="font-size:.78rem;">🎛 Spielart:</label><select id="jam-mode" style="flex:1;min-width:150px;padding:9px;border-radius:8px;background:var(--panel2);color:var(--text);border:1px solid #333a50;"><option value="n">Normal (Ton halten)</option><option value="arp">🌀 Arpeggio (Taste halten = Tonlauf)</option><option value="arp2">🌀 Arpeggio hoch &amp; runter</option><option value="strum">🎸 Akkord-Anschlag</option><option value="echo">🔊 Echo (Töne hallen nach)</option><option value="oct">🎺 Oktav-Doppel (dick)</option><option value="harm">👥 Terz-Harmonie (zweite Stimme)</option></select><select id="jam-rate" style="padding:9px;border-radius:8px;background:var(--panel2);color:var(--text);border:1px solid #333a50;"><option value="1">1/16 schnell</option><option value="2" selected>1/8</option><option value="4">1/4 ruhig</option></select></div>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:.78rem;margin-bottom:4px;"><input type="checkbox" id="jam-penta"> 🌴 Pentatonik-Schongang (5 Töne, es kann nichts falsch klingen)</label>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:.78rem;margin-bottom:4px;"><input type="checkbox" id="jam-od"> ➕ Overdub (neue Aufnahme kommt über den laufenden Loop)</label>'
    + '<label style="display:flex;gap:8px;align-items:center;font-size:.78rem;margin-bottom:4px;"><input type="checkbox" id="jam-latch"> 🔒 Töne bleiben, bis du die Taste nochmal tippst (zum Mixen mit beiden Händen)</label>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;"><button id="jam-hook" class="oct-btn" style="flex:1;min-width:150px;">🎲 Ohrwurm-Hook als Loop</button><button id="jam-hook2" class="oct-btn" style="flex:1;min-width:150px;">🎲 Zufalls-Melodie als Loop</button><button id="jam-stopall" class="oct-btn" style="flex:1;min-width:150px;border-color:#ff4d6d;">⏹ Alles stoppen</button><button id="jam-lp" class="oct-btn" style="flex:1;min-width:150px;">⏸ Loop pausieren</button><button id="jam-var" class="oct-btn" style="flex:1;min-width:150px;">🎲 Loop variieren</button><button id="jam-reset" class="oct-btn" style="flex:1;min-width:150px;">↺ Jam-Pad zurücksetzen</button></div>'
    + '<div id="jam-phw" style="height:6px;border-radius:3px;background:rgba(128,128,150,.25);margin:2px 0 6px;position:relative;overflow:hidden;"><div id="jam-ph" style="position:absolute;top:0;bottom:0;width:6%;left:0;background:#18d4ff;opacity:.9;border-radius:3px;"></div></div>'
    + '<div id="jam-grid"></div>'
    + '<div style="margin-top:10px;border-top:1px solid #2a3046;padding-top:8px;"><div style="font-size:.74rem;color:var(--muted);margin-bottom:6px;">🔁 Loop-Aufnahme: spiele eine Melodie, sie läuft dann im Kreis weiter und du spielst darüber.</div><div style="display:flex;gap:6px;flex-wrap:wrap;"><select id="jam-len" style="padding:10px;border-radius:8px;background:var(--panel2);color:var(--text);border:1px solid #333a50;"><option value="1">1 Takt</option><option value="2" selected>2 Takte</option><option value="4">4 Takte</option></select><button id="jam-rec" class="oct-btn" style="flex:1;min-width:130px;">⏺ Aufnehmen</button><button id="jam-clr" class="oct-btn" style="flex:1;min-width:110px;">🗑 Loop löschen</button></div><div id="jam-msg" style="font-size:.74rem;margin-top:6px;color:var(--muted);min-height:1em;"></div></div>';
  anchor.parentNode.insertBefore(jc, anchor);
  const PRE = {
    'Synth': { o: [['sawtooth', 1, -7, .5], ['sawtooth', 1, 7, .5], ['square', 0.5, 0, .3]], cut: 3200, a: .01, r: .35, v: .13, vr: 5.5, vd: 8 },
    'Orgel': { o: [['sine', 1, 0, .6], ['sine', 2, 0, .4], ['sine', 3, 0, .25], ['sine', 4, 0, .15]], cut: 6000, a: .02, r: .12, v: .15, vr: 6, vd: 3 },
    'Streicher': { o: [['sawtooth', 1, -9, .4], ['sawtooth', 1, 0, .4], ['sawtooth', 1, 9, .4]], cut: 2200, a: .35, r: .7, v: .11, vr: 5, vd: 10 },
    'Flöte': { o: [['sine', 1, 0, .7], ['triangle', 2, 0, .12]], cut: 5000, a: .08, r: .25, v: .2, vr: 5.2, vd: 14 },
    'Chor': { o: [['triangle', 1, -6, .5], ['triangle', 1, 6, .5], ['sine', 0.5, 0, .35]], cut: 1800, a: .5, r: 1.0, v: .16, vr: 4.5, vd: 6 },
    'Pluck': { o: [['sawtooth', 1, -6, .5], ['square', 1, 6, .3]], cut: 3600, a: .003, r: .18, v: .14, vr: 0, vd: 0, decay: .3 },
    'E-Piano': { o: [['sine', 1, 0, .6], ['sine', 2, 0, .22], ['triangle', 4, 0, .08]], cut: 5000, a: .004, r: .5, v: .17, vr: 0, vd: 0, decay: .9 },
    'Pfeife': { o: [['sine', 1, 0, .8]], cut: 6000, a: .06, r: .2, v: .2, vr: 5.8, vd: 18 },
    'Kratzig': { o: [['square', 1, -12, .35], ['sawtooth', 1, 12, .35]], cut: 2600, a: .01, r: .15, v: .1, vr: 0, vd: 0 },
    'Glocke': { o: [['sine', 1, 0, .5], ['sine', 2.76, 0, .25], ['sine', 5.4, 0, .1]], cut: 7000, a: .005, r: 1.6, v: .16, vr: 0, vd: 0, decay: 1.2 }
  };
  const PBASS = { o: [['sawtooth', 1, 0, .5], ['sine', 1, 0, .6]], cut: 700, a: .02, r: .25, v: .2, vr: 0, vd: 0 };
  const PCHORD = { o: [['sawtooth', 1, -8, .3], ['sawtooth', 1, 8, .3], ['triangle', 1, 0, .3]], cut: 1900, a: .12, r: .8, v: .06, vr: 0, vd: 0 };
  let curPre = 'Synth';
  function jv(freq, t, P, out) {
    const g = ctx.createGain(), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 0.7; lp.frequency.setValueAtTime(Math.min(P.cut, freq * 12 + 400), t);
    g.gain.setValueAtTime(0.0001, t); g.gain.setTargetAtTime(P.v, t, Math.max(0.004, P.a / 3));
    if (P.decay) g.gain.setTargetAtTime(P.v * 0.35, t + 0.05, P.decay / 3);
    const oscs = [], lfo = P.vr ? ctx.createOscillator() : null, lg = lfo ? ctx.createGain() : null;
    if (lfo) { lfo.frequency.value = P.vr; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(P.vd, t + 0.6); lfo.connect(lg); lfo.start(t); }
    P.o.forEach(([w, m, det, gn]) => { const o = ctx.createOscillator(), og = ctx.createGain(); o.type = w; o.frequency.setValueAtTime(freq * m, t); o.detune.value = det; og.gain.value = gn; o.connect(og); og.connect(lp); if (lg) lg.connect(o.detune); o.start(t); oscs.push([o, m, det]); });
    lp.connect(g); g.connect(out); let done = false;
    return {
      bend(c) { if (done) return; const n = ctx.currentTime; oscs.forEach(([o, m, det]) => o.detune.setTargetAtTime(det + c, n, 0.03)); },
      glide(f) { if (done) return; const n = ctx.currentTime; oscs.forEach(([o, m]) => o.frequency.setTargetAtTime(f * m, n, 0.03)); },
      rel(tr) { if (done) return; done = true; const n = Math.max(tr, ctx.currentTime); g.gain.cancelScheduledValues(n); g.gain.setTargetAtTime(0, n, P.r / 3); const e = n + P.r * 1.6 + 0.1; oscs.forEach(([o]) => { try { o.stop(e); } catch (x) {} }); if (lfo) try { lfo.stop(e); } catch (x) {}; setTimeout(() => { try { g.disconnect(); } catch (x) {} }, (e - ctx.currentTime) * 1000 + 200); }
    };
  }
  const sc0 = () => SCALES[st.scaleIdx];
  const degName = d => { const sc = sc0(), i = ((d % 7) + 7) % 7; return NOTE_NAMES[(sc.rs + sc.notes[i]) % 12]; };
  const curChord = () => { try { if (!st.playing || !ctx) return fixDeg(sc0(), 0) % 7; const bar = Math.floor((ctx.currentTime - songT0) / (240 / st.bpm)); return ((chordAt(bar) % 7) + 7) % 7; } catch (e) { return 0; } };
  const chordTones = () => { const r = curChord(); return [r, (r + 2) % 7, (r + 4) % 7]; };
  const snap = d => { if (!document.getElementById('jam-help').checked) return d; const ct = chordTones(); let best = d, bd = 99; for (let k = -3; k <= 3; k++) { const c = d + k; if (ct.includes(((c % 7) + 7) % 7) && Math.abs(k) < bd) { bd = Math.abs(k); best = c; } } return best; };
  // Klangfarben-Chips
  const pre = document.getElementById('jam-pre');
  Object.keys(PRE).forEach(n => { const b = document.createElement('button'); b.className = 'oct-btn' + (n === curPre ? ' active' : ''); b.textContent = n; b.style.cssText = 'padding:8px 12px;'; b.dataset.pre = n; b.addEventListener('click', () => { curPre = n; pre.querySelectorAll('button').forEach(x => x.classList.toggle('active', x.dataset.pre === n)); }); pre.appendChild(b); });
  // Tasten
  const ROWS = [['🎵 Melodie mittel', 'lead', [7, 8, 9, 10, 11, 12, 13], 1], ['🎵 Melodie tief', 'lead', [0, 1, 2, 3, 4, 5, 6], 1], ['🎼 Akkorde (halten)', 'chord', [0, 1, 2, 3, 4, 5, 6], 0], ['🔊 Bass (halten)', 'bass', [0, 1, 2, 3, 4, 5, 6], -1], ['🥁 Drums (tippen)', 'drum', [0, 1, 2, 3], 0]];
  const jg = document.getElementById('jam-grid'); jg.style.cssText = 'display:grid;gap:5px;touch-action:none;user-select:none;-webkit-user-select:none;';
  ROWS.forEach(([lbl, kind, degs]) => { const lab = document.createElement('div'); lab.style.cssText = 'font-size:.7rem;color:var(--muted);margin-top:2px;'; lab.textContent = lbl; jg.appendChild(lab); const row = document.createElement('div'); row.style.cssText = 'display:grid;gap:5px;grid-template-columns:repeat(' + (kind === 'drum' ? 4 : 7) + ',1fr);';
    degs.forEach(d => { const b = document.createElement('button'); b.className = 'oct-btn jam'; b.dataset.k = kind; b.dataset.d = d; b.style.cssText = 'padding:15px 0;font-weight:700;touch-action:none;user-select:none;-webkit-user-select:none;border-width:2px;' + (kind === 'chord' ? 'border-color:#7c5cff;' : kind === 'bass' ? 'border-color:#ff7a45;' : kind === 'drum' ? 'border-color:#ffd54a;' : 'border-color:#18d4ff;'); row.appendChild(b); }); jg.appendChild(row); });
  const DRN = ['Kick', 'Snare', 'Hat', 'Clap'], pentaOn = () => { const e = document.getElementById('jam-penta'); return !!(e && e.checked); }, pentaOut = () => (sc0().notes[2] === 3 ? [1, 5] : [3, 6]), pentaD = d => (pentaOut().includes(((d % 7) + 7) % 7) ? d + 1 : d);
  const relabel = () => { const ct = chordTones(); jg.querySelectorAll('.jam').forEach(b => { const d = +b.dataset.d, i = ((d % 7) + 7) % 7, k = b.dataset.k; if (k === 'drum') { b.textContent = DRN[d]; return; } b.textContent = degName(d); b.style.opacity = (pentaOn() && k !== 'chord' && pentaOut().includes(i)) ? '.3' : ''; const good = k === 'chord' ? i === ct[0] : ct.includes(i); b.style.background = good ? 'rgba(61,220,132,.22)' : ''; if (k !== 'chord') b.style.boxShadow = good ? '0 0 0 1px #3ddc84 inset' : ''; else b.style.boxShadow = good ? '0 0 0 1px #3ddc84 inset' : ''; }); };
  setInterval(relabel, 400); relabel();
  const grid = t0 => { if (!document.getElementById('jam-q').checked || !st.playing || typeof songT0 === 'undefined') return t0; const step = 60 / st.bpm / 4, k = Math.ceil((t0 - songT0) / step - 0.2); return Math.max(t0, songT0 + k * step); };
  // Ton starten / spielen
  function drumHit(d, t) { try { if (d === 0) V.kick(ctx, chain.dk.kick, t, 1); else if (d === 1) V.snare(ctx, chain.dk.snare, t, 0.9, false); else if (d === 2) V.hat(ctx, chain.dk.hat, t, 0.3, false); else V.snare(ctx, chain.dk.cl || chain.dk.snare, t, 0.8, true); } catch (e) {} }
  let modeOv = null, preOv = null, volOv = 1;
  function startNote(kind, d, oct, t, P) {
    const sc = sc0();
    if (kind === 'drum') { drumHit(d, t); return { vs: [] }; }
    if (kind === 'lead') { let PP = P || PRE[preOv || curPre]; if (volOv !== 1) PP = { ...PP, v: PP.v * volOv }; const mode = modeOv || (document.getElementById('jam-mode') || {}).value || 'n';
      if (mode === 'strum') return { vs: [0, 2, 4].map((k, i) => jv(noteFreq(sc, d + k, oct), t + i * 0.035, PP, chain.lead)), offs: [0, 2, 4] };
      if (mode === 'harm') return { vs: [jv(noteFreq(sc, d, oct), t, PP, chain.lead), jv(noteFreq(sc, d - 2, oct), t + 0.012, { ...PP, v: PP.v * 0.55 }, chain.lead)], offs: [0, -2] };
      if (mode === 'oct') return { vs: [jv(noteFreq(sc, d, oct), t, PP, chain.lead), jv(noteFreq(sc, d, oct - 1), t, { ...PP, v: PP.v * 0.7 }, chain.lead)], offs: [0, 0], oc: [0, -1] };
      if (mode === 'echo') { const bt = 60 / st.bpm * 0.75, vs = [jv(noteFreq(sc, d, oct), t, PP, chain.lead)]; [1, 2, 3].forEach(i => { const v = jv(noteFreq(sc, d, oct), t + bt * i, { ...PP, v: PP.v * Math.pow(0.5, i), a: Math.min(PP.a, 0.02) }, chain.lead); v.rel(t + bt * i + 0.22); }); return { vs }; }
      return { vs: [jv(noteFreq(sc, d, oct), t, PP, chain.lead)] }; }
    if (kind === 'bass') return { vs: [jv(noteFreq(sc, d, oct), t, PBASS, chain.bass)] };
    return { vs: [0, 2, 4].map(k => jv(noteFreq(sc, d + k, 0), t, PCHORD, chain.pad)) };
  }
  const relNote = (n, t) => n.vs.forEach(v => v.rel(t));
  const glideNote = (n, kind, d, oct) => { const sc = sc0(); if (kind === 'drum') return; if (kind === 'chord') n.vs.forEach((v, i) => v.glide(noteFreq(sc, d + [0, 2, 4][i], 0))); else if (n.offs) n.vs.forEach((v, i) => v.glide(noteFreq(sc, d + n.offs[i], oct + (n.oc ? n.oc[i] : 0)))); else if (n.arp) { n.arp.d = d; } else n.vs[0].glide(noteFreq(sc, d, oct)); };
  // Loop-Recorder
  const L = { rec: false, ev: [], len: 0, t0: 0, play: false, it: 0, timer: null, open: {} };
  const msg = t => { document.getElementById('jam-msg').textContent = t; };
  const barLen = () => 240 / st.bpm;
  function logOn(id, kind, d, oct, t) { if (L.rec && t >= L.rt0 && t < L.rt0 + L.len) L.open[id] = { kind, d, oct, off: t - L.rt0 }; }
  function logOff(id, t) { const o = L.open[id]; if (!o) return; delete L.open[id]; L.ev.push({ kind: o.kind, d: o.d, oct: o.oct, off: o.off, dur: Math.max(0.08, Math.min(t - L.rt0, L.len) - o.off), pre: curPre }); }
  function schedLoop() {
    if (!L.play || !ctx || !L.ev.length) return; const now = ctx.currentTime, ahead = now + 0.35;
    for (let it = Math.max(0, Math.floor((now - L.t0) / L.len)); it < Math.floor((ahead - L.t0) / L.len) + 1; it++) {
      L.ev.forEach((e, i) => { const t = L.t0 + it * L.len + e.off; if (t >= now - 0.02 && t < ahead && !(e._s && e._s[it])) { e._s = e._s || {}; e._s[it] = 1; const n = startNote(e.kind, e.d, e.oct, Math.max(t, now), PRE[e.pre] || PRE.Synth); relNote(n, Math.max(t, now) + e.dur); if (window.__jamFlash) window.__jamFlash(e.kind, e.d, (Math.max(t, now) - now) * 1000); } });
    }
  }
  function startLoopPlay() { L.play = true; clearInterval(L.timer); L.timer = setInterval(schedLoop, 100); const b = document.getElementById('jam-rec'); b.textContent = '⏺ Neu aufnehmen'; msg('🔁 Dein Loop läuft. Spiele darüber oder nimm neu auf.'); }
  document.getElementById('jam-rec').addEventListener('click', () => {
    initAudio(); try { ctx.resume(); } catch (e) {}
    if (L.rec) return;
    const od = !!(document.getElementById('jam-od') && document.getElementById('jam-od').checked && L.play && L.ev.length), now = ctx.currentTime + 0.1; let start = now;
    if (od) { start = L.t0 + Math.ceil((now - L.t0) / L.len) * L.len; L.od = true; }
    else { const bars = +document.getElementById('jam-len').value; L.len = bars * barLen(); L.ev = []; L.play = false; clearInterval(L.timer); L.od = false;
      if (st.playing) { const k = Math.ceil((now - songT0) / barLen()); start = songT0 + k * barLen(); } else start = now + 1.5; L.t0 = start; }
    L.rt0 = start; L.rec = true; L.open = {}; const b = document.getElementById('jam-rec');
    const tick = () => { const n = ctx.currentTime; if (n < L.rt0) { msg('Gleich geht es los … ' + Math.ceil(L.rt0 - n) + ' (spiele ab dem Start)'); b.textContent = '⏺ Gleich …'; } else if (n < L.rt0 + L.len) { msg(L.od ? '🔴 Overdub läuft … spiele etwas dazu!' : '🔴 Aufnahme läuft … spiele jetzt!'); b.textContent = '🔴 Nimmt auf'; } else { Object.keys(L.open).forEach(id => logOff(id, L.rt0 + L.len)); L.rec = false; clearInterval(L.rt); if (L.od) { L.od = false; b.textContent = '⏺ Neu aufnehmen'; msg('➕ Overdub fertig: deine neuen Töne laufen jetzt mit.'); } else if (L.ev.length) { L.t0 += L.len; startLoopPlay(); } else { b.textContent = '⏺ Aufnehmen'; msg('Nichts aufgenommen. Versuche es nochmal.'); } } };
    clearInterval(L.rt); L.rt = setInterval(tick, 120); tick();
  });
  document.getElementById('jam-var').addEventListener('click', () => {
    if (!L.ev.length) { msg('Erst einen Loop aufnehmen oder einen Hook-Loop starten, dann kann ich ihn abwandeln.'); return; }
    const pick = a => a[Math.floor(Math.random() * a.length)], melo = L.ev.filter(e => e.kind === 'lead');
    melo.forEach(e => { const r = Math.random(); if (r < 0.3) e.d += pick([-2, -1, 1, 2]); else if (r < 0.4) e.dur = Math.max(0.06, e.dur / 2); });
    if (melo.length > 4 && Math.random() < 0.5) { const k = L.ev.indexOf(pick(melo)); if (k >= 0) L.ev.splice(k, 1); }
    if (melo.length) { const b0 = pick(melo); L.ev.push({ ...b0, d: b0.d + pick([2, 4]), off: (b0.off + barLen() / 8) % L.len, dur: b0.dur }); }
    msg('🎲 Dein Loop wurde leicht abgewandelt. Nochmal tippen = noch mehr Veränderung. Mit ↺ ist alles weg.');
  });
  // Playhead und Aufleuchten
  const phEl = document.getElementById('jam-ph');
  (function ph() { try { const run = ctx && (L.play || L.rec); if (run) { const n = ctx.currentTime, t0 = L.rec ? L.rt0 : L.t0, f = L.len ? (((n - t0) % L.len) + L.len) % L.len / L.len : 0; phEl.style.left = (f * 94) + '%'; phEl.style.background = L.rec ? '#ff4d6d' : '#18d4ff'; phEl.style.opacity = '.9'; } else phEl.style.opacity = '.25'; } catch (e) {} requestAnimationFrame(ph); })();
  window.__jamFlash = (kind, d, delay) => setTimeout(() => { let el = jg.querySelector('.jam[data-k="' + kind + '"][data-d="' + d + '"]'); if (!el && kind === 'lead') el = jg.querySelector('.jam[data-k="lead"][data-d="' + (((d % 7) + 7) % 7 + 7) + '"]'); if (el) { el.style.outline = '3px solid #fff'; setTimeout(() => { el.style.outline = ''; }, 140); } }, Math.max(0, delay));
  function jamHush(why) { L.play = false; clearInterval(L.timer); latched.forEach((h, b) => { try { relNote(h.n, ctx ? ctx.currentTime : 0); if (h.n.arp) clearInterval(h.n.arp.timer); } catch (e) {} b.classList.remove('active-pink'); }); latched.clear(); [...held.keys()].forEach(lift); try { window.__jamRemote.offAll(''); } catch (e) {} const lp = document.getElementById('jam-lp'); if (lp) lp.textContent = L.ev.length ? '▶ Loop weiter' : '⏸ Loop pausieren'; }
  const _stopFn = stop; stop = function () { const r = _stopFn.apply(this, arguments); try { jamHush(); } catch (e) {} return r; };
  document.getElementById('jam-lp').addEventListener('click', () => { if (!L.ev.length) { msg('Es gibt noch keinen Loop.'); return; } if (L.play) { jamHush(); msg('⏸ Loop pausiert. „▶ Loop weiter" spielt ihn wieder.'); } else { initAudio(); startLoopPlay(); document.getElementById('jam-lp').textContent = '⏸ Loop pausieren'; } });
  document.getElementById('jam-stopall').addEventListener('click', () => { jamHush(); if (st.playing) stop(); msg('⏹ Alles gestoppt (Song, Loop, gehaltene Töne).'); });
  document.getElementById('jam-clr').addEventListener('click', () => { L.play = false; L.rec = false; L.ev = []; clearInterval(L.timer); clearInterval(L.rt); document.getElementById('jam-rec').textContent = '⏺ Aufnehmen'; msg('Loop gelöscht.'); });
  document.getElementById('jam-bg').addEventListener('click', () => { document.getElementById('btn-play').click(); });
  document.getElementById('jam-new').addEventListener('click', () => { document.getElementById('btn-newhit').click(); });
  setInterval(() => { document.getElementById('jam-bg').textContent = st.playing ? '⏹ Begleitung aus' : '▶ Begleitung'; }, 500);
  // Finger: halten, gleiten
  const held = new Map(); let pend = null; const rem = new Map();
  window.__jamRemote = {
    on(key, kind, d, cfg) { try { initAudio(); if (ctx.state !== 'running') ctx.resume(); } catch (e) { return; } if (rem.size > 24 || (kind !== 'lead' && kind !== 'bass')) return; cfg = cfg || {}; let dd = d; if (kind === 'lead') { if (document.getElementById('jam-help').checked) dd = snap(d); else if (pentaOn()) dd = pentaD(d); } const t = grid(ctx.currentTime + 0.02); this.off(key);
      const mode = kind === 'lead' && ['n', 'arp', 'arp2', 'strum', 'echo', 'oct', 'harm'].includes(cfg.mode) ? cfg.mode : 'n'; modeOv = mode; preOv = PRE[cfg.pre] ? cfg.pre : null; volOv = cfg.boost ? 1.5 : 1;
      try { rem.set(key, kind === 'lead' && (mode === 'arp' || mode === 'arp2') ? arpStart('lead', dd, 1, t) : startNote(kind, dd, kind === 'lead' ? 1 : -1, t)); } finally { modeOv = null; preOv = null; volOv = 1; } },
    off(key) { const n = rem.get(key); if (n) { rem.delete(key); relNote(n, ctx.currentTime); if (n.arp) clearInterval(n.arp.timer); } },
    bend(key, c) { const n = rem.get(key); if (!n) return; c = Math.max(-200, Math.min(200, +c || 0)); if (n.arp) n.arp.bend = c; else n.vs.forEach(v => v.bend && v.bend(c)); },
    offAll(pfx) { [...rem.keys()].forEach(k => { if (k.startsWith(pfx)) this.off(k); }); },
    drum(d) { try { initAudio(); } catch (e) { return; } const t = grid(ctx.currentTime + 0.02); d = d | 0; if (d < 4) drumHit(d, t); else if (d === 4) V.hat(ctx, chain.dk.open || chain.dk.hat, t, 0.35, true); else if (d === 5) V.tom(ctx, chain.dk.tom || chain.dk.snare, t, 1); else if (d === 6) V.crash(ctx, chain.fx, t); else if (d === 7) { const st16 = 60 / st.bpm / 4; for (let i = 0; i < 8; i++) V.hat(ctx, chain.dk.hat, t + i * st16 / 2, 0.12 + i * 0.03, false); } },
    presets: Object.keys(PRE),
    chordTones
  };
  window.__jam = { held, L, jv, PRE, chordTones };
  const keyOf = (x, y) => { const e = document.elementFromPoint(x, y); return e && e.closest ? e.closest('.jam') : null; };
  const eff = b => { const k = b.dataset.k; let d = +b.dataset.d; const oct = k === 'lead' ? 1 : k === 'bass' ? -1 : 0; if (k === 'drum') return [k, d, 0]; if (k === 'lead') { d = snap(d); if (pentaOn() && !document.getElementById('jam-help').checked) d = pentaD(d); else if (pentaOn()) { const x = pentaD(d); if (!chordTones().includes(((d % 7) + 7) % 7)) d = x; } } else if (k === 'bass' && pentaOn()) d = pentaD(d); return [k, d, oct]; };
  const latched = new Map();
  function arpStart(k, d, oct, t) {
    const sc = sc0(), A = { d, oct, step: 0, vs: [], timer: null, up: (modeOv || (document.getElementById('jam-mode') || {}).value) === 'arp2' }, rate = +(document.getElementById('jam-rate') || { value: 2 }).value, sd = 60 / st.bpm / 4 * rate;
    const seq = A.up ? [0, 2, 4, 7, 4, 2] : [0, 2, 4, 7], PP = { ...PRE[preOv || curPre], a: .004, r: .08, decay: .18, vr: 0 };
    let nt = t;
    const run = () => { if (!ctx) return; const now = ctx.currentTime; if (nt < now) nt = grid(now + 0.01); while (nt < now + 0.15) { const f = noteFreq(sc, A.d + seq[A.step % seq.length], A.oct) * Math.pow(2, (A.bend || 0) / 1200); const v = jv(f, nt, PP, chain.lead); v.rel(nt + sd * 0.75); A.step++; nt += sd; } };
    A.timer = setInterval(run, 40); run(); return { vs: [], arp: A };
  }
  function press(id, b, cy) {
    if (latched.has(b)) { const h0 = latched.get(b); latched.delete(b); relNote(h0.n, ctx.currentTime); if (h0.n.arp) clearInterval(h0.n.arp.timer); b.classList.remove('active-pink'); return; }
    const [k, d, oct] = eff(b), mode = (document.getElementById('jam-mode') || {}).value || 'n'; const t = grid(ctx.currentTime + 0.01); let vP = null; if (k === 'lead' && cy != null) { const r = b.getBoundingClientRect(), yy = Math.max(0, Math.min(1, (cy - r.top) / Math.max(1, r.height))), P0 = PRE[curPre]; vP = { ...P0, v: P0.v * (1.25 - 0.6 * yy) }; } const n = (k === 'lead' && (mode === 'arp' || mode === 'arp2')) ? arpStart(k, d, oct, t) : startNote(k, d, oct, t, vP);
    held.set(id, { n, b, k, d, oct, y0: cy }); logOn(id, k, d, oct, t); b.classList.add('active-pink'); if (navigator.vibrate) try { navigator.vibrate(6); } catch (e) {}
  }
  function lift(id) { const h = held.get(id); if (!h) return; held.delete(id); logOff(id, ctx.currentTime);
    if (document.getElementById('jam-latch') && document.getElementById('jam-latch').checked) { latched.set(h.b, h); return; }
    relNote(h.n, ctx.currentTime); if (h.n.arp) clearInterval(h.n.arp.timer); h.b.classList.remove('active-pink'); }
  document.getElementById('jam-latch').addEventListener('change', e => { if (!e.target.checked) { latched.forEach((h, b) => { relNote(h.n, ctx.currentTime); if (h.n.arp) clearInterval(h.n.arp.timer); b.classList.remove('active-pink'); }); latched.clear(); } });
  document.getElementById('jam-reset').addEventListener('click', () => {
    [...held.keys()].forEach(lift); latched.forEach((h, b) => { relNote(h.n, ctx ? ctx.currentTime : 0); if (h.n.arp) clearInterval(h.n.arp.timer); b.classList.remove('active-pink'); }); latched.clear();
    L.play = false; L.rec = false; L.ev = []; clearInterval(L.timer); clearInterval(L.rt); document.getElementById('jam-rec').textContent = '⏺ Aufnehmen';
    curPre = 'Synth'; pre.querySelectorAll('button').forEach(x => x.classList.toggle('active', x.dataset.pre === 'Synth'));
    const set = (id, v) => { const e = document.getElementById(id); if (e) e[typeof v === 'boolean' ? 'checked' : 'value'] = v; };
    set('jam-mode', 'n'); set('jam-rate', '2'); set('jam-latch', false); set('jam-penta', false); set('jam-od', false); set('jam-help', true); set('jam-q', true); set('jam-len', '2');
    msg('↺ Jam-Pad ist zurückgesetzt: Klangfarbe Synth, Spielart Normal, Loop gelöscht. Dein Song und alle anderen Regler bleiben unverändert.');
  });
  // Hook / Zufalls-Melodie als Loop
  function loopFrom(fn, label) {
    initAudio(); try { ctx.resume(); } catch (e) {}
    const bars = +document.getElementById('jam-len').value, bl = barLen(), now = ctx.currentTime + 0.1; let start = st.playing ? songT0 + Math.ceil((now - songT0) / bl) * bl : now + 0.3;
    const bar0 = st.playing ? Math.round((start - songT0) / bl) : 0; L.len = bars * bl; L.ev = []; L.rec = false; clearInterval(L.rt); clearInterval(L.timer); const e8 = bl / 8;
    for (let b = 0; b < bars; b++) for (let sl = 0; sl < 8; sl++) { const r = fn(bar0 + b, sl); if (r == null) continue; L.ev.push({ kind: 'lead', d: r, oct: 1, off: b * bl + sl * e8, dur: e8 * 0.85, pre: curPre }); }
    L.t0 = start; L.it = 0; startLoopPlay(); msg(label);
  }
  document.getElementById('jam-hook').addEventListener('click', () => loopFrom((bar, sl) => chordAt(bar) + hookOff(st.seed || 1, bar, sl, false), '🎲 Dein Ohrwurm-Hook läuft im Kreis. Spiele darüber oder wähle oben eine andere Klangfarbe. Tippe nochmal für einen neuen Song-Hook.'));
  document.getElementById('jam-hook2').addEventListener('click', () => { const sd = (Math.random() * 1e9) | 0; loopFrom((bar, sl) => { if (H(sd, bar, sl) < 0.28) return null; const ct = [0, 2, 4, 7]; return chordAt(bar) + (H(sd, bar * 9 + 1, sl) < 0.6 ? ct[Math.floor(H(sd, bar * 9 + 2, sl) * 4)] : Math.floor(H(sd, bar * 9 + 3, sl) * 8) - 1); }, '🎲 Neue Zufalls-Melodie läuft im Kreis. Gefällt sie dir nicht, tippe nochmal.'); });
  jg.addEventListener('pointerdown', ev => { const b = ev.target.closest('.jam'); if (!b) return; ev.preventDefault(); try { initAudio(); } catch (e) {} try { jg.setPointerCapture(ev.pointerId); } catch (e) {}
    if (ctx.state === 'running') press(ev.pointerId, b, ev.clientY); else pend = { id: ev.pointerId, b }; });
  jg.addEventListener('pointermove', ev => { const h = held.get(ev.pointerId); if (!h) return; if (h.k === 'lead' && h.y0 != null) { const dy = h.y0 - ev.clientY, c = Math.abs(dy) < 10 ? 0 : Math.max(-200, Math.min(200, dy * 3)); if (h.n.arp) h.n.arp.bend = c; else h.n.vs.forEach(v => v.bend && v.bend(c)); } const b = keyOf(ev.clientX, ev.clientY); if (!b || b === h.b || b.dataset.k !== h.k) return; const [k, d, oct] = eff(b); h.b.classList.remove('active-pink'); b.classList.add('active-pink'); glideNote(h.n, k, d, oct); h.b = b; h.d = d; });
  const up = ev => { if (pend && pend.id === ev.pointerId) { const p = pend; pend = null; const go = () => { press(p.id, p.b); setTimeout(() => lift(p.id), 450); }; try { initAudio(); if (ctx.state !== 'running') ctx.resume().then(go); else go(); } catch (e) {} return; } lift(ev.pointerId); };
  jg.addEventListener('pointerup', up); jg.addEventListener('pointercancel', up); jg.addEventListener('lostpointercapture', up);
  ['pointerup', 'click', 'touchend'].forEach(n => document.addEventListener(n, () => { if (typeof ctx !== 'undefined' && ctx && ctx.state === 'running') return; try { if (ctx) ctx.resume(); } catch (e) {} }, true));
  window.addEventListener('blur', () => { [...held.keys()].forEach(lift); });
  // ===== Beatbox =====
  const bc = document.createElement('div'); bc.className = 'card'; bc.id = 'c-bbox'; bc.style.padding = '10px';
  bc.innerHTML = '<div class="label"><span>🎙 Beatbox-Beat</span></div><div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;">Mach mit dem Mund einen Beat: tiefes „Bumm“ = Kick, „Tss“ = Hi-Hat, „Pff“ oder „Kah“ = Snare. Du hast 2 Takte Zeit. Fange auf dem ersten Schlag an. Stelle vorher das Tempo ein und halte das Gerät nah an den Mund.</div><button id="bb-go" class="sunset-btn" style="width:100%;">🎙 Beatbox aufnehmen (2 Takte)</button><div id="bb-msg" style="font-size:.78rem;margin-top:8px;line-height:1.4;min-height:1.2em;"></div>';
  anchor.parentNode.insertBefore(bc, anchor);
  function bbAnalyze(x, sr, bpm) {
    const hop = Math.round(sr * 0.004), env = []; for (let i = 0; i + hop <= x.length; i += hop) { let sum = 0; for (let j = i; j < i + hop; j++) sum += x[j] * x[j]; env.push(Math.sqrt(sum / hop)); }
    let mxe = 0; env.forEach(v => { if (v > mxe) mxe = v; }); if (mxe < 0.01) return { ok: false, why: 'quiet' };
    const on = []; let last = -100, th = mxe * 0.22; for (let i = 2; i < env.length; i++) { const rise = env[i] - env[i - 2]; if (env[i] > th && rise > th * 0.6 && i - last > 12) { on.push(i); last = i; } }
    if (on.length < 2) return { ok: false, why: 'few' };
    const feat = on.map(i => { const a = i * hop, n = 1024, seg = x.subarray(a, Math.min(x.length, a + n)); let lo = 0, mi = 0, hi = 0, nl = 0, nm = 0, nh = 0; const bins = [70, 110, 160, 240, 400, 800, 1500, 2500, 4000, 6000, 8500];
      bins.forEach(f => { if (f > sr / 2.2) return; let re = 0, im = 0; const w = 2 * Math.PI * f / sr; for (let k = 0; k < seg.length; k++) { const wn = 0.5 - 0.5 * Math.cos(2 * Math.PI * k / seg.length); re += seg[k] * wn * Math.cos(w * k); im -= seg[k] * wn * Math.sin(w * k); } const m = Math.hypot(re, im); if (f < 260) { lo += m; nl++; } else if (f < 3000) { mi += m; nm++; } else { hi += m; nh++; } });
      lo /= Math.max(1, nl); mi /= Math.max(1, nm); hi /= Math.max(1, nh); return { lo, mi, hi, amp: env[i] }; });
    const step = 60 / bpm / 4, t0 = on[0] * hop / sr, kick = Array(16).fill('.'), snare = Array(16).fill('.'), hat = Array(16).fill('.'); const cnt = { kick: 0, snare: 0, hat: 0 };
    on.forEach((i, n) => { const q = Math.round((i * hop / sr - t0) / step); if (q < 0 || q > 31) return; const p = q % 16, f = feat[n], kind = f.lo > 5 * Math.max(f.mi, f.hi) ? 'kick' : (f.lo < 2 * Math.max(f.mi, f.hi) && f.hi >= 0.5 * f.mi) ? 'hat' : 'snare'; (kind === 'kick' ? kick : kind === 'snare' ? snare : hat)[p] = 'x'; cnt[kind]++; });
    return { ok: true, kick: kick.join(''), snare: snare.join(''), hat: hat.join(''), cnt, n: on.length };
  }
  window.__bbAnalyze = bbAnalyze;
  function bbApply(r) { undoPoint(); const b0 = curBeat(); st.beat = { ...b0 }; if (r.cnt.kick) st.beat.kick = r.kick; if (r.cnt.snare) st.beat.snare = r.snare; if (r.cnt.hat) st.beat.hat = r.hat; renderBeat(); }
  document.getElementById('bb-go').addEventListener('click', async () => {
    const msg = t => { document.getElementById('bb-msg').textContent = t; }, btn = document.getElementById('bb-go');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg('Dieses Gerät erlaubt keine Mikrofonaufnahme.'); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (e) { msg('Kein Zugriff auf das Mikrofon. Erlaube es in den Browser-Einstellungen und probiere es noch mal.'); return; }
    btn.disabled = true; if (st.playing) stop();
    const mr = new MediaRecorder(stream), chunks = []; mr.ondataavailable = e => { if (e.data.size) chunks.push(e.data); };
    const secs = 480 / st.bpm * 1, dur = Math.min(14, secs) + 0.4; for (let i = 3; i > 0; i--) { msg('Gleich geht es los … ' + i); await new Promise(r => setTimeout(r, 700)); }
    mr.start(); msg('🔴 Los! Beatboxe jetzt (' + Math.round(dur) + ' Sekunden) …'); await new Promise(r => setTimeout(r, dur * 1000)); const done = new Promise(r => { mr.onstop = r; }); mr.stop(); await done; stream.getTracks().forEach(t => t.stop());
    try { const ac = new (window.AudioContext || window.webkitAudioContext)(), buf = await ac.decodeAudioData(await new Blob(chunks).arrayBuffer()), x = buf.getChannelData(0), r = bbAnalyze(x, buf.sampleRate, st.bpm); try { ac.close(); } catch (e) {}
      if (!r.ok) msg(r.why === 'quiet' ? 'Ich habe fast nichts gehört. Halte das Gerät näher an den Mund und sei lauter.' : 'Ich habe nur sehr wenige Schläge erkannt. Mach deutlichere, kürzere Laute.');
      else { bbApply(r); msg('✔ ' + r.n + ' Laute erkannt: ' + r.cnt.kick + ' Kick, ' + r.cnt.snare + ' Snare, ' + r.cnt.hat + ' Hi-Hat. Dein Beat läuft jetzt. Unter „Editoren“ siehst du ihn und kannst ihn ändern.'); if (!st.playing) document.getElementById('btn-play').click(); }
    } catch (e) { msg('Die Aufnahme konnte nicht ausgewertet werden: ' + e.message); }
    btn.disabled = false;
  });
})();
/* QR-Code-Erzeuger: qrcode-generator 1.4.4 (Kazuhiko Arase, MIT-Lizenz) */
window.__qrcode = (function () { var define, exports, module; var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)},function(t){"function"==typeof define&&define.amd?define([],t):"object"==typeof exports&&(module.exports=t())}(function(){return qrcode});
; return qrcode; })();
/* ---------- v116: Band-Modus (Satelliten-Handys) ---------- */
(function bandMode() {
  const ROLES = { lead: '🎹 Melodie', drum: '🥁 Drums', bass: '🔊 Bass', dj: '🎛 DJ' }, ICE = { iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] };
  const esc = t => String(t).replace(/[<>&"]/g, ''), now = () => performance.now();
  const players = new Map(); let pid = 1, peer = null, hostOn = false, code = '', bc = null;
  const c = document.createElement('div'); c.className = 'card'; c.id = 'c-band'; c.style.padding = '10px';
  c.innerHTML = '<div class="label"><span>👥 Band-Modus (Freunde spielen mit)</span></div>'
    + '<div style="font-size:.72rem;color:var(--muted);line-height:1.4;margin-bottom:6px;">Dein Gerät ist die Bühne und spielt den Ton. Freunde öffnen denselben Link auf ihrem Handy und spielen als <b>Satellit</b> eine Rolle (Melodie, Drums, Bass oder DJ). Töne rasten im Takt ein, damit die Internet-Verzögerung nicht stört. Am besten mit einer Box am Host-Gerät.</div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;"><button id="bd-net" class="sunset-btn" style="flex:1;min-width:160px;">🌐 Band eröffnen: Raumcode</button><button id="bd-man" class="oct-btn" style="flex:1;min-width:160px;">📋 Band eröffnen: ohne Dienst</button></div>'
    + '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;"><button id="bd-join" class="oct-btn" style="flex:1;min-width:160px;">📱 Ich bin Satellit (beitreten)</button><button id="bd-stop" class="oct-btn" style="flex:1;min-width:160px;display:none;">⏹ Band beenden</button></div>'
    + '<div style="margin-top:10px;border-top:1px solid #2a3046;padding-top:8px;"><button id="bd-app" class="oct-btn" style="width:100%;">📲 App an Freunde weitergeben (QR-Code)</button><div id="bd-app-box"></div></div><div id="bd-info" style="margin-top:8px;font-size:.82rem;line-height:1.5;"></div><div id="bd-man-box"></div><div id="bd-list" style="margin-top:8px;"></div>';
  const anchor = $('#c-sliders'); anchor.parentNode.insertBefore(c, anchor);
  const info = t => { document.getElementById('bd-info').innerHTML = t; };
  const GH = 'https://kyoluv.github.io/blank-app/', baseUrl = () => (/github\.io$/.test(location.hostname) ? location.href.split('#')[0] : GH);
  const rtcOK = () => { try { if (typeof RTCPeerConnection === 'undefined') return false; const pc = new RTCPeerConnection(); const dc = pc.createDataChannel('t'); pc.close(); return true; } catch (e) { return false; } };
  const noRtc = () => '❌ In diesem Fenster ist der Direktkontakt zwischen Handys (WebRTC) gesperrt. Das ist im Claude-Fenster (Artefakt) und in manchen App-Browsern so. <b>Öffne die App direkt in Chrome:</b><br><a href="' + GH + '" target="_blank" style="color:#18d4ff;word-break:break-all;">' + GH + '</a><br>Dort funktioniert der Band-Modus. Auch deine Freunde brauchen diesen Link.';
  if (!rtcOK()) info(noRtc());
  // ---- Verbindungs-Hüllen: send(obj), onmessage(obj), onclose()
  const wrapDC = dc => { const l = { send: o => { try { if (dc.readyState === 'open') dc.send(JSON.stringify(o)); } catch (e) {} }, close: () => { try { dc.close(); } catch (e) {} }, onmessage: null, onclose: null }; dc.onmessage = e => { try { l.onmessage && l.onmessage(JSON.parse(e.data)); } catch (x) {} }; dc.onclose = () => l.onclose && l.onclose(); return l; };
  const wrapPeer = cn => { const l = { send: o => { try { cn.send(JSON.stringify(o)); } catch (e) {} }, close: () => { try { cn.close(); } catch (e) {} }, onmessage: null, onclose: null }; cn.on('data', d => { try { l.onmessage && l.onmessage(typeof d === 'string' ? JSON.parse(d) : d); } catch (x) {} }); cn.on('close', () => l.onclose && l.onclose()); return l; };
  const enc = d => btoa(unescape(encodeURIComponent(JSON.stringify({ t: d.type, s: d.sdp })))), dec = t => { const o = JSON.parse(decodeURIComponent(escape(atob(t.trim())))); return { type: o.t, sdp: o.s }; };
  const gathered = pc => new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const f = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', f); r(); } }; pc.addEventListener('icegatheringstatechange', f); setTimeout(r, 5000); });
  const loadPeer = () => new Promise((res, rej) => { if (window.Peer) return res(); const urls = ['https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js', 'https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js']; const t = i => { if (i >= urls.length) return rej(new Error('nodienst')); const s = document.createElement('script'); s.src = urls[i]; s.onload = () => (window.Peer ? res() : t(i + 1)); s.onerror = () => t(i + 1); document.head.appendChild(s); }; t(0); });
  // ---- Host
  function paintList() {
    const box = document.getElementById('bd-list'); box.innerHTML = ''; if (!players.size) { box.innerHTML = hostOn ? '<div style="font-size:.78rem;color:var(--muted);">Noch niemand verbunden.</div>' : ''; return; }
    players.forEach((p, id) => { const d = document.createElement('div'); d.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:4px;'; d.innerHTML = '<span style="flex:1;">' + esc(p.name) + ' · ' + (ROLES[p.role] || 'wählt Rolle …') + (p.wish ? ' · Wunsch: <b>' + p.wish + '</b>' : '') + '</span>'; if (p.wish) { const a = document.createElement('button'); a.className = 'oct-btn'; a.textContent = 'Erfüllen'; a.addEventListener('click', () => { const k = p.wk; try { if (k === 'beat') document.getElementById('btn-newhit').click(); else if (k === 'fast' || k === 'slow') { const sl = document.getElementById('bpm-slider'); if (sl) { sl.value = Math.max(+sl.min || 60, Math.min(+sl.max || 200, +sl.value + (k === 'fast' ? 6 : -6))); sl.dispatchEvent(new Event('input', { bubbles: true })); } } else if (k === 'quiet' || k === 'loud') { const g = chain && chain.master ? chain.master.gain : null; if (g) g.setTargetAtTime(Math.max(0.3, Math.min(1.4, g.value * (k === 'loud' ? 1.25 : 0.8))), ctx.currentTime, 0.1); } } catch (e) {} p.wish = null; paintList(); }); d.appendChild(a); } const m = document.createElement('button'); m.className = 'oct-btn' + (p.mute ? ' active' : ''); m.textContent = p.mute ? '🔇 stumm' : '🔊 an'; m.addEventListener('click', () => { p.mute = !p.mute; if (p.mute) window.__jamRemote.offAll(id + ':'); paintList(); }); const k = document.createElement('button'); k.className = 'oct-btn'; k.textContent = '✕'; k.addEventListener('click', () => { try { p.link.close(); } catch (e) {} drop(id); }); d.appendChild(m); d.appendChild(k); box.appendChild(d); });
  }
  function drop(id) { if (!players.has(id)) return; players.delete(id); try { window.__jamRemote.offAll(id + ':'); } catch (e) {} paintList(); }
  function addPlayer(link) {
    if (players.size >= 4) { try { link.send({ t: 'full' }); link.close(); } catch (e) {} return; }
    const id = pid++, p = { name: 'Gast ' + id, role: null, mute: false, link }; players.set(id, p);
    link.onmessage = m => handle(id, p, m); link.onclose = () => drop(id); link.send({ t: 'welcome', id }); paintList();
  }
  function float(e, who) { const d = document.createElement('div'); d.textContent = e + ' ' + who; d.style.cssText = 'position:fixed;left:' + (10 + Math.random() * 70) + '%;bottom:90px;font-size:1.6rem;z-index:99998;pointer-events:none;transition:transform 2.2s ease-out,opacity 2.2s;opacity:1;color:#fff;text-shadow:0 2px 8px #000;'; document.body.appendChild(d); requestAnimationFrame(() => { d.style.transform = 'translateY(-60vh)'; d.style.opacity = '0'; }); setTimeout(() => d.remove(), 2400); }
  let meter = 0, lastLvl = 0, spot = null, lastSlot = -1;
  function score(id, p, m) { const g = m.g ? 1 : 0; p.pts = (p.pts || 0) + (g ? 10 + Math.min(10, num(m.cb, 0, 99)) : 1) * (spot === id ? 2 : 1); meter = Math.min(100, meter + (g ? 2.5 : 0.4)); }
  const num = (v, a, b) => Math.max(a, Math.min(b, Math.round(+v) || 0));
  function handle(id, p, m) {
    if (!m || typeof m !== 'object') return; const R = window.__jamRemote;
    if (m.t === 'hello') { p.name = esc(m.name || p.name).slice(0, 14) || p.name; p.role = ROLES[m.role] ? m.role : null; paintList(); return; }
    if (p.mute) return;
    if (m.t === 'cfg') { p.cfg = { pre: String(m.pre || '').slice(0, 12), mode: String(m.mode || '').slice(0, 6) }; return; }
    if (m.t === 'on' && (m.k === 'lead' || m.k === 'bass')) { score(id, p, m); R.on(id + ':' + num(m.i, 0, 99), m.k, num(m.d, -3, 14), { ...(p.cfg || {}), boost: spot === id }); }
    else if (m.t === 'off') R.off(id + ':' + num(m.i, 0, 99));
    else if (m.t === 'bend') R.bend(id + ':' + num(m.i, 0, 99), m.c);
    else if (m.t === 'drum') { score(id, p, m); R.drum(num(m.d, 0, 7)); }
    else if (m.t === 'react') { const e = String(m.e || '').slice(0, 4); if (['🔥', '👏', '❤️', '🎉', '🤘', '😎'].includes(e)) float(e, p.name); }
    else if (m.t === 'wish') { const W = { fast: '🐇 schneller', slow: '🐢 langsamer', beat: '🎲 neuer Beat', quiet: '🔉 leiser', loud: '🔊 lauter' }; if (W[m.w]) { p.wish = W[m.w]; p.wk = m.w; paintList(); } }
    else if (m.t === 'dj' && ctx && chain) { const T = ctx.currentTime;
      if (m.k === 'cut') { if (m.v == null) chain.filt.frequency.setTargetAtTime(st.songMode ? baseCut(st) : (st.chill ? 700 : baseCut(st)), T, 0.15); else chain.filt.frequency.setTargetAtTime(200 * Math.pow(90, Math.max(0, Math.min(1, +m.v || 0))), T, 0.05); }
      else if (m.k === 'echo') { if (m.v == null) applyChainSettings(); else chain.wet.gain.setTargetAtTime(Math.max(0, Math.min(0.85, +m.v || 0)), T, 0.05); }
      else if (m.k === 'riser') V.riser(ctx, chain.fx, T + 0.02, 3);
      else if (m.k === 'crash') V.crash(ctx, chain.fx, T + 0.02);
      else if (m.k === 'drop') { V.crash(ctx, chain.fx, T + 0.02); V.kick(ctx, chain.dk.kick, T + 0.02, 1.1); } }
  }
  setInterval(() => { if (!players.size) return; try { const play = !!(ctx && st.playing), bt = play ? ((ctx.currentTime - songT0) / (60 / st.bpm)) : 0, sc = SCALES[st.scaleIdx];
      meter *= 0.97; const lvl = Math.min(4, Math.floor(meter / 25)); if (lvl > lastLvl && play) { const T = ctx.currentTime + 0.02; try { V.crash(ctx, chain.fx, T); if (lvl >= 3) { V.kick(ctx, chain.dk.kick, T, 1.1); V.riser(ctx, chain.fx, T, 1.5); } } catch (e) {} float('🎆', 'Band-Level ' + lvl); } lastLvl = lvl;
      if (play) { const slot = Math.floor((ctx.currentTime - songT0) / (240 / st.bpm) / 8), ids = [...players.keys()].filter(i => players.get(i).role && !players.get(i).mute); if (slot !== lastSlot) { lastSlot = slot; spot = ids.length ? ids[slot % ids.length] : null; if (spot) float('🌟', players.get(spot).name + ' hat das Solo'); } } else { spot = null; lastSlot = -1; }
      const lb = [...players.entries()].sort((a, b) => (b[1].pts || 0) - (a[1].pts || 0)).slice(0, 4).map(([i, q]) => [q.name, q.pts || 0]);
      const o = { t: 'st', p: play ? 1 : 0, bpm: Math.round(st.bpm), ph: bt - Math.floor(bt), ct: window.__jam ? __jam.chordTones() : [0, 2, 4], r: sc.root, n: sc.notes, mt: Math.round(meter), lv: lvl, lb, sp: spot };
      players.forEach(p => p.link.send(o)); } catch (e) {} }, 300);
  function startHost(kind) { try { initAudio(); } catch (e) {} hostOn = true; document.getElementById('bd-stop').style.display = ''; return true; }
  function stopHost() { hostOn = false; players.forEach(p => { try { p.link.close(); } catch (e) {} }); [...players.keys()].forEach(drop); try { peer && peer.destroy(); } catch (e) {} peer = null; document.getElementById('bd-man-box').innerHTML = ''; document.getElementById('bd-stop').style.display = 'none'; info('Band beendet.'); paintList(); }
  document.getElementById('bd-stop').addEventListener('click', stopHost);
  function showRoom(status, ok) {
    const url = baseUrl() + '#band=' + code;
    info('<div style="margin-bottom:6px;">' + status + '</div>Raumcode: <b style="font-size:1.4rem;letter-spacing:3px;">' + code.toUpperCase() + '</b><br>Link für Freunde: <span style="word-break:break-all;">' + url + '</span><br><div id="bd-qr" style="background:#fff;padding:8px;border-radius:10px;width:210px;max-width:100%;margin-top:8px;"></div><div style="font-size:.74rem;color:var(--muted);">📷 Freund scannt den QR-Code mit der Handy-Kamera: Der Link öffnet sich und der Raumcode ist schon eingetragen.</div><button id="bd-copy" class="oct-btn" style="margin-top:6px;">📋 Link kopieren / teilen</button>');
    try { const q = window.__qrcode(0, 'M'); q.addData(url); q.make(); document.getElementById('bd-qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); const sv = document.querySelector('#bd-qr svg'); if (sv) { sv.style.width = '100%'; sv.style.height = 'auto'; } } catch (e) { document.getElementById('bd-qr').textContent = 'QR-Code konnte nicht erzeugt werden: ' + esc(e.message || e); }
    document.getElementById('bd-copy').addEventListener('click', () => { try { if (navigator.share) navigator.share({ title: 'Musify Band', text: 'Spiel mit mir Musik!', url }); else navigator.clipboard.writeText(url); } catch (e) { try { navigator.clipboard.writeText(url); } catch (x) {} } });
  }
  document.getElementById('bd-net').addEventListener('click', async () => {
    if (!rtcOK()) { info(noRtc()); return; }
    startHost(); code = Array.from({ length: 6 }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(Math.random() * 31)]).join('');
    showRoom('⏳ Verbinde mit dem Vermittler-Dienst … (der QR-Code gilt erst, wenn hier „Band offen" steht)');
    try { await loadPeer(); } catch (e) { showRoom('❌ Der Vermittler-Dienst ist nicht erreichbar (kein Internet oder gesperrt). Nimm stattdessen „ohne Dienst".'); return; }
    try { peer && peer.destroy(); } catch (e) {} let opened = false;
    try { peer = new Peer('musify-' + code, { config: ICE }); } catch (e) { showRoom('❌ Fehler beim Start: ' + esc(e.message || e)); return; }
    peer.on('open', () => { opened = true; showRoom('✅ Band offen! Freunde können jetzt beitreten.', true); });
    setTimeout(() => { if (!opened && hostOn) showRoom('❌ Der Vermittler-Dienst antwortet nicht. Prüfe das Internet oder nimm „ohne Dienst".'); }, 12000);
    peer.on('connection', cn => cn.on('open', () => addPlayer(wrapPeer(cn)))); peer.on('error', e => showRoom((e && e.type === 'browser-incompatible') ? noRtc() : '❌ Fehler beim Verbinden: ' + esc(e.type || e.message || e)));
  });
  document.getElementById('bd-man').addEventListener('click', () => { if (!rtcOK()) { info(noRtc()); return; } startHost(); info('📋 <b>Ohne Dienst:</b> Tippe „Freund hinzufügen", schicke den Code (z. B. per WhatsApp) an deinen Freund. Er fügt ihn bei „Ich bin Satellit" ein und schickt dir seinen Antwort-Code zurück.<br><button id="bd-add" class="oct-btn" style="margin-top:6px;">➕ Freund hinzufügen</button>'); document.getElementById('bd-add').addEventListener('click', addManual); });
  async function addManual() {
    const box = document.getElementById('bd-man-box'), w = document.createElement('div'); w.style.cssText = 'border:1px solid #333a50;border-radius:10px;padding:8px;margin-top:8px;font-size:.78rem;';
    w.innerHTML = '<div>⏳ Code wird erstellt …</div>'; box.appendChild(w); const pc = new RTCPeerConnection(ICE), dc = pc.createDataChannel('band'); dc.onopen = () => { w.remove(); addPlayer(wrapDC(dc)); };
    await pc.setLocalDescription(await pc.createOffer()); await gathered(pc);
    w.innerHTML = '<div><b>1.</b> Diesen Code an deinen Freund schicken:</div><textarea readonly rows="3" style="width:100%;font-size:.7rem;"></textarea><button class="oct-btn cp">📋 Kopieren</button><div style="margin-top:6px;"><b>2.</b> Seinen Antwort-Code hier einfügen:</div><textarea rows="3" class="ans" style="width:100%;font-size:.7rem;"></textarea><button class="oct-btn go">🔗 Verbinden</button><div class="mm"></div>';
    const ta = w.querySelector('textarea'); ta.value = enc(pc.localDescription); w.querySelector('.cp').addEventListener('click', () => { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (e) {} });
    w.querySelector('.go').addEventListener('click', async () => { try { await pc.setRemoteDescription(dec(w.querySelector('.ans').value)); w.querySelector('.mm').textContent = '⏳ Verbinde …'; } catch (e) { w.querySelector('.mm').textContent = '❌ Der Code ist ungültig.'; } });
  }
  document.getElementById('bd-app').addEventListener('click', () => {
    const box = document.getElementById('bd-app-box'); if (box.innerHTML) { box.innerHTML = ''; return; }
    const url = GH; box.innerHTML = '<div style="margin-top:8px;font-size:.82rem;line-height:1.5;"><b>So bekommen Freunde die App:</b><br>① QR-Code mit der Handy-Kamera scannen oder den Link öffnen.<br>② In Chrome: Menü ⋮ → <b>„App installieren"</b> oder „Zum Startbildschirm hinzufügen". (iPhone/Safari: Teilen → „Zum Home-Bildschirm".)<br>③ Fertig: Das Symbol liegt auf dem Startbildschirm. Es gibt keinen App-Store und keinen Download-Ordner, die App lädt sich selbst.</div><div id="bd-app-qr" style="background:#fff;padding:8px;border-radius:10px;width:210px;max-width:100%;margin-top:8px;"></div><div style="font-size:.78rem;word-break:break-all;margin-top:4px;">' + url + '</div><button id="bd-app-cp" class="oct-btn" style="margin-top:6px;">📋 Link kopieren / teilen</button>';
    try { const q = window.__qrcode(0, 'M'); q.addData(url); q.make(); document.getElementById('bd-app-qr').innerHTML = q.createSvgTag({ cellSize: 4, margin: 16, scalable: true }); const sv = document.querySelector('#bd-app-qr svg'); if (sv) { sv.style.width = '100%'; sv.style.height = 'auto'; } } catch (e) { document.getElementById('bd-app-qr').textContent = 'QR-Code konnte nicht erzeugt werden.'; }
    document.getElementById('bd-app-cp').addEventListener('click', () => { try { if (navigator.share) navigator.share({ title: 'Musify', text: 'Musik-App zum Mitmachen', url }); else navigator.clipboard.writeText(url); } catch (e) { try { navigator.clipboard.writeText(url); } catch (x) {} } });
  });
  window.__band = { players, addPlayer, handle };
  // ---- Satellit
  let sat = null;
  function openSat(prefill) {
    if (sat) return; if (!document.getElementById('sat-css')) { const cs = document.createElement('style'); cs.id = 'sat-css'; cs.textContent = '.sat{position:fixed;inset:0;z-index:100000;overflow:auto;color:#fff;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:radial-gradient(1000px 600px at 15% -10%,#3b1d7a 0%,transparent 60%),radial-gradient(800px 500px at 100% 100%,#0b4a6e 0%,transparent 55%),#0a0d1a;padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));-webkit-tap-highlight-color:transparent}\n.sat *{box-sizing:border-box}.sat button,.sat select,.sat input,.sat textarea{font-family:inherit}\n.sat-wrap{max-width:760px;margin:0 auto}.sat-head{display:flex;justify-content:space-between;align-items:center;margin-bottom:12px}\n.sat-logo{font-weight:800;font-size:1.2rem;background:linear-gradient(90deg,#18d4ff,#a78bfa,#ff6ec7);-webkit-background-clip:text;background-clip:text;color:transparent;letter-spacing:.6px}\n.sat-x{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:12px;padding:8px 14px;font-size:.85rem}\n.sat-card{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:14px;margin-bottom:12px}\n.sat-card h3{margin:0 0 8px;font-size:1rem}.sat-small{font-size:.78rem;color:#aab2d6;line-height:1.4}\n.sat-in{width:100%;padding:14px;border-radius:14px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff;font-size:1rem}\n.sat-code{font-size:1.7rem;letter-spacing:7px;text-align:center;text-transform:uppercase;font-weight:700}\n.sat-go{width:100%;padding:15px;border-radius:14px;border:0;font-weight:800;font-size:1.05rem;color:#08101c;background:linear-gradient(90deg,#18d4ff,#7cf5b0);margin-top:10px}\n.sat-ghost{padding:12px 14px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(255,255,255,.06);color:#fff;margin-top:8px}\n.sat-status{display:flex;align-items:center;gap:8px;font-size:.82rem;color:#c9d1ff}.sat-dot{width:10px;height:10px;border-radius:50%;background:#3ddc84;box-shadow:0 0 10px #3ddc84;flex:none}.sat-dot.off{background:#ff4d6d;box-shadow:0 0 10px #ff4d6d}\n.sat-beat{width:14px;height:14px;border-radius:50%;background:#333a50;margin-left:auto;flex:none;transition:transform .08s,background .08s}.sat-beat.on{background:#18d4ff;transform:scale(1.6);box-shadow:0 0 14px #18d4ff}\n.sat-roles{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:10px 0}\n.sat-role{padding:10px 2px;border-radius:16px;border:1px solid rgba(255,255,255,.14);background:rgba(255,255,255,.06);color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:.72rem}.sat-role b{font-size:1.6rem;font-weight:400;line-height:1.1}\n.sat-role.active{background:linear-gradient(160deg,rgba(124,92,255,.75),rgba(24,212,255,.5));border-color:#fff;box-shadow:0 0 18px rgba(124,92,255,.6)}\n.sat-key{--c:#18d4ff;position:relative;min-height:clamp(56px,11vh,104px);border-radius:16px;border:2px solid var(--c);background:linear-gradient(180deg,rgba(255,255,255,.14),rgba(255,255,255,.03));color:#fff;font-weight:700;font-size:.85rem;touch-action:none;user-select:none;-webkit-user-select:none;box-shadow:0 4px 0 rgba(0,0,0,.35);transition:transform .06s,box-shadow .06s,background .06s}\n.sat-key.on{transform:translateY(3px) scale(.97);background:linear-gradient(180deg,var(--c),rgba(255,255,255,.25));color:#08101c;box-shadow:0 0 24px var(--c)}\n.sat-key.good::after{content:\'\';position:absolute;inset:3px;border-radius:12px;border:2px solid #3ddc84;pointer-events:none}\n.sat-grid{display:grid;gap:8px;margin-bottom:8px}\n.sat-zone{height:100px;border-radius:18px;background:linear-gradient(90deg,#1d2236,#7c5cff 60%,#ff6ec7);touch-action:none;position:relative;border:1px solid rgba(255,255,255,.2);overflow:hidden}\n.sat-chip{flex:1;min-width:46px;padding:12px 4px;border-radius:14px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.07);color:#fff;transition:transform .08s,background .08s}.sat-chip:active{background:rgba(255,255,255,.28);transform:scale(.94)}\n.sat-lbl{font-size:.72rem;color:#aab2d6;margin:12px 0 5px;letter-spacing:.5px;text-transform:uppercase}\n.sat-sp{display:none;padding:10px;border-radius:14px;font-weight:700;margin-bottom:12px;text-align:center;background:rgba(255,255,255,.08)}.sat-sp.me{background:linear-gradient(90deg,#ffd54a,#ff7a45);color:#111;animation:satp 1s infinite}\n@keyframes satp{0%,100%{transform:scale(1)}50%{transform:scale(1.025)}}\n.sat-meter{height:14px;border-radius:8px;background:rgba(255,255,255,.1);overflow:hidden}.sat-meter>div{height:100%;width:0;background:linear-gradient(90deg,#18d4ff,#7c5cff,#ff4d6d);transition:width .3s;box-shadow:0 0 12px #7c5cff}\n.sat-lb{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.sat-lb span{padding:5px 10px;border-radius:12px;background:rgba(255,255,255,.08);font-size:.78rem}.sat-lb span.me{background:rgba(124,92,255,.55)}\n.sat-combo{font-size:1.1rem;font-weight:800;text-align:center;min-height:1.5em;margin:2px 0 8px;color:#ffd54a}\n.sat-sel{flex:1;min-width:120px;padding:12px;border-radius:12px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.35);color:#fff}\n.sat-row{display:flex;gap:8px;flex-wrap:wrap}.sat-sw{display:flex;gap:10px;align-items:center;font-size:.8rem;color:#c9d1ff}\n@media (orientation:landscape) and (max-height:520px){.sat-key{min-height:clamp(44px,17vh,90px)}.sat-role{flex-direction:row;justify-content:center;gap:6px}}\n'; document.head.appendChild(cs); }
    const o = document.createElement('div'); sat = o; o.className = 'sat';
    o.innerHTML = '<div class="sat-wrap"><div class="sat-head"><span class="sat-logo">♪ MUSIFY BAND</span><button id="sa-x" class="sat-x">✕ Schließen</button></div>'
      + '<div id="sa-conn"><div class="sat-card"><h3>👋 Spiel in der Band mit!</h3><div class="sat-small">Dein Handy wird ein Instrument. Der Ton kommt vom Gerät des Gastgebers.</div><div class="sat-lbl">Dein Name</div><input id="sa-name" class="sat-in" maxlength="14" value="' + esc(lsGet('musify-sname') || 'Freund') + '"></div>'
      + '<div class="sat-card"><h3>🌐 Mit Raumcode</h3><input id="sa-code" class="sat-in sat-code" maxlength="6" placeholder="CODE" value="' + esc(prefill || '') + '" autocapitalize="characters" autocomplete="off"><button id="sa-go" class="sat-go">Beitreten ▶</button></div>'
      + '<div class="sat-card"><h3>📋 Ohne Dienst</h3><div class="sat-small">Code vom Gastgeber hier einfügen, dann deinen Antwort-Code zurückschicken.</div><textarea id="sa-off" class="sat-in" rows="3" style="font-size:.7rem;margin-top:6px;" placeholder="Code einfügen"></textarea><button id="sa-ans" class="sat-ghost">Antwort-Code erzeugen</button><div id="sa-ansbox" style="margin-top:6px;"></div></div><div id="sa-msg" class="sat-small" style="font-size:.9rem;"></div></div>'
      + '<div id="sa-play" style="display:none;"></div></div>';
    document.body.appendChild(o); const $s = id => o.querySelector('#' + id), msg = t => { $s('sa-msg').innerHTML = t; };
    $s('sa-x').className = 'sat-x'; $s('sa-x').addEventListener('click', () => { try { sat.link && sat.link.close(); } catch (e) {} o.remove(); sat = null; });
    $s('sa-go').addEventListener('click', async () => { if (!rtcOK()) { msg(noRtc()); return; } const cd = $s('sa-code').value.trim().toLowerCase(); if (cd.length < 4) { msg('Bitte den Raumcode eingeben.'); return; } lsSet('musify-sname', $s('sa-name').value); msg('⏳ Verbinde …'); try { await loadPeer(); } catch (e) { msg('❌ Der Vermittler-Dienst ist nicht erreichbar. Probiere „B) Ohne Dienst".'); return; }
      const pr = new Peer(undefined, { config: ICE }); pr.on('error', e => msg(e && e.type === 'browser-incompatible' ? noRtc() : '❌ Raum nicht gefunden oder Fehler (' + esc(e.type || '') + ').')); pr.on('open', () => { const cn = pr.connect('musify-' + cd, { reliable: true }); cn.on('open', () => session(wrapPeer(cn))); }); });
    $s('sa-ans').addEventListener('click', async () => { if (!rtcOK()) { msg(noRtc()); return; } lsSet('musify-sname', $s('sa-name').value); try { const pc = new RTCPeerConnection(ICE); pc.ondatachannel = e => { const dc = e.channel; dc.onopen = () => session(wrapDC(dc)); }; await pc.setRemoteDescription(dec($s('sa-off').value)); await pc.setLocalDescription(await pc.createAnswer()); msg('⏳ Antwort wird erstellt …'); await gathered(pc);
      $s('sa-ansbox').innerHTML = '<div>Diesen Code an den Host zurückschicken, dann warten:</div><textarea readonly rows="3" class="sat-in" style="font-size:.7rem;"></textarea><button class="sat-ghost" id="sa-cp">📋 Kopieren</button>'; const ta = $s('sa-ansbox').querySelector('textarea'); ta.value = enc(pc.localDescription); $s('sa-cp').addEventListener('click', () => { ta.select(); try { navigator.clipboard.writeText(ta.value); } catch (e) {} }); msg('Warte, bis der Host „Verbinden" tippt …'); } catch (e) { msg('❌ Der Code ist ungültig.'); } });
    function session(link) {
      sat.link = link; $s('sa-conn').style.display = 'none'; const pl = $s('sa-play'); pl.style.display = 'block'; let role = lsGet('musify-srole') || 'lead', ct = [0, 2, 4], ph = 0, phT = now(), bpm = 120, playing = 0; const name = $s('sa-name').value || 'Freund';
      let myId = null, lastG = { g: 0, cb: 0 }, scl = { r: 261.63, n: [0, 2, 4, 5, 7, 9, 11] }, spId = null; const send = m => { if (m.t === 'on' || m.t === 'drum') { m.g = lastG.g; m.cb = lastG.cb; } link.send(m); }, hello = () => send({ t: 'hello', name, role });
      pl.innerHTML = '<div class="sat-card" style="padding:10px 14px;"><div class="sat-status"><span class="sat-dot" id="sa-dot"></span><span id="sa-st">Verbunden</span><span class="sat-beat" id="sa-pulse"></span></div></div><div class="sat-roles" id="sa-roles"></div><div id="sa-combo" class="sat-combo">Tippe im Takt für Combos!</div><div id="sa-sp" class="sat-sp"></div>'
        + '<div class="sat-card"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="font-size:.9rem;">🔥 Band-Groove</b><b id="sa-lv" style="font-size:.85rem;">Level 0</b></div><div class="sat-meter"><div id="sa-mt"></div></div><div class="sat-lb" id="sa-lb"></div></div>'
        + '<div class="sat-card"><div id="sa-pad" style="touch-action:none;user-select:none;-webkit-user-select:none;"></div></div>'
        + '<div class="sat-card"><label class="sat-sw"><input type="checkbox" id="sa-loc"> 🔈 Eigener Klang auf meinem Handy (damit sich jeder Tipp sofort anfühlt)</label></div>';
      const pad = pl.querySelector('#sa-pad'), rl = pl.querySelector('#sa-roles'), stl = pl.querySelector('#sa-st');
      let combo = 0, bestC = 0; const hit = () => { if (!playing) return; const bt = (ph + (now() - phT) / 1000 / (60 / bpm)) % 1, dist = Math.min(bt % 0.5, 0.5 - bt % 0.5); const okb = dist < 0.14; if (okb) combo++; else combo = 0; lastG = { g: okb ? 1 : 0, cb: combo }; bestC = Math.max(bestC, combo); const cb = pl.querySelector('#sa-combo'); if (cb) cb.textContent = combo >= 2 ? '🔥 Combo x' + combo + (bestC > combo ? '  ·  Rekord ' + bestC : '') : (bestC ? 'Rekord: ' + bestC : 'Tippe im Takt für Combos!'); };
      const btn = (txt, col, on, off, bend) => { const b = document.createElement('button'); b.className = 'sat-key'; b.textContent = txt; b.style.setProperty('--c', col); let down = false, y0 = 0; b.addEventListener('pointerdown', e => { e.preventDefault(); down = true; y0 = e.clientY; try { b.setPointerCapture(e.pointerId); } catch (x) {} b.classList.add('on'); if (navigator.vibrate) try { navigator.vibrate(8); } catch (x) {} hit(); on(e.pointerId); }); if (bend) b.addEventListener('pointermove', e => { if (!down) return; const dy = y0 - e.clientY; bend(e.pointerId, Math.abs(dy) < 10 ? 0 : Math.max(-200, Math.min(200, dy * 3))); }); const up = e => { if (!down) return; down = false; b.classList.remove('on'); off && off(e.pointerId); }; b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); return b; };
      let ac = null; const locOn = () => pl.querySelector('#sa-loc').checked, ensureAc = () => { try { if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac.state !== 'running') ac.resume(); } catch (e) {} return ac; }, vo = new Map();
      pl.querySelector('#sa-loc').checked = lsGet('musify-sloc') === '1'; pl.querySelector('#sa-loc').addEventListener('change', e => { lsSet('musify-sloc', e.target.checked ? '1' : '0'); if (e.target.checked) ensureAc(); });
      const fq = (d, oct) => { const dd = ((d % 7) + 7) % 7; let best = d; for (let k = 0; k <= 3; k++) for (const sg of [0, 1, -1]) { const c = d + k * sg; if (ct.includes(((c % 7) + 7) % 7)) { best = c; k = 9; break; } } void dd; return scl.r * Math.pow(2, (scl.n[((best % 7) + 7) % 7] + 12 * Math.floor(best / 7) + 12 * oct) / 12); };
      const lOn = (pid, d, kind) => { if (!locOn() || !ensureAc()) return; const o = ac.createOscillator(), g = ac.createGain(); o.type = kind === 'bass' ? 'sawtooth' : 'triangle'; o.frequency.value = fq(d, kind === 'bass' ? -1 : 1); g.gain.setValueAtTime(0.0001, ac.currentTime); g.gain.linearRampToValueAtTime(kind === 'bass' ? 0.12 : 0.1, ac.currentTime + 0.02); o.connect(g); g.connect(ac.destination); o.start(); vo.set(pid, { o, g }); };
      const lOff = pid => { const v = vo.get(pid); if (!v) return; vo.delete(pid); const t = ac.currentTime; v.g.gain.cancelScheduledValues(t); v.g.gain.setTargetAtTime(0.0001, t, 0.06); try { v.o.stop(t + 0.4); } catch (e) {} };
      const lDrum = d => { if (!locOn() || !ensureAc()) return; const t = ac.currentTime, g = ac.createGain(); g.connect(ac.destination);
        if (d === 0 || d === 5) { const o = ac.createOscillator(); o.frequency.setValueAtTime(d === 0 ? 150 : 200, t); o.frequency.exponentialRampToValueAtTime(d === 0 ? 45 : 90, t + 0.15); g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.25); o.connect(g); o.start(t); o.stop(t + 0.3); }
        else { const nb = ac.createBuffer(1, ac.sampleRate * 0.3, ac.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1; const sr = ac.createBufferSource(), f = ac.createBiquadFilter(); sr.buffer = nb; f.type = d === 2 || d === 4 || d === 7 ? 'highpass' : 'bandpass'; f.frequency.value = d === 2 || d === 4 || d === 7 ? 7000 : 1800; g.gain.setValueAtTime(d === 1 || d === 3 || d === 6 ? 0.25 : 0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + (d === 4 || d === 6 ? 0.3 : 0.1)); sr.connect(f); f.connect(g); sr.start(t); sr.stop(t + 0.3); } };
      const NAMES = ['C', 'D', 'E', 'F', 'G', 'A', 'B'];
      function build() { pad.innerHTML = ''; send({ t: 'hello', name, role }); rl.querySelectorAll('button').forEach(b => b.classList.toggle('active', b.dataset.r === role));
        const grid = (n, cols) => { const g = document.createElement('div'); g.className = 'sat-grid'; g.style.gridTemplateColumns = 'repeat(' + cols + ',1fr)'; pad.appendChild(g); return g; };
        if (role === 'lead') { const cf = document.createElement('div'); cf.className = 'sat-row'; cf.style.marginBottom = '8px'; const sp = document.createElement('select'), sm = document.createElement('select'); [sp, sm].forEach(x => { x.className = 'sat-sel'; }); (lsGet('musify-sprelist') || 'Synth,Orgel,Streicher,Flöte,Chor,Pluck,E-Piano,Pfeife,Kratzig,Glocke').split(',').forEach(n => { const o = document.createElement('option'); o.value = n; o.textContent = '🎼 ' + n; sp.appendChild(o); }); [['n', 'Normal'], ['arp', 'Arpeggio'], ['arp2', 'Arpeggio ↕'], ['strum', 'Akkord'], ['echo', 'Echo'], ['oct', 'Oktav-Doppel'], ['harm', 'Terz-Harmonie']].forEach(([v, t]) => { const o = document.createElement('option'); o.value = v; o.textContent = '🎛 ' + t; sm.appendChild(o); }); sp.value = lsGet('musify-spre') || 'Synth'; sm.value = lsGet('musify-smode') || 'n'; const upd = () => { lsSet('musify-spre', sp.value); lsSet('musify-smode', sm.value); send({ t: 'cfg', pre: sp.value, mode: sm.value }); }; sp.addEventListener('change', upd); sm.addEventListener('change', upd); cf.appendChild(sp); cf.appendChild(sm); pad.appendChild(cf); upd(); const hint = document.createElement('div'); hint.className = 'sat-small'; hint.style.marginBottom = '8px'; hint.textContent = '💡 Tipp: Finger auf der Taste nach oben oder unten ziehen biegt den Ton.'; pad.appendChild(hint); }
        if (role === 'lead' || role === 'bass') { const rows = role === 'lead' ? [['mittel', 7], ['tief', 0]] : [['Bass', 0]]; rows.forEach(([lb, base]) => { const lab = document.createElement('div'); lab.className = 'sat-lbl'; lab.style.margin = '4px 0'; lab.textContent = lb === 'Bass' ? 'Bass-Töne' : 'Melodie ' + lb; pad.appendChild(lab); const g = grid(0, 7); g.style.gridTemplateColumns = 'repeat(7,minmax(0,1fr))'; for (let i = 0; i < 7; i++) { const d = base + i, b = btn(String.fromCharCode(0x2022) + (i + 1), role === 'lead' ? '#18d4ff' : '#ff7a45', pid2 => { send({ t: 'on', i: pid2 % 100, k: role, d }); lOn(pid2, d, role); }, pid2 => { send({ t: 'off', i: pid2 % 100 }); lOff(pid2); }, (pid2, c) => send({ t: 'bend', i: pid2 % 100, c })); b.dataset.deg = i; b.textContent = String(i + 1); b.style.fontSize = '1.1rem'; g.appendChild(b); } }); }
        else if (role === 'drum') { const g = grid(0, 4); ['🥁 Kick', '🪘 Snare', '🎩 Hi-Hat', '👏 Clap', '🔔 Offen', '🪇 Tom', '💥 Crash', '🥁 Wirbel'].forEach((t, d) => { const b = btn(t, ['#ffd54a', '#ff9f43', '#7cf5b0', '#ff6ec7', '#18d4ff', '#a78bfa', '#ff4d6d', '#ffd54a'][d], () => { send({ t: 'drum', d }); lDrum(d); }); b.style.minHeight = 'clamp(70px,15vh,120px)'; b.style.fontSize = '1rem'; g.appendChild(b); }); }
        else if (role === 'dj') { const mk = (lb, k) => { const w = document.createElement('div'); w.style.cssText = 'margin-bottom:10px;'; w.innerHTML = '<div class="sat-lbl" style="margin-top:0">' + lb + '</div>'; const z = document.createElement('div'); z.className = 'sat-zone'; const dot = document.createElement('div'); dot.style.cssText = 'position:absolute;top:0;bottom:0;width:6px;background:#fff;left:0;display:none;box-shadow:0 0 14px #fff;'; z.appendChild(dot); let last = 0, act = false; const mv = e => { const r = z.getBoundingClientRect(), v = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)); dot.style.left = (v * 100) + '%'; if (now() - last > 60) { last = now(); send({ t: 'dj', k, v }); } };
          z.addEventListener('pointerdown', e => { e.preventDefault(); act = true; try { z.setPointerCapture(e.pointerId); } catch (x) {} dot.style.display = 'block'; mv(e); }); z.addEventListener('pointermove', e => { if (act) mv(e); }); const end = () => { if (!act) return; act = false; dot.style.display = 'none'; send({ t: 'dj', k, v: null }); }; z.addEventListener('pointerup', end); z.addEventListener('pointercancel', end); w.appendChild(z); pad.appendChild(w); };
          mk('🎚 Filter (wischen: links dumpf, rechts hell)', 'cut'); mk('🔊 Echo / Hall (wischen: mehr Echo)', 'echo'); const g = grid(0, 3); [['🚀 Riser', 'riser'], ['💥 Crash', 'crash'], ['⬇ Drop', 'drop']].forEach(([t, k]) => { const b = btn(t, '#ff4d6d', () => send({ t: 'dj', k })); g.appendChild(b); }); }
        const rl0 = document.createElement('div'); rl0.className = 'sat-lbl'; rl0.textContent = 'Reaktionen'; pad.appendChild(rl0); const rx = document.createElement('div'); rx.className = 'sat-row'; rx.style.flexWrap = 'nowrap'; ['🔥', '👏', '❤️', '🎉', '🤘', '😎'].forEach(e => { const b = document.createElement('button'); b.className = 'sat-chip'; b.textContent = e; b.style.fontSize = '1.4rem'; b.addEventListener('click', () => { send({ t: 'react', e }); if (navigator.vibrate) try { navigator.vibrate(10); } catch (x) {} }); rx.appendChild(b); }); pad.appendChild(rx);
        const wi = document.createElement('div'); wi.className = 'sat-row'; [['fast', '🐇 schneller'], ['slow', '🐢 langsamer'], ['beat', '🎲 neuer Beat'], ['quiet', '🔉 leiser'], ['loud', '🔊 lauter']].forEach(([w, t]) => { const b = document.createElement('button'); b.className = 'sat-chip'; b.textContent = t; b.style.cssText = 'min-width:90px;font-size:.8rem;'; b.addEventListener('click', () => { send({ t: 'wish', w }); b.textContent = '✔ gesendet'; setTimeout(() => { b.textContent = t; }, 1200); }); wi.appendChild(b); }); const wl = document.createElement('div'); wl.className = 'sat-lbl'; wl.textContent = 'Wünsche an den Gastgeber'; pad.appendChild(wl); pad.appendChild(wi);
        mark(); }
      function mark() { pad.querySelectorAll('[data-deg]').forEach(b => { b.classList.toggle('good', ct.includes(+b.dataset.deg % 7)); }); }
      Object.keys(ROLES).forEach(r => { const b = document.createElement('button'); b.className = 'sat-role'; const [ic, ...tx] = ROLES[r].split(' '); b.innerHTML = '<b>' + ic + '</b><span>' + tx.join(' ') + '</span>'; b.dataset.r = r; b.addEventListener('click', () => { role = r; lsSet('musify-srole', r); build(); }); rl.appendChild(b); });
      link.onmessage = m => { if (m.t === 'welcome') myId = m.id; else if (m.t === 'st') { if (m.n && m.r) scl = { r: m.r, n: m.n }; spId = m.sp; const lv = pl.querySelector('#sa-lv'); if (lv) { lv.textContent = 'Level ' + (m.lv || 0) + (m.lv >= 4 ? ' 🔥 HYPE' : ''); pl.querySelector('#sa-mt').style.width = Math.min(100, m.mt || 0) + '%'; const lbE = pl.querySelector('#sa-lb'); lbE.innerHTML = ''; (m.lb || []).forEach((q, i) => { const sp2 = document.createElement('span'); sp2.textContent = ['🥇', '🥈', '🥉', '4.'][i] + ' ' + q[0] + ' · ' + q[1]; if (q[0] === name) sp2.className = 'me'; lbE.appendChild(sp2); }); const sp = pl.querySelector('#sa-sp'); const me = m.sp != null && myId != null && m.sp === myId; sp.className = 'sat-sp' + (me ? ' me' : ''); if (m.sp != null) { sp.style.display = 'block'; sp.textContent = me ? '🌟 DU BIST DRAN! Solo für 8 Takte: lauter und doppelte Punkte' : '🌟 Ein Mitspieler hat Solo. Hör zu und spiel leise mit.'; } else sp.style.display = 'none'; }
        ct = m.ct || ct; bpm = m.bpm || bpm; ph = m.ph || 0; phT = now(); playing = m.p; stl.textContent = 'Verbunden · ' + bpm + ' BPM · ' + (playing ? '▶ Song läuft' : '⏸ Gastgeber hat noch nicht gestartet'); pl.querySelector('#sa-dot').className = 'sat-dot'; mark(); } else if (m.t === 'full') { stl.textContent = 'Die Band ist voll (max. 4 Satelliten).'; pl.querySelector('#sa-dot').className = 'sat-dot off'; } };
      link.onclose = () => { stl.textContent = 'Verbindung getrennt. Schließe und tritt neu bei.'; pl.querySelector('#sa-dot').className = 'sat-dot off'; };
      (function pulse() { if (!sat) return; const bt = (ph + (now() - phT) / 1000 / (60 / bpm)) % 1; pl.querySelector('#sa-pulse').classList.toggle('on', !!playing && bt < 0.18); requestAnimationFrame(pulse); })();
      build();
    }
  }
  document.getElementById('bd-join').addEventListener('click', () => openSat(''));
  const mh = /#band=([a-z0-9]{4,8})/i.exec(location.hash); if (mh) setTimeout(() => openSat(mh[1]), 400);
})();




/* ---------- v105: Natürliche Stimme (Gerätestimme, spricht im Takt) ---------- */
(function talkCard() {
  const ss = window.speechSynthesis, card = document.createElement('div'); card.className = 'card'; card.id = 'c-talk'; card.style.padding = '10px';
  const SEL = 'width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);';
  card.innerHTML = `<div class="label"><span>🗣 Natürliche Stimme (Tablet-Stimme, im Takt)</span></div>
  <div style="font-size:.74rem;color:var(--muted);margin-bottom:6px;line-height:1.45;">Diese Stimme kommt aus deinem Tablet (z. B. Google-Stimmen) und klingt viel menschlicher als die Computerstimme. Sie spricht oder rappt jede Zeile <b>im Takt</b> zum Song. Hinweis: Sie hört man nur live, sie ist <b>nicht</b> in der WAV/MP3-Datei.</div>
  <textarea id="tk-txt" rows="4" maxlength="500" placeholder="Eine Zeile pro Takt-Paar, z. B.:&#10;Heute Nacht tanzen wir&#10;Die Sterne leuchten für uns&#10;Wir gehen nie mehr nach Haus" style="width:100%;padding:10px;border-radius:10px;border:1px solid #333a50;background:var(--panel2);color:var(--text);font-size:.95rem;user-select:text;"></textarea>
  <div style="display:flex;gap:6px;margin-top:6px;"><button id="tk-auto" class="oct-btn" style="flex:1;">✍️ Autotext Deutsch</button><button id="tk-auto-en" class="oct-btn" style="flex:1;">✍️ Auto text English</button><button id="tk-copy" class="oct-btn" style="flex:1;">⬇ Text von der Gesangskarte</button></div>
  <div class="mixgrid" style="margin-top:8px;"><label>🎭 Stil</label><select id="tk-style" style="${SEL}"><option value="rap">🎤 Rap (schnell, im Takt)</option><option value="spoken">📖 Sprechgesang (ruhig)</option><option value="chant">🎵 Melodisch (Tonhöhe folgt den Akkorden)</option></select>
  <label>🌍 Sprache</label><select id="tk-lang" style="${SEL}"><option value="auto">Automatisch</option><option value="de">Deutsch</option><option value="en">Englisch</option></select>
  <label>🧑 Stimme</label><select id="tk-voice" style="${SEL}"></select>
  <label>🔊 Lautstärke <b id="tk-vv">100</b></label><input type="range" id="tk-vol" min="20" max="100" value="100"></div>
  <div style="display:flex;gap:6px;margin-top:8px;"><button id="tk-test" class="oct-btn" style="flex:1;">🔊 Stimme testen</button><button id="tk-next" class="oct-btn" style="flex:1;">🎲 Andere Stimme</button></div>
  <button id="tk-go" class="sunset-btn" style="width:100%;margin-top:8px;">▶ Song starten &amp; im Takt sprechen</button>
  <button id="tk-off" class="oct-btn" style="width:100%;margin-top:6px;">⏹ Sprecher aus</button>
  <div id="tk-msg" style="font-size:.8rem;margin-top:8px;line-height:1.4;"></div>`;
  const anchor = document.getElementById('c-sing') || document.getElementById('c-sliders'); anchor.parentNode.insertBefore(card, anchor);
  const $t = id => document.getElementById(id), msg = t => { $t('tk-msg').textContent = t; };
  if (!ss) { msg('Dieses Gerät hat keine Sprachausgabe im Browser.'); return; }
  let vs = []; const T = { on: false, idx: 0, nextBar: 0, sched: -1, lastNb: 0, d1: {}, lines: [] };
  const guessLang = txt => { const en = (txt.toLowerCase().match(/\b(the|and|you|we|night|love|dance|all|under|my|your|stars|is|are|to)\b/g) || []).length, de = (txt.toLowerCase().match(/\b(der|die|das|und|wir|ich|du|nicht|heute|nacht|mit|für|ist|sind|zu)\b|[äöüß]/g) || []).length; return en > de ? 'en' : 'de'; };
  const curLang = () => { const l = $t('tk-lang').value; return l === 'auto' ? guessLang($t('tk-txt').value || (document.getElementById('sing-txt') || {}).value || '') : l; };
  const fillVoices = () => {
    vs = ss.getVoices() || []; const l = curLang(), keep = $t('tk-voice').value; const list = vs.map((v, i) => ({ v, i })).filter(x => x.v.lang && x.v.lang.toLowerCase().startsWith(l));
    list.sort((a, b) => (b.v.name.includes('Google') ? 2 : 0) + (b.v.localService ? 0 : 1) - ((a.v.name.includes('Google') ? 2 : 0) + (a.v.localService ? 0 : 1)));
    $t('tk-voice').innerHTML = list.length ? list.map((x, n) => '<option value="' + x.i + '">' + (n + 1) + '. ' + x.v.name + ' (' + x.v.lang + (x.v.localService ? ', offline' : ', online') + ')</option>').join('') : '<option value="-1">Keine passende Stimme gefunden (Standardstimme)</option>';
    if (keep && [...$t('tk-voice').options].some(o => o.value === keep)) $t('tk-voice').value = keep;
  };
  fillVoices(); ss.addEventListener && ss.addEventListener('voiceschanged', fillVoices); setTimeout(fillVoices, 800); setTimeout(fillVoices, 2500);
  $t('tk-lang').addEventListener('change', fillVoices); $t('tk-txt').addEventListener('change', () => { if ($t('tk-lang').value === 'auto') fillVoices(); });
  $t('tk-vol').addEventListener('input', () => { $t('tk-vv').textContent = $t('tk-vol').value; });
  const mkU = (text, rate, pitch) => { const u = new SpeechSynthesisUtterance(text), i = +$t('tk-voice').value; if (i >= 0 && vs[i]) { u.voice = vs[i]; u.lang = vs[i].lang; } else u.lang = curLang() === 'en' ? 'en-US' : 'de-DE'; u.rate = rate; u.pitch = pitch; u.volume = +$t('tk-vol').value / 100; return u; };
  const parse = () => {
    const raw = ($t('tk-txt').value.trim() || (document.getElementById('sing-txt') || {}).value || '').trim(), out = [];
    raw.split(/\n+/).forEach(l => { l.split(/(?<=[.!?;])\s+/).forEach(s => { s = s.replace(/[“”"„]/g, '').trim(); if (!s) return; const w = s.split(/\s+/); for (let i = 0; i < w.length; i += 9) { const part = w.slice(i, i + 9).join(' '); if (part.length > 1) out.push({ text: part, words: Math.min(9, w.length - i) }); } }); });
    out.forEach(o => { o.bars = o.words <= 5 ? 1 : 2; }); return out;
  };
  const speakLine = (ln, nb) => {
    const Tb = 240 / st.bpm, style = $t('tk-style').value, target = ln.bars * Tb * 0.9, est1 = T.d1[ln.text] || (ln.words * 0.4 + 0.3);
    let rate = est1 / target; rate = style === 'spoken' ? Math.max(0.65, Math.min(1.0, rate)) : Math.max(0.7, Math.min(2.0, rate));
    let pitch = style === 'chant' ? 0.85 + 0.07 * (typeof chordAt === 'function' ? (((chordAt(nb) % 7) + 7) % 7) : 0) : style === 'spoken' ? 0.92 : 1;
    try { ss.cancel(); } catch (e) {} const u = mkU(ln.text, rate, pitch); let t0 = 0; u.onstart = () => { t0 = performance.now(); }; u.onend = () => { if (t0) T.d1[ln.text] = (performance.now() - t0) / 1000 * rate; };
    try { ss.speak(u); } catch (e) {} T.nextBar = nb + ln.bars; T.idx++;
    msg('🗣 „' + ln.text + '“ (' + ln.bars + ' Takt' + (ln.bars > 1 ? 'e' : '') + ')');
  };
  const tick = () => {
    if (!T.on) return;
    if (!st.playing || typeof ctx === 'undefined' || !ctx) { T.idx = 0; T.nextBar = 0; T.sched = -1; T.lastNb = 0; try { if (ss.speaking) ss.cancel(); } catch (e) {} return; }
    const Tb = 240 / st.bpm, pos = (ctx.currentTime - songT0) / Tb, nb = Math.floor(pos) + 1, toB = (nb - pos) * Tb;
    if (nb < T.lastNb - 1) { T.idx = 0; T.nextBar = 0; T.sched = -1; } T.lastNb = nb;
    if (toB < 0.3 && T.sched !== nb && nb >= T.nextBar) {
      T.sched = nb; const k = (typeof sectionAt === 'function' ? sectionAt(nb).kind : 'verse'); if (k !== 'verse' && k !== 'chorus') return;
      if (!T.lines.length) T.lines = parse(); if (!T.lines.length) return; const ln = T.lines[T.idx % T.lines.length];
      setTimeout(() => { if (T.on && st.playing) speakLine(ln, nb); }, Math.max(0, (toB - 0.12) * 1000));
    }
  };
  setInterval(tick, 60);
  $t('tk-test').addEventListener('click', () => { try { ss.cancel(); ss.speak(mkU(curLang() === 'en' ? 'Hello, this is how this voice sounds.' : 'Hallo, so klingt diese Stimme.', 1, 1)); msg('🔊 Teste die Stimme …'); } catch (e) { msg('Das Sprechen hat nicht geklappt.'); } });
  $t('tk-next').addEventListener('click', () => { const o = $t('tk-voice').options; if (!o.length) return; $t('tk-voice').selectedIndex = ($t('tk-voice').selectedIndex + 1) % o.length; $t('tk-test').click(); });
  const tkAuto = en => { const b = document.getElementById(en ? 'sing-auto-en' : 'sing-auto'); if (b) { $t('tk-lang').value = en ? 'en' : 'de'; b.click(); $t('tk-txt').value = document.getElementById('sing-txt').value; T.lines = []; T.d1 = {}; fillVoices(); msg('✍️ Neuer Text steht oben. Tippe auf „Song starten“.'); } }; $t('tk-auto').addEventListener('click', () => tkAuto(false)); $t('tk-auto-en').addEventListener('click', () => tkAuto(true));
  $t('tk-copy').addEventListener('click', () => { const s = document.getElementById('sing-txt'); if (s && s.value.trim()) { $t('tk-txt').value = s.value; T.lines = []; msg('Text übernommen.'); } else msg('Auf der Gesangskarte steht noch kein Text.'); });
  $t('tk-txt').addEventListener('input', () => { T.lines = []; });
  $t('tk-go').addEventListener('click', () => {
    if (!parse().length) { msg('Schreibe zuerst einen Text oder tippe auf Autotext.'); return; }
    T.lines = []; T.idx = 0; T.nextBar = 0; T.sched = -1; T.on = true; try { ss.speak(new SpeechSynthesisUtterance('')); } catch (e) {}
    if (!st.playing) document.getElementById('btn-play').click(); msg('🗣 Sprecher ist an. Die Stimme setzt in Strophe und Refrain im Takt ein (das Intro bleibt instrumental).');
  });
  $t('tk-off').addEventListener('click', () => { T.on = false; try { ss.cancel(); } catch (e) {} msg('Sprecher ist aus.'); });
  window.__talk = { T, parse, speakLine, fillVoices };
})();
/* ---------- v108: Remix-Labor (eigene Audiodateien zerlegen und neu zusammensetzen) ---------- */
(function remixLab() {
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-remix'; card.style.padding = '10px';
  const SEL = 'width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);';
  card.innerHTML = `<div class="label"><span>🎛 Remix-Labor (eigene Audiodatei)</span></div>
  <div style="font-size:.72rem;color:var(--muted);margin-bottom:6px;line-height:1.45;">Lade eine Audiodatei hoch (MP3, WAV, M4A). Die App findet den Takt, schneidet sie in Schläge und setzt sie neu zusammen: andere Reihenfolge, Stotter-Effekte, rückwärts, Pausen. <b>Bitte nur Dateien nehmen, an denen du die Rechte hast</b> (selbst gemacht, lizenzfrei, CC0). Ein fremdes, geschütztes Lied wird durch Zerschneiden <b>nicht</b> frei von Rechten: Es bleibt rechtlich eine Bearbeitung davon.</div>
  <label class="oct-btn" style="display:block;text-align:center;padding:12px;cursor:pointer;">📂 Audiodatei wählen<input type="file" id="rx-file" accept="audio/*,.mp3,.wav,.m4a,.ogg,.flac" style="display:none"></label>
  <div id="rx-info" style="font-size:.78rem;margin:8px 0;line-height:1.4;color:var(--muted);">Noch keine Datei.</div>
  <div class="mixgrid"><label>⏱ Tempo (BPM)</label><div style="display:flex;gap:6px;"><input type="number" id="rx-bpm" min="60" max="190" step="0.1" value="120" style="flex:1;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);"><button id="rx-half" class="oct-btn" style="padding:8px 12px;">÷2</button><button id="rx-dbl" class="oct-btn" style="padding:8px 12px;">×2</button></div>
  <label>🥁 Taktbeginn</label><select id="rx-shift" style="${SEL}"><option value="0">auf dem 1. erkannten Schlag</option><option value="1">1 Schlag später</option><option value="2">2 Schläge später</option><option value="3">3 Schläge später</option></select>
  <label>🔪 Zerhackt <b id="rx-iv">55</b>%</label><input type="range" id="rx-int" min="0" max="100" value="55">
  <label>🔊 Lautstärke <b id="rx-vv">85</b></label><input type="range" id="rx-vol" min="10" max="100" value="85"></div>
  <div style="display:flex;gap:6px;margin-top:8px;"><button id="rx-mix" class="oct-btn" style="flex:1;">🔀 Neu mischen</button><button id="rx-solo" class="oct-btn" style="flex:1;">🎧 Nur Remix hören</button></div>
  <button id="rx-song" class="sunset-btn" style="width:100%;margin-top:8px;">▶ Remix zusammen mit der Begleitung</button>
  <div style="display:flex;gap:6px;margin-top:6px;"><button id="rx-stop" class="oct-btn" style="flex:1;">⏹ Remix aus</button><button id="rx-wav" class="oct-btn" style="flex:1;">💾 Remix als WAV (16 Takte)</button></div>
  <div id="rx-msg" style="font-size:.8rem;margin-top:8px;line-height:1.4;"></div>`;
  const anchor = document.getElementById('c-sing') || document.getElementById('c-sliders'); anchor.parentNode.insertBefore(card, anchor);
  const $r = id => document.getElementById(id), msg = t => { $r('rx-msg').textContent = t; };
  const R = { buf: null, rev: null, bpm: 120, t0base: 0, shift: 0, barE: [], pool: [], seed: 1, live: false, solo: null, nextBar: 0, lastT0: -1 };
  const mul = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // ---- Analyse: Tempo, erster Schlag, Energie je Takt ----
  function analyze(buf) {
    const sr = buf.sampleRate, ch0 = buf.getChannelData(0), ch1 = buf.numberOfChannels > 1 ? buf.getChannelData(1) : ch0, hop = 512, win = 1024, maxS = Math.min(buf.length, sr * 240), nF = Math.floor((maxS - win) / hop);
    const v = new Float32Array(nF);
    for (let i = 0; i < nF; i++) { let e = 0; const b = i * hop; for (let k = 0; k < win; k += 2) { const x = (ch0[b + k] + ch1[b + k]) * 0.5; e += x * x; } v[i] = Math.sqrt(e / (win / 2)); }
    const o = new Float32Array(nF); for (let i = 1; i < nF; i++) { let m = 0, c = 0; for (let k = Math.max(0, i - 8); k < i; k++) { m += v[k]; c++; } o[i] = Math.max(0, v[i] - m / Math.max(1, c)); }
    const fpS = sr / hop, at = f => { const i = Math.floor(f), fr = f - i; return i + 1 < nF && i >= 0 ? o[i] * (1 - fr) + o[i + 1] * fr : 0; };
    const ac = lag => { let s = 0; for (let i = 0; i + lag < nF; i++) s += o[i] * at(i + lag); return s; };
    let best = 0, bb = 110; for (let bp = 70; bp <= 175; bp += 0.5) { const lag = 60 / bp * fpS, w = Math.exp(-0.5 * Math.pow(Math.log2(bp / 110) / 0.5, 2)), sc = (ac(lag) + 0.5 * ac(lag * 2)) * w; if (sc > best) { best = sc; bb = bp; } }
    let rb = bb, rs = 0; for (let bp = bb - 0.7; bp <= bb + 0.7; bp += 0.05) { const sc = ac(60 / bp * fpS); if (sc > rs) { rs = sc; rb = bp; } }
    let P = 60 / rb * fpS; const seg = (a, z) => { let bf = a, bs = -1; for (let ph = a; ph < a + P; ph += 0.5) { let sm = 0; for (let f = ph; f < z; f += P) sm += at(f); if (sm > bs) { bs = sm; bf = ph; } } return bf; };
    if (nF > P * 24) { const F1 = seg(0, Math.floor(nF / 3)), F2 = seg(Math.floor(nF * 2 / 3), nF), N = Math.round((F2 - F1) / P); if (N > 8) { const P2 = (F2 - F1) / N; if (Math.abs(P2 / P - 1) < 0.02) { P = P2; rb = 60 * fpS / P; } } }
    let bph = 0, bs2 = -1; for (let ph = 0; ph < P; ph += 0.25) { let sm = 0; for (let f = ph; f < nF; f += P) sm += at(f); if (sm > bs2) { bs2 = sm; bph = ph; } }
    return { bpm: Math.round(rb * 100) / 100, t0: Math.max(0, bph / fpS) };
  }
  function prep() {
    const b = R.buf, beat = 60 / R.bpm, t0 = R.t0base + R.shift * beat, bars = Math.max(0, Math.floor((b.duration - t0) / (4 * beat) - 0.02)); R.t0 = t0; R.bars = bars; R.barE = [];
    const ch = b.getChannelData(0), sr = b.sampleRate; let mx = 0;
    for (let k = 0; k < bars; k++) { let e = 0, c = 0; const a = Math.floor((t0 + k * 4 * beat) * sr), z = Math.floor((t0 + (k + 1) * 4 * beat) * sr); for (let i = a; i < z && i < ch.length; i += 7) { e += ch[i] * ch[i]; c++; } const r = Math.sqrt(e / Math.max(1, c)); R.barE.push(r); mx = Math.max(mx, r); }
    R.pool = []; R.barE.forEach((e, k) => { if (e >= mx * 0.45) R.pool.push(k); }); if (!R.pool.length) for (let k = 0; k < bars; k++) R.pool.push(k);
  }
  // ---- Plan für einen Takt ----
  function planBar(barIdx, I) {
    if (!R.pool.length) return [];
    const ph = Math.floor(barIdx / 4), pos = barIdx % 4, pk = ph % 2 === 1 && mul(R.seed * 17 + ph)() < 0.6 ? ph - 1 : ph, rp = mul(R.seed * 31 + pk * 977), pick = () => R.pool[Math.floor(rp() * R.pool.length)];
    const A = pick(), B = pick(), C = pick(), rb = mul(R.seed * 131 + barIdx * 7 + 3), base = pos < 2 ? A : pos === 2 ? (rp() < 0.5 ? A : B) : C, ev = [];
    for (let q = 0; q < 4; q++) {
      let src = base * 16 + q * 4; const r = rb(), fill = pos === 3 && q === 3 && rb() < 0.25 + 0.6 * I;
      if (fill) { const s2 = base * 16 + 12; for (let j = 0; j < 4; j++) ev.push({ step: 12 + j, src: s2, len: 1, rev: false }); continue; }
      if (q > 0 && r < I * 0.3) { src = R.pool[Math.floor(rb() * R.pool.length)] * 16 + Math.floor(rb() * 4) * 4; ev.push({ step: q * 4, src, len: 4, rev: false }); }
      else if (r < I * 0.42) { const one = rb() < 0.3; if (one) for (let j = 0; j < 4; j++) ev.push({ step: q * 4 + j, src, len: 1, rev: false }); else { ev.push({ step: q * 4, src, len: 2, rev: false }); ev.push({ step: q * 4 + 2, src, len: 2, rev: false }); } }
      else if (r < I * 0.52) ev.push({ step: q * 4, src, len: 4, rev: true });
      else if (q > 0 && r < I * 0.6) { /* Pause */ }
      else ev.push({ step: q * 4, src, len: 4, rev: false });
    }
    return ev;
  }
  function playBar(c, dest, tBar, barIdx, appBpm, volMul, I) {
    const S16 = 60 / R.bpm / 4, rate = Math.max(0.8, Math.min(1.25, appBpm / R.bpm)), stepD = 60 / appBpm / 4, vol = +$r('rx-vol').value / 100 * 0.9 * volMul;
    planBar(barIdx, I).forEach(e => {
      const buf = e.rev ? R.rev : R.buf, off = e.rev ? R.buf.duration - (R.t0 + (e.src + e.len) * S16) : R.t0 + e.src * S16, dS = e.len * S16;
      if (off < 0 || off + dS > R.buf.duration + 0.01) return;
      const t = tBar + e.step * stepD, dur = dS / rate, s = c.createBufferSource(), g = c.createGain(); s.buffer = buf; s.playbackRate.value = rate;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.setValueAtTime(vol, Math.max(t + 0.005, t + dur - 0.012)); g.gain.linearRampToValueAtTime(0, t + dur);
      s.connect(g); g.connect(dest); s.start(t, off, dS);
    });
  }
  // ---- Ablauf ----
  let bus = null; const ensureBus = () => { initAudio(); try { ctx.resume(); } catch (e) {} if (!bus || bus.context !== ctx) { bus = ctx.createGain(); bus.gain.value = 1; } return bus; };
  const tick = () => {
    if (!R.buf || typeof ctx === 'undefined' || !ctx) return; const now = ctx.currentTime;
    if (R.solo) { const Tb = 240 / R.bpm; while (R.solo.t0 + R.solo.next * Tb < now + 0.6) { const st0 = R.solo.t0 + R.solo.next * Tb; if (st0 >= now - 0.05) playBar(ctx, R.solo.bus, st0, R.solo.next, R.bpm, 1, +$r('rx-int').value / 100); R.solo.next++; } }
    if (R.live) {
      if (!st.playing) { R.nextBar = 0; R.lastT0 = -1; return; } const Tb = 240 / st.bpm;
      if (R.lastT0 !== songT0) { R.lastT0 = songT0; R.nextBar = Math.max(0, Math.ceil((now - songT0) / Tb - 0.02)); }
      while (songT0 + R.nextBar * Tb < now + 0.6) { const b = R.nextBar, st0 = songT0 + b * Tb; if (st0 >= now - 0.05) { const K = typeof sectionAt === 'function' ? sectionAt(b).kind : 'verse'; playBar(ctx, ensureBus(), st0, b, st.bpm, K === 'brk' ? 0.55 : K === 'intro' ? 0.7 : 1, Math.min(1, +$r('rx-int').value / 100 + (K === 'build' ? 0.3 : 0))); } R.nextBar++; }
    }
  };
  setInterval(tick, 100);
  const stopAll = () => { R.live = false; if (R.solo) { try { R.solo.bus.disconnect(); } catch (e) {} R.solo = null; } try { if (bus) bus.disconnect(); } catch (e) {} bus = null; };
  const ready = () => { if (!R.buf) { msg('Wähle zuerst eine Audiodatei.'); return false; } if (R.bars < 2) { msg('Die Datei ist zu kurz oder der Takt wurde nicht erkannt (mindestens 2 Takte nötig).'); return false; } return true; };
  const info = () => { $r('rx-info').textContent = R.buf ? '✔ ' + R.name + ' · ' + Math.round(R.buf.duration) + ' s · erkannt: ' + R.bpm + ' BPM · ' + R.bars + ' Takte zum Mischen' : 'Noch keine Datei.'; };
  $r('rx-file').addEventListener('change', async ev => {
    const f = ev.target.files && ev.target.files[0]; if (!f) return; stopAll(); msg('Datei wird gelesen und der Takt gesucht …'); $r('rx-info').textContent = f.name;
    try {
      initAudio(); const ab = await f.arrayBuffer(), buf = await new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)); if (buf.duration < 8) { msg('Die Datei ist zu kurz (mindestens 8 Sekunden).'); return; }
      await new Promise(r => setTimeout(r, 30)); const a = analyze(buf); R.buf = buf; R.name = f.name; R.bpm = a.bpm; R.t0base = a.t0; R.shift = 0; $r('rx-shift').value = '0';
      R.rev = ctx.createBuffer(buf.numberOfChannels, buf.length, buf.sampleRate); for (let c = 0; c < buf.numberOfChannels; c++) { const s = buf.getChannelData(c), d = R.rev.getChannelData(c); for (let i = 0, n = s.length; i < n; i++) d[i] = s[n - 1 - i]; }
      $r('rx-bpm').value = R.bpm; R.seed = 1 + Math.floor(Math.random() * 9999); prep(); info(); msg('Fertig. Tippe auf „Nur Remix hören“. Wenn der Takt nicht passt, ändere das Tempo (÷2 / ×2) oder den Taktbeginn.');
    } catch (e) { msg('Diese Datei konnte nicht gelesen werden (' + (e && e.message ? e.message : 'Format') + '). Probiere MP3 oder WAV.'); }
  });
  const reprep = () => { if (R.buf) { prep(); info(); } };
  $r('rx-bpm').addEventListener('change', () => { R.bpm = Math.max(60, Math.min(190, +$r('rx-bpm').value || 120)); $r('rx-bpm').value = R.bpm; reprep(); });
  $r('rx-half').addEventListener('click', () => { $r('rx-bpm').value = Math.round($r('rx-bpm').value / 2 * 10) / 10; $r('rx-bpm').dispatchEvent(new Event('change')); });
  $r('rx-dbl').addEventListener('click', () => { $r('rx-bpm').value = Math.round($r('rx-bpm').value * 2 * 10) / 10; $r('rx-bpm').dispatchEvent(new Event('change')); });
  $r('rx-shift').addEventListener('change', () => { R.shift = +$r('rx-shift').value; reprep(); });
  $r('rx-int').addEventListener('input', () => { $r('rx-iv').textContent = $r('rx-int').value; }); $r('rx-vol').addEventListener('input', () => { $r('rx-vv').textContent = $r('rx-vol').value; });
  $r('rx-mix').addEventListener('click', () => { R.seed = 1 + Math.floor(Math.random() * 99999); R.nextBar = R.live && st.playing ? Math.ceil((ctx.currentTime - songT0) / (240 / st.bpm)) + 1 : 0; if (R.solo) R.solo.t0 = ctx.currentTime + 0.1, R.solo.next = 0; msg('🔀 Neue Mischung (Nr. ' + R.seed + ').'); });
  $r('rx-solo').addEventListener('click', () => { if (!ready()) return; stopAll(); const b = ensureBus(); b.connect(ctx.destination); R.solo = { bus: b, t0: ctx.currentTime + 0.15, next: 0 }; msg('🎧 Nur Remix läuft im Tempo der Datei (' + R.bpm + ' BPM). „Neu mischen“ ändert die Reihenfolge.'); });
  $r('rx-song').addEventListener('click', () => {
    if (!ready()) return; stopAll(); const bp = Math.max(70, Math.min(175, R.bpm)); st.bpm = bp; $('#bpm-slider').value = bp; $('#bpm-val').textContent = Math.round(bp); try { updateStatus(); } catch (e) {}
    const b = ensureBus(); try { b.connect(chain.lead); } catch (e) { b.connect(ctx.destination); } R.live = true; R.lastT0 = -1; if (st.playing) { stop(); setTimeout(() => document.getElementById('btn-play').click(), 120); } else document.getElementById('btn-play').click();
    msg('▶ Der Song läuft jetzt im Tempo der Datei (' + Math.round(bp) + ' BPM) und der Remix spielt mit. Er ist in der Begleitung hörbar, aber nicht in der Song-WAV: Dafür gibt es „Remix als WAV“.');
  });
  $r('rx-stop').addEventListener('click', () => { stopAll(); msg('Remix ist aus.'); });
  $r('rx-wav').addEventListener('click', async () => {
    if (!ready()) return; msg('Remix wird berechnet …'); try {
      const bars = 16, Tb = 240 / R.bpm, OA = window.OfflineAudioContext || window.webkitOfflineAudioContext, oc = new OA(2, Math.ceil(44100 * (bars * Tb + 0.6)), 44100), out = oc.createGain(); out.connect(oc.destination);
      for (let b = 0; b < bars; b++) playBar(oc, out, 0.05 + b * Tb, b, R.bpm, 1, +$r('rx-int').value / 100);
      const rb = await oc.startRendering(); let pk = 0; for (let c = 0; c < rb.numberOfChannels; c++) { const d = rb.getChannelData(c); for (let i = 0; i < d.length; i += 3) pk = Math.max(pk, Math.abs(d[i])); } if (pk > 0.9) { const k = 0.9 / pk; for (let c = 0; c < rb.numberOfChannels; c++) { const d = rb.getChannelData(c); for (let i = 0; i < d.length; i++) d[i] *= k; } }
      const blob = encodeWav(rb, wavMeta(false, false)), url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = 'musify-remix.wav'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000); msg('✔ Remix als WAV gespeichert (16 Takte). Siehe Downloads.');
    } catch (e) { msg('Das Speichern hat nicht geklappt: ' + (e && e.message ? e.message : e)); }
  });
  window.__remix = { R, analyze, planBar, prep };
})();
/* ---------- v95: Kompakt-Umbau (alle Funktionen bleiben) ---------- */
(function compact() {
  const css = document.createElement('style');
  css.textContent = `
  .card { scroll-margin-top: 112px; }
  body.dense .card { margin-bottom: 8px; }
  body.dense .card > .label { padding: 6px 12px; min-height: 36px; font-size: .76rem; letter-spacing: .4px; }
  body.dense .card { margin-bottom: 5px; }
  body.dense .card:not(.shut) > .label { margin-bottom: 6px; }
  body.dense .card > .cbody { padding: 0 10px 10px; }
  body.dense .cbody > div[style*="font-size:.72rem"], body.dense .cbody > .help, body.dense .cbody > p.hint { display: none; }
  body.dense .cbody button { padding-top: 8px; padding-bottom: 8px; }
  body.dense .oct-btn.jam { padding: 12px 0 !important; }
  body.dense .sec { margin: 12px 0 6px; }
  body.dense .sec small { display: none; }
  #cbar { display: flex; gap: 6px; margin: 6px 0; flex-wrap: wrap; }
  #cbar { display: grid; grid-template-columns: .7fr .7fr 1.3fr 1.3fr; gap: 5px; margin: 4px 0; } #cbar button { padding: 6px 2px; font-size: .68rem; min-height: 34px; white-space: nowrap; }
  body.dense #c-style .cbody button, body.dense #c-pad .cbody button, body.dense #c-song .cbody button, body.dense #c-save .cbody button, body.dense #c-clear .cbody button { min-height: 36px; padding-top: 6px; padding-bottom: 6px; }
  body.dense #c-style .cbody > div { margin-top: 4px; }
  body.dense #pagehead { padding-bottom: 0; } body.dense #pagehead header { margin-bottom: 4px; }
  body.dense #topbar { margin: 4px 0 !important; } body.dense #topbar button { padding: 5px !important; }
  #mini { font-size: .72rem; color: var(--muted); padding: 0 4px 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  `;
  document.head.appendChild(css);
  // Kopf (Logo, Visualizer, Update-Knopf) scrollt weg, nur Play-Leiste und Sprungmenü bleiben oben
  const sticky = document.getElementById('sticky'), hdr = sticky.querySelector('header'), stage = document.getElementById('stage'), top = document.getElementById('topbar');
  const head = document.createElement('div'); head.id = 'pagehead'; head.style.cssText = 'padding-top:calc(8px + env(safe-area-inset-top));';
  head.appendChild(hdr); if (stage) head.appendChild(stage); if (top) head.appendChild(top); sticky.before(head);
  sticky.style.paddingTop = 'calc(4px + env(safe-area-inset-top))';
  const mini = document.createElement('div'); mini.id = 'mini'; sticky.prepend(mini);
  const stx = document.getElementById('status-txt'), sync = () => { mini.textContent = '♪ ' + (stx ? stx.textContent : ''); };
  if (stx) new MutationObserver(sync).observe(stx, { subtree: true, childList: true, characterData: true }); sync();
  // später eingefügte Karten einordnen und einklappbar machen
  function foldify(id, tab, afterLast) {
    const c = document.getElementById(id); if (!c) return; c.dataset.tab = tab; c.style.padding = '';
    const lab = c.querySelector(':scope > .label'); if (lab && !c.querySelector(':scope > .cbody')) {
      const body = document.createElement('div'); body.className = 'cbody'; let n = lab.nextElementSibling; while (n) { const nx = n.nextElementSibling; body.appendChild(n); n = nx; } c.appendChild(body);
      c.classList.add('fold'); if (!openSet.includes(id)) c.classList.add('shut'); lab.addEventListener('click', e => { if (e.target.closest('button')) return; setOpen(c, c.classList.contains('shut')); });
    }
    if (afterLast) { const all = [...document.querySelectorAll('.card[data-tab="' + tab + '"]')].filter(x => x !== c), last = all[all.length - 1]; if (last) last.after(c); }
  }
  ['c-mood', 'c-evo', 'c-world', 'c-jam', 'c-bbox'].forEach(id => foldify(id, 'play', true));
  foldify('c-sing', 'voice', true); foldify('c-talk', 'voice', true); foldify('c-remix', 'play', true); { const a = document.getElementById('c-talk'), b = document.getElementById('c-sing'); if (a && b) b.before(a); } foldify('c-cover', 'save', true);
  foldify('c-favs', 'play', true); foldify('c-ki', 'play', true); foldify('c-sliders', 'song', true);
  
  const onScroll = () => { mini.style.display = window.scrollY > 110 ? 'block' : 'none'; }; window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  // Leiste mit Schaltern: Kompakt-Modus und "nur eine Karte offen"
  const bar = document.createElement('div'); bar.id = 'cbar'; bar.innerHTML = '<button id="t-dense"></button><button id="t-acc"></button>';
  const fb = document.getElementById('fold-all'), fn = document.getElementById('fold-none'); if (fb) { const old = fb.parentNode; old.after(bar); bar.prepend(fb, fn); fb.textContent = '▾ Auf'; fn.textContent = '▸ Zu'; old.remove(); } else document.getElementById('c-clear').before(bar);
  let dense = lsGet('musify-dense') !== '0', acc = lsGet('musify-acc') !== '0';
  const paint = () => { document.body.classList.toggle('dense', dense); document.getElementById('t-dense').textContent = dense ? '📏 Kompakt AN' : '📏 Kompakt aus'; document.getElementById('t-acc').textContent = acc ? '☝ 1 Karte offen' : '☝ Alle frei'; document.getElementById('t-dense').classList.toggle('active-pink', dense); document.getElementById('t-acc').classList.toggle('active-pink', acc); };
  document.getElementById('t-dense').addEventListener('click', () => { dense = !dense; lsSet('musify-dense', dense ? '1' : '0'); paint(); });
  document.getElementById('t-acc').addEventListener('click', () => { acc = !acc; lsSet('musify-acc', acc ? '1' : '0'); paint(); });
  paint();
  // Akkordeon: beim Öffnen einer Karte werden die anderen im selben Abschnitt zugeklappt
  const _so = setOpen;
  setOpen = function (c, open) { if (open && acc && c.dataset.tab) document.querySelectorAll('.card.fold[data-tab="' + c.dataset.tab + '"]').forEach(o => { if (o !== c && o.id !== 'c-easy') o.classList.add('shut'); }); _so(c, open); if (open && acc) setTimeout(() => { try { c.scrollIntoView({ behavior: 'smooth', block: 'start' }); } catch (e) {} }, 60); };
  const _fa = document.getElementById('fold-all'); if (_fa) _fa.addEventListener('click', () => { acc = false; lsSet('musify-acc', '0'); paint(); });
  // ===== v100: Tablet-Querformat (Auto / Tablet / Handy) =====
  const tcss = document.createElement('style');
  tcss.textContent = `
  .sg { display: block; }
  body.tl { max-width: none !important; padding-left: 18px !important; padding-right: 58px !important; }
  body.tl input[type=range]::-webkit-slider-runnable-track { background: linear-gradient(to right, var(--accent) var(--p, 50%), rgba(128,128,150,.38) var(--p, 50%)); }
  body.tl #tabs { max-width: 900px !important; }
  body.tl .sg { display: flex; gap: 12px; align-items: flex-start; }
  body.tl .sgc { flex: 1 1 0; min-width: 0; }
  body.tl .sg .card { margin-bottom: 8px; }
  body.tl .sec { margin-top: 14px; }
  body.tl #pagehead { display: grid; grid-template-columns: minmax(0,1fr) minmax(0,1.4fr); gap: 0 12px; align-items: start; }
  body.tl #pagehead > header { grid-column: 1; grid-row: 1 / span 2; margin-bottom: 4px; } body.tl #pagehead > #stage { grid-column: 2; grid-row: 1; align-self: center; margin: 0 !important; }
  body.tl #pagehead > #topbar { grid-column: 2; grid-row: 2; } body.tl #cbar { grid-template-columns: .6fr .6fr 1fr 1fr 1.6fr !important; }
  body.tl .card { scroll-margin-top: 130px; }
  body.tl #c-sliders .mixgrid { grid-template-columns: repeat(2, 130px minmax(0,1fr)); gap: 6px 40px; }
  body.tl #c-sliders .mixgrid > label { line-height: 1.15; }
  #regtop { display: block; }
  #t-lay { grid-column: 1 / -1; white-space: normal !important; } body.tl #t-lay { grid-column: auto; }
  `;
  document.head.appendChild(tcss);
  // Karten pro Abschnitt in eine Spalten-Box packen
  document.querySelectorAll('.sec').forEach(sec => { const box = document.createElement('div'); box.className = 'sg'; let n = sec.nextElementSibling; while (n && n.classList.contains('card')) { const nx = n.nextElementSibling; box.appendChild(n); n = nx; } sec.after(box); });
  const lb = document.createElement('button'); lb.id = 't-lay'; bar.appendChild(lb); bar.style.gridTemplateColumns = '.7fr .7fr 1.3fr 1.3fr';
  let lay = lsGet('musify-layout') || 'auto', tabletSeen = lsGet('musify-tabset') === '1';
  const isTab = () => lay === 'tablet' || (lay === 'auto' && Math.min(screen.width, screen.height) >= 600 && window.innerWidth >= 900);
  const paintLay = () => { const t = isTab(); const was = document.body.classList.contains('tl'); document.body.classList.toggle('tl', t);
    { const cs = document.getElementById('c-sliders'), song = document.getElementById('c-song'), first = document.querySelector('.sec'); if (cs && first) { let rt = document.getElementById('regtop'); if (!rt) { rt = document.createElement('div'); rt.id = 'regtop'; first.before(rt); }
      const cl = document.getElementById('c-clear'); if (t && cs.parentNode !== rt) { rt.appendChild(cs); cs.dataset.tab = 'regler'; if (lsGet('musify-regtop') !== '1') { lsSet('musify-regtop', '1'); cs.classList.remove('shut'); saveOpen(); } }
      else if (!t && cs.parentNode === rt && song) { song.after(cs); cs.dataset.tab = 'song'; }
      if (cl) { cs.before(cl); cl.dataset.tab = cs.dataset.tab; } } }
    lb.textContent = (lay === 'auto' ? '🔁 Auto: ' : 'Fest: ') + (t ? '📟 Tablet' : '📱 Handy') + ' (tippen = wechseln)';
    if (t && !was && !tabletSeen && lsGet('musify-acc') === null) { acc = false; tabletSeen = true; lsSet('musify-tabset', '1'); paint(); } };
  lb.addEventListener('click', () => { lay = lay === 'auto' ? 'tablet' : lay === 'tablet' ? 'phone' : 'auto'; lsSet('musify-layout', lay); paintLay(); });
  // ===== v114: Karten lückenlos auf Spalten verteilen (immer in die kürzeste Spalte) =====
  function balance(anchor) {
    const tl = document.body.classList.contains('tl'), n = window.innerWidth >= 1500 ? 3 : 2, top0 = anchor ? anchor.getBoundingClientRect().top : 0;
    document.querySelectorAll('.sg').forEach(sg => {
      if (!sg._cards) sg._cards = [...sg.querySelectorAll('.card')];
      const cards = sg._cards.filter(c => sg.contains(c));
      if (!tl) { if (sg.querySelector('.sgc')) { cards.forEach(c => sg.appendChild(c)); sg.querySelectorAll('.sgc').forEach(x => x.remove()); sg._n = 0; } return; }
      const k = Math.max(1, Math.min(n, cards.length));
      sg.querySelectorAll('.sgc').forEach(x => { if (!x.children.length) x.remove(); });
      let cols = [...sg.querySelectorAll(':scope > .sgc')];
      if (cols.length !== k) { cols.forEach(x => x.remove()); cols = []; for (let i = 0; i < k; i++) { const d = document.createElement('div'); d.className = 'sgc'; sg.appendChild(d); cols.push(d); } cards.forEach(c => cols[0].appendChild(c)); }
      const hs = cards.map(c => c.offsetHeight + 8); let tot = Array(k).fill(0), pick = [];
      if (k === 2 && cards.length <= 16) { let bestM = 0, bestV = 1e9; const all = hs.reduce((a, b) => a + b, 0); for (let m = 0; m < (1 << cards.length); m++) { let a = 0; for (let i = 0; i < cards.length; i++) if (m >> i & 1) a += hs[i]; const v = Math.max(a, all - a) + (m & 1 ? 1 : 0); if (v < bestV) { bestV = v; bestM = m; } } pick = cards.map((c, i) => bestM >> i & 1); cards.forEach((c, i) => { tot[pick[i]] += hs[i]; }); }
      else { const ord = cards.map((c, i) => i).sort((a, b) => hs[b] - hs[a]); pick = Array(cards.length); ord.forEach(i => { let m = 0; for (let j = 1; j < k; j++) if (tot[j] < tot[m]) m = j; tot[m] += hs[i]; pick[i] = m; }); }
      const same = cards.every((c, i) => c.parentNode === cols[pick[i]]);
      if (!same) cards.forEach((c, i) => cols[pick[i]].appendChild(c));
      sg._tot = tot;
    });
    if (anchor) { const d = anchor.getBoundingClientRect().top - top0; if (Math.abs(d) > 2) window.scrollBy(0, d); }
  }
  window.__balance = balance;
  let balT = 0; const later = (a, ms) => { clearTimeout(balT); balT = setTimeout(() => balance(a), ms || 120); };
  const _so2 = setOpen; setOpen = function (c, open) { _so2(c, open); if (document.body.classList.contains('tl')) { clearTimeout(balT); balT = setTimeout(() => { const big = [...document.querySelectorAll('.sg')].some(sg => sg._tot && Math.max(...sg._tot) - Math.min(...sg._tot) > 260); if (big) balance(c); }, 450); } };
  document.addEventListener('click', e => { if (e.target.closest && e.target.closest('#fold-all,#fold-none,#t-lay,#t-acc')) later(null, 500); }, true);
  window.addEventListener('resize', () => { paintLay(); later(null, 200); }); paintLay(); [150, 700, 2000].forEach(ms => setTimeout(() => balance(null), ms));
  const _pl = paintLay; lb.addEventListener('click', () => later(null, 60));
  const fillR = r => { const mn = +r.min || 0, mx = +r.max || 100; r.style.setProperty('--p', Math.max(0, Math.min(100, (+r.value - mn) / (mx - mn || 1) * 100)) + '%'); };
  document.addEventListener('input', e => { if (e.target && e.target.type === 'range') fillR(e.target); }, true);
  setInterval(() => { if (document.body.classList.contains('tl')) document.querySelectorAll('input[type=range]').forEach(fillR); }, 500);
  try { applyView(); } catch (e) {}
})();

/* ---------- v123: angepinnte Notiz ganz oben ---------- */
(function pinNote() {
  const KEY = 'musify-pinnote', def = '📌 Offen: Verbreitung der App (Teilen, Bewertung, Abzeichen, Tagessong). Später wieder aufgreifen.';
  const ph = document.getElementById('pagehead'); if (!ph) return;
  const c = document.createElement('div'); c.className = 'card'; c.id = 'c-pin'; c.style.cssText = 'padding:8px 10px;margin-top:8px;';
  c.innerHTML = '<div style="font-size:.72rem;color:var(--muted);margin-bottom:4px;">📌 Meine Notiz (bleibt auf diesem Gerät gespeichert)</div><textarea id="pin-txt" rows="2" maxlength="500" placeholder="Schreibe hier etwas auf, das du nicht vergessen willst." style="width:100%;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel2);color:var(--text);font-size:.85rem;resize:vertical;"></textarea>';
  const ta = c.querySelector('textarea'); let v = lsGet(KEY); if (v === null) v = def; ta.value = v;
  ta.addEventListener('input', () => { lsSet(KEY, ta.value); });
  ph.after(c);
})();

/* ---------- v126: Trend-Hit, Haptik ---------- */
(function trendHit() {
  const TR = ['melodic', 'french', 'ukg', 'hyper', 'afro', 'reggaeton', 'dance'];
  $('#btn-trend').addEventListener('click', () => {
    if (st.playing) stop(); megaHit();
    const k = TR[Math.floor(Math.random() * TR.length)]; setStyle(k);
    const bpm = Math.round(STYLES[k].bpm + (Math.random() * 8 - 4)); st.bpm = bpm; $('#bpm-slider').value = bpm; $('#bpm-val').textContent = bpm;
    st.form = 'stream'; $('#song-form').value = 'stream'; setForm('stream'); regen(); play(true);
    try { msg('🔥 Trend-Hit: ' + STYLES[k].name + ', ' + bpm + ' BPM, Hook zuerst, ca. 1:45.'); } catch (e) {}
  });
  let hap = true; try { hap = localStorage.getItem('musify-haptic') !== '0'; } catch (e) {}
  const vib = ms => { try { if (hap && navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
  document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('button'); if (!b) return; vib(b.classList.contains('play-btn') || b.id === 'jam-stopall' ? [12] : [6]); }, true);
  const pad = document.getElementById('jam-stopall');
  if (pad && pad.parentNode) { const t = document.createElement('button'); t.id = 'hap-tg'; t.textContent = hap ? '📳 Haptik: an' : '📳 Haptik: aus'; t.addEventListener('click', () => { hap = !hap; try { localStorage.setItem('musify-haptic', hap ? '1' : '0'); } catch (e) {} t.textContent = hap ? '📳 Haptik: an' : '📳 Haptik: aus'; vib(15); }); pad.parentNode.appendChild(t); }
})();

/* ---------- v126: Song-Code (Song als kurzer Code teilen/laden) ---------- */
(function songCode() {
  const host = document.getElementById('btn-trend'); if (!host || !host.parentNode) return;
  const w = document.createElement('div'); w.style.cssText = 'display:flex;gap:6px;margin:6px 0;flex-wrap:wrap;';
  w.innerHTML = '<button id="sc-get" style="flex:1;min-width:140px">🔗 Song-Code erzeugen</button><input id="sc-in" placeholder="Song-Code einfügen" style="flex:2;min-width:140px;padding:8px;border-radius:8px;border:1px solid #333a50;background:var(--panel);color:var(--text)"><button id="sc-load" style="flex:1;min-width:120px">📥 Code laden</button><div id="sc-msg" style="width:100%;font-size:13px;opacity:.85"></div>';
  host.parentNode.insertBefore(w, host.nextSibling);
  const m = t => { document.getElementById('sc-msg').textContent = t; };
  document.getElementById('sc-get').addEventListener('click', () => {
    const c = ['M1', st.style, st.bpm, st.scaleIdx, st.seed >>> 0, st.form === 'random' ? activeForm() : st.form].join('.');
    try { navigator.clipboard.writeText(c).then(() => m('Kopiert: ' + c + ' – schick ihn Freunden, sie fügen ihn bei „Code laden“ ein.'), () => m('Dein Code: ' + c)); } catch (e) { m('Dein Code: ' + c); }
    document.getElementById('sc-in').value = c;
  });
  document.getElementById('sc-load').addEventListener('click', () => {
    const p = document.getElementById('sc-in').value.trim().split('.');
    if (p[0] !== 'M1' || p.length < 6 || !STYLES[p[1]] || !FORMS[p[5]]) { m('Dieser Code passt nicht. Er beginnt mit M1. und hat 6 Teile.'); return; }
    if (st.playing) stop();
    setStyle(p[1]); st.bpm = +p[2] || st.bpm; $('#bpm-slider').value = st.bpm; $('#bpm-val').textContent = st.bpm;
    st.scaleIdx = +p[3] || 0; st.scaleLock = true; st.seed = +p[4] >>> 0; st.form = p[5]; $('#song-form').value = p[5]; setForm(p[5]);
    regen(); m('Song geladen: ' + STYLES[p[1]].name + ', ' + st.bpm + ' BPM. Drück Play!'); play(true);
  });
})();

/* ---------- v126: Voll-Hit (alle Karten + neuer Text + Gesang) ---------- */
(function fullHit() {
  const b = document.getElementById('btn-fullhit'); if (!b) return;
  let busy = false, cancel = false, tok = 0;
  const lab = () => { b.textContent = busy ? '■ Stopp' : (st.playing && st.songMode && b.dataset.on ? '■ Stopp' : '🌟 Voll-Hit'); b.classList.toggle('stop', busy || (!!b.dataset.on && st.playing)); };
  const sm = t => { try { document.getElementById('sing-msg').textContent = t; } catch (e) {} };
  const _s = stop; stop = function () { if (busy) cancel = true; const r = _s.apply(this, arguments); delete b.dataset.on; lab(); return r; };
  const SAFE = [0, 0, 1, 2, 7];
  setInterval(() => { if (!st.playing && b.dataset.on) { delete b.dataset.on; lab(); } }, 400);
  const pb = document.getElementById('btn-play');
  if (pb) pb.addEventListener('click', e => { if (busy) { e.stopImmediatePropagation(); e.preventDefault(); cancel = true; busy = false; sm('Voll-Hit abgebrochen.'); lab(); } }, true);
  b.addEventListener('click', async () => {
    if (busy || (b.dataset.on && st.playing)) { cancel = true; busy = false; stop(); sm('Gestoppt.'); lab(); return; }
    busy = true; cancel = false; lab(); const my = ++tok; const dead = () => cancel || my !== tok;
    try {
      if (st.playing) stop(); cancel = false;
      { const w0 = Date.now(); while (document.getElementById('sing-go').disabled && Date.now() - w0 < 150000 && !dead()) { sm('Warte, bis der letzte Gesang fertig ist …'); await new Promise(r => setTimeout(r, 400)); } if (dead()) { busy = false; lab(); return; } }
      sm('Würfle Song …'); st.voiceRaw = null; st.voiceWet = null; try { document.getElementById('sing-solo').textContent.indexOf('Stopp') > -1 && document.getElementById('sing-solo').click(); } catch (e) {}
      megaHit();
      try { const on = Object.keys(st.fx).filter(k => st.fx[k] && k !== 'autodj'); on.slice(1).forEach(k => setFx(k, false)); setMix('vox', 1); setMix('pad', Math.min(0.3, st.mix.pad)); } catch (e) {}
      try { if (!st.worldOff) setWorld(SAFE[Math.floor(Math.random() * SAFE.length)], true); } catch (e) {}
      st.form = 'stream'; $('#song-form').value = 'stream'; setForm('stream'); regen();
      sm('Schreibe neuen Text …');
      document.getElementById(Math.random() < 0.5 ? 'sing-auto' : 'sing-auto-en').click();
      if ($('#sing-eng').value === 'kokoro') $('#sing-eng').value = 'tts';
      $('#sing-fit').value = 'song';
      const before = st.voiceRaw; sm('Gesang wird erzeugt …'); document.getElementById('sing-go').click();
      const t0 = Date.now(); await new Promise(r => setTimeout(r, 600));
      while (!dead() && Date.now() - t0 < 150000 && (document.getElementById('sing-go').disabled || st.voiceRaw === before)) await new Promise(r => setTimeout(r, 300));
      if (dead()) { busy = false; lab(); return; }
      try { document.getElementById('sing-solo').textContent.indexOf('Stopp') > -1 && document.getElementById('sing-solo').click(); } catch (e) {}
      if (st.voiceRaw === before) sm('Gesang hat nicht geklappt, der Song läuft ohne Stimme.');
      if (st.playing) stop(); busy = false; cancel = false; document.getElementById('btn-song').click(); b.dataset.on = '1'; lab();
      try { document.getElementById('jam-hook').click(); } catch (e) {}
    } catch (e) { busy = false; try { console.warn(e.stack); } catch (x) {} sm('Das hat nicht geklappt: ' + e.message); }
    lab();
  });
})();

/* ---------- v129: In 5 Schritten zum Song ---------- */
(function fiveSteps() {
  const ph = document.getElementById('pagehead'); if (!ph) return; const wrap = document.createElement('div'); wrap.innerHTML = "<div class=\"card\" id=\"c-five\">\n  <div class=\"label\"><span>\u2728 In 5 Schritten zum Song</span></div>\n  <div class=\"five-row\">\n    <button data-step=\"0\">1<br>\ud83c\udfa8 Stil</button>\n    <button data-step=\"1\">2<br>\ud83c\udfbc Melodie</button>\n    <button data-step=\"2\">3<br>\ud83e\udd41 Beat</button>\n    <button data-step=\"3\">4<br>\ud83c\udfa4 Gesang</button>\n    <button data-step=\"4\">5<br>\u25b6 Song</button>\n  </div>\n  <div id=\"five-msg\" class=\"hint\">Dr\u00fcck die Kn\u00f6pfe nacheinander von 1 bis 5. Jeder Knopf w\u00fcrfelt bei jedem Druck neu, du kannst also jeden Schritt wiederholen, bis es dir gef\u00e4llt.</div>\n</div>\n<style>\n  #five-msg { padding: 8px 4px 2px; font-size: .9rem; }\n  .five-row { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 6px; padding: 3px; }\n  .five-row button { padding: 10px 2px; font-size: .85rem; line-height: 1.3; min-height: 56px; opacity: .45; }\n  .five-row button.next { opacity: 1; box-shadow: 0 0 0 2px var(--accent, #ff5fa2); }\n  .five-row button.done { opacity: 1; background: #1f7a4d; color: #fff; }\n</style>\n"; ph.after(...wrap.childNodes);
  const box = document.getElementById('c-five'); if (!box) return;
  const btn = [...box.querySelectorAll('[data-step]')], msg = box.querySelector('#five-msg'); let step = 0, busy = false;
  const say = t => { msg.textContent = t; };
  const lock = [false, false, false, false, false]; const lrow = document.createElement('div'); lrow.className = 'five-row'; lrow.style.marginTop = '4px';
  [0, 1, 2, 3, 4].forEach(i => { const l = document.createElement('button'); l.className = 'five-lock'; l.textContent = i === 4 ? '' : '🔓'; l.disabled = i === 4; l.style.cssText = 'min-height:30px;padding:2px;font-size:.8rem;opacity:' + (i === 4 ? 0 : 0.8); l.addEventListener('click', () => { lock[i] = !lock[i]; l.textContent = lock[i] ? '🔒' : '🔓'; say(lock[i] ? 'Schritt ' + (i + 1) + ' ist gesperrt und bleibt beim Würfeln erhalten.' : 'Schritt ' + (i + 1) + ' ist wieder frei.'); }); lrow.appendChild(l); });
  box.querySelector('.five-row').after(lrow);
  const dn = new Set(); const paint = () => { const nx = [0, 1, 2, 3, 4].find(i => !dn.has(i)); btn.forEach((b, i) => { b.disabled = busy; b.classList.toggle('done', dn.has(i)); b.classList.toggle('next', i === nx && !busy); }); };
  const pickK = a => a[Math.floor(Math.random() * a.length)];
  const ACT = [
    async () => { if (st.playing) stop(); const k = pickK(Object.keys(STYLES)); setStyle(k); const bpm = Math.round(STYLES[k].bpm + (Math.random() * 8 - 4)); st.bpm = bpm; $('#bpm-slider').value = bpm; $('#bpm-val').textContent = bpm; say('1/5 Stil: ' + STYLES[k].name + ', ' + bpm + ' BPM'); },
    async () => { const sc = pickK(STYLES[st.style].scales); st.scaleIdx = sc; st.scaleLock = true; st.seed = (Math.random() * 4294967295) >>> 0; regen(); say('2/5 Melodie und Tonart: ' + SCALES[sc].name); },
    async () => { st.beat = randomBeat(); renderBeat(); try { renderAllRolls(); } catch (e) {} say('3/5 Neuer Beat und Bass'); },
    async () => {
      say('4/5 Schreibe Text und singe … (ein paar Sekunden)');
      document.getElementById(Math.random() < 0.5 ? 'sing-auto' : 'sing-auto-en').click();
      if ($('#sing-eng').value === 'kokoro') $('#sing-eng').value = 'tts';
      $('#sing-fit').value = 'song'; st.voiceRaw = null; st.voiceWet = null; document.getElementById('sing-go').click();
      const t0 = Date.now(); await new Promise(r => setTimeout(r, 600));
      while (Date.now() - t0 < 150000 && (document.getElementById('sing-go').disabled || !st.voiceRaw)) await new Promise(r => setTimeout(r, 300));
      try { document.getElementById('sing-solo').textContent.indexOf('Stopp') > -1 && document.getElementById('sing-solo').click(); } catch (e) {}
      say(st.voiceRaw ? '4/5 Text und Gesang sind fertig' : '4/5 Gesang hat nicht geklappt, der Song läuft ohne Stimme');
    },
    async () => { st.form = 'stream'; $('#song-form').value = 'stream'; setForm('stream'); setMix('vox', 1); if (st.playing) stop(); document.getElementById('btn-song').click(); say('5/5 Dein neuer Song läuft! Drück ■ zum Stoppen oder starte wieder bei Schritt 1.'); }
  ];
  btn.forEach((b, i) => b.addEventListener('click', async () => {
    if (busy) return; if (lock[i]) { say('Schritt ' + (i + 1) + ' ist gesperrt. Tipp aufs Schloss darunter, dann ist er wieder frei.'); return; }
    busy = true; paint();
    const keep = { sc: st.scaleIdx, seed: st.seed, beat: st.beat, style: st.style, bpm: st.bpm };
    try { await ACT[i](); if (i === 0 && (lock[1])) { st.scaleIdx = keep.sc; st.scaleLock = true; st.seed = keep.seed; regen(); } if (i < 3 && lock[2] && keep.beat) { st.beat = keep.beat; renderBeat(); } if (i >= 1 && i <= 2 && lock[0]) { /* Stil bleibt */ } if (i < 3 && lock[3] && st.voiceRaw === null) {} try { const sl = document.getElementById('dens'); if (sl) { sl.value = 50; sl.__base = null; } } catch (e) {} dn.add(i); if (i === 0) { dn.delete(3); } if (i === 4 && dn.size === 5) { /* alles fertig, weiter würfeln erlaubt */ } } catch (e) { say('Das hat nicht geklappt: ' + e.message); }
    busy = false; paint();
  }));
  paint();
})();

/* ---------- v131: Gesang stoppen ---------- */
(function stopVox() {
  const mk = () => { const b = document.createElement('button'); b.className = 'oct-btn vox-stop'; b.textContent = '🔇 Gesang stoppen'; b.style.cssText = 'width:100%;margin-top:8px;'; return b; };
  const act = () => {
    try { if (voiceSrc) { const g = chain && chain.vox && chain.vox.gain; if (g) { const t = ctx.currentTime; g.cancelScheduledValues(t); const v = g.value; g.setValueAtTime(v, t); g.linearRampToValueAtTime(0, t + 0.05); setTimeout(() => { try { voiceSrc.stop(); } catch (e) {} voiceSrc = null; try { applyMix(chain, st.mix, 0, false); } catch (e) {} }, 90); } else { voiceSrc.stop(); voiceSrc = null; } } } catch (e) {}
    try { const so = document.getElementById('sing-solo'); if (so && so.textContent.indexOf('Stopp') > -1) so.click(); } catch (e) {}
    try { document.querySelectorAll('.vox-stop').forEach(b => { const o = b.textContent; b.textContent = '✔ Gesang gestoppt'; setTimeout(() => { b.textContent = o; }, 1200); }); } catch (e) {}
  };
  const tb = document.getElementById('topbar'); if (tb) { const b = mk(); b.style.cssText = 'width:100%;margin:6px 0 0;padding:10px;font-size:.95rem;'; b.addEventListener('click', act); tb.after(b); }
})();

/* ---------- v134: Klang-Check (Misstöne sichtbar machen) ---------- */
(function klangCheck() {
  const ph = document.getElementById('c-five') || document.getElementById('pagehead'); if (!ph) return;
  const wrap = document.createElement('div');
  wrap.innerHTML = '<div class="card" id="c-check"><div class="label"><span>🔬 Klang-Check</span></div><div style="font-size:.9rem;opacity:.85;margin-bottom:8px">Rechnet deinen Song nach und zeigt pro Takt: <b>Misstöne</b> (rot = unangenehm) und <b>Töne außerhalb der Tonart</b>.</div><button id="kc-go" class="oct-btn" style="width:100%;min-height:44px">🔬 Song prüfen</button><canvas id="kc-cv" height="150" style="width:100%;margin-top:8px;border-radius:8px;background:#0b0f1a;display:none"></canvas><div id="kc-out" style="margin-top:8px;font-size:.92rem;line-height:1.45"></div><button id="kc-copy" class="oct-btn" style="width:100%;margin-top:8px;display:none">📋 Bericht für Claude kopieren</button><textarea id="kc-txt" readonly style="display:none;width:100%;margin-top:6px;height:90px;font-size:.75rem"></textarea></div>';
  ph.after(...wrap.childNodes);
  const SR = 22050, NF = 8192;
  const fft = (re, im) => { const n = re.length; for (let i = 1, j = 0; i < n; i++) { let bit = n >> 1; for (; j & bit; bit >>= 1) j ^= bit; j ^= bit; if (i < j) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } } for (let len = 2; len <= n; len <<= 1) { const ang = -2 * Math.PI / len, wr = Math.cos(ang), wi = Math.sin(ang); for (let i = 0; i < n; i += len) { let cr = 1, ci = 0; for (let k = 0; k < len / 2; k++) { const a = i + k, b = a + len / 2, xr = re[b] * cr - im[b] * ci, xi = re[b] * ci + im[b] * cr; re[b] = re[a] - xr; im[b] = im[a] - xi; re[a] += xr; im[a] += xi; const t = cr * wr - ci * wi; ci = cr * wi + ci * wr; cr = t; } } } };
  window.__fft = fft;
  const hann = new Float32Array(NF); for (let i = 0; i < NF; i++) hann[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (NF - 1));
  const rough = (f1, a1, f2, a2) => { const fl = Math.min(f1, f2), d = Math.abs(f2 - f1), s = 0.24 / (0.0207 * fl + 18.96), x = d * s; return a1 * a2 * (Math.exp(-3.5 * x) - Math.exp(-5.75 * x)); };
  function analyze(d, bpm, scale, nBeats, bt) {
    const out = [], OFFH = window.__offH = new Array(12).fill(0), ALLH = window.__allH = new Array(12).fill(0), re = new Float32Array(NF), im = new Float32Array(NF), inScale = new Array(12).fill(false);
    scale.notes.forEach(n => { inScale[(scale.rs + n) % 12] = true; }); if (/Moll|Phryg/.test(scale.name)) { inScale[(scale.rs + 11) % 12] = true; inScale[(scale.rs + 9) % 12] = true; }
    for (let b = 0; b < nBeats; b++) {
      const c = Math.floor((0.05 + b * bt + bt / 2) * SR), s0 = c - NF / 2; if (s0 < 0 || s0 + NF > d.length) break;
      let rms = 0; for (let i = 0; i < NF; i++) { const v = d[s0 + i]; re[i] = v * hann[i]; im[i] = 0; rms += v * v; } fft(re, im);
      const mag = new Float32Array(NF / 2); let mx = 0; for (let k = 1; k < NF / 2; k++) { mag[k] = Math.hypot(re[k], im[k]); if (mag[k] > mx) mx = mag[k]; }
      const pk = []; for (let k = 2; k < NF / 2 - 1; k++) { const f = k * SR / NF; if (f < 90 || f > 2500) continue; if (mag[k] > mag[k - 1] && mag[k] >= mag[k + 1] && mag[k] > mx * 0.03) { let loc = 0; for (let q = -24; q <= 24; q++) loc += mag[Math.max(1, Math.min(NF / 2 - 1, k + q))]; loc /= 49; if (mag[k] > loc * 3) pk.push([f, mag[k]]); } }
      pk.sort((a, b2) => b2[1] - a[1]); const top = pk.slice(0, 12); let R = 0, A2 = 0; for (let i = 0; i < top.length; i++) { A2 += top[i][1] * top[i][1]; for (let j = i + 1; j < top.length; j++) R += rough(top[i][0], top[i][1], top[j][0], top[j][1]); }
      const dis = A2 > 0 ? R / A2 * 4 : 0; let tot = 0, off = 0;
      top.forEach(([f, a]) => { const midi = 69 + 12 * Math.log2(f / 440), pc = ((Math.round(midi) % 12) + 12) % 12, dev = Math.abs(midi - Math.round(midi)); if (dev > 0.35) return; tot += a * a; ALLH[pc] += a * a; if (!inScale[pc]) { off += a * a; OFFH[pc] += a * a; } });
      out.push({ dis: Math.min(1, dis), off: tot > 0 ? off / tot : 0, rms: Math.sqrt(rms / NF) });
    }
    return out;
  }
  const col = v => { const h = 120 - 120 * Math.max(0, Math.min(1, v)); return 'hsl(' + h + ',75%,48%)'; };
  async function run() {
    const msg = document.getElementById('kc-out'), btn = document.getElementById('kc-go'); btn.disabled = true; msg.textContent = 'Rechne … (ein paar Sekunden)';
    try {
      await new Promise(r => setTimeout(r, 30));
      const S = JSON.parse(JSON.stringify({ world: st.world || 0, swingX: st.swingX, style: st.style, px: st.px, py: st.py, oct: st.oct, chaos: st.chaos, fx: st.fx, chill: st.chill, scaleIdx: st.scaleIdx, prog: st.prog, prog2: st.prog2, melody: st.melody, melodyB: st.melodyB, melodyLock: st.melodyLock, leadType: st.leadType, padWave: st.padWave, seed: st.seed, beat: st.beat, chordA: st.chordA, chordB: st.chordB, tracks: st.tracks, blank: st.blank, chordsOff: st.chordsOff, acidLine: st.acidLine, vox: st.vox, mix: st.mix }));
      S.build = null; S.fx.autodj = false; S.songMode = true; S.chill = false;
      if (!(st.playing && st.songMode)) setForm(activeForm());
      const bars = Math.min(SONG_BARS, 40), dur = 60 / st.bpm / 4, bt = dur * 4, secs = bars * 16 * dur + 1.5;
      const octx = new OfflineAudioContext(2, Math.ceil(secs * SR), SR), ch = buildChain(octx); applyMix(ch, S.mix, 0, false); ch.master.connect(octx.destination);
      ch.wet.gain.value = echoAmount(S); ch.filt.frequency.value = baseCut(S); applyFxNodes(ch, S, 0, false);
      for (let n = 0; n < bars * 16; n++) scheduleStep(octx, ch, S, n, 0.05 + n * dur, dur, false);
      const rb = await octx.startRendering(), d = rb.getChannelData(0);
      let pk = 0, clip = 0; for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pk) pk = a; if (a > 0.99) clip++; }
      const sc = SCALES[st.scaleIdx], A = analyze(d, st.bpm, sc, bars * 4, bt);
      const mean = k => A.reduce((s, x) => s + x[k], 0) / Math.max(1, A.length), dis = mean('dis'), off = mean('off'), rmsDb = 20 * Math.log10(Math.max(1e-6, Math.sqrt(A.reduce((s, x) => s + x.rms * x.rms, 0) / Math.max(1, A.length)))), pkDb = 20 * Math.log10(Math.max(1e-6, pk));
      const hot = A.filter(x => x.dis > 0.55).length / Math.max(1, A.length);
      let score = 100 - Math.min(40, Math.max(0, dis - 0.2) * 110) - Math.min(25, off * 60) - (clip > 20 ? 10 : 0) - (rmsDb < -26 ? 10 : 0) - (rmsDb > -9 ? 8 : 0); score = Math.max(0, Math.round(score));
      const res = { score, dis: +dis.toFixed(3), off: +off.toFixed(3), hot: +hot.toFixed(2), rmsDb: +rmsDb.toFixed(1), peakDb: +pkDb.toFixed(1), clip, bars, style: st.style, scale: sc.name, series: A.map(x => [+x.dis.toFixed(2), +x.off.toFixed(2)]) };
      window.__klang = res;
      { const bars16 = []; for (let i = 0; i < A.length; i += 4) { const seg = A.slice(i, i + 4); bars16.push(Math.round(seg.reduce((a, x) => a + x.dis, 0) / seg.length * 100) + '/' + Math.round(seg.reduce((a, x) => a + x.off, 0) / seg.length * 100)); }
        const rep = 'MUSIFY-KLANGBERICHT: Stil ' + st.style + ', ' + Math.round(st.bpm) + ' BPM, ' + sc.name + ', Form ' + st.form + ', Effekte: ' + Object.keys(st.fx).filter(k => st.fx[k] && k !== 'autodj').join('+') + '. Note ' + score + '/100. Misstöne ' + Math.round(dis * 100) + '%, tonartfremd ' + Math.round(off * 100) + '%, Pegel ' + res.rmsDb + ' dB, Spitze ' + res.peakDb + ' dB, Clip ' + clip + '. Pro Takt Misstöne%/tonartfremd%: ' + bars16.join(' ');
        const cb = document.getElementById('kc-copy'), ta = document.getElementById('kc-txt'); ta.value = rep; cb.style.display = 'block'; cb.onclick = () => { ta.style.display = 'block'; ta.select(); try { navigator.clipboard.writeText(rep).then(() => { cb.textContent = '✔ Kopiert, füg es im Chat ein'; }, () => { cb.textContent = 'Text markiert: lange drücken, Kopieren'; }); } catch (e) { cb.textContent = 'Text markiert: lange drücken, Kopieren'; } }; }
      const cv = document.getElementById('kc-cv'); cv.style.display = 'block'; cv.width = Math.max(300, cv.clientWidth * 2); const g = cv.getContext('2d'), W = cv.width, H = cv.height; g.clearRect(0, 0, W, H); g.fillStyle = '#9aa3b5'; g.font = '20px sans-serif';
      const cw = W / Math.max(1, A.length); g.fillText('Misstöne', 4, 22); g.fillText('Töne außerhalb der Tonart', 4, 82); g.fillText('Lautstärke', 4, 142);
      A.forEach((x, i) => { g.fillStyle = col((x.dis - 0.15) * 1.7); g.fillRect(i * cw, 28, cw + 0.5, 36); g.fillStyle = col(x.off * 1.8); g.fillRect(i * cw, 88, cw + 0.5, 36); const lv = Math.max(0, Math.min(1, (20 * Math.log10(Math.max(1e-6, x.rms)) + 40) / 40)); g.fillStyle = '#4aa3ff'; g.fillRect(i * cw, 148 - 20 * lv, cw + 0.5, 20 * lv); });
      for (let b = 0; b < bars; b++) { g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(b * 4 * cw, 28, 1, 96); }
      const tips = []; if (dis > 0.4) tips.push('Viele Misstöne: Nimm eine ruhigere Tonart (Dur) oder schalte Effekte wie Acid oder Arp aus.'); if (off > 0.25) tips.push('Viele Töne außerhalb der Tonart: Drück bei „Melodie" neu oder aktiviere die Tonart-Sperre.'); if (clip > 20) tips.push('Der Klang übersteuert: Dreh Drums oder Bass im Mixer etwas runter.'); if (rmsDb < -26) tips.push('Der Song ist recht leise.'); if (rmsDb > -9) tips.push('Der Song ist sehr laut gemischt.');
      msg.innerHTML = '<b style="font-size:1.1rem">Note: ' + score + ' / 100</b> ' + (score >= 80 ? '🟢 klingt stimmig' : score >= 60 ? '🟡 geht, mit kleinen Misstönen' : '🔴 viele Misstöne') + '<br>Spannung/Misstöne: ' + Math.round(dis * 100) + ' % (Dur-Akkord ≈ 20 %, Cluster ≈ 70 %), außerhalb der Tonart: ' + Math.round(off * 100) + ' %, Lautstärke ' + res.rmsDb + ' dB, Spitze ' + res.peakDb + ' dB<br>' + (tips.length ? '• ' + tips.join('<br>• ') : 'Keine Auffälligkeiten.') + '<div style="opacity:.6;font-size:.8rem;margin-top:4px">Die App rechnet nur nach. Sie hört nicht, ob dir der Song gefällt.</div>';
    } catch (e) { msg.textContent = 'Das hat nicht geklappt: ' + e.message; }
    btn.disabled = false;
  }
  document.getElementById("kc-go").addEventListener("click", run); window.__klangRun = run; window.__kcAn = analyze;
})();

/* ---------- v135: Regler Wenig / Viel los ---------- */
(function density() {
  const box = document.getElementById('c-five'); if (!box) return;
  const w = document.createElement('div'); w.style.cssText = 'margin-top:10px';
  w.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:.85rem;opacity:.85"><span>🌙 Wenig los</span><span>🎆 Viel los</span></div><input id="dens" type="range" min="0" max="100" value="50" style="width:100%">';
  box.appendChild(w);
  const K = ['hat', 'open', 'cl', 'tom', 'lead', 'gtr', 'horn', 'tuba', 'bone', 'vary'], sl = document.getElementById('dens');
  sl.addEventListener('input', () => {
    if (!sl.__base) sl.__base = { ...st.mix, __v: sl.value };
    const f = 0.2 + sl.value / 100 * 1.6, B = sl.__base; sl.__base.__v = sl.value;
    K.forEach(k => { if (k in B) setMix(k, Math.max(0, Math.min(1, B[k] * (k === 'vary' ? 0.4 + f * 0.6 : f)))); });
    setMix('pad', Math.max(0, Math.min(0.6, B.pad * (2 - f * 0.8))));
  });
})();


try { if (!STYLES[st.style]) setStyle('dance'); } catch (e) {}

/* ---------- v142: Eigenes Lied laden und mit Musify bearbeiten ---------- */
(function ownSong() {
  const host = document.getElementById('c-trend'); if (!host) return;
  const card = document.createElement('div'); card.className = 'card'; card.id = 'c-own';
  card.innerHTML = '<div class="label"><span>🎧 Eigenes Lied bearbeiten</span></div><div style="font-size:.88rem;opacity:.85;margin-bottom:8px">Lade dein Lied (MP3, WAV, M4A). Musify erkennt das Tempo, legt einen Beat darüber, und du kannst alles zusammen speichern.</div>'
    + '<input id="own-file" type="file" accept="audio/*,.mp3,.wav,.m4a,.ogg" style="width:100%;margin-bottom:6px">'
    + '<div id="own-msg" style="font-size:.9rem;min-height:1.2em"></div>'
    + '<div id="own-ctl" style="display:none">'
    + '<div style="display:flex;gap:6px;margin:6px 0"><button id="own-early" class="oct-btn" style="flex:1">◀ Beat früher</button><button id="own-late" class="oct-btn" style="flex:1">Beat später ▶</button></div>'
    + '<div style="display:flex;justify-content:space-between;font-size:.85rem;margin-top:4px"><span>🎵 Lautstärke deines Lieds</span><span id="own-vv">100 %</span></div><input id="own-vol" type="range" min="0" max="150" value="100" style="width:100%">'
    + '<button id="own-detect" class="oct-btn" style="width:100%;margin-top:6px">🔍 Tempo und Takt neu erkennen</button>'
    + '<button id="own-four" class="oct-btn" style="width:100%;margin-top:6px">🥁 Four-on-the-Floor-Beat einsetzen</button>'
    + '<button id="own-only" class="oct-btn" style="width:100%;margin-top:6px">🎛 Nur Musify-Drums (Bass, Flächen, Melodie aus)</button>'
    + '<button id="own-play" class="play-btn" style="width:100%;margin-top:6px">▶ Lied + Beat abspielen</button>'
    + '<button id="own-save" class="oct-btn" style="width:100%;margin-top:6px">💾 Lied + Beat speichern (WAV/MP3)</button>'
    + '<button id="own-clear" class="oct-btn" style="width:100%;margin-top:6px">✖ Eigenes Lied wieder entfernen</button></div>';
  host.after(card);
  const $o = id => document.getElementById(id), msg = t => { $o('own-msg').textContent = t; };
  let U = null, usrc = null, ug = null, only = null;
  async function detect() {
    msg('Erkenne Tempo und Takt …'); await new Promise(r => setTimeout(r, 30));
    const b = U.buf, sr = b.sampleRate, ch0 = b.getChannelData(0), ch1 = b.numberOfChannels > 1 ? b.getChannelData(1) : ch0, N = 1024, H = 256, win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / (N - 1));
    const nf = Math.floor((b.length - N) / H), re = new Float32Array(N), im = new Float32Array(N); let prev = null; const fl = new Float32Array(nf);
    for (let f = 0; f < nf; f++) { const o = f * H; for (let i = 0; i < N; i++) { re[i] = (ch0[o + i] + ch1[o + i]) * 0.5 * win[i]; im[i] = 0; } window.__fft(re, im); const cur = new Float32Array(195); let sum = 0; for (let k = 5; k < 200; k++) { cur[k - 5] = Math.log1p(300 * Math.hypot(re[k], im[k])); if (prev) sum += Math.max(0, cur[k - 5] - prev[k - 5]); } fl[f] = sum; prev = cur; if (f % 4000 === 3999) await new Promise(r => setTimeout(r, 0)); }
    const sorted = Array.from(fl).sort((a, c) => a - c), med = sorted[Math.floor(sorted.length / 2)]; for (let i = 0; i < nf; i++) fl[i] = Math.max(0, fl[i] - med);
    const fps = sr / H, dur = b.duration;
    const score = (bpm, off) => { const per = 60 / bpm; let s = 0, n = 0; for (let t = off; t < dur - 1; t += per) { s += fl[Math.min(nf - 1, Math.floor(t * fps))]; n++; } return s / Math.max(1, n); };
    let best = [-1, 120, 0];
    for (let bpm = 90; bpm <= 160; bpm += 0.25) { const per = 60 / bpm; for (let off = 0; off < per; off += 0.02) { const v = score(bpm, off); if (v > best[0]) best = [v, bpm, off]; } }
    const b0 = best[1]; best = [-1, b0, 0];
    for (let bpm = b0 - 0.5; bpm <= b0 + 0.5; bpm += 0.02) { const per = 60 / bpm; for (let off = 0; off < per; off += 0.005) { const v = score(bpm, off); if (v > best[0]) best = [v, bpm, off]; } }
    U.bpm = Math.round(best[1] * 100) / 100; U.off = best[2]; apply();
  }
  function apply() { st.bpm = U.bpm; try { $('#bpm-slider').value = Math.round(U.bpm); $('#bpm-val').textContent = U.bpm; } catch (e) {} window.__userSong = { buf: U.buf, off: U.off, vol: +$o('own-vol').value / 100 }; msg('✔ ' + U.name + ': ' + Math.round(U.buf.duration) + ' s, Tempo ' + U.bpm + ' BPM, Beat startet bei ' + Math.round(U.off * 1000) + ' ms.'); }
  $o('own-file').addEventListener('change', async e => {
    const f = e.target.files[0]; if (!f) return; msg('Lade ' + f.name + ' …');
    try { initAudio(); const ab = await f.arrayBuffer(); const buf = await ctx.decodeAudioData(ab); U = { buf, name: f.name.replace(/\.[^.]+$/, ''), bpm: 120, off: 0 }; $o('own-ctl').style.display = 'block'; await detect(); }
    catch (err) { msg('Die Datei konnte nicht geöffnet werden: ' + err.message); }
  });
  $o('own-detect').addEventListener('click', () => { if (U) detect(); });
  const shift = d => { if (!U) return; U.off = Math.max(0, U.off + d); if (st.playing) { stop(); } apply(); };
  $o('own-early').addEventListener('click', () => shift(-0.01)); $o('own-late').addEventListener('click', () => shift(0.01));
  $o('own-vol').addEventListener('input', () => { $o('own-vv').textContent = $o('own-vol').value + ' %'; if (window.__userSong) window.__userSong.vol = +$o('own-vol').value / 100; if (ug) ug.gain.value = +$o('own-vol').value / 100; });
  $o('own-four').addEventListener('click', () => { const b = { ...curBeat() }; b.kick = 'x...x...x...x...'; b.cl = '....x.......x...'; b.snare = EMPTY16; b.hat = '..x...x...x...x.'; b.open = '..x...x...x...x.'; b.tom = EMPTY16; st.beat = b; try { renderBeat(); } catch (e) {} msg('Four-on-the-Floor-Beat ist eingesetzt.'); });
  $o('own-only').addEventListener('click', () => {
    if (!only) { only = { bass: st.mix.bass, lead: st.mix.lead, pad: st.mix.pad, vox: st.mix.vox, gtr: st.mix.gtr, horn: st.mix.horn, tuba: st.mix.tuba, bone: st.mix.bone }; Object.keys(only).forEach(k => setMix(k, 0)); $o('own-only').textContent = '🎛 Musify-Bass/Melodie wieder einschalten'; }
    else { Object.keys(only).forEach(k => setMix(k, only[k])); only = null; $o('own-only').textContent = '🎛 Nur Musify-Drums (Bass, Flächen, Melodie aus)'; }
  });
  $o('own-play').addEventListener('click', () => { if (st.playing) { stop(); return; } if (!U) return; play(false); });
  $o('own-save').addEventListener('click', () => { if (U) exportWav(false); });
  $o('own-clear').addEventListener('click', () => { if (st.playing) stop(); U = null; window.__userSong = null; $o('own-ctl').style.display = 'none'; $o('own-file').value = ''; msg('Eigenes Lied entfernt. Musify spielt wieder nur seine eigenen Songs.'); });
  const _play = play; play = function (song) {
    const r = _play.apply(this, arguments);
    try { if (window.__userSong && U && ctx) { try { usrc && usrc.stop(); } catch (e) {} usrc = ctx.createBufferSource(); usrc.buffer = U.buf; ug = ctx.createGain(); ug.gain.value = +$o('own-vol').value / 100; usrc.connect(ug); ug.connect(chain.master); const wh = songT0 - U.off; if (wh >= ctx.currentTime) usrc.start(wh); else usrc.start(ctx.currentTime, ctx.currentTime - wh); $o('own-play').textContent = '■ Stopp'; } } catch (e) { console.warn(e); }
    return r;
  };
  const _stop = stop; stop = function () { try { usrc && usrc.stop(); } catch (e) {} usrc = null; try { $o('own-play').textContent = '▶ Lied + Beat abspielen'; } catch (e) {} return _stop.apply(this, arguments); };
})();
/* ---------- v145: Bedienfreundlichkeit (Drehknöpfe, Play-Balken, Hilfe, Einfach, Groß) ---------- */
(function usability() {
  const css = document.createElement('style');
  css.textContent = `
  #pbar{position:fixed;left:0;right:0;bottom:calc(env(safe-area-inset-bottom,0px) + 68px);z-index:45;max-width:560px;margin:0 auto;display:flex;gap:8px;align-items:center;padding:6px 8px;background:rgba(15,19,29,.94);border-top:1px solid #242b3d;border-bottom:1px solid #242b3d;backdrop-filter:blur(6px)}
  @media (min-width:700px){#pbar{max-width:780px}}
  body.lefty #pbar{flex-direction:row-reverse}
  #pbar button{min-height:46px;border-radius:12px;font-size:1.05rem;padding:0 12px}
  #pbar #pb-play{flex:1;font-weight:700;letter-spacing:.5px}
  #pbar #pb-play.stop{background:#c62839;color:#fff}
  #pbar .pb-loud{display:flex;flex-direction:column;align-items:center;font-size:.62rem;color:var(--muted);width:78px}
  #pbar .pb-loud input{width:78px;accent-color:var(--accent)}
  body{padding-bottom:calc(env(safe-area-inset-bottom,0px) + 140px) !important}
  #vsb{bottom:calc(env(safe-area-inset-bottom,0px) + 170px) !important}
  #fab{bottom:calc(env(safe-area-inset-bottom,0px) + 132px) !important}
  #pop{position:fixed;right:8px;bottom:calc(env(safe-area-inset-bottom,0px) + 126px);z-index:60;background:#171c2b;border:1px solid #2f3852;border-radius:14px;padding:10px;display:none;flex-direction:column;gap:8px;min-width:230px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  #pop.on{display:flex}
  #pop .row{display:flex;gap:6px;align-items:center;font-size:.8rem;color:var(--muted)}
  #pop .row b{flex:1;font-weight:600;color:#dfe6f5}
  #pop .row button{min-height:38px;padding:0 10px}
  #pop .row button.sel{background:var(--accent);color:#06121a}
  #tip145{position:fixed;left:10px;right:10px;bottom:calc(env(safe-area-inset-bottom,0px) + 126px);z-index:60;max-width:520px;margin:0 auto;background:#10324a;border:1px solid var(--accent);border-radius:14px;padding:12px 14px;font-size:.95rem;display:none;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  #tip145.on{display:block}
  .hq{margin-left:8px;width:26px;height:26px;border-radius:50%;padding:0;min-height:0;font-size:.8rem;line-height:1;background:#232a3c;color:var(--accent);border:1px solid #34405e;flex:none}
  .hb{margin:6px 10px 2px;padding:8px 10px;border-radius:10px;background:#10324a;border-left:3px solid var(--accent);font-size:.82rem;line-height:1.35;color:#e6f2ff;display:none}
  .hb.on{display:block}
  body.nohelp .hq,body.nohelp .hb{display:none !important}
  .label{display:flex;align-items:center}
  body.knobs #c-sliders .mixgrid{display:none}
  .kgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(84px,1fr));gap:12px 6px;padding:6px 0}
  body:not(.knobs) .kgrid{display:none}
  .kn{display:flex;flex-direction:column;align-items:center;gap:2px;touch-action:none;user-select:none;-webkit-user-select:none}
  .kn.sub .kl{color:#8f9bb8}
  .kb{--p:.5;width:64px;height:64px;border-radius:50%;position:relative;touch-action:none;
    background:conic-gradient(from 225deg,var(--accent) calc(var(--p)*270deg),#27304a 0 270deg,transparent 0);
    -webkit-mask:radial-gradient(circle,transparent 0,transparent 0,#000 0);filter:drop-shadow(0 3px 4px rgba(0,0,0,.6))}
  .kb::before{content:"";position:absolute;inset:7px;border-radius:50%;
    background:radial-gradient(circle at 32% 28%,#5a6788 0,#2c3550 38%,#141a2b 100%);
    box-shadow:inset 0 2px 3px rgba(255,255,255,.28),inset 0 -4px 6px rgba(0,0,0,.55),0 4px 8px rgba(0,0,0,.7)}
  .kb::after{content:"";position:absolute;inset:0;border-radius:50%;transform:rotate(calc(-135deg + var(--p)*270deg));
    background:linear-gradient(#fff,#fff) 50% 11px/3px 13px no-repeat;filter:drop-shadow(0 0 2px rgba(0,229,255,.9))}
  .kv{font-size:.8rem;font-weight:700;color:#fff;margin-top:-2px}
  .kl{font-size:.68rem;color:var(--muted);text-align:center;line-height:1.1;max-width:84px}
  body.big .kb{width:84px;height:84px}
  body.big .kb::after{background-position:50% 14px;background-size:4px 17px}
  body.big .kgrid{grid-template-columns:repeat(auto-fill,minmax(104px,1fr))}
  body.big .kl{font-size:.8rem}body.big .kv{font-size:1rem}
  body.big button{min-height:48px;font-size:1.05rem}
  body.big{font-size:1.1rem}
  body.big #tabs button{min-height:62px;font-size:.78rem}
  body.big #tabs button .ti{font-size:1.5rem}
  body.big #pbar{bottom:calc(env(safe-area-inset-bottom,0px) + 80px)}
  body.big #pbar button{min-height:56px}
  `;
  document.head.appendChild(css);

  const $1 = id => document.getElementById(id);
  const get = (k, d) => { const v = lsGet('musify-' + k); return v === null ? d : v; };
  const CFG = { knobs: get('knobs', '1') === '1', big: get('big', '0') === '1', lefty: get('lefty', '0') === '1', help: get('help', '1') === '1' };
  const save = () => { lsSet('musify-knobs', CFG.knobs ? '1' : '0'); lsSet('musify-big', CFG.big ? '1' : '0'); lsSet('musify-lefty', CFG.lefty ? '1' : '0'); lsSet('musify-help', CFG.help ? '1' : '0'); };
  function applyCfg() {
    document.body.classList.toggle('knobs', CFG.knobs); document.body.classList.toggle('big', CFG.big);
    document.body.classList.toggle('lefty', CFG.lefty); document.body.classList.toggle('nohelp', !CFG.help);
    save(); syncPop();
  }

  /* ---- 1) Drehknöpfe ---- */
  const grid = document.querySelector('#c-sliders .mixgrid');
  const kg = document.createElement('div'); kg.className = 'kgrid'; grid.parentNode.insertBefore(kg, grid.nextSibling);
  const knobs = [];
  Array.from(grid.querySelectorAll('input[type=range]')).forEach(inp => {
    const lab = inp.previousElementSibling; if (!lab) return;
    const sub = /^[\s　]/.test(lab.textContent);
    let txt = lab.textContent.replace(/　/g, '').replace(/🔹/g, '').replace(/\d+\s*BPM/, '').trim();
    const cell = document.createElement('div'); cell.className = 'kn' + (sub ? ' sub' : '');
    const kb = document.createElement('div'); kb.className = 'kb';
    const kv = document.createElement('div'); kv.className = 'kv';
    const kl = document.createElement('div'); kl.className = 'kl'; kl.textContent = txt;
    cell.append(kb, kv, kl); kg.appendChild(cell);
    const mn = +inp.min, mx = +inp.max;
    const show = () => { const p = (inp.value - mn) / (mx - mn); kb.style.setProperty('--p', p.toFixed(3)); kv.textContent = inp.value; };
    let d = null;
    kb.addEventListener('pointerdown', e => { e.preventDefault(); kb.setPointerCapture(e.pointerId); d = { x: e.clientX, y: e.clientY, v: +inp.value }; });
    kb.addEventListener('pointermove', e => {
      if (!d) return; const span = mx - mn;
      let v = d.v + ((d.y - e.clientY) + (e.clientX - d.x)) / 170 * span;
      v = Math.round(Math.max(mn, Math.min(mx, v))); if (v === +inp.value) return;
      inp.value = v; inp.dispatchEvent(new Event('input', { bubbles: true })); show();
    });
    const end = () => { if (d) { inp.dispatchEvent(new Event('change', { bubbles: true })); } d = null; };
    kb.addEventListener('pointerup', end); kb.addEventListener('pointercancel', end);
    kb.addEventListener('dblclick', () => { inp.value = inp.defaultValue; inp.dispatchEvent(new Event('input', { bubbles: true })); show(); });
    knobs.push({ inp, show });
    show();
  });
  setInterval(() => { if (CFG.knobs) knobs.forEach(k => k.show()); }, 500);

  /* ---- 2) Fester Play-Balken ---- */
  const bar = document.createElement('div'); bar.id = 'pbar';
  bar.innerHTML = '<button id="pb-play" class="play-btn">▶ PLAY</button><button id="pb-hit" title="Neuer Hit">🎲</button><button id="pb-undo" title="Rückgängig">↶</button><div class="pb-loud">📢<input type="range" id="pb-loud" min="0" max="100" value="75"></div><button id="pb-tip" title="Was kann ich jetzt tun?">💡</button><button id="pb-set" title="Bedienung">⚙</button>';
  document.body.appendChild(bar);
  const play = $1('btn-play'), hit = $1('btn-newhit'), loud = $1('mix-loud'), pl = $1('pb-loud');
  const mirror = () => { const b = $1('pb-play'); b.textContent = play.textContent; b.classList.toggle('stop', play.classList.contains('stop')); pl.value = loud.value; };
  new MutationObserver(mirror).observe(play, { childList: true, characterData: true, subtree: true, attributes: true });
  setInterval(mirror, 700); mirror();
  $1('pb-play').addEventListener('click', () => play.click());
  $1('pb-hit').addEventListener('click', () => hit.click());
  $1('pb-undo').addEventListener('click', () => { try { doUndo(); } catch (e) {} });
  pl.addEventListener('input', () => { loud.value = pl.value; loud.dispatchEvent(new Event('input', { bubbles: true })); });

  /* ---- Einstellungs-Fenster ---- */
  const pop = document.createElement('div'); pop.id = 'pop';
  pop.innerHTML = '<div class="row"><b>Regler</b><button data-c="knobs" data-v="1">🎛 Knöpfe</button><button data-c="knobs" data-v="0">Schieber</button></div>'
    + '<div class="row"><b>Größe</b><button data-c="big" data-v="0">Normal</button><button data-c="big" data-v="1">Groß</button></div>'
    + '<div class="row"><b>Hand</b><button data-c="lefty" data-v="0">Rechts</button><button data-c="lefty" data-v="1">Links</button></div>'
    + '<div class="row"><b>Hilfe-Blasen</b><button data-c="help" data-v="1">An</button><button data-c="help" data-v="0">Aus</button></div>'
    + '<div class="row"><b>Ansicht</b><button data-c="easy" data-v="1">🙂 Einfach</button><button data-c="easy" data-v="0">🛠 Profi</button></div>';
  document.body.appendChild(pop);
  function syncPop() {
    pop.querySelectorAll('button').forEach(b => {
      const c = b.dataset.c, v = b.dataset.v === '1';
      const cur = c === 'easy' ? UI.easy : CFG[c];
      b.classList.toggle('sel', cur === v);
    });
  }
  pop.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return; const c = b.dataset.c, v = b.dataset.v === '1';
    if (c === 'easy') { setMode(v); markPro(); } else { CFG[c] = v; }
    applyCfg();
  });
  $1('pb-set').addEventListener('click', () => { pop.classList.toggle('on'); tip.classList.remove('on'); syncPop(); });

  /* ---- 💡 Was kann ich jetzt tun? ---- */
  const tip = document.createElement('div'); tip.id = 'tip145'; document.body.appendChild(tip);
  let tn = 0;
  const idea = [
    'Tippe auf 🎲 – das mischt einen ganz neuen Song für dich.',
    'Wähle oben einen anderen Stil – jeder klingt komplett anders.',
    'Drehe am Knopf „Tempo“: schneller = tanzbar, langsamer = chillig.',
    'Gefällt dir etwas? Speichere es unten bei „Song speichern“ oder halte einen Favoriten-Platz.',
    'Falsch geklickt? ↶ nimmt die letzte Änderung zurück.',
    'Mit „Profi“ (⚙) findest du Editoren für eigene Noten und Beats.'
  ];
  $1('pb-tip').addEventListener('click', () => {
    pop.classList.remove('on');
    const playing = (typeof st !== 'undefined') && st.playing;
    tip.textContent = '💡 ' + (!playing ? 'Drück ▶ PLAY – dann hörst du sofort Musik.' : idea[tn++ % idea.length]);
    tip.classList.add('on'); clearTimeout(tip._t); tip._t = setTimeout(() => tip.classList.remove('on'), 6000);
  });
  tip.addEventListener('click', () => tip.classList.remove('on'));

  /* ---- 3) Hilfe-Blasen ---- */
  const HELP = {
    'c-sliders': 'Drehknöpfe für alles: Tempo, Schlagzeug, Bass, Melodie … Ziehe einen Knopf nach oben oder rechts = mehr, nach unten oder links = weniger. Doppeltipp = zurück auf Anfang.',
    'c-style': 'Hier wählst du die Musikrichtung. Ein Tipp – und alles klingt anders.',
    'c-trend': 'Beliebte Stile und Teilen mit Freunden.',
    'c-easy': 'Kurz-Anleitung: 1. Stil wählen, 2. PLAY, 3. mit 🎲 mischen.',
    'c-pad': 'Wische mit dem Finger über das Feld: oben/unten = Energie, links/rechts = Klang.',
    'c-oct': 'Lege fest, wie hoch oder tief und wie laut die Melodie spielt.',
    'c-fx': 'Effekte live zuschalten, z. B. Hall oder Filter – während die Musik läuft.',
    'c-dj': 'DJ-Tricks: Stopp, Wirbel, Break – für Show-Momente.',
    'c-song': 'Baue aus deinen Teilen einen ganzen Song mit Aufbau und Drop.',
    'c-notes': 'Zeichne eigene Melodie-Noten. Tippe aufs Raster, um eine Note zu setzen oder zu löschen.',
    'c-beat': 'Tippe Kästchen an, um Schlagzeug-Töne an- und auszuschalten.',
    'c-bass': 'Lege fest, welche Bass-Töne wann kommen.',
    'c-gtr': 'Eigene Gitarren-Muster zeichnen.',
    'c-horn': 'Eigene Bläser-Muster zeichnen.',
    'c-tuba': 'Eigene Tuba-Töne zeichnen.',
    'c-bone': 'Eigene Posaunen-Töne zeichnen.',
    'c-chords': 'Wähle die Akkorde (Harmonien) deines Songs.',
    'c-voice': 'Nimm deine Stimme auf und mische sie in den Song.',
    'c-save': 'Exportiere deinen Song als Audio-Datei und teile ihn.',
    'c-proj': 'Speichere ganze Projekte und lade sie später weiter.',
    'c-slots': 'Tippen = laden, lange halten = deinen aktuellen Sound speichern.',
    'c-check': 'Technischer Test: prüft, ob Töne zu laut oder zu leise sind.'
  };
  function addHelp() {
    document.querySelectorAll('.card').forEach(c => {
      if (c.dataset.hq) return;
      const lab = c.querySelector(':scope > .label'); const t = HELP[c.id]; if (!lab || !t) return;
      const q = document.createElement('button'); q.className = 'hq'; q.textContent = '?'; q.setAttribute('aria-label', 'Hilfe');
      const hb = document.createElement('div'); hb.className = 'hb'; hb.textContent = t;
      q.addEventListener('click', ev => { ev.stopPropagation(); hb.classList.toggle('on'); });
      lab.appendChild(q); c.querySelector(':scope > .label').insertAdjacentElement('afterend', hb); c.dataset.hq = '1';
      q.style.marginLeft = 'auto'; lab.style.paddingRight = '8px';
    });
  }

  /* ---- 4) Einfach-Modus: Profi-Karten verstecken ---- */
  const PRO = ['c-sliders', 'c-notes', 'c-remix', 'c-sing', 'c-jam', 'c-band', 'c-bbox', 'c-evo', 'c-check', 'c-proj', 'c-song'];
  function markPro() {
    PRO.forEach(id => { const e = $1(id); if (e && !e.classList.contains('easy-only')) e.classList.add('pro'); });
    applyView();
  }
  if (lsGet('musify-mode') === null) UI.easy = true;
  markPro(); setTimeout(() => { markPro(); addHelp(); }, 800); addHelp();
  applyCfg();
  window.addEventListener('scroll', () => { tip.classList.remove('on'); }, { passive: true });
})();

