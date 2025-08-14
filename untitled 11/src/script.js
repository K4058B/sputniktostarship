/* ===== Preloader & Intro (Titel jetzt nach 3s) ===== */
window.addEventListener('load', () => {
  const pre = document.getElementById('preloader');
  setTimeout(() => {
    pre.style.opacity = '0';
    pre.style.pointerEvents = 'none';
    setTimeout(()=> pre.remove(), 600);
  }, 400);
  setTimeout(() => { document.body.classList.add('show-title'); }, 3000); // 3s
});

/* ===== Starfield Canvas ===== */
(function starfield(){
  const canvas = document.getElementById('starfield');
  if(!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let w, h, stars;
  function resize(){
    w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr,0,0,dpr,0,0);
    const n = Math.floor((w*h)/7500);
    stars = Array.from({length:n},()=>({
      x:Math.random()*w, y:Math.random()*h, r:Math.random()*1.2+0.3,
      a:Math.random()*Math.PI*2, v:Math.random()*0.15+0.02
    }));
  }
  function tick(){
    ctx.clearRect(0,0,w,h);
    for(const s of stars){
      s.a += s.v*0.01;
      const tw = 0.6 + Math.sin(s.a)*0.4;
      ctx.globalAlpha = tw; ctx.fillStyle = '#fff';
      ctx.beginPath(); ctx.arc(s.x,s.y,s.r,0,Math.PI*2); ctx.fill();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener('resize', resize);
  resize(); tick();
})();

/* ===== Timeline Daten ===== */
const TIMELINE = [
  {date:"1957", title:"Sputnik 1", desc:"Erster künstlicher Satellit (UdSSR).",
   more:"Start: 4.10.1957 · 58 cm · 83,6 kg · 96 min Orbit · 21 Tage Signale · Auslöser Space Race."},
  {date:"1958", title:"Explorer 1", desc:"Erster US-Satellit; Van-Allen-Gürtel.",
   more:"Start: 1.2.1958 · 13,97 kg · 750 rpm · Daten ~4 Monate · Stieß NASA-Gründung an."},
  {date:"1967", title:"Saturn V", desc:"Apollo-Träger; Mondlandungen.",
   more:"Erstflug 9.11.1967 · 111 m · 7,5 Mio lb Schub · Skylab gestartet."},
  {date:"1979–", title:"Ariane-Serie", desc:"Europas kommerzielle Trägerfamilie.",
   more:"Ariane 1 (1979) → Ariane 5/6 · >250 Starts · JWST-Start (Ariane 5)."},
  {date:"1981–2011", title:"Space Shuttle", desc:"Wiederverwendbares System.",
   more:"135 Missionen · Hubble · ISS-Aufbau · Sicherheitslehren aus Unglücken."},
  {date:"1988–", title:"Ofeq-Serie", desc:"Israels Aufklärungssatelliten.",
   more:"Ofeq-1 (1988) · retrogr. LEO · Ofeq-16 (2020) moderne EO."},
  {date:"2007–", title:"Chang’e-Serie", desc:"Chinesische Mondmissionen.",
   more:"Chang’e-4 (2019) Rückseite · Chang’e-5 (2020) Proben."},
  {date:"2008", title:"Chandrayaan-1", desc:"Indiens 1. Mondsonde.",
   more:"Start 22.10.2008 · Wasserfunde · 11 Instrumente."},
  {date:"2009", title:"Omid", desc:"Erster iranischer Satellit.",
   more:"Start 2.2.2009 · 27 kg · LEO 245–373 km · 7 Wochen."},
  {date:"2010–", title:"Falcon 9", desc:"Wiederverwendbare Rakete (SpaceX).",
   more:"Erstflug 4.6.2010 · Reuse ab 2017 · Crew Dragon/Starlink."},
  {date:"2018", title:"Falcon Heavy", desc:"Schwerlastträger (SpaceX).",
   more:"Maiden 6.2.2018 · 27 Merlin · schwere Nutzlasten."},
  {date:"2019–", title:"Starlink", desc:"Mega-Konstellation.",
   more:"Start 23.5.2019 · Laserlinks · größtes Netz."},
  {date:"2021–", title:"Tiangong", desc:"Chinesische Raumstation.",
   more:"Tianhe 29.4.2021 · 3 Module · 3–6 Crew."},
  {date:"2021", title:"James Webb", desc:"Infrarotobservatorium (JWST).",
   more:"Start 25.12.2021 · 6,5 m Spiegel · L2."},
  {date:"2023", title:"Chandrayaan-3", desc:"Indische Mondlandung.",
   more:"Start 14.7.2023 · Südpolnähe · Rover Pragyan."},
  {date:"In Entwicklung", title:"Starship", desc:"Super-Heavy-Lift (SpaceX).",
   more:"121 m · Reusable · HLS für Artemis."}
];

/* ===== Timeline: Schlange + Astronaut + Flip ===== */
(function snakeTimeline(){
  const stage = document.querySelector('.snake-stage');
  if(!stage) return;
  const svg = document.getElementById('snake-svg');
  const line = document.getElementById('snake-line');
  const glow = document.getElementById('snake-glow');
  const container = document.getElementById('timeline-container');
  const astronaut = document.getElementById('astronaut');

  TIMELINE.forEach((item)=>{
    const el = document.createElement('article');
    el.className = 't-item'; el.setAttribute('role','listitem');
    el.innerHTML = `
      <div class="t-card">
        <div class="t-inner">
          <div class="t-face t-front">
            <div class="t-year">${item.date}</div>
            <h3>${item.title}</h3>
            <p class="t-desc">${item.desc}</p>
          </div>
          <div class="t-face t-back">
            <p>${item.more}</p>
          </div>
        </div>
      </div>`;
    container.appendChild(el);
    el.addEventListener('click', (e)=>{
      if (!(e.target.closest('a,button'))) el.querySelector('.t-inner').classList.toggle('flipped');
    });
  });

  const io = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('t-in'); io.unobserve(e.target); }});
  },{threshold:.15});
  document.querySelectorAll('.t-item').forEach(el=>io.observe(el));

  let width, height, stageRect;
  const points = 140;
  let amp = 84, freq = 0.012, phase = 0;

  function resize(){
    stageRect = stage.getBoundingClientRect();
    width = stageRect.width;
    const contentH = container.scrollHeight + 160;
    height = Math.max(stageRect.height, contentH);
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.style.height = height + 'px';
    updateRope(true);
  }
  const centerX = () => width/2;
  const ropeX = (y) => centerX() + amp * Math.sin(freq*y - phase);

  function updateRope(force=false){
    const step = height / (points - 1);
    const pts = [];
    for(let i=0;i<points;i++){ const y=i*step, x=ropeX(y); pts.push(`${x},${y}`); }
    const d = pts.join(' ');
    if (force || line.getAttribute('points')!==d){ line.setAttribute('points', d); glow.setAttribute('points', d); }

    const boxes = container.querySelectorAll('.t-item');
    boxes.forEach((box, idx)=>{
      const rect = box.getBoundingClientRect();
      const yOnStage = (window.scrollY + rect.top + rect.height/2) - stage.offsetTop;
      const xAtRope = ropeX(yOnStage);
      const offset = (idx % 2 === 0 ? -1 : 1) * 160;
      const left = xAtRope + offset - (box.offsetWidth/2);
      box.style.left = Math.round(left) + 'px';
      box.style.position = 'relative';
    });

    // Astronaut exakt ans Schlange-Ende
    const endY = height - 12, endX = ropeX(endY);
    astronaut.style.left = (endX - 21) + 'px';
    astronaut.style.top  = (endY - 21) + 'px';
    astronaut.style.transform = `rotate(${Math.sin(phase)*6}deg)`;
  }

  let ticking = false;
  function onScroll(){
    if(!ticking){
      requestAnimationFrame(()=>{
        const sc = window.scrollY;
        phase = sc * 0.015;
        amp = 76 + 14 * Math.sin(sc*0.004);
        updateRope();
        ticking = false;
      });
      ticking = true;
    }
  }

  window.addEventListener('resize', resize);
  window.addEventListener('scroll', onScroll, {passive:true});
  resize(); onScroll();
})();

