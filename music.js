
// ----------------------------------------------------------------------------
// МУЗЫКА: простой шаговый секвенсор на Web Audio (генерируемые циклы)
// ----------------------------------------------------------------------------
const SCALES = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10], pent: [0, 2, 4, 7, 9], dorian: [0, 2, 3, 5, 7, 9, 10], phryg: [0, 1, 3, 5, 7, 8, 10] };
const TRACK_DEFS = {
    title:    { seed: 7, root: 62, sc: 'major', bpm: 88, lead: 'triangle', bass: 'sine', drums: 'none', rest: .3, arp: true, soft: true },
    studio:   { seed: 11, root: 60, sc: 'pent', bpm: 118, lead: 'square', bass: 'triangle', drums: 'four', rest: .25 },
    prison:   { seed: 22, root: 57, sc: 'minor', bpm: 90, lead: 'triangle', bass: 'sawtooth', drums: 'half', rest: .5 },
    dinner:   { seed: 33, root: 62, sc: 'major', bpm: 84, lead: 'sine', bass: 'triangle', drums: 'none', rest: .3, arp: true },
    hall:     { seed: 44, root: 64, sc: 'pent', bpm: 108, lead: 'square', bass: 'triangle', drums: 'half', rest: .3 },
    kitchen:  { seed: 55, root: 62, sc: 'major', bpm: 134, lead: 'square', bass: 'triangle', drums: 'four', rest: .2 },
    radio:    { seed: 66, root: 55, sc: 'minor', bpm: 126, lead: 'sawtooth', bass: 'sawtooth', drums: 'four', rest: .3, hat: true },
    archive:  { seed: 77, root: 59, sc: 'dorian', bpm: 68, lead: 'sine', bass: 'triangle', drums: 'none', rest: .5, arp: true },
    backstage:{ seed: 88, root: 52, sc: 'phryg', bpm: 100, lead: 'triangle', bass: 'sawtooth', drums: 'half', rest: .4 },
    control:  { seed: 99, root: 57, sc: 'dorian', bpm: 112, lead: 'square', bass: 'sawtooth', drums: 'half', rest: .35, arp: true },
    secret:   { seed: 12, root: 65, sc: 'major', bpm: 76, lead: 'sine', bass: 'sine', drums: 'none', rest: .35, arp: true, soft: true },
    lounge:   { seed: 13, root: 60, sc: 'major', bpm: 86, lead: 'triangle', bass: 'sine', drums: 'none', rest: .35, arp: true, soft: true },
    gameshow: { seed: 14, root: 62, sc: 'major', bpm: 138, lead: 'square', bass: 'square', drums: 'four', rest: .15, hat: true },
    workshop: { seed: 15, root: 55, sc: 'dorian', bpm: 118, lead: 'sawtooth', bass: 'square', drums: 'half', rest: .3, arp: true },
    static:   { seed: 16, root: 50, sc: 'phryg', bpm: 62, lead: 'sine', bass: 'sawtooth', drums: 'none', rest: .55, soft: true },
    upper:    { seed: 17, root: 57, sc: 'dorian', bpm: 80, lead: 'triangle', bass: 'sine', drums: 'none', rest: .45, arp: true, soft: true },
    pantry:   { seed: 18, root: 62, sc: 'major', bpm: 112, lead: 'square', bass: 'triangle', drums: 'half', rest: .35, soft: true },
    booth:    { seed: 19, root: 55, sc: 'minor', bpm: 96, lead: 'sine', bass: 'sawtooth', drums: 'half', rest: .4, hat: true },
    office:   { seed: 20, root: 60, sc: 'pent', bpm: 92, lead: 'triangle', bass: 'sine', drums: 'none', rest: .5, arp: true, soft: true },
    blank1:   { seed: 21, root: 59, sc: 'dorian', bpm: 70, lead: 'sine', bass: 'sine', drums: 'none', rest: .55, arp: true, soft: true },
    blank2:   { seed: 22, root: 57, sc: 'minor', bpm: 110, lead: 'sawtooth', bass: 'sawtooth', drums: 'half', rest: .35, hat: true },
    blank3:   { seed: 23, root: 62, sc: 'major', bpm: 64, lead: 'sine', bass: 'triangle', drums: 'none', rest: .5, arp: true, soft: true },
    blank4:   { seed: 24, root: 64, sc: 'pent', bpm: 96, lead: 'triangle', bass: 'triangle', drums: 'half', rest: .4 },
    blank5:   { seed: 25, root: 65, sc: 'major', bpm: 128, lead: 'square', bass: 'square', drums: 'four', rest: .2, hat: true },
    blank6:   { seed: 26, root: 60, sc: 'major', bpm: 120, lead: 'square', bass: 'triangle', drums: 'half', rest: .3 },
    blank7:   { seed: 27, root: 52, sc: 'dorian', bpm: 124, lead: 'sawtooth', bass: 'square', drums: 'half', rest: .3, arp: true },
    blank8:   { seed: 28, root: 48, sc: 'phryg', bpm: 58, lead: 'sine', bass: 'sawtooth', drums: 'none', rest: .6, soft: true },
    blank9:   { seed: 29, root: 62, sc: 'pent', bpm: 72, lead: 'sine', bass: 'sine', drums: 'none', rest: .45, arp: true, soft: true },
    blank10:  { seed: 30, root: 57, sc: 'dorian', bpm: 100, lead: 'triangle', bass: 'triangle', drums: 'half', rest: .4 },
    b_puzzles:{ seed: 101, root: 52, sc: 'phryg', bpm: 150, lead: 'square', bass: 'sawtooth', drums: 'four', rest: .2, hat: true },
    b_wpnz:   { seed: 102, root: 50, sc: 'minor', bpm: 138, lead: 'sawtooth', bass: 'sawtooth', drums: 'four', rest: .3 },
    b_duo:    { seed: 103, root: 55, sc: 'dorian', bpm: 152, lead: 'square', bass: 'sawtooth', drums: 'four', rest: .15, hat: true },
    b_chef:   { seed: 104, root: 57, sc: 'major', bpm: 164, lead: 'square', bass: 'triangle', drums: 'four', rest: .15, hat: true },
    b_dj:     { seed: 105, root: 53, sc: 'minor', bpm: 140, lead: 'sawtooth', bass: 'square', drums: 'four', rest: .25, hat: true },
    b_claper: { seed: 106, root: 51, sc: 'phryg', bpm: 128, lead: 'triangle', bass: 'sawtooth', drums: 'half', rest: .3 },
    rhythm:   { seed: 107, root: 57, sc: 'minor', bpm: 130, lead: 'square', bass: 'sawtooth', drums: 'four', rest: .4, hat: true },
    cook:     { seed: 108, root: 60, sc: 'major', bpm: 126, lead: 'square', bass: 'triangle', drums: 'half', rest: .2 },
    ending:   { seed: 109, root: 60, sc: 'major', bpm: 96, lead: 'triangle', bass: 'triangle', drums: 'half', rest: .25, arp: true }
};
function rngMaker(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Композиция: 48 тактов, шесть частей (A, A2, B, B2, мост, A3). У каждой своя гармония, мотив, бас, арпеджио и ударные.
const PROGS_MAJ = [[0, 4, 5, 3], [0, 5, 3, 4], [0, 3, 4, 3], [0, 2, 5, 4], [5, 3, 0, 4], [0, 2, 3, 4], [3, 4, 2, 5]];
const PROGS_MIN = [[0, 5, 2, 6], [0, 3, 4, 0], [0, 6, 5, 6], [0, 5, 3, 4], [0, 2, 6, 3], [5, 6, 0, 0], [0, 3, 6, 2]];
const PROGS_PHR = [[0, 1, 0, 6], [0, 1, 5, 6], [0, 6, 5, 1], [0, 5, 6, 0], [0, 3, 1, 0]];
const RHYTHMS = [[0, 3, 6, 8, 10, 12], [0, 2, 4, 6, 8, 12, 14], [0, 4, 6, 8, 12], [0, 3, 8, 11], [0, 2, 3, 6, 8, 10, 11, 14], [0, 6, 8, 14], [0, 4, 8, 10, 12, 14], [0, 3, 6, 9, 12], [0, 2, 6, 8, 11, 14]];
const BASS_PATS = {
    P0: [[0, 'r', 3], [6, 'r', 2], [8, 'f', 3], [12, 'r', 3]],
    P1: [[0, 'r', 2], [2, 'o', 2], [4, 'r', 2], [6, 'o', 2], [8, 'r', 2], [10, 'o', 2], [12, 'r', 2], [14, 'f', 2]],
    P2: [[0, 'r', 8], [8, 'f', 8]],
    P3: [[0, 'r', 3], [3, 'r', 3], [6, 'f', 2], [8, 'r', 3], [11, 'r', 2], [14, 'o', 2]]
};
const ARP_SEQS = [[0, 1, 2, 3, 2, 1, 2, 3], [0, 2, 1, 3, 2, 1, 3, 2], [0, 1, 2, 1, 3, 2, 1, 2], [3, 2, 1, 0, 1, 2, 3, 2]];
function buildTrack(def, dark) {
    const rnd = rngMaker(def.seed), pick = a => a[Math.floor(rnd() * a.length)];
    const minorish = dark || def.sc === 'minor' || def.sc === 'dorian' || def.sc === 'phryg';
    const S = dark ? SCALES.minor : (def.sc === 'pent' ? SCALES.major : SCALES[def.sc]);
    const pentMask = !dark && def.sc === 'pent';
    const root = def.root - (dark ? 5 : 0), rest = def.rest + (dark ? .2 : 0);
    const progPool = dark ? PROGS_MIN : (def.sc === 'phryg' ? PROGS_PHR : (minorish ? PROGS_MIN : PROGS_MAJ));
    const deg = d => { let dd = ((d % 7) + 7) % 7; if (pentMask) { if (dd === 3) d -= 1; if (dd === 6) d -= 1; dd = ((d % 7) + 7) % 7; } return root + 12 * Math.floor(d / 7) + S[dd]; };
    const mkMotif = (rhy) => {   // мотив одного такта: [шаг, смещение в ступенях от основы аккорда, длина]
        let cur = pick([0, 2, 4]), out = [];
        rhy.forEach((st, k) => {
            if (k > 0 && st % 8 !== 0 && rnd() < rest * .45) return;
            if (st % 8 === 0) cur = pick([0, 2, 4, 7, 2, 4]); else { cur += pick([-2, -1, -1, 0, 1, 1, 2]); if (cur > 8) cur -= 2; if (cur < -3) cur += 2; }
            out.push([st, cur]);
        });
        return out.map((n, k) => [n[0], n[1], Math.min(6, (k + 1 < out.length ? out[k + 1][0] : 16) - n[0])]);
    };
    const vary = (m, sh) => m.map(([st, o, l]) => [st, st % 8 === 0 ? o : o + sh, l]);
    const cadence = () => [[0, pick([0, 2, 4]), 6], [8, pick([0, 2]), 8]];
    const mkPhrase = (m, alt) => [m, alt || vary(m, pick([-2, 2, 1])), vary(m, pick([2, 3, -1])), cadence()];
    const mA = mkMotif(pick(RHYTHMS)), mB = mkMotif(pick(RHYTHMS)), mA2 = vary(mA, 1), mC = [[0, pick([0, 2, 4]), 14], [8, pick([2, 4, 7]), 8]];
    const progA = pick(progPool), progB = pick(progPool), progC = pick(progPool);
    const bassBase = def.drums === 'four' ? pick(['P1', 'P0']) : (def.drums === 'half' ? pick(['P0', 'P3']) : 'P2');
    const bassB = def.drums === 'none' ? 'P0' : (bassBase === 'P1' ? 'P3' : 'P1');
    const arpSeq = [pick(ARP_SEQS), pick(ARP_SEQS)];
    const defs = [
        { prog: progA, ms: mkPhrase(mA), oct: 0, bass: bassBase, dr: 1, arp: !!def.arp, pad: !!def.soft, rep: 0 },
        { prog: progA, ms: mkPhrase(mA2, vary(mA, -1)), oct: 0, bass: bassBase, dr: 1, arp: true, pad: true, rep: 1 },
        { prog: progB, ms: mkPhrase(mB), oct: 0, bass: bassB, dr: 2, arp: !!def.arp, pad: false, rep: 0, hi: 1 },
        { prog: progB, ms: mkPhrase(vary(mB, 1), mB), oct: 1, bass: bassB, dr: 2, arp: true, pad: true, rep: 1, hi: 1 },
        { prog: progC, ms: [mC, mC, vary(mC, 1), cadence()], oct: 0, bass: 'P2', dr: 0, arp: true, pad: true, rep: 0, bridge: 1 },
        { prog: progA, ms: mkPhrase(mA, vary(mA2, 2)), oct: 1, bass: bassBase, dr: 1, arp: true, pad: true, rep: 1 }
    ];
    const len = 48 * 16, lead = new Array(len).fill(null), bass = lead.slice(), arp = lead.slice(), pad = lead.slice(), bars = [];
    defs.forEach((sec, si) => {
        for (let k = 0; k < 8; k++) {
            const bar = si * 8 + k, base = bar * 16;
            let c = sec.prog[k % 4]; if (k === 7 && si !== 4) c = (si % 2 ? 4 : sec.prog[3]);   // полукаданс в конце части
            const ph = k < 4 ? 0 : 1, mot = sec.ms[k % 4];
            bars.push({ dr: sec.dr, fill: k === 7 && !sec.bridge, hat: !!def.hat && sec.dr > 0, bridge: !!sec.bridge });
            mot.forEach(([st, o, l]) => {
                if (sec.bridge && st > 0 && rnd() < .2) return;
                let d = c + o + (sec.hi ? 1 : 0) + (sec.oct ? 7 : 0);
                if (k === 3 || k === 7) d = c + (st === 0 ? pick([0, 2, 4]) : (si === 4 ? 0 : pick([0, 2])));
                let m = deg(d) + 12; while (m > 93) m -= 12; lead[base + st] = [m, l];
            });
            BASS_PATS[sec.bass].forEach(([st, t, l]) => { bass[base + st] = [deg(c + (t === 'f' ? 4 : 0)) - 12 + (t === 'o' ? 12 : 0), l]; });
            if (sec.arp) { const seq = arpSeq[si % 2], tones = [0, 2, 4, 7]; for (let j = 0; j < 8; j++) { let m = deg(c + tones[seq[j]]) + 12; while (m > 93) m -= 12; arp[base + j * 2] = m; } }
            if (sec.pad && k % 2 === 0) pad[base] = [deg(c), deg(c + 2), deg(c + 4)];
        }
    });
    return { bpm: def.bpm * (dark ? ((def.seed >= 101 && def.seed <= 106) ? 0.86 : 0.7) : 1), len, lead, bass, arp, pad, bars, def, dark };
}
const music = {
    cur: null, track: null, step: 0, nextT: 0, timer: null, cache: {}, master: null, noiseBuf: null,
    set(name, dark) {
        const key = name ? name + (dark ? '*' : '') : null;
        if (key === this.cur) return;
        this.cur = key; this.step = 0; this.nextT = 0;
        if (this.master && audio.ctx) { const g = this.master.gain, n = audio.ctx.currentTime; g.cancelScheduledValues(n); g.setValueAtTime(0.0001, n); g.linearRampToValueAtTime(Math.max(0.0001, settings.music), n + 0.7); }
        if (!name || !TRACK_DEFS[name]) { this.track = null; return; }
        this.track = this.cache[key] || (this.cache[key] = buildTrack(TRACK_DEFS[name], dark));
        if (!this.timer) this.timer = setInterval(() => this.tick(), 60);
    },
    prep() {
        const c = audio.ctx;
        if (!this.master) { this.master = c.createGain(); this.master.gain.value = settings.music; this.filter = c.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 18000; this.master.connect(this.filter); this.filter.connect(c.destination); }
        if (this.filter) this.filter.frequency.value = killRoute() ? 1100 : 18000;
        if (!this.noiseBuf) { const b = c.createBuffer(1, c.sampleRate * 0.25, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b; }
    },
    tick() {
        if (!this.track || audio.muted || !audio.ctx || audio.ctx.state !== 'running') { this.nextT = 0; return; }
        this.prep();
        const c = audio.ctx, tr = this.track, sd = 60 / tr.bpm / 4;
        if (this.nextT < c.currentTime) this.nextT = c.currentTime + 0.05;
        while (this.nextT < c.currentTime + 0.22) { this.play(this.step % tr.len, this.nextT, sd); this.nextT += sd; this.step++; }
    },
    note(m, t, len, type, vol, pad) {
        const c = audio.ctx, o = c.createOscillator(), g = c.createGain();
        o.type = type; o.frequency.value = 440 * Math.pow(2, (m - 69) / 12); if (killRoute()) o.detune.value = -70;
        if (pad) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.25); g.gain.setValueAtTime(vol, t + len * 0.6); g.gain.linearRampToValueAtTime(0.0001, t + len); } else { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len); }
        o.connect(g); g.connect(this.master); o.start(t); o.stop(t + len + 0.02);
    },
    drum(kind, t) {
        const c = audio.ctx;
        if (kind === 'kick') {
            const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
            g.gain.setValueAtTime(0.09, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.16);
        } else {
            const s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter();
            s.buffer = this.noiseBuf; f.type = 'highpass'; f.frequency.value = kind === 'hat' ? 7000 : 1800;
            g.gain.setValueAtTime(kind === 'hat' ? 0.02 : 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + (kind === 'hat' ? 0.04 : 0.11));
            s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + 0.13);
        }
    },
    play(i, t, sd) {
        const tr = this.track, d = tr.def, soft = d.soft ? 0.6 : 1, dark = tr.dark ? 0.8 : 1, st = i % 16, bar = tr.bars[Math.floor(i / 16)];
        const L = tr.lead[i], B = tr.bass[i], P = tr.pad[i];
        if (L) this.note(L[0], t, sd * (L[1] + .6), d.lead, 0.03 * soft * dark * (bar.bridge ? .8 : 1));
        if (B) this.note(B[0], t, sd * (B[1] + .6), d.bass, 0.05 * soft);
        if (tr.arp[i] != null) this.note(tr.arp[i], t, sd * 1.4, 'triangle', 0.016 * soft);
        if (P) P.forEach(m => this.note(m, t, sd * 15, 'sine', 0.011, true));
        if (d.drums !== 'none' && !(tr.dark && !String(this.cur).startsWith('b_')) && bar.dr > 0) {
            if (d.drums === 'four' ? st % 4 === 0 : (st === 0 || st === 10 || (bar.dr === 2 && st === 6))) this.drum('kick', t);
            if (d.drums === 'four' ? (st === 4 || st === 12) : st === 8) this.drum('snare', t);
            if (bar.fill && st >= 12 && st % 1 === 0 && st !== 12) this.drum('snare', t);
            if (bar.hat && st % 2 === 1) this.drum('hat', t);
            if (bar.dr === 2 && d.drums === 'four' && st % 4 === 2) this.drum('hat', t);
        }
    }
};
