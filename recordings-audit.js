#!/usr/bin/env node
/* Audit recordings with the app's own detector and optionally export tap features
 * for train-ai.js. This is a measurement tool, not an accuracy claim.
 *
 * Manifest CSV (one row per recording):
 *   file,cylinder_id,test_id,fill_pct,object,material,force_n,mic_angle_deg,mic_distance_m,impact_vertex,truth_label
 *
 * Only file is required. fill_pct is the weighed liquid height (0-100) and is
 * required only when exporting training features. Audio must be mono float32
 * PCM at 48 kHz, or an ffmpeg binary must be available to convert it.
 *
 * Usage:
 *   node recordings-audit.js manifest.csv
 *   node recordings-audit.js manifest.csv --features tap-features.csv
 *   TAKTAK_FFMPEG=/path/to/ffmpeg node recordings-audit.js manifest.csv
 */
'use strict';

const fs = require('fs');
const path = require('path');
const os = require('os');
const { spawnSync } = require('child_process');
const T = require('./core.js');

const SR = 48000;

function splitCsvLine(line) {
  const out = []; let cur = '', quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (quoted) {
      if (c === '"') { if (line[i + 1] === '"') { cur += '"'; i++; } else quoted = false; }
      else cur += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { out.push(cur); cur = ''; }
    else cur += c;
  }
  out.push(cur); return out;
}

function parseCsv(text) {
  const lines = text.split(/\r?\n/).filter(l => l.trim() && !l.trim().startsWith('#'));
  if (!lines.length) return [];
  const head = splitCsvLine(lines[0]).map(s => s.trim());
  return lines.slice(1).map(line => {
    const vals = splitCsvLine(line), row = {};
    head.forEach((h, i) => { row[h] = vals[i] === undefined ? '' : vals[i].trim(); });
    return row;
  });
}

function num(v) {
  if (v === null || v === undefined || String(v).trim() === '') return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
}