/* ===== Erde: Punkte-Orbit (sticky Globus + Buttons in gemeinsamer Box) ===== */
(function earthOrbits(){
  const section = document.getElementById('earth');
  if(!section) return;
  const canvas = document.getElementById('earth-orbits');
  const svgEl = document.querySelector('.earth-svg');
  const live = document.getElementById('count-live');
  const buttons = document.querySelectorAll('.mode-btn');

  const M = [
    {y:1980, v:1500},
    {y:1990, v:2200},
    {y:2000, v:4000},
    {y:2010, v:6500},
    {y:2019, v:7500},
    {y:2024, v:11000}
  ];

  const DOT_R = 1.05;
  const SPACING = 2;
  const RING_GAP = 12;
  const INNER_MARGIN = 10;
  let w,h,cx,cy,baseR,maxR;

  let mode = 'auto';
  let manualValue = 1500;

  function resize(){
    const rect = svgEl.getBoundingClientRect();
    canvas.width  = Math.floor(rect.width);
    canvas.height = Math.floor(rect.width);
    w=canvas.width; h=canvas.height; cx=w/2; cy=h/2;
    baseR = (w/2) - 160 + INNER_MARGIN;
    baseR = Math.max(30, baseR);
    maxR  = w/2 - 4;
  }

  function draw(total){
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = '#C2E5FF';

    let remaining = total;
    let r = baseR;
    while (remaining > 0 && r < maxR){
      const circumference = 2 * Math.PI * r;
      const capacity = Math.max(1, Math.floor(circumference / SPACING));
      const count = Math.min(remaining, capacity);
      for (let i=0;i<count;i++){
        const angle = (i / capacity) * Math.PI * 2;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        ctx.beginPath(); ctx.arc(x, y, DOT_R, 0, Math.PI*2); ctx.fill();
      }
      remaining -= count;
      r += RING_GAP;
    }
  }

  function earthProgress(){
    const rect = section.getBoundingClientRect();
    const docTop = rect.top + window.scrollY;
    const start = docTop;
    const end   = docTop + rect.height - innerHeight;
    const y = window.scrollY;
    if (y <= start) return 0;
    if (y >= end) return 1;
    return (y - start) / Math.max(1, (end - start));
  }

  function valueAt(t){
    const startY = M[0].y, endY = M[M.length-1].y;
    const year = startY + t * (endY - startY);
    let i=0; while(i<M.length-1 && year > M[i+1].y) i++;
    const a = M[i], b = M[Math.min(i+1, M.length-1)];
    const tt = (year - a.y) / Math.max(1, (b.y - a.y));
    return Math.round(a.v + (b.v - a.v) * Math.min(Math.max(tt,0),1));
  }

  function animate(){
    const total = (mode === 'auto') ? valueAt(earthProgress()) : manualValue;
    live.textContent = `~${total.toLocaleString('de-DE')}`;
    draw(total);
    requestAnimationFrame(animate);
  }

  buttons.forEach(btn=>{
    btn.addEventListener('click', ()=>{
      buttons.forEach(b=>b.setAttribute('aria-pressed','false'));
      btn.setAttribute('aria-pressed','true');
      mode = btn.dataset.mode;
      if (mode === '1980') manualValue = 1500;
      if (mode === '2024') manualValue = 11000;
    });
  });

  window.addEventListener('resize', resize);
  resize(); animate();
})();

