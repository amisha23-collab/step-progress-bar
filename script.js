 // Enhanced features: animation, themes, tooltips, auto-progress
    const TOTAL = 5;
    let current = 1;
    let autoTimer = null;

    const progressEl = document.getElementById('progress');
    const stepsEl = document.getElementById('steps');
    const fill = document.getElementById('fill');
    const prev = document.getElementById('prev');
    const next = document.getElementById('next');
    const themeSelect = document.getElementById('themeSelect');
    const autoCheck = document.getElementById('autoCheck');
    const autoSpeed = document.getElementById('autoSpeed');

    const labels = ['Start','Step 1','Step 2','Step 3','Final'];
    const descriptions = [
      'Beginning of the flow',
      'Fill first details',
      'Provide more info',
      'Review inputs',
      'Finish and confirm'
    ];

    // Build steps with tooltips
    const nodes = [];
    for(let i=1;i<=TOTAL;i++){
      const s = document.createElement('div');
      s.className = 'step future';
      s.dataset.index = i;
      s.innerHTML = `
        <div class="dot" aria-hidden="true">
          <div class="inner"><span class="icon">✕</span></div>
        </div>
        <div class="label">${labels[i-1] || ('Step '+i)}</div>
        <div class="tooltip">${descriptions[i-1] || ''}</div>
      `;
      stepsEl.appendChild(s);
      nodes.push(s);
      s.addEventListener('click', ()=>{ current = i; stopAuto(); update(); });
      // keyboard focus accessibility
      s.setAttribute('tabindex','0');
      s.addEventListener('keydown', (e)=>{ if(e.key === 'Enter' || e.key === ' ') { current = i; update(); } });
    }

    function update(){
      nodes.forEach((n, idx)=>{
        const i = idx+1;
        const icon = n.querySelector('.icon');
        const inner = n.querySelector('.inner');
        n.classList.remove('completed','current','future');
        if(i < current){
          n.classList.add('completed');
          icon.textContent = '✔';
          inner.style.transform = 'scale(1)';
        } else if(i === current){
          n.classList.add('current');
          icon.textContent = '✔';
          inner.style.transform = 'scale(1.02)';
        } else {
          n.classList.add('future');
          icon.textContent = '✕';
          inner.style.transform = 'scale(0.98)';
        }
      });

      prev.disabled = current === 1;
      next.disabled = current === TOTAL;

      // left arrow color logic
      if(current === 1){ prev.classList.remove('next'); prev.classList.add('prev'); }
      else { prev.classList.remove('prev'); prev.classList.add('next'); }

      // Precise pixel width so fill aligns with circle centers and respects borders
      const progressRect = progressEl.getBoundingClientRect();
      const firstRect = nodes[0].getBoundingClientRect();
      const firstCenter = (firstRect.left + firstRect.width / 2) - progressRect.left;
      const targetRect = nodes[current - 1].getBoundingClientRect();
      const targetCenter = (targetRect.left + targetRect.width / 2) - progressRect.left;
      const widthPx = Math.max(0, targetCenter - firstCenter);
      fill.style.left = firstCenter + 'px';
      fill.style.width = widthPx + 'px';

      // small animation pulse when completing a step
      if(current > 1){
        const completedNode = nodes[current-2];
        const dot = completedNode.querySelector('.dot');
        dot.animate([
          {transform: 'scale(1)'},
          {transform: 'scale(1.06)'},
          {transform: 'scale(1)'}
        ],{duration:280,easing:'ease-out'});
      }
    }

    prev.addEventListener('click', ()=>{ if(current>1){ current--; update(); } stopAuto(); });
    next.addEventListener('click', ()=>{ if(current<TOTAL){ current++; update(); } stopAuto(); });

    // Keyboard nav
    document.addEventListener('keydown', (e)=>{ if(e.key === 'ArrowRight') next.click(); if(e.key === 'ArrowLeft') prev.click(); });

    // Theme switch
    themeSelect.addEventListener('change', (e)=>{ document.body.setAttribute('data-theme', e.target.value); });

    // Auto progress
    autoCheck.addEventListener('change', (e)=>{ if(e.target.checked) startAuto(); else stopAuto(); });
    function startAuto(){
      stopAuto();
      const ms = parseInt(autoSpeed.value,10) || 1200;
      autoTimer = setInterval(()=>{
        if(current < TOTAL){ current++; update(); }
        else { current = 1; update(); }
      }, ms);
    }
    function stopAuto(){ if(autoTimer){ clearInterval(autoTimer); autoTimer = null; autoCheck.checked = false; } }

    // init
    setTimeout(update,50);
    window.addEventListener('resize', ()=> update());
    window.addEventListener('load', ()=> update());
