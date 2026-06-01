// ============== BUILDINGS ==============
// Pure draw helpers — no game/config imports.
// base = { hp, maxHp, x }

export function drawPlayerBase(ctx, base, age, frame) {
  ctx.save();
  const phpR = base.hp / base.maxHp;
  const bx = base.x ?? 32; // centre-x of player base

  if (age === 0) {
    ctx.fillStyle='#5a3820'; ctx.fillRect(bx-20,355,38,55); ctx.strokeStyle='#3a2010'; ctx.lineWidth=1; ctx.strokeRect(bx-20,355,38,55);
    ctx.fillStyle='#7a5230'; ctx.beginPath(); ctx.moveTo(bx-28,357); ctx.lineTo(bx-1,328); ctx.lineTo(bx+26,357); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#3a2010'; ctx.fillRect(bx-6,377,12,33);
    ctx.fillStyle='#7a5a30'; ctx.fillRect(bx-16,356,5,8); ctx.fillRect(bx+10,356,5,8);
  } else if (age === 1) {
    ctx.fillStyle='#3a5472'; ctx.fillRect(bx-22,330,44,80);
    ctx.fillStyle='#4a6a92'; ctx.fillRect(bx-28,310,56,24); ctx.strokeStyle='#2a4a62'; ctx.lineWidth=1; ctx.stroke();
    ctx.fillStyle='#5a7aaa';
    for (let i=0;i<4;i++) ctx.fillRect(bx-27+i*14,300,10,12);
    ctx.fillStyle='#2a4a72'; ctx.fillRect(bx-32,322,9,20);
    ctx.beginPath(); ctx.moveTo(bx-32,322); ctx.lineTo(bx-27.5,312); ctx.lineTo(bx-23,322); ctx.closePath(); ctx.fillStyle='#4a6a92'; ctx.fill();
    ctx.fillStyle='#1a2a3a'; ctx.beginPath(); ctx.moveTo(bx-6,410); ctx.lineTo(bx-9,378); ctx.lineTo(bx+7,378); ctx.lineTo(bx+4,410); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#3a5a7a'; ctx.fillRect(bx-14,342,12,12); ctx.fillRect(bx+2,342,8,12);
  } else if (age === 2) {
    ctx.fillStyle='#3a3a4a'; ctx.fillRect(bx-24,322,48,88); ctx.strokeStyle='#2a2a3a'; ctx.lineWidth=1; ctx.stroke();
    ctx.fillStyle='#4a4a5a';
    for (let r=0;r<5;r++) for (let c=0;c<3;c++) {ctx.fillRect(bx-20+c*15,328+r*14,11,10); ctx.strokeRect(bx-20+c*15,328+r*14,11,10);}
    ctx.fillStyle='#555'; ctx.fillRect(bx+16,290,9,44); ctx.fillRect(bx+18,282,6,10);
    ctx.fillStyle='rgba(150,150,150,0.18)';
    const sm=276-Math.sin(frame*0.04)*5;
    ctx.beginPath(); ctx.arc(bx+20,sm,6+Math.sin(frame*0.05)*1.5,0,Math.PI*2); ctx.fill();
  } else if (age === 3) {
    ctx.fillStyle='#3a4a3a'; ctx.fillRect(bx-26,326,52,84); ctx.strokeStyle='#4a5a4a'; ctx.lineWidth=1; ctx.strokeRect(bx-26,326,52,84);
    ctx.fillStyle='#4a5a4a'; ctx.fillRect(bx-20,342,40,20);
    ctx.fillStyle='#2a3a2a'; ctx.fillRect(bx-9,363,18,47);
    ctx.strokeStyle='#666'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,308); ctx.lineTo(bx,290); ctx.stroke();
    ctx.fillStyle='#555'; ctx.beginPath(); ctx.arc(bx,290,6,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#4a4'; ctx.lineWidth=1.5;
    const ra=frame*0.032; ctx.beginPath(); ctx.moveTo(bx,290); ctx.lineTo(bx+Math.cos(ra)*8,288+Math.sin(ra)*8); ctx.stroke();
  } else {
    ctx.fillStyle='#0a1a2a'; ctx.fillRect(bx-28,318,56,92);
    ctx.save(); ctx.shadowBlur=16; ctx.shadowColor='#44ddff';
    ctx.strokeStyle='#44ddff'; ctx.lineWidth=1.8; ctx.strokeRect(bx-28,318,56,92); ctx.restore();
    ctx.fillStyle='rgba(68,221,255,0.06)'; ctx.fillRect(bx-28,318,56,92);
    ctx.strokeStyle='rgba(68,221,255,0.2)'; ctx.lineWidth=1;
    for (let i=0;i<4;i++) { ctx.beginPath(); ctx.moveTo(bx-22,330+i*18); ctx.lineTo(bx+22,330+i*18); ctx.stroke(); }
    const orb1=302+Math.sin(frame*0.028)*7, orb2=308+Math.cos(frame*0.022)*5;
    ctx.save(); ctx.shadowBlur=10; ctx.shadowColor='#44ddff';
    ctx.fillStyle='rgba(68,221,255,0.3)'; ctx.beginPath(); ctx.arc(bx-16,orb1,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(68,221,255,0.3)'; ctx.beginPath(); ctx.arc(bx+14,orb2,2.5,0,Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle='#44ddff';
    ctx.save(); ctx.shadowBlur=22; ctx.shadowColor='#44ddff';
    ctx.beginPath(); ctx.arc(bx,382,6,0,Math.PI*2); ctx.fill(); ctx.restore();
  }

  // Flag
  const fw = Math.sin(frame*0.04)*3;
  ctx.strokeStyle='#888'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,305); ctx.lineTo(bx,268); ctx.stroke();
  const fc = age < 4 ? '#4488cc' : '#44ddff';
  ctx.fillStyle = fc; ctx.beginPath(); ctx.moveTo(bx,270); ctx.lineTo(bx+12+fw,270+6); ctx.lineTo(bx,270+12); ctx.closePath(); ctx.fill();

  // HP bar
  ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.fillRect(bx-26,290,52,6);
  ctx.fillStyle = phpR>0.55?'#4caf50':phpR>0.25?'#ff9800':'#f44336';
  ctx.fillRect(bx-26,290,52*phpR,6);
  ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=0.5; ctx.strokeRect(bx-26,290,52,6);
  ctx.fillStyle='#aaa'; ctx.font='8px sans-serif'; ctx.textAlign='center'; ctx.fillText('YOUR BASE',bx,285);
  ctx.restore();
}