/* ===== Liniendiagramm: 1. Klick Gesamt, 2. Klick Aktiv, 3. Klick Reset ===== */
(function lineChart(){
  const chartEl = document.getElementById('chart');   // <— EINMAL deklarieren
  if(!chartEl) return;

  const NS = 'http://www.w3.org/2000/svg';
  const padding = {top:24,right:24,bottom:36,left:56};

  let svg, smokeLayer, rocketTotal, rocketActive;
  let pTotal, pActive, lenTotal=0, lenActive=0;
  let clicks = 0, animating = false;

  function xScale(w){ return (yr)=> padding.left + ((yr-1980)/(2024-1980))*(w-padding.left-padding.right); }
  function yScale(h){ return (val)=> h-padding.bottom - ((val-0)/(11000-0))*(h-padding.top-padding.bottom); }

  function createRocket(px,py,color){
    const g=document.createElementNS(NS,'g'); g.setAttribute('class','rocket'); g.setAttribute('transform',`translate(${px},${py})`);
    const body=document.createElementNS(NS,'path'); body.setAttribute('d','M -2,0 L 0,-12 L 2,0 L 0,5 Z'); body.setAttribute('fill',color);
    g.appendChild(body); svg.appendChild(g); return g;
  }

  function launchRocket(g, pathEl, totalLen, done){
    let start=null; const x0=+g.dataset.x0,y0=+g.dataset.y0,x1=+g.dataset.x1,y1=+g.dataset.y1;
    const dur=1400; let lastSmoke=0; animating = true;
    pathEl.style.opacity = 1;
    function smoke(x,y){
      const s=document.createElementNS(NS,'circle');
      s.setAttribute('cx',x); s.setAttribute('cy',y+6); s.setAttribute('r',2.2);
      smokeLayer.appendChild(s);
      const born=performance.now(), life=620;
      (function fade(ts){ const t=Math.min(1,(ts-born)/life); s.setAttribute('opacity',String(0.55*(1-t))); s.setAttribute('r',String(2.2+2.3*t)); if(t<1) requestAnimationFrame(fade); else s.remove(); })(born);
    }
    function step(ts){
      if(!start) start=ts;
      const t=Math.min(1,(ts-start)/dur);
      const e=t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
      const x=x0+(x1-x0)*e, y=y0+(y1-y0)*e;
      const rot=Math.atan2(y1-y0,x1-x0)*180/Math.PI-90;
      g.setAttribute('transform',`translate(${x},${y}) rotate(${rot})`);
      const drawLen = totalLen * e;
      pathEl.style.strokeDashoffset = Math.max(0, totalLen - drawLen);
      if(ts-lastSmoke>24){ smoke(x,y); lastSmoke=ts; }
      if(t<1) requestAnimationFrame(step); else { pathEl.style.strokeDashoffset = 0; animating=false; done&&done(); }
    }
    requestAnimationFrame(step);
  }

  function redraw(){
    const r = chartEl.getBoundingClientRect(), w=r.width, h=r.height;
    if(svg) svg.remove();
    svg = document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    chartEl.appendChild(svg);

    const x = xScale(w), y = yScale(h);

    // Achsen
    const axis = document.createElementNS(NS,'g'); axis.setAttribute('class','axis'); svg.appendChild(axis);
    const xPath = document.createElementNS(NS,'path'); xPath.setAttribute('d',`M ${padding.left},${h-padding.bottom} H ${w-padding.right}`); xPath.setAttribute('stroke','#2a375f'); xPath.setAttribute('fill','none'); axis.appendChild(xPath);
    [1980,2024].forEach(yr=>{ const gx=document.createElementNS(NS,'g'), xx=x(yr);
      const tLine=document.createElementNS(NS,'line'); tLine.setAttribute('x1',xx); tLine.setAttribute('x2',xx); tLine.setAttribute('y1',h-padding.bottom); tLine.setAttribute('y2',h-padding.bottom+6); tLine.setAttribute('stroke','#2a375f');
      const label=document.createElementNS(NS,'text'); label.setAttribute('x',xx); label.setAttribute('y',h-padding.bottom+20); label.setAttribute('text-anchor','middle'); label.textContent=yr;
      gx.appendChild(tLine); gx.appendChild(label); axis.appendChild(gx);
    });
    const yPath = document.createElementNS(NS,'path'); yPath.setAttribute('d',`M ${padding.left},${padding.top} V ${h-padding.bottom}`); yPath.setAttribute('stroke','#2a375f'); yPath.setAttribute('fill','none'); axis.appendChild(yPath);
    [0,2000,4000,6000,8000,10000].forEach(v=>{ const gy=document.createElementNS(NS,'g'), yy=y(v);
      const l=document.createElementNS(NS,'line'); l.setAttribute('x1',padding.left); l.setAttribute('x2',w-padding.right); l.setAttribute('y1',yy); l.setAttribute('y2',yy); l.setAttribute('stroke','#1f2b4a'); l.setAttribute('opacity','0.5');
      const label=document.createElementNS(NS,'text'); label.setAttribute('x',padding.left-10); label.setAttribute('y',yy+4); label.setAttribute('text-anchor','end'); label.textContent=v.toLocaleString('de-DE');
      gy.appendChild(l); gy.appendChild(label); axis.appendChild(gy);
    });

    // Linien
    const mk=(xa,ya,xb,yb)=>`M ${xa},${ya} L ${xb},${yb}`;
    const x0=x(1980), x1=x(2024), yT0=y(1500), yT1=y(11000), yA0=y(300), yA1=y(9000);

    pTotal=document.createElementNS(NS,'path');
    pTotal.setAttribute('class','series-total'); pTotal.setAttribute('d', mk(x0,yT0,x1,yT1));
    svg.appendChild(pTotal);
    lenTotal = pTotal.getTotalLength();
    pTotal.style.strokeDasharray = lenTotal; pTotal.style.strokeDashoffset = lenTotal; pTotal.style.opacity = 0;

    pActive=document.createElementNS(NS,'path');
    pActive.setAttribute('class','series-active'); pActive.setAttribute('d', mk(x0,yA0,x1,yA1));
    svg.appendChild(pActive);
    lenActive = pActive.getTotalLength();
    pActive.style.strokeDasharray = lenActive; pActive.style.strokeDashoffset = lenActive; pActive.style.opacity = 0;

    // Rauch & Raketen
    smokeLayer=document.createElementNS(NS,'g'); smokeLayer.setAttribute('class','smoke'); svg.appendChild(smokeLayer);
    rocketTotal=createRocket(x0,yT0,'#DD5996'); rocketActive=createRocket(x0,yA0,'#FF968D');
    rocketTotal.dataset.x0=x0; rocketTotal.dataset.y0=yT0; rocketTotal.dataset.x1=x1; rocketTotal.dataset.y1=yT1;
    rocketActive.dataset.x0=x0; rocketActive.dataset.y0=yA0; rocketActive.dataset.x1=x1; rocketActive.dataset.y1=yA1;

    clicks = 0; animating = false;
  }

  chartEl.addEventListener('click', ()=>{
    if(!svg || animating) return;
    clicks = (clicks + 1);
    if(clicks===1)      launchRocket(rocketTotal, pTotal, lenTotal);
    else if(clicks===2) launchRocket(rocketActive, pActive, lenActive);
    else { // Reset
      pTotal.style.opacity=0; pActive.style.opacity=0;
      pTotal.style.strokeDashoffset=lenTotal; pActive.style.strokeDashoffset=lenActive;
      rocketTotal.setAttribute('transform',`translate(${rocketTotal.dataset.x0},${rocketTotal.dataset.y0})`);
      rocketActive.setAttribute('transform',`translate(${rocketActive.dataset.x0},${rocketActive.dataset.y0})`);
      clicks=0;
    }
  });

  window.addEventListener('resize', redraw);
  redraw();
})();

