{
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
const press = (button, on) => button.setAttribute('aria-pressed', on);

// What is chosen stays in the address, so that a reload or a shared link shows the same view.
const asked = new URLSearchParams(location.search);
function remember(name, value, section) {
  if (value) asked.set(name, value); else asked.delete(name);
  const query = String(asked);
  try { history.replaceState(null, '', location.pathname + (query && '?' + query) + '#' + section); } catch { /* not allowed in some frames */ }
}

// The play button and the slider under a viewer.
function player(viewer, play, seek) {
  const button = $('.play', viewer), slider = $('input[type=range]', viewer);
  button.onclick = () => play();
  slider.oninput = () => seek(+slider.value);
  return {
    slider,
    playing(on) {
      $('path', button).setAttribute('d', on ? 'M7 5h4v14H7zM13 5h4v14h-4z' : 'M8 5l11 7-11 7z');
      button.setAttribute('aria-label', on ? 'Pause' : 'Play');
    },
  };
}

// First screen: the video plays by itself, unless the visitor prefers little motion or little data.
const video = $('#dust-demo');
const start = () => video.play().catch(() => {});
const film = player($('header .viewer'), () => video.paused ? start() : video.pause(), time => { video.currentTime = time; });
video.onplay = video.onpause = () => film.playing(!video.paused);
video.onloadedmetadata = () => { film.slider.max = video.duration; };
if (video.duration) film.slider.max = video.duration;
video.ontimeupdate = () => { film.slider.value = video.currentTime; };
if (!calm && !navigator.connection?.saveData) start();

// Rows of buttons that show one of several panels. Without this script all panels are visible.
for (const row of $$('[data-name]')) {
  const { name } = row.dataset, buttons = [...row.children], panels = [...$(`[data-panels="${name}"]`).children];
  const open = chosen => buttons.forEach((button, i) => { press(button, button === chosen); panels[i].hidden = button !== chosen; });
  row.onclick = event => {
    const button = event.target.closest('button');
    if (!button) return;
    open(button);
    remember(name, button === buttons[0] ? '' : button.value, row.closest('section').id);
  };
  open(buttons.find(button => button.value === asked.get(name)) ?? buttons[0]);
}

const copy = $('#copy');
copy.onclick = async () => {
  const entry = $('[data-panels="cite"] > :not([hidden])');
  try {
    await navigator.clipboard.writeText(entry.textContent);
    copy.textContent = 'Copied';
  } catch {
    getSelection().selectAllChildren(entry);
    copy.textContent = 'Now press Ctrl+C';
  }
  setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2400);
};

// The links of an author close with Escape or a click elsewhere.
const authors = $$('.who details');
addEventListener('click', event => authors.forEach(author => { if (!author.contains(event.target)) author.open = false; }));
addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  $('.who details[open] summary')?.focus();
  authors.forEach(author => { author.open = false; });
});

// Two sessions side by side. A new choice takes the place of the older one.
const thumbs = $('.thumbs'), tiles = $$('.tile'), letter = i => String.fromCharCode(97 + i);
const place = (el, i) => { el.style.setProperty('--col', i % 6); el.style.setProperty('--row', Math.floor(i / 6)); };
const count = (n, word) => n + ' ' + word + (n === 1 ? '' : 's');
const pair = [0, 10];
let newest = 1;
sessions.forEach(([when, images, transits], i) => {
  const button = document.createElement('button');
  button.title = when;
  button.setAttribute('aria-label', when + ', ' + count(transits, 'transit'));
  const picture = document.createElement('i');
  place(picture, i);
  button.append(picture);
  button.onclick = () => choose(i);
  thumbs.append(button);
});
function drawPair() {
  pair.forEach((i, side) => {
    const [when, images, transits] = sessions[i], tile = tiles[side], caption = tile.nextElementSibling;
    place(tile.firstChild, i);
    press(tile, false);
    tile.setAttribute('aria-label', 'Zoom, ' + when);
    caption.replaceChildren(when, document.createElement('br'), count(images, 'image') + ', ' + count(transits, 'transit'));
  });
  [...thumbs.children].forEach((button, i) => press(button, pair.includes(i)));
}
function choose(i) {
  if (pair.includes(i)) newest = pair.indexOf(i);
  else { newest = 1 - newest; pair[newest] = i; }
  drawPair();
  remember('sessions', pair.map(letter).join('-'), 'results-carousel');
}
const wanted = (asked.get('sessions') ?? '').split('-').map(l => l.charCodeAt(0) - 97);
if (wanted.length === 2 && wanted[0] !== wanted[1] && wanted.every(i => sessions[i])) pair.splice(0, 2, ...wanted);
drawPair();
for (const tile of tiles) {
  const aim = event => {
    const box = tile.getBoundingClientRect();
    tile.style.setProperty('--x', (event.clientX - box.left) / box.width * 100 + '%');
    tile.style.setProperty('--y', (event.clientY - box.top) / box.height * 100 + '%');
  };
  tile.onclick = event => {
    if (event.detail) aim(event); else { tile.style.removeProperty('--x'); tile.style.removeProperty('--y'); }
    press(tile, tile.getAttribute('aria-pressed') !== 'true');
  };
  tile.onpointermove = event => { if (event.pointerType === 'mouse') aim(event); };
}