export function drawEnemyBase(ctx, base, age, frame) {
  ctx.save();
  const eHpR = base.hp / base.maxHp;
  const bx = base.x ?? 868; // centre-x of enemy base

  if (age === 0) {
    ctx.fillStyle='#4a2818'; ctx.fillRect(bx-18,355,38,55); ctx.strokeStyle='#2a1008'; ctx.lineWidth=1; ctx.strokeRect(bx-18,355,38,55);
    ctx.fillStyle='#6a3820'; ctx.beginPath(); ctx.moveTo(bx-25,357); ctx.lineTo(bx+1,328); ctx.lineTo(bx+27,357); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle='#2a1008'; ctx.fillRect(bx-6,377,12,33);
  } else if (age === 1) {
    ctx.fillStyle='#7a3030'; ctx.fillRect(bx-22,330,44,80);
    ctx.fillStyle='#9a4040'; ctx.fillRect(bx-28,310,56,24); ctx.strokeStyle='#5a2020'; ctx.lineWidth=1; ctx.stroke();
    ctx.fillStyle='#aa5050';
    for (let i=0;i<4;i++) ctx.fillRect(bx-27+i*14,300,10,12);
    ctx.fillStyle='#5a2020'; ctx.fillRect(bx+23,322,9,20);
    ctx.beginPath(); ctx.moveTo(bx+23,322); ctx.lineTo(bx+27.5,312); ctx.lineTo(bx+32,322); ctx.closePath(); ctx.fillStyle='#8a3030'; ctx.fill();
    ctx.fillStyle='#1a0a0a'; ctx.beginPath(); ctx.moveTo(bx-3,410); ctx.lineTo(bx-6,378); ctx.lineTo(bx+10,378); ctx.lineTo(bx+7,410); ctx.closePath(); ctx.fill();
  } else if (age === 2) {
    ctx.fillStyle='#3a2a2a'; ctx.fillRect(bx-24,322,48,88); ctx.strokeStyle='#2a1a1a'; ctx.lineWidth=1; ctx.stroke();
    ctx.fillStyle='#4a3a3a';
    for (let r=0;r<5;r++) for (let c=0;c<3;c++) {ctx.fillRect(bx-20+c*15,328+r*14,11,10); ctx.strokeRect(bx-20+c*15,328+r*14,11,10);}
    ctx.fillStyle='#555'; ctx.fillRect(bx-25,290,9,44); ctx.fillRect(bx-23,282,6,10);
    ctx.fillStyle='rgba(180,120,80,0.18)';
    const sm=276-Math.sin(frame*0.04+1)*5;
    ctx.beginPath(); ctx.arc(bx-20,sm,6+Math.sin(frame*0.05)*1.5,0,Math.PI*2); ctx.fill();
  } else if (age === 3) {
    ctx.fillStyle='#3a2828'; ctx.fillRect(bx-26,326,52,84); ctx.strokeStyle='#4a3838'; ctx.lineWidth=1; ctx.strokeRect(bx-26,326,52,84);
    ctx.fillStyle='#4a3838'; ctx.fillRect(bx-20,342,40,20);
    ctx.fillStyle='#2a1818'; ctx.fillRect(bx-9,363,18,47);
    ctx.strokeStyle='#666'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,308); ctx.lineTo(bx,290); ctx.stroke();
    ctx.fillStyle='#555'; ctx.beginPath(); ctx.arc(bx,290,6,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle='#f44'; ctx.lineWidth=1.5;
    const ra=frame*0.032+1; ctx.beginPath(); ctx.moveTo(bx,290); ctx.lineTo(bx+Math.cos(ra)*8,288+Math.sin(ra)*8); ctx.stroke();
  } else {
    ctx.fillStyle='#1a0808'; ctx.fillRect(bx-28,318,56,92);
    ctx.save(); ctx.shadowBlur=16; ctx.shadowColor='#ff4466';
    ctx.strokeStyle='#ff4466'; ctx.lineWidth=1.8; ctx.strokeRect(bx-28,318,56,92); ctx.restore();
    ctx.fillStyle='rgba(255,68,102,0.06)'; ctx.fillRect(bx-28,318,56,92);
    ctx.strokeStyle='rgba(255,68,102,0.2)'; ctx.lineWidth=1;
    for (let i=0;i<4;i++) { ctx.beginPath(); ctx.moveTo(bx-22,330+i*18); ctx.lineTo(bx+22,330+i*18); ctx.stroke(); }
    const orb1=302+Math.sin(frame*0.028+2)*7, orb2=308+Math.cos(frame*0.022+2)*5;
    ctx.save(); ctx.shadowBlur=10; ctx.shadowColor='#ff4466';
    ctx.fillStyle='rgba(255,68,102,0.3)'; ctx.beginPath(); ctx.arc(bx-14,orb1,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle='rgba(255,68,102,0.3)'; ctx.beginPath(); ctx.arc(bx+12,orb2,2.5,0,Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle='#ff4466';
    ctx.save(); ctx.shadowBlur=22; ctx.shadowColor='#ff4466';
    ctx.beginPath(); ctx.arc(bx,382,6,0,Math.PI*2); ctx.fill(); ctx.restore();
  }

  // Flag
  const fw = Math.sin(frame*0.04+2)*3;
  ctx.strokeStyle='#888'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(bx,305); ctx.lineTo(bx,268); ctx.stroke();
  const fc = age < 4 ? '#cc4444' : '#ff4466';
  ctx.fillStyle = fc; ctx.beginPath(); ctx.moveTo(bx,270); ctx.lineTo(bx+12+fw,270+6); ctx.lineTo(bx,270+12); ctx.closePath(); ctx.fill();

  // HP bar
  ctx.fillStyle='rgba(0,0,0,0.55)'; ctx.fillRect(bx-26,290,52,6);
  ctx.fillStyle = eHpR>0.55?'#4caf50':eHpR>0.25?'#ff9800':'#f44336';
  ctx.fillRect(bx-26,290,52*eHpR,6);
  ctx.strokeStyle='rgba(255,255,255,0.12)'; ctx.lineWidth=0.5; ctx.strokeRect(bx-26,290,52,6);
  ctx.fillStyle='#aaa'; ctx.font='8px sans-serif'; ctx.textAlign='center'; ctx.fillText('ENEMY BASE',bx,285);
  ctx.restore();
}
