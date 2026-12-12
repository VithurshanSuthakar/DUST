(() => {
  const el = id => document.getElementById(id);
  const scene = el('scene'), image = el('observation'), guess = el('guess');
  const marks = el('marks'), wipe = el('wipe'), score = el('score');
  const url = frame => 'static/observations/' + frame;
  let sample, x, y, playing = false;
  samples.forEach((item,i) => scene.add(new Option(item.name,i)));
  function show(i) {
    const file = sample.frames[i];
    const [, , , day, time] = file.split('_');
    image.src = url(file);
    el('stamp').textContent = day.slice(0,4)+'-'+day.slice(4,6)+'-'+day.slice(6)+'  '+time.match(/../g).join(':')+' UTC';
    el('counter').textContent = (i+1)+' / 5';
  }
  function move(a,b) {
    x=Math.max(0,Math.min(256,a));
    y=Math.max(0,Math.min(256,b));
    el('cursor').style.left=x/2.56+'%';
    el('cursor').style.top=y/2.56+'%';
  }
  function reset() {
    sample = samples[scene.selectedIndex];
    show(4);
    move(128,128);
    el('compare').hidden = el('divider').hidden = true;
    marks.replaceChildren();
    score.textContent = sample.boxes.length===1 ? 'Find one object.' : 'Find any of the five objects.';
    guess.disabled = false;
    el('reveal').disabled = false;
  }
  scene.onchange = reset;
  el('retry').onclick = () => { reset(); guess.focus(); };
  el('next').onclick = () => { scene.selectedIndex=(scene.selectedIndex+1)%samples.length; reset(); scene.focus(); };
  el('blink').onclick = async () => {
    if (playing) return;
    reset();
    playing = scene.disabled = guess.disabled = el('reveal').disabled = el('blink').disabled = true;
    try {
      await Promise.all(sample.frames.map(file => {const im=new Image(); im.src=url(file); return im.decode();}));
      for(let i=0;i<4;i++){
        show(i);
        await new Promise(resolve=>setTimeout(resolve,450));
      }
      show(4);
      score.textContent='Select an object in this last frame.';
    } catch {
      show(4);
      score.textContent='Could not load the sequence. Try again.';
    } finally {
      playing = scene.disabled = guess.disabled = el('reveal').disabled = el('blink').disabled = false;
    }
  };
  function compare() {
    marks.style.clipPath='inset(0 '+(100-wipe.value)+'% 0 0)';
    el('divider').hidden=wipe.value==='100'||wipe.value==='0';
    el('divider').style.left=wipe.value+'%';
  }
  wipe.oninput=compare;
  function reveal(scored) {
    guess.disabled=el('reveal').disabled=true;
    let distance=Infinity, inside=false;
    marks.innerHTML=sample.boxes.map(box=>{
      const [cx,cy,w,h]=box.map(v=>v*256);
      distance=Math.min(distance,Math.hypot(x-cx,y-cy));
      inside ||= Math.abs(x-cx)<=w/2 && Math.abs(y-cy)<=h/2;
      return '<rect x="'+(cx-w/2)+'" y="'+(cy-h/2)+'" width="'+w+'" height="'+h+'" stroke="#ffda55" stroke-width=".85" fill="none"/>';
    }).join('');
    if(scored) {
      marks.insertAdjacentHTML('beforeend','<circle cx="'+x+'" cy="'+y+'" r="4" fill="none" stroke="#51eaff" stroke-width="1.2"/>');
      score.textContent=(inside?'Inside a box. ':'')+'Your pick (cyan) is '+distance.toFixed(1)+' px from the nearest box center.';
    } else {
      score.textContent='Yellow boxes show the annotations for this frame.';
    }
    el('compare').hidden=false;
    wipe.value=100;
    compare();
  }
  el('reveal').onclick=()=>reveal(false);
  guess.onclick=e=>{
    if(e.detail){
      const r=guess.getBoundingClientRect();
      move((e.clientX-r.left)*256/r.width,(e.clientY-r.top)*256/r.height);
    }
    reveal(true);
  };
  guess.onkeydown=e=>{
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];
    if(dir){
      e.preventDefault();
      const step=e.shiftKey?10:1;
      move(x+dir[0]*step,y+dir[1]*step);
    }
  };
  reset();
  const deltas=document.querySelectorAll('[data-delta]');
  function update(button) {
    const side=5+2*Number(button.dataset.delta);
    const change=4*(side*side-25);
    deltas.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelector('.grid-demo').style.setProperty('--box',side);
    el('area').textContent=side+' × '+side+' px  =  '+side*side+' px²   ('+(change>0?'+':'')+change+'%)';
  }
  deltas.forEach(b=>b.onclick=()=>update(b));
  update(deltas[1]);
})();
