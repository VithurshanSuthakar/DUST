// Coordinates in the published 2200 × 1461 montage, excluding its white gutters.
const sessions = '01-16 01-21 01-25 02-21 03-16 03-26 03-31 04-22 05-03 05-10 05-31 06-03 06-05 06-19 06-20 07-19 07-20 07-21 08-04 08-04 08-05 08-05'.split(' ');
const strip = document.querySelector('.strip');
const controls = document.querySelector('.controls');
const mobile = matchMedia('(max-width:720px)');
let start = 0;
function render(){
  const count = mobile.matches ? 2 : 4;
  const indices = Array.from({length:count}, (_,i)=>(start+i)%sessions.length);
  strip.replaceChildren(...indices.map(i=>{
    const frame = document.createElement('div');
    frame.className = 'tile';
    const image = new Image();
    image.alt = 'Annotated star field from session '+(i+1);
    image.src = 'static/images/annotations.png';
    image.style.left = -(17+368*(i%6))/315*100+'%';
    image.style.top = -(42+360*Math.floor(i/6))/315*100+'%';
    const label = document.createElement('span');
    label.textContent = String.fromCharCode(97+i)+' · '+sessions[i];
    frame.append(image,label);
    return frame;
  }));
  controls.querySelector('output').textContent = (start+1)+' / 22';
}
controls.hidden=false;
controls.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
  start=(start+(i?1:-1)*(mobile.matches?2:4)+sessions.length)%sessions.length;
  render();
});
mobile.addEventListener('change',render);
render();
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
