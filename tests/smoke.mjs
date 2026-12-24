// Headless simulation with real Three.js math, a stub renderer and a deterministic clock.
import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const [engine, app] = [...html.matchAll(/<script>([\s\S]+?)<\/script>/g)].map(m => m[1]);
// Never release a customized export.
assert.match(app, /^\s*const giftSeed='';/m);
assert.match(app, /^\s*const draftSeed='';/m);
assert(app.includes('winterCabin.public.v1:'));
const T = new Function(engine + ';return THREE;')();
let frames = 0, cam, scene, handlers = {}, els = {}, raf = new Set(), timeouts = new Map, t = 0, sequence = 0;
T.WebGLRenderer = class {
  setPixelRatio(p) { }
  setSize(w, h) { }
  render(s, c) { frames++; cam = c; scene = s; c.updateMatrixWorld(); s.updateMatrixWorld(); }
};
let exported;
URL.createObjectURL = (blob) => { exported = blob; return "test"; };
class Node {
  addEventListener() { }
  remove() { }
  constructor() { this.classList = { toggle() { }, add() { }, remove() { }, contains() { return false; } }; this.style = {}; this.children = []; this.dataset = {}; this.tagName = 'DIV'; this.value = ''; this.textContent = ''; this.open = false; }
  setAttribute(n, v) { this[n] = v; }
  focus() { }
  setPointerCapture() { }
  insertAdjacentHTML() { }
  append(b) { this.children.push(b); }
  showModal() { this.open = true; }
  close() { this.open = false; }
  querySelector(s) { return this[s] ??= new Node(); }
  click() { this.onclick?.(); }
  set innerHTML(s) { this.html = s; this.children = []; if (s.includes('data-bell'))
    bells = [new Node, new Node, new Node]; }
  get innerHTML() { return this.html; }
}
let bells = [];
let $ = s => els[s] ??= new Node;
let document = { addEventListener() { }, documentElement: { outerHTML: html }, body: new Node, querySelector: $, createElement: () => new Node, querySelectorAll: s => s === '[data-bell]' ? bells : [] };
let db = {};
function tick(n = 1) {
  for (let i = 0; i < n; i++) {
    t += 33;
    const active = Array.from(raf);
    raf.clear();
    for (let cb of active)
      cb(t);
    for (const [k, [end, cb]] of [...timeouts])
      if (end <= t) {
        timeouts.delete(k);
        cb();
      }
  }
}
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const names = ['THREE', 'document', 'addEventListener', 'requestAnimationFrame', 'cancelAnimationFrame', 'matchMedia', 'innerWidth', 'innerHeight', 'window', 'localStorage', 'performance', 'setTimeout', 'clearTimeout'];
  const code = 'let navigator={maxTouchPoints:0};' + app.slice(0, app.lastIndexOf('start();')).replace(/try\s*\{/, '') + ';start();return {P,v,begin,focusAt,aim:()=>aim,use,zone:()=>zone,act:()=>act,options,hop,close,swap,resetView,activeTask:()=>activeTask,held,targets}';
  const fn = new (Object.getPrototypeOf(async function () { }).constructor)(...names, code);
  els = {};
  db = {};
  raf.clear();
  timeouts.clear();
  const state = await fn(T, document, (n, f) => handlers[n] = f, f => { raf.add(f); return f; }, f => raf.delete(f), () => ({ matches: false }), w, h, { devicePixelRatio: 1 }, { getItem: k => db[k], setItem: (k, v) => db[k] = v }, { now: () => t }, (f, d) => { timeouts.set(++sequence, [t + d, f]); return sequence; }, k => timeouts.delete(k));
  tick(5);
  assert.equal($('#loading').hidden, true);
  assert.deepEqual(state.options.names, ['红帽子', '绿帽子']);
  assert.deepEqual(state.options.wins, [false, false, false]);
  const { P, v, focusAt, aim, use, zone, hop, held, targets } = state;

  function walk(key, n) { held.add(key); tick(n); held.clear(); tick(2); }

  function face(id) { focusAt(targets.find(t => t.id === id).center); tick(2); assert.equal(aim()?.id, id); use(); }
  hop();
  tick(7);
  assert(P.y > .32);
  tick(23);
  walk('KeyA', 48);
  walk('KeyW', 84);
  assert.equal(zone(), 1);
  assert(P.y === 3.9);
  walk('KeyS', 84);
  assert.equal(zone(), 0);
  assert.equal(P.y, 0);
  walk('KeyD', 48);
  face('door');
  tick(23);
  walk('KeyW', 37);
  assert.equal(zone(), 2);
  walk('KeyS', 37);
  assert.equal(zone(), 0);
  state.resetView();
  tick(3);
  walk('KeyW', 34);
  focusAt(v(.42, 1.5, -1.09));
  tick(2);
  assert.equal(aim().id, 'friend');
  use();
  $('#hug').click();
  tick(4);
  assert.equal(state.act(), 'hug');
  state.swap();
  tick(160);
  Object.assign(P, { x: -1.35, z: -2.12 });
  tick(3);
  face(0);
  assert.equal(state.activeTask(), 0);
  for (let n = 0; n < 3; n++) {
    let j = 0;
    while (++j < 105) {
      tick();
      let c = parseFloat($('#needle').style.left), a = parseFloat($('#target').style.left);
      if (c > a + 1 && c < a + parseFloat($('#target').style.width) - 1 && j > 10) {
        $('#tap').click();
        break;
      }
    }
  }
  assert(state.options.wins[0]);
  $('#continue').click();
  Object.assign(P, { x: 2.66, z: -.91 });
  tick(2);
  face(1);
  assert.equal(state.activeTask(), 1);
  for (let n = 0; n < 2; n++) {
    const sample = [];
    bells.forEach((b, j) => b.classList.add = () => sample.push(j));
    $('#repeat').click();
    tick(112);
    assert.equal(sample.length, n + 3);
    for (let id of sample.slice())
      bells[id].click();
    tick(23);
  }
  assert(state.options.wins[1]);
  $('#continue').click();
  Object.assign(P, { x: -1.65, z: -1.25, y: 3.9, ground: 3.9 });
  tick(2);
  face(2);
  assert.equal(state.activeTask(), 2);
  let cards = $('.cards').children;
  assert.equal(cards.length, 8);
  let steps = 0;
  while (!state.options.wins[2] && steps++ < 7) {
    const live = cards.filter(b => !b.disabled);
    let found = false;
    for (let i = 0; i < live.length && !found; i++)
      for (let j = i + 1; j < live.length && !found; j++) {
        live[i].click();
        live[j].click();
        tick(27);
        if (live[i].disabled)
          found = true;
      }
  }
  assert(state.options.wins.every(Boolean));
  $('#continue').click();
  assert($('#paper').textContent.includes('圣诞'));
  $('#together').click();
  tick(42);
  $('#settings').click();
  $('#name0').value = 'Red';
  $('#name1').value = 'Green';
  $('#note').value = "Test message 🎁<'>&";
  $('#export').click();
  const copy = await exported.text();
  const match = copy.match(/const giftSeed='([^']+)';/);
  const decoded = JSON.parse(decodeURIComponent(match[1]));
  assert.equal(decoded.note, $('#note').value);
  assert.deepEqual(decoded.names, ['Red', 'Green']);
  assert(!decoded.wins);
  new Function(copy.split('<script>')[2].split('</script>')[0]);
  assert.match(copy, /const draftSeed='';/);
  console.log(w, h, 'Gift export and JavaScript OK');
  console.log('Passed 3 tasks, letter, hug, dialogue and dance, stairs, courtyard and role switch.');
}
console.log('OK', frames);
