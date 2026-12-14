// Coordinates in the published 2200 Ã— 1461 montage, excluding its white gutters.
const sessions = '01-16 01-21 01-25 02-21 03-16 03-26 03-31 04-22 05-03 05-10 05-31 06-03 06-05 06-19 06-20 07-19 07-20 07-21 08-04 08-04 08-05 08-05'.split(' ');
const times = '21:27:05 22:48:31 21:44:17 08:18:14 06:16:30 07:40:14 16:20:14 05:37:14 21:03:14 07:46:15 10:56:14 00:11:58 03:27:14 00:51:14 00:52:05 03:33:54 01:02:14 00:05:14 21:05:42 21:08:16 02:06:41 23:36:14'.split(' ');
const names = sessions.map((date,i)=>{
  const [month,day] = date.split('-');
  return day+' '+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug'][month-1]+'  /  '+times[i];
});
const views = [...document.querySelectorAll('.view')];
const switches = [...document.querySelectorAll('.switch button')];
const sheet = document.querySelector('.contact-sheet');
const sides = ['Left', 'Right'];
const panelLetter = i => String.fromCharCode(97+i);
let target = 0;
function crop(i){
  const image = new Image();
  image.alt = '';
  image.src = 'static/images/annotations.png';
  image.style.left = -(17+368*(i%6))/315*100+'%';
  image.style.top = -(42+360*Math.floor(i/6))/315*100+'%';
  return image;
}
function activate(side){
  target=side;
  switches.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===target)));
  views.forEach((view,j)=>view.classList.toggle('chosen',j===side));
  document.getElementById('session-hint').textContent='Choose a thumbnail for the '+sides[side].toLowerCase()+' image.';
  const indices=views.map(view=>view.querySelector('select').selectedIndex);
  [...sheet.children].forEach((button,i)=>{
    const selected=sides.filter((_,j)=>indices[j]===i);
    button.dataset.badge=selected.length===2?'Both':selected.join('');
    button.setAttribute('aria-pressed',String(indices[side]===i));
  });
}
function show(side,i){
  const view=views[side];
  view.querySelector('select').selectedIndex=i;
  view.querySelector('b').textContent=sides[side]+' · Panel '+panelLetter(i);
  const tile=view.querySelector('.tile');
  tile.replaceChildren(crop(i));
  tile.setAttribute('aria-pressed','false');
  tile.setAttribute('aria-label','Magnify '+sides[side].toLowerCase()+' observation, panel '+panelLetter(i)+', '+names[i]);
  activate(side);
}
views.forEach((view,side)=>{
  const select=view.querySelector('select');
  names.forEach((name,i)=>select.add(new Option(name,i)));
  select.onchange=()=>show(side,select.selectedIndex);
  const tile=view.querySelector('.tile');
  function center(e){
    const box=tile.getBoundingClientRect();
    const x=e.clientX-box.left, y=e.clientY-box.top;
    const img=tile.firstElementChild;
    tile.style.setProperty('--origin',(x-img.offsetLeft)+'px '+(y-img.offsetTop)+'px');
  }
  tile.onclick=e=>{
    if(e.detail) center(e); else { const img=tile.firstElementChild; tile.style.setProperty('--origin',(tile.clientWidth/2-img.offsetLeft)+'px '+(tile.clientHeight/2-img.offsetTop)+'px'); }
    tile.setAttribute('aria-pressed',String(tile.getAttribute('aria-pressed')!=='true'));
  };
  tile.onpointermove=e=>{if(e.pointerType==='mouse')center(e)};
});
names.forEach((name,i)=>{
  const button=document.createElement('button');
  button.title='Panel '+panelLetter(i)+' · '+name;
  button.setAttribute('aria-label',button.title);
  button.append(crop(i));
  button.onclick=()=>show(target,i);
  sheet.append(button);
});
switches.forEach((button,j)=>button.onclick=()=>activate(j));
show(1,10);
show(0,0);
document.addEventListener('click',e=>{
  if(!e.target.closest('.authors')) document.querySelectorAll('.authors details').forEach(d=>d.open=false);
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') document.querySelectorAll('.authors details[open]').forEach(d=>{d.open=false; d.querySelector('summary').focus()});
});
document.querySelectorAll('[data-copy]').forEach(button=>{
  button.hidden=false;
  button.onclick=async()=>{
    const block=document.getElementById(button.dataset.copy);
    try{
      await navigator.clipboard.writeText(block.textContent);
      button.textContent='Copied';
    }catch{
      window.getSelection().selectAllChildren(block);
      button.textContent='Text selected';
    }
    setTimeout(()=>button.textContent='Copy',2000);
  };
});