/* ===== Budgets ===== */
(function initBudgets(){
  const B = [
    {country:"USA (NASA, Space Force, etc.)", budget: 73_000_000_000, currency:"$"},
    {country:"China (CNSA)", budget: 14_000_000_000, currency:"$"},
    {country:"Europa (ESA gesamt)", budget: 7_680_000_000, currency:"€"},
    {country:"Japan (JAXA)", budget: 4_000_000_000, currency:"$"},
    {country:"Indien (ISRO)", budget: 1_900_000_000, currency:"$"},
    {country:"Südkorea (KASA)", budget: 700_000_000, currency:"$"},
    {country:"VAE", budget: 800_000_000, currency:"$"},
    {country:"Israel", budget: 300_000_000, currency:"$"},
    {country:"Brasilien (AEB)", budget: 120_000_000, currency:"$"},
    {country:"Russland (Roskosmos)", budget: 3_000_000_000, currency:"€"},
    {country:"Deutschland (ESA-Beitrag)", budget: 943_750_000, currency:"€"}
  ];

  const list = document.getElementById('country-list');
  const planet = document.getElementById('planet');
  if(!list || !planet) return;

  const starDots = planet.querySelector('#star-dots');
  const tip = document.getElementById('budget-tooltip');

  while(starDots.firstChild) starDots.removeChild(starDots.firstChild);
  for(let i=0;i<140;i++){
    const a=Math.random()*Math.PI*2, r=170+Math.random()*90;
    const x=256+r*Math.cos(a), y=256+r*Math.sin(a);
    const c=document.createElementNS(planet.namespaceURI,'circle');
    c.setAttribute('cx',x); c.setAttribute('cy',y);
    c.setAttribute('r',Math.random()<0.8?1:1.6);
    c.setAttribute('fill','#C2E5FF'); c.setAttribute('opacity',Math.random()*0.6+0.2);
    starDots.appendChild(c);
  }

  const data=[...B].sort((a,b)=>b.budget-a.budget);
  const min=Math.min(...data.map(d=>d.budget));
  const max=Math.max(...data.map(d=>d.budget));
  const scale=v=>(max===min)?1:(0.75 + ((v-min)/(max-min))*(2.2-0.75));

  data.forEach(d=>{
    const li=document.createElement('li');
    li.innerHTML=`<span class="country-name">${d.country}</span><span class="country-value">${d.currency} ${d.budget.toLocaleString('de-DE')}</span>`;
    li.addEventListener('mouseenter',()=>{ planet.style.transform=`scale(${scale(d.budget)})`; tip.style.display='block'; tip.textContent=`${d.country}: ${d.currency} ${d.budget.toLocaleString('de-DE')}`; });
    li.addEventListener('mouseleave',()=>{ planet.style.transform='scale(1)'; tip.style.display='none'; });
    list.appendChild(li);
  });
})();