function med(a) {
  const s = a.filter(Number.isFinite).sort((x, y) => x - y);
  if (!s.length) return null;
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

function csvCell(v) {
  const s = String(v === null || v === undefined ? '' : v);
  return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

function loadPcm(file, ffmpeg, index) {
  if (!fs.existsSync(file)) throw new Error('File not found: ' + file);
  if (/\.pcm$/i.test(file)) {
    const b = fs.readFileSync(file), x = new Float32Array(Math.floor(b.length / 4));
    for (let i = 0; i < x.length; i++) x[i] = b.readFloatLE(i * 4);
    return x;
  }
  const bin = ffmpeg || process.env.TAKTAK_FFMPEG || 'ffmpeg';
  const tmp = path.join(os.tmpdir(), 'taktak-audit-' + process.pid + '-' + index + '.pcm');
  const r = spawnSync(bin, ['-hide_banner', '-loglevel', 'error', '-i', file,
    '-ac', '1', '-ar', String(SR), '-f', 'f32le', '-acodec', 'pcm_f32le', '-y', tmp], { encoding: 'utf8' });
  if (r.error || r.status !== 0) {
    throw new Error('Could not decode ' + file + ' with ' + bin + '. Install ffmpeg or convert to mono f32le PCM at 48 kHz.' + (r.stderr ? ' ' + r.stderr.trim() : ''));
  }
  const b = fs.readFileSync(tmp);
  fs.unlinkSync(tmp);
  const x = new Float32Array(Math.floor(b.length / 4));
  for (let i = 0; i < x.length; i++) x[i] = b.readFloatLE(i * 4);
  return x;
}

function auditOne(file, row, ffmpeg, index) {
  const x = loadPcm(file, ffmpeg, index);
  const norm = T.normalizeClip(x, 0.35);
  if (norm.clipped) return { taps: 0, features: [], clipped: true, silent: false, result: null, reason: 'clipped', duration: x.length / SR, decayMed: null, centroidMed: null, peakMed: null };
  if (norm.peak < 0.00001) return { taps: 0, features: [], clipped: false, silent: true, result: null, reason: 'silent', duration: x.length / SR, decayMed: null, centroidMed: null, peakMed: null };
  const wins = T.detectTaps(x, SR);
  const features = wins.map(w => T.tapFeatures(w, SR));
  const clean = features.filter(f => f && !f.clipped && Number.isFinite(f.decayMs) && f.decayMs >= 8);
  const result = T.analyze(features);
  return {
    taps: wins.length,
    features: clean,
    clipped: false,
    silent: false,
    result,
    reason: result.ok ? null : result.reason,
    decayMed: med(clean.map(f => f.decayMs)),
    centroidMed: med(clean.map(f => f.centroidHz)),
    peakMed: med(clean.map(f => f.peakHz)),
    duration: x.length / SR
  };
}

function main(argv) {
  const args = argv.slice(2);
  const manifest = args.find(a => !a.startsWith('--'));
  if (!manifest) {
    console.error('Usage: node recordings-audit.js manifest.csv [--out audit.csv] [--features tap-features.csv] [--ffmpeg path]');
    process.exit(2);
  }
  const opt = (name, fallback) => {
    const i = args.indexOf(name);
    return i >= 0 && args[i + 1] ? args[i + 1] : fallback;
  };
  const out = opt('--out', 'recordings-audit.csv');
  const featuresOut = opt('--features', null);
  const ffmpeg = opt('--ffmpeg', null);
  const rows = parseCsv(fs.readFileSync(manifest, 'utf8'));
  if (!rows.length) { console.error('No rows in ' + manifest); process.exit(2); }

  const audit = [];
  const featureRows = [];
  let answered = 0, refused = 0, failed = 0;
  rows.forEach((row, i) => {
    const file = row.file;
    if (!file) { failed++; console.error('Row ' + (i + 2) + ': missing file'); return; }
    try {
      const a = auditOne(file, row, ffmpeg, i);
      audit.push({
        file, object: row.object || '', material: row.material || '',
        force_n: row.force_n || '', mic_angle_deg: row.mic_angle_deg || '',
        mic_distance_m: row.mic_distance_m || '', impact_vertex: row.impact_vertex || '',
        truth_label: row.truth_label || '', duration_s: +a.duration.toFixed(2),
        taps: a.taps, decay_median_ms: a.decayMed === null ? '' : +a.decayMed.toFixed(1),
        centroid_median_hz: a.centroidMed === null ? '' : +a.centroidMed.toFixed(0),
        peak_median_hz: a.peakMed === null ? '' : +a.peakMed.toFixed(0),
        answered: a.result && a.result.ok ? 1 : 0,
        pct: a.result && a.result.ok ? a.result.pct : '',
        reason: a.reason || '',
        calibration: a.result && a.result.cal ? a.result.cal : ''
      });
      if (a.result && a.result.ok) answered++; else refused++;
      if (featuresOut && row.cylinder_id && row.test_id &&
          (num(row.fill_pct) !== null || (row.hollow !== '' && row.hollow != null && num(row.hollow) !== null))) {
        const n = a.features.length;
        a.features.forEach((f, k) => {
          featureRows.push({
            cylinder_id: row.cylinder_id, test_id: row.test_id,
            tap_index: k + 1, tap_count: n,
            decay_ms: +f.decayMs.toFixed(3), centroid_hz: +f.centroidHz.toFixed(3),
            peak_hz: +f.peakHz.toFixed(3), fill_pct: num(row.fill_pct),
            hollow: row.hollow === '' || row.hollow == null ? '' : num(row.hollow)
          });
        });
      }
      console.log(file + ': ' + a.taps + ' taps | decay ' + (a.decayMed === null ? 'n/a' : a.decayMed.toFixed(0)) + ' ms | ' +
        (a.result && a.result.ok ? ('answer ' + a.result.pct + '%') : ('refused (' + a.reason + ')')));
    } catch (e) {
      failed++;
      console.error(file + ': ' + e.message);
    }
  });

  const head = ['file', 'object', 'material', 'force_n', 'mic_angle_deg', 'mic_distance_m', 'impact_vertex', 'truth_label',
    'duration_s', 'taps', 'decay_median_ms', 'centroid_median_hz', 'peak_median_hz', 'answered', 'pct', 'reason', 'calibration'];
  const lines = [head.join(',')].concat(audit.map(r => head.map(k => csvCell(r[k])).join(',')));
  fs.writeFileSync(out, lines.join('\n') + '\n');
  console.log('\n' + audit.length + ' recording(s): ' + answered + ' answered, ' + refused + ' refused, ' + failed + ' failed');
  console.log('audit: ' + out);

  if (featuresOut) {
    const fh = ['cylinder_id', 'test_id', 'tap_index', 'tap_count', 'decay_ms', 'centroid_hz', 'peak_hz', 'fill_pct', 'hollow'];
    const fl = [fh.join(',')].concat(featureRows.map(r => fh.map(k => csvCell(r[k])).join(',')));
    fs.writeFileSync(featuresOut, fl.join('\n') + '\n');
    console.log('features: ' + featuresOut + ' (' + featureRows.length + ' taps)');
    if (!featureRows.length) console.log('No feature rows: add cylinder_id, test_id and fill_pct to the manifest.');
  }
}

module.exports = { loadPcm, auditOne, med };
if (require.main === module) main(process.argv);