// Find the objects in five consecutive images of 256 x 256 pixels.
const SIZE = 256, guess = $('#guess'), canvas = $('canvas', guess), pen = canvas.getContext('2d');
const scenes = $$('#scenes button'), show = $('#show'), hint = $('#hint'), again = $('#again'), cross = $('#cross');
let scene = 0, frame = 4, found = new Set, cursor = [SIZE / 2, SIZE / 2], timer = 0;
const pictures = puzzles.map(() => null);
const load = i => pictures[i] ??= Promise.all(puzzles[i].frames.map(name => {
  const picture = new Image;
  picture.src = 'static/observations/' + name;
  return picture.decode().then(() => picture);
})).catch(error => { pictures[i] = null; throw error; });
const game = player($('#spot .viewer'), () => run(!timer), i => { run(false); frame = i; draw(); });

function run(on) {
  clearTimeout(timer);
  timer = 0;
  game.playing(on);
  if (!on) return;
  const next = () => {
    frame = (frame + 1) % 5;
    draw();
    timer = setTimeout(next, frame === 4 ? 1200 : 450); // wait at the last image before starting over
  };
  next();
}
async function draw() {
  game.slider.value = frame;
  const now = scene, at = frame;
  let images;
  try { images = await load(now); } catch { hint.textContent = 'The images could not be loaded. Choose a scene to try again.'; return run(false); }
  if (now !== scene || at !== frame) return;
  const side = Math.round(canvas.clientWidth * Math.min(2, devicePixelRatio)) || SIZE, z = side / SIZE;
  if (canvas.width !== side) canvas.width = canvas.height = side;
  pen.imageSmoothingEnabled = false;
  pen.drawImage(images[at], 0, 0, side, side);
  pen.lineWidth = 2 * side / canvas.clientWidth;
  pen.strokeStyle = '#ffd06f';
  puzzles[now].boxes[at].forEach(([x, y, w, h], k) => {
    if (show.checked) pen.strokeRect((x - w / 2) * side, (y - h / 2) * side, w * side, h * side);
    if (found.has(k)) { pen.beginPath(); pen.arc(x * side, y * side, 8 * z, 0, 2 * Math.PI); pen.stroke(); }
  });
}
function tell() {
  const all = puzzles[scene].boxes[0].length, number = document.createElement('b');
  number.textContent = found.size;
  $('#score').replaceChildren(number, ' of ' + all + ' found');
  again.hidden = !found.size;
}
function reset(text = '') { found = new Set; hint.textContent = text; tell(); draw(); }
function enter(i, section) {
  scene = i;
  scenes.forEach((button, k) => press(button, k === i));
  run(false);
  frame = 4;
  show.checked = false;
  reset();
  if (section) remember('scene', i ? scenes[i].value : '', section);
}
function pick(x, y) {
  const reach = Math.max(6, 18 * SIZE / canvas.clientWidth);
  const near = puzzles[scene].boxes[frame].map(([a, b], k) => [Math.hypot(a * SIZE - x, b * SIZE - y), k]).sort((p, q) => p[0] - q[0]);
  const [distance, k] = near.find(([d, n]) => d <= reach && !found.has(n)) ?? near[0];
  if (distance > reach) hint.textContent = 'No labelled object here. The nearest is ' + Math.round(distance) + ' pixels away.';
  else if (found.has(k)) hint.textContent = 'You already have this one.';
  else {
    found.add(k);
    hint.textContent = near.length > 1 && found.size === near.length ? 'That is all of them.' : 'Found.';
  }
  tell();
  draw();
}
function moveCross(x, y) {
  cursor = [clamp(x, 0, SIZE), clamp(y, 0, SIZE)];
  cross.style.left = cursor[0] / SIZE * 100 + '%';
  cross.style.top = cursor[1] / SIZE * 100 + '%';
}
guess.onclick = event => {
  if (event.detail) {
    const box = guess.getBoundingClientRect();
    moveCross((event.clientX - box.left) * SIZE / box.width, (event.clientY - box.top) * SIZE / box.height);
  }
  pick(...cursor);
};
guess.onkeydown = event => {
  const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key];
  if (!step) return;
  event.preventDefault();
  const far = event.shiftKey ? 10 : 1;
  moveCross(cursor[0] + step[0] * far, cursor[1] + step[1] * far);
};
scenes.forEach((button, i) => { button.onclick = () => enter(i, 'spot'); });
show.onchange = draw;
again.onclick = () => { reset(); guess.focus({ preventScroll: true }); };
new ResizeObserver(draw).observe(guess);
moveCross(...cursor);
enter(Math.max(0, scenes.findIndex(button => button.value === asked.get('scene'))));
}