const teaser = document.querySelector('#dust-demo');
const aperture = document.querySelector('.aperture');
const screenDialog = document.querySelector('#screen');
const motion = document.querySelector('#motion');
teaser.controls = false;
function syncMotion(){
  motion.textContent = teaser.paused ? 'â–¶' : 'â…¡';
  motion.setAttribute('aria-label', teaser.paused ? 'Play preview' : 'Pause preview');
}
teaser.addEventListener('play', syncMotion);
teaser.addEventListener('pause', syncMotion);
motion.onclick = () => teaser.paused ? teaser.play().catch(syncMotion) : teaser.pause();
function openFilm(){
  document.querySelector('#player').append(teaser);
  screenDialog.showModal();
  teaser.controls = true;
  teaser.play().catch(syncMotion);
}
document.querySelector('#watch').onclick = openFilm;
aperture.onclick = openFilm;
document.querySelector('#close-film').onclick = () => screenDialog.close();
screenDialog.addEventListener('close', () => {
  const resume = !teaser.paused && !matchMedia('(prefers-reduced-motion: reduce)').matches;
  teaser.controls = false;
  aperture.append(teaser);
  if (resume) teaser.play().catch(syncMotion);
});
if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !navigator.connection?.saveData) {
  teaser.play().catch(syncMotion);
}

const seek=document.querySelector('#seek');
const elapsed=document.querySelector('#elapsed');
teaser.onloadedmetadata=()=>seek.max=teaser.duration;
if(teaser.duration) seek.max=teaser.duration;
teaser.ontimeupdate=()=>{
  seek.value=teaser.currentTime;
  elapsed.value='0:'+String(Math.floor(teaser.currentTime)).padStart(2,'0');
};
seek.oninput=()=>teaser.currentTime=Number(seek.value);

const viewer=document.querySelector('#viewer');
const panel=viewer.querySelector('.paper-image');
const photo=panel.querySelector('img');
const [minus,plus,closeFigure]=viewer.querySelectorAll('button');
let factor=1;
function zoom(value){
  factor=Math.min(4,Math.max(1,value));
  photo.style.width=(factor*100)+'%';
  minus.disabled=factor===1;
  plus.disabled=factor===4;
}
document.querySelectorAll('.reading figure a:has(img)').forEach(link=>{
  link.onclick=e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    photo.src=link.href;
    photo.alt=link.querySelector('img').alt;
    viewer.querySelector('strong').textContent=photo.alt;
    viewer.showModal();
    zoom(1);
    panel.scrollTo(0,0);
  };
});
minus.onclick=()=>zoom(factor-0.5);
plus.onclick=()=>zoom(factor+0.5);
closeFigure.onclick=()=>viewer.close();

const comparison=document.querySelector('.comparison');
const scales=comparison.querySelectorAll('[data-scale]');
scales.forEach(button=>button.onclick=()=>{
  const native=button.dataset.scale==='native';
  comparison.dataset.mode=button.dataset.scale;
  scales.forEach(option=>option.setAttribute('aria-pressed',String(button===option)));
  comparison.querySelector('.scale-note').textContent=native
    ? 'One image pixel is one CSS pixel. Browser zoom and screen density affect its physical size.'
    : 'Each grid represents 32 × 32 image pixels at the same magnification.';
});
