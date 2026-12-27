/* ---------- spatial overlay: render-first visuals ---------- */
const WL='stroke="rgba(255,255,255,.82)" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round"';
const WD='stroke="rgba(255,255,255,.28)" stroke-width="1" fill="none" stroke-dasharray="4 5"';
const SHAPES={
 Lighting:`<path ${WL} d="M200 0V70"/><path ${WL} d="M188 70h24l6 18h-36z"/><circle ${WL} cx="200" cy="148" r="60"/><path ${WD} d="M140 148h120M200 88v120"/><path stroke="rgba(255,255,255,.45)" stroke-width="1.6" fill="none" d="M164 120a44 44 0 0 1 30-18"/>`,
 Seating:`<path ${WL} d="M120 170l120-22 60 30-120 24z"/><path ${WL} d="M120 170l-6-90 118-20 8 88"/><path ${WL} d="M126 196l2 50M296 180l2 50M232 160l2 40M180 204l1 46"/><path ${WD} d="M114 80l60 30 120-20"/>`,
 Tables:`<ellipse ${WL} cx="200" cy="120" rx="110" ry="34"/><path ${WL} d="M90 120v10a110 34 0 0 0 220 0v-10"/><path ${WL} d="M190 160v70M210 160v70"/><ellipse ${WL} cx="200" cy="236" rx="60" ry="16"/><path ${WD} d="M90 120h220"/>`,
 Storage:`<path ${WL} d="M110 90l120-30 80 30-120 32z"/><path ${WL} d="M110 90v130l80 32V122M310 90v128l-120 34"/><path ${WL} d="M150 120v110M110 155l80 30"/><circle fill="rgba(255,255,255,.8)" cx="170" cy="175" r="3"/><path ${WD} d="M230 60v128l80 30M230 188l-120 32"/>`,
 Decor:`<path ${WL} d="M180 40h40c0 30 30 40 30 90 0 60-28 100-50 110-22-10-50-50-50-110 0-50 30-60 30-90z"/><ellipse ${WL} cx="200" cy="40" rx="20" ry="6"/><path ${WD} d="M150 130h100M200 30v220"/>`,
 Textiles:`<path ${WL} d="M80 200l170-70 90 50-170 70z"/><path ${WL} d="M80 200l-10 10M100 210l-10 10M120 218l-10 10M140 226l-10 10M160 234l-10 10M340 180l8 8"/><path ${WD} d="M120 190l150-60M150 210l150-60"/>`,
 Other:`<path ${WL} d="M200 50l100 50v110l-100 50-100-50V100z"/><path ${WL} d="M100 100l100 50 100-50M200 150v110"/><path ${WD} d="M200 50v100"/>`
};
function dimOf(p){const m=String(p.specs||'').split('\n')[0];return m.length>38?m.slice(0,36)+'…':m}
function wire(p,big){const shape=SHAPES[p?.category]||SHAPES.Other,dim=p?dimOf(p):'';
 return `<svg class="wire" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Line sketch of ${esc(p?.name||'product')}"><defs><radialGradient id="g${big?1:0}" cx="50%" cy="55%" r="60%"><stop offset="0" style="stop-color:var(--wglow)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs><rect width="400" height="300" fill="url(#g${big?1:0})"/><g opacity=".35" stroke="rgba(255,255,255,.35)" stroke-width=".7"><path d="M0 262H400M0 278H400M0 292H400"/><path d="M200 250L40 300M200 250L120 300M200 250L280 300M200 250L360 300"/></g>${shape}${dim?`<g><path style="stroke:var(--acc)" stroke-width="1.2" d="M110 284h180M110 278v12M290 278v12"/><text x="200" y="274" style="fill:var(--acc)" font-family="ui-monospace,monospace" font-size="11" text-anchor="middle">${esc(dim)}</text></g>`:''}</svg>`}
function art(p,big){const img=p?curImg(p):'';return img?`<img class="art" src="${esc(img)}" alt="Render of ${esc(p.name)}">`:wire(p,big)}

function nextUpR(){const t=today();const waiting=all('post').filter(p=>p.status==='draft').sort(byDate);
 if(waiting.length){const x=waiting[0],p=items.get(x.product);return {p,lbl:'Next up · approve post'+(waiting.length>1?` · 1 of ${waiting.length}`:''),title:x.title,meta:`${x.channel||''} · ${x.format||''} · ${x.date?wday(x.date)+' '+fmtD(x.date):'no date yet'}`,cap:x.caption||'No caption yet.',acts:`<button class="btn" data-approve="${esc(x.id)}">Approve</button><button class="btn quiet" data-edit="${esc(x.id)}">Edit</button>${p?`<a class="btn quiet" href="${plink(p)}">Product</a>`:''}`}}
 const due=all('brand').filter(b=>b.next&&b.next<=t&&!['won','lost'].includes(b.status));
 if(due.length){const b=due[0];return {p:null,lbl:'Next up · brand follow-up',title:b.name,meta:`${lab(BSTAT,b.status)} · due ${fmtD(b.next)}`,cap:b.notes||'Send a short follow-up and set the next date.',acts:`<button class="btn" data-mail="${esc(b.id)}">Draft email</button><button class="btn quiet" data-edit="${esc(b.id)}">Update</button>`}}
 const P=all('product').filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage));
 if(P.length){const p=P[0],n=nextStep(p);return {p,lbl:'Next up · '+lab(STAGES,p.stage),title:p.name,meta:p.brand||'No brand yet',cap:n.t+'.',acts:`${stepBtn(p,n,'btn')}<a class="btn quiet" href="${plink(p)}">Open product</a>`}}
 return {p:null,lbl:'Next up',title:'Add your first product',meta:'',cap:'Pick a lamp, chair or table to render. Add its specs and affiliate link; the desk tells you the next step.',acts:'<button class="btn" data-new="product">+ Product</button><button class="btn quiet" id="loadEx">Load examples</button>'}}

function gcard(p,cls=''){const n=nextStep(p),per=(+p.price||0)*(+p.commission||0)/100,v=verdict(p);
 return `<a class="gcard ${cls}" href="${plink(p)}"><div class="gart">${art(p)}</div><span class="gstage">${esc(lab(STAGES,p.stage))}</span>${v?`<span class="gver ${v}">${v==='ready'?'Ready':'Fix'}</span>`:''}<div class="gtxt"><b>${esc(p.name)}</b><span>${esc(p.brand||'No brand')}${per?' · ≈ '+eur(per)+' / sale':''}</span><em>→ ${esc(n.t)}</em></div></a>`}

function vTodayR(){if(q)return vSearch();
 const n=nextUpR(),P=all('product'),posts=all('post'),B=all('brand'),M=all('money'),t=today(),mon=t.slice(0,7);
 const counts=STAGES.map(([k])=>P.filter(p=>p.stage===k).length),mx=Math.max(1,...counts);
 const gal=P.filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage));
 const week=posts.filter(p=>p.date&&p.date>=t&&p.date<=ymd(addDays(new Date(),7))).sort(byDate);
 return `<div class="g12">
  <section class="c12 poster"><div class="part">${art(n.p,true)}</div><div class="pov"><span class="plbl">${esc(n.lbl)}</span><h2>${esc(n.title)}</h2>${n.meta?`<span class="meta">${esc(n.meta)}</span>`:''}<p>${esc(n.cap)}</p><div class="acts">${n.acts}</div></div></section>
  ${reviewCard()}
  <section class="c8 card pad"><div class="sh"><h2>In the studio</h2><a class="more" href="#products">Gallery ›</a></div>${gal.length?`<div class="strip">${gal.map(p=>gcard(p,'sm')).join('')}</div>`:'<div class="empty">Nothing in production. Add a product to fill the studio.</div>'}</section>
  <section class="c4 card pad month"><div class="sh"><h2>This month</h2><a class="more" href="#money">Money ›</a></div>
   <div class="m"><span class="meta">Income</span><span class="num">${eur(M.filter(m=>(m.date||'').startsWith(mon)).reduce((a,m)=>a+(+m.amount||0),0))}</span></div>
   <div class="m"><span class="meta">Posts published</span><span class="num">${posts.filter(p=>p.status==='posted'&&(p.date||'').startsWith(mon)).length}</span></div>
   <div class="m"><span class="meta">Brand talks open</span><span class="num">${B.filter(b=>['contacted','talking','offer'].includes(b.status)).length}</span></div>
   <div class="m"><span class="meta">Products live</span><span class="num">${counts[6]}</span></div></section>
  <section class="c8 card pad"><div class="sh"><h2>Pipeline <span class="meta">· ${P.length} products</span></h2><a class="more" href="#products">Board ›</a></div><div class="pipe">${STAGES.map(([k,l],i)=>`<a href="#products" data-stagefilter="${k}" class="${k==='live'?'live':''}" aria-label="${l}: ${counts[i]}"><div class="trk"><span style="height:${counts[i]?Math.max(12,counts[i]/mx*100):0}%"></span></div><div><b>${counts[i]}</b><span class="meta">${l}</span></div></a>`).join('')}</div></section>
  <section class="c4 card pad"><div class="sh"><h2>This week</h2><a class="more" href="#calendar">Calendar ›</a></div><div class="list">${week.length?week.map(x=>{const p=items.get(x.product);return `<div class="li"><div class="thumb ph">${p?art(p):''}</div><div class="grow"><div class="t">${esc(x.title)}</div><div class="meta">${wday(x.date)} ${fmtD(x.date)} · ${esc(x.channel||'')}</div></div></div>`}).join(''):'<div class="empty">No posts planned for the next 7 days.</div>'}</div></section>
  <div class="c12">${exNote()}</div></div>`}

const coreProducts=VF.products;
function vProductsR(){if(pview!=='gallery')return coreProducts().replace(/<div class="seg" role="group" aria-label="View">.*?<\/div>/,segHtml());
 const P=all('product').filter(hit).filter(p=>!stageF||p.stage===stageF).sort((a,b)=>stageIdx(a.stage)-stageIdx(b.stage));
 return `<div class="stack"><div class="acts" style="justify-content:space-between"><div class="acts">${segHtml()}${stageF?`<button class="chip dark" data-stagefilter="">${esc(lab(STAGES,stageF))} ✕</button>`:''}</div><button class="btn sm" data-new="product">+ Product</button></div>
 ${P.length?`<div class="gallery">${P.map(p=>gcard(p)).join('')}</div>`:'<section class="card pad"><div class="empty">No products yet. Add your first one.</div></section>'}${exNote()}</div>`}
function segHtml(){return `<div class="seg" role="group" aria-label="View">${[['gallery','Gallery'],['board','Board'],['list','List']].map(([k,l])=>`<button aria-pressed="${pview===k}" data-pview="${k}">${l}</button>`).join('')}</div>`}

function actBtn(p,n){if(n.a!=='open')return stepBtn(p,n,'btn');
 if(n.b==='Upload')return '<label class="btn">Upload render<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label>';
 if(n.b==='Check')return '<button class="btn" data-run="check">Check render</button>';
 if(n.b==='Captions')return '<button class="btn" data-run="caps">Write captions</button>';
 return '<label class="btn">Upload new render<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label>'}
function vProductR(){const p=items.get(decodeURIComponent(pid()));if(!p)return `<section class="card pad"><div class="empty">This product no longer exists. <a href="#products">Back to products</a></div></section>`;
 const si=stageIdx(p.stage),n=nextStep(p),v=verdict(p),posts=postsOf(p).sort(byDate),per=(+p.price||0)*(+p.commission||0)/100,img=curImg(p),R=p.renders||[];
 const meta=[p.price?eur(+p.price):'',p.commission?p.commission+'% commission':'',per?'≈ '+eur(per)+' per sale':''].filter(Boolean);
 return `<div class="stack pp">
 <section class="phero" id="drop" aria-label="Render of ${esc(p.name)}">${art(p,true)}
  <div class="phtop"><span class="gstage">${img?'Render':'Sketch'} · ${R.length} uploaded</span><button class="btn quiet sm glassbtn" data-edit="${esc(p.id)}">Edit</button></div>
  <div class="phbody">
   <span class="phkick">${esc([p.brand,p.category].filter(Boolean).join(' · ')||'No brand yet')}${p.example?' · Example':''}</span>
   <h1>${esc(p.name)}</h1>
   ${meta.length?`<span class="phmeta">${meta.map(esc).join(' · ')}</span>`:''}
   <div class="prog" role="img" aria-label="Stage ${si+1} of 7: ${esc(lab(STAGES,p.stage))}">${STAGES.map((_,i)=>`<i class="${i<si?'d':i===si?'c':''}"></i>`).join('')}</div>
   <span class="phstage">Stage ${si+1} of 7 · <b>${esc(lab(STAGES,p.stage))}</b></span>
   <div class="phnext"><div><span class="phkick">Next step</span><b>${esc(n.t)}</b></div>${actBtn(p,n)}</div>
  </div>
 </section>
 <div class="pprow">
  ${R.length?`<div class="thumbs">${R.map(r=>`<button aria-pressed="${r.id===(p.cur||R[0].id)}" data-thumb="${esc(r.id)}" aria-label="Show render"><img src="${esc(rsrc(r))}" alt=""></button>`).join('')}<label aria-label="Add render">+<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label></div>`:''}
  <div class="stagepick" role="group" aria-label="Change stage">${STAGES.map(([k,l],i)=>`<button class="${i===si?'on':i<si?'done':''}" data-setstage="${k}" aria-pressed="${i===si}">${i+1} ${l}</button>`).join('')}</div>
 </div>
 <div class="g12">
  <div class="c7 stack">
   <section class="card pad stack"><div class="sh" style="margin:0"><h2>Render check</h2>${v?`<span class="chip ${v==='ready'?'ok':'red'}"><i></i>${v==='ready'?'Ready to post':'Fix first'}</span>`:'<span class="chip warn"><i></i>Not checked</span>'}</div>
    <div class="box pre ${p.check?'':'meta'}" id="checkOut">${esc(p.check||'Claude compares the selected render with the specs: proportions, colours, materials, details and realism.')}</div>
    <div class="acts"><button class="btn" id="doCheck">${p.check?'Check again':'Check against specs'}</button></div></section>
   <section class="card pad stack"><div class="sh" style="margin:0"><h2>Captions</h2><div class="seg" role="group" aria-label="Caption language">${[['en','EN'],['de','DE'],['both','Both']].map(([k,l])=>`<button aria-pressed="${lang===k}" data-lang="${k}">${l}</button>`).join('')}</div></div>
    ${(p.caps||[]).length?`<div class="caps">${p.caps.map((c,i)=>`<details class="cap"${i===0?' open':''}><summary><span class="chip dark">${esc(c.channel)}</span><span class="meta">${esc(c.text.split('\n')[0])}</span></summary><div class="in"><div class="pre">${esc(c.text)}</div><div class="acts"><button class="btn quiet sm" data-copy="${i}">Copy</button><button class="btn sm" data-savecap="${i}">Save as post</button></div></div></details>`).join('')}</div>`:'<div class="box meta">Instagram, TikTok and LinkedIn captions from the specs, each ending with “Werbung”, the affiliate note and “Visualisierung”.</div>'}
    <div class="acts"><button class="btn" id="doCaps">${(p.caps||[]).length?'Write new captions':'Write captions'}</button></div>
    <p class="note">Also switch on each platform’s label for digitally made content and, for brand deals, the paid partnership tool.</p></section>
  </div>
  <div class="c5 stack">
   <section class="card pad"><div class="sh"><h2>Specs</h2><button class="btn quiet sm" data-edit="${esc(p.id)}">Edit</button></div>${p.specs?`<div class="pre">${esc(p.specs)}</div>`:'<div class="empty">No specs yet. Dimensions, materials and colours make the render check possible.</div>'}${p.model?`<dl class="kv" style="margin-top:16px"><dt>3D model</dt><dd>${esc(p.model)}</dd></dl>`:''}${p.link&&/^https:\/\//.test(p.link)?`<a class="btn quiet sm" style="margin-top:14px" href="${esc(p.link)}" target="_blank" rel="noopener">Product page ↗</a>`:''}</section>
   <section class="card pad"><div class="sh"><h2>Posts</h2><button class="btn quiet sm" data-newpost="${esc(p.id)}">+ Post</button></div><div class="list">${posts.length?posts.map(x=>`<div class="li"><div class="grow"><button class="tbtn" data-edit="${esc(x.id)}">${esc(x.channel||'')} · ${esc(x.format||'')}</button><div class="meta">${x.date?wday(x.date)+' '+fmtD(x.date):'No date'}</div></div>${pchip(x.status)}</div>`).join(''):'<div class="empty">No posts yet. Save a caption as a post.</div>'}</div></section>
  </div></div></div>`}

const coreThumb=thumb;
thumb=function(p){return `<div class="thumb ph">${p?art(p):''}</div>`};
pview='gallery';
VF.today=vTodayR;VF.products=vProductsR;VF.product=vProductR;

/* page posters on every page */
const count=(n,one,many=one+"s")=>n+" "+(+n===1?one:many);
function pageHero(o){return `<section class="poster mini"><div class="part">${o.p?art(o.p,true):o.mono?`<span class="monogram" aria-hidden="true">${esc(o.mono)}</span>`:''}</div><div class="pov"><span class="plbl">${esc(o.kick)}</span><h2>${esc(o.title)}</h2>${o.sub?`<p>${esc(o.sub)}</p>`:''}${o.acts?`<div class="acts">${o.acts}</div>`:''}</div></section>`}
const coreCal=VF.calendar,coreBrands=VF.brands,coreMoney=VF.money,prodR=VF.products;
VF.calendar=()=>{const t=today(),posts=all('post'),wk=posts.filter(x=>x.date&&x.date>=t&&x.date<=ymd(addDays(new Date(),7))).sort(byDate),nx=wk[0],p=nx?items.get(nx.product):null,dr=posts.filter(x=>x.status==='draft').length;
 return `<div class="stack">${pageHero({p,kick:'Calendar',title:count(wk.length,'post')+' in the next 7 days',sub:nx?`Next: ${nx.title} · ${wday(nx.date)} ${fmtD(nx.date)}`+(dr?` · ${dr} waiting for approval`:''):'Nothing planned yet. Save captions as posts from a product.'})}${coreCal()}</div>`};
VF.brands=()=>{const B=all('brand'),open=B.filter(b=>['contacted','talking','offer'].includes(b.status)),t=today(),due=B.filter(b=>b.next&&b.next<=t&&!['won','lost'].includes(b.status));
 return `<div class="stack">${pageHero({mono:'B',kick:'Brands',title:count(open.length,'talk')+' open',sub:due.length?`${count(due.length,'follow-up')} due: ${due.map(b=>b.name).join(', ')}`:`${count(B.length,'brand')} in your list · ${B.filter(b=>b.status==='won').length} won`})}${coreBrands()}</div>`};
VF.money=()=>{const y=String(new Date().getFullYear()),M=all('money').filter(m=>(m.date||'').startsWith(y)),yr=M.reduce((a,m)=>a+(+m.amount||0),0),by=k=>eur(M.filter(m=>m.type===k).reduce((a,m)=>a+(+m.amount||0),0));
 const body=coreMoney().replace(/<section class="c5 hicard">[\s\S]*?<\/section>/,'').replace('<section class="c7 card pad"><div class="sh"><h2>Last 6 months','<section class="c12 card pad"><div class="sh"><h2>Last 6 months');
 return `<div class="stack">${pageHero({mono:'€',kick:'Money · '+y,title:eur(yr)+' this year',sub:`Affiliate ${by('affiliate')} · Brand jobs ${by('brand')} · Other ${by('other')}`,acts:`<div class="limit"><div class="meter"><span style="width:${Math.min(100,yr/25000*100)}%"></span></div><span>${Math.round(yr/25000*100)}% of the €25,000 Kleinunternehmer limit · check with a Steuerberater</span></div>`})}${body}</div>`};
VF.products=()=>{const P=all('product'),top=P.filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage))[0];
 return `<div class="stack">${q?'':pageHero({p:top,kick:'Products',title:count(P.length,'product'),sub:`${P.filter(p=>['built','rendered','checked'].includes(p.stage)).length} in production · ${P.filter(p=>p.stage==='live').length} live`+(top?` · furthest: ${top.name}`:'')})}${prodR()}</div>`};
postRow=function(x){const p=items.get(x.product);return `<div class="post"><div class="pthumb">${p?art(p):''}</div><div class="grow"><button class="tbtn" data-edit="${esc(x.id)}">${esc(x.title)}</button>${exTag(x)}<div class="meta">${esc(x.channel||'—')} · ${esc(x.format||'')}</div></div>${pchip(x.status)}${x.status==='draft'?`<button class="btn sm" data-approve="${esc(x.id)}">Approve</button>`:x.status==='approved'?`<button class="btn quiet sm" data-posted="${esc(x.id)}">Mark posted</button>`:''}</div>`};
function setPal(k){if(k==='violet')delete document.documentElement.dataset.pal;else document.documentElement.dataset.pal=k;try{localStorage.setItem('rd-pal',k)}catch(e){}document.querySelectorAll('.pal button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.pal===k)))}
setPal((()=>{try{return localStorage.getItem('rd-pal')||'violet'}catch(e){return 'violet'}})());
document.addEventListener('click',e=>{const b=e.target.closest('.pal button');if(b)setPal(b.dataset.pal)});

/* motion */
(function(){
const RANK={today:0,projects:1,project:1.5,products:2,product:2.5,calendar:3,brands:4,money:5};
const rm=matchMedia('(prefers-reduced-motion: reduce)');let last=null;const prev={};
function pill(id){const d=document.getElementById(id);if(!d)return;const a=d.querySelector('a[aria-current]');if(!a||!a.offsetWidth){return}
 d.classList.add('pilled');const p=document.createElement('span');p.className='navpill';p.setAttribute('aria-hidden','true');d.appendChild(p);
 const r={x:a.offsetLeft,y:a.offsetTop,w:a.offsetWidth,h:a.offsetHeight},o=prev[id]||r;
 const set=q=>{p.style.width=q.w+'px';p.style.height=q.h+'px';p.style.transform=`translate(${q.x}px,${q.y}px)`};
 if(rm.matches||o===r){set(r)}else{p.style.transition='none';set(o);p.offsetWidth;p.style.transition='';requestAnimationFrame(()=>set(r))}
 prev[id]=r}
window.afterRender=function(){const r=route(),v=document.getElementById('view');
 if(r!==last){if(last!==null&&!rm.matches){v.style.setProperty('--dx',((RANK[r]??0)>=(RANK[last]??0)?24:-24)+'px');v.classList.remove('enter');void v.offsetWidth;v.classList.add('enter')}last=r}
 pill('dock');pill('nav')};
addEventListener('resize',()=>{for(const k in prev)delete prev[k];document.querySelectorAll('.navpill').forEach(x=>x.remove());pill('dock');pill('nav')});
const _close=closeSheet;
closeSheet=function(){const v=document.getElementById('veil');if(!v||rm.matches){_close();return}if(v.classList.contains('out'))return;v.classList.add('out');
 setTimeout(()=>{if(document.getElementById('veil')===v){_close();if(loaded)render()}},200)};
})();

/* weekly review written by the Sunday task */
function reviewCard(){const r=items.get('weekly-review');if(!r||r.kind!=='review')return '';
 const li=x=>{const t=esc(x.text||'');const h=x.link&&/^#[\w-]+$/.test(x.link)?x.link:'';return `<li>${h?`<a href="${h}">${t}</a>`:t}</li>`};
 const steps=(r.steps||[]).slice(0,3),flags=(r.flags||[]).slice(0,5);
 const when=r.at?new Date(r.at).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}):'';
 return `<section class="c12 card pad review"><div class="sh"><h2>Weekly review</h2><span class="meta">${esc(when)}</span></div>
  ${r.note?`<p class="rnote">${esc(r.note)}</p>`:''}
  <div class="rcols"><div><span class="plbl">Next 3 steps</span><ol class="rsteps">${steps.map(li).join('')||'<li>Nothing urgent.</li>'}</ol></div>
  <div><span class="plbl">Stuck</span>${flags.length?`<ul class="rflags">${flags.map(li).join('')}</ul>`:'<p class="meta">Nothing stuck. Good week.</p>'}</div></div></section>`}

/* ================= Derare Desk: projects hub ================= */
const JSH={
 arch:`<path ${WL} d="M110 230V130l90-60 90 60v100z"/><path ${WL} d="M150 230v-60h40v60M220 150h40v34h-40z"/><path ${WD} d="M90 230h220M200 70v-30"/><path ${WL} d="M250 105V80h18v37"/>`,
 derare:`<path ${WL} d="M120 80h80c14 0 22 8 22 20v130c0-10-8-18-22-18h-80z"/><path ${WL} d="M280 80h-58c-14 0-22 8-22 20"/><path ${WL} d="M222 100v130c0-10 8-18 22-18h36V80"/><path ${WD} d="M140 110h56M140 130h56M140 150h40"/><circle ${WL} cx="251" cy="140" r="16"/>`,
 studio:SHAPES.Other,
 other:`<rect ${WL} x="120" y="80" width="160" height="150" rx="14"/><path ${WD} d="M140 120h120M140 150h120M140 180h80"/>`
};
const jsteps=p=>Array.isArray(p.steps)?p.steps:[];
const jprog=p=>{const s=jsteps(p);return s.length?s.filter(x=>x.done).length/s.length:p.status==='done'?1:0};
function jdue(p){if(!p.deadline)return '';const d=Math.round((parseD(p.deadline)-parseD(today()))/864e5);
 if(p.status==='done')return 'Done';return d<0?`Overdue ${-d} d`:d===0?'Due today':d===1?'Due tomorrow':d<=14?`Due in ${d} days`:'Due '+fmtD(p.deadline)}
const jlate=p=>p.deadline&&p.status!=='done'&&p.deadline<today();
function jart(p,big){const img=p?curImg(p):'';if(img)return `<img class="art" src="${esc(img)}" alt="Image for ${esc(p.name)}">`;
 const due=p?jdue(p):'';
 return `<svg class="wire" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Sketch for ${esc(p?.name||'project')}"><defs><radialGradient id="jg${big?1:0}" cx="50%" cy="55%" r="60%"><stop offset="0" style="stop-color:var(--wglow)"/><stop offset="1" stop-color="rgba(0,0,0,0)"/></radialGradient></defs><rect width="400" height="300" fill="url(#jg${big?1:0})"/><g opacity=".35" stroke="rgba(255,255,255,.35)" stroke-width=".7"><path d="M0 262H400M0 278H400M0 292H400"/></g>${JSH[p?.area]||JSH.other}${due&&big?`<text x="200" y="280" style="fill:var(--acc)" font-family="ui-monospace,monospace" font-size="11" text-anchor="middle">${esc(due)}</text>`:''}</svg>`}
let jthumb=p=>`<div class="thumb ph">${jart(p)}</div>`;
const jbar=p=>{const s=jsteps(p);return s.length?`<span class="jbar" role="img" aria-label="${s.filter(x=>x.done).length} of ${s.length} steps done"><i style="width:${Math.round(jprog(p)*100)}%"></i></span>`:''};
const jnext=p=>jsteps(p).findIndex(x=>!x.done);
const jopen=()=>all('project').filter(p=>p.status!=='done');
const jbyDue=(a,b)=>(a.deadline||'9999').localeCompare(b.deadline||'9999');
function jcard(p,cls=''){return `<a class="gcard ${cls}" href="${jlink(p)}"><div class="gart">${jart(p)}</div><span class="gstage">${esc(lab(PRSTAT,p.status))}</span>${jlate(p)?'<span class="gver fix">Late</span>':''}<div class="gtxt"><b>${esc(p.name)}</b><span>${esc([lab(AREAS,p.area),p.client].filter(Boolean).join(' · '))}</span><em>${esc(jdue(p)||'No deadline')}</em>${jbar(p)}</div></a>`}

let jview='gallery',jarea='';
function vProjects(){const all_=all('project'),P=all_.filter(hit).filter(p=>!jarea||p.area===jarea),act=all_.filter(p=>p.status==='active'),nx=jopen().filter(p=>p.deadline).sort(jbyDue)[0];
 const chips=`<div class="chips" role="group" aria-label="Area"><button class="chip ${!jarea?'dark':''}" data-jarea="">All ${all_.length}</button>${AREAS.map(([k,l])=>{const n=all_.filter(p=>p.area===k).length;return n||jarea===k?`<button class="chip ${jarea===k?'dark':''}" data-jarea="${k}">${esc(l)} ${n}</button>`:''}).join('')}</div>`;
 const seg=`<div class="seg" role="group" aria-label="View">${[['gallery','Gallery'],['board','Board'],['list','List']].map(([k,l])=>`<button aria-pressed="${jview===k}" data-jview="${k}">${l}</button>`).join('')}</div>`;
 const head=`<div class="acts" style="justify-content:space-between"><div class="acts">${seg}<a class="btn quiet sm" href="#brands">Clients ›</a></div><button class="btn sm" data-new="project">+ Project</button></div>${chips}`;
 let body;
 if(!P.length)body=`<section class="card pad"><div class="empty">${all_.length?'No projects in this area.':'No projects yet. Add a client job, a drawing, a template or anything you are building.'}</div></section>`;
 else if(jview==='board')body=`<div class="board">${PRSTAT.map(([k,l])=>{const list=P.filter(p=>p.status===k).sort(jbyDue);return `<section class="col"><div class="h"><b>${l}</b><span>${list.length}</span></div>${list.map(p=>`<a class="pc" href="${jlink(p)}">${jthumb(p)}<div class="grow"><span class="t">${esc(p.name)}</span><span class="meta">${esc(lab(AREAS,p.area))}${p.client?' · '+esc(p.client):''}</span><span class="meta" style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p)||'No deadline')}</span>${jbar(p)}</div></a>`).join('')||'<div class="empty">Empty</div>'}</section>`}).join('')}</div>`;
 else if(jview==='list')body=`<section class="card pad"><table class="stk"><thead><tr><th>Project</th><th>Area</th><th>Status</th><th>Deadline</th><th class="r">Steps</th></tr></thead><tbody>${P.sort(jbyDue).map(p=>{const s=jsteps(p);return `<tr><td data-l="Project"><a class="tbtn" href="${jlink(p)}" style="text-decoration:none">${esc(p.name)}</a>${p.client?`<div class="meta">${esc(p.client)}</div>`:''}</td><td data-l="Area">${esc(lab(AREAS,p.area))}</td><td data-l="Status">${esc(lab(PRSTAT,p.status))}</td><td data-l="Deadline" style="${jlate(p)?'color:var(--red)':''}">${p.deadline?fmtD(p.deadline):'—'}</td><td data-l="Steps" class="r">${s.length?s.filter(x=>x.done).length+'/'+s.length:'—'}</td></tr>`}).join('')}</tbody></table></section>`;
 else body=`<div class="gallery">${P.sort((a,b)=>(a.status==='done')-(b.status==='done')||jbyDue(a,b)).map(p=>jcard(p)).join('')}</div>`;
 return `<div class="stack">${q?'':pageHero({p:null,mono:'P',kick:'Projects',title:count(act.length,'project')+' in progress',sub:nx?`Next deadline: ${nx.name} · ${jdue(nx)}`:`${count(all_.length,'project')} in total`})}${head}${body}</div>`}

function vProject(){const p=items.get(decodeURIComponent(location.hash.slice(9)));if(!p||p.kind!=='project')return `<section class="card pad"><div class="empty">This project no longer exists. <a href="#projects">Back to projects</a></div></section>`;
 const S=jsteps(p),ni=jnext(p),R=p.renders||[],M=all('money').filter(m=>m.project===p.id),earned=M.reduce((a,m)=>a+(+m.amount||0),0),si=PRSTAT.findIndex(x=>x[0]===p.status);
 const meta=[p.deadline?jdue(p):'',p.budget?'Budget '+eur(+p.budget):'',earned?'Paid '+eur(earned):''].filter(Boolean);
 return `<div class="stack pp">
 <section class="phero" id="drop" aria-label="${esc(p.name)}">${jart(p,true)}
  <div class="phtop"><span class="gstage">${esc(lab(AREAS,p.area))}</span><button class="btn quiet sm glassbtn" data-edit="${esc(p.id)}">Edit</button></div>
  <div class="phbody">
   <span class="phkick">${esc(p.client||'No client')}${p.example?' · Example':''}</span>
   <h1>${esc(p.name)}</h1>
   ${meta.length?`<span class="phmeta" style="${jlate(p)?'color:#ff8a8a':''}">${meta.map(esc).join(' · ')}</span>`:''}
   ${S.length?`<div class="prog" role="img" aria-label="${S.filter(x=>x.done).length} of ${S.length} steps done">${S.map(x=>`<i class="${x.done?'d':''}"></i>`).join('')}</div><span class="phstage">${S.filter(x=>x.done).length} of ${S.length} steps · <b>${esc(lab(PRSTAT,p.status))}</b></span>`:`<span class="phstage"><b>${esc(lab(PRSTAT,p.status))}</b></span>`}
   <div class="phnext"><div><span class="phkick">Next step</span><b>${ni>=0?esc(S[ni].t):S.length?'All steps done':'Plan the first step'}</b></div>${ni>=0?`<button class="btn" data-step="${ni}">Done</button>`:S.length&&p.status!=='done'?'<button class="btn" data-pstat="done">Mark project done</button>':'<a class="btn" href="#steps">Add steps</a>'}</div>
  </div>
 </section>
 <div class="pprow">
  ${R.length?`<div class="thumbs">${R.map(r=>`<button aria-pressed="${r.id===(p.cur||R[0].id)}" data-thumb="${esc(r.id)}" aria-label="Show image"><img src="${esc(rsrc(r))}" alt=""></button>`).join('')}<label aria-label="Add image">+<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label></div>`:''}
  <div class="stagepick" role="group" aria-label="Status">${PRSTAT.map(([k,l],i)=>`<button class="${i===si?'on':''}" data-pstat="${k}" aria-pressed="${i===si}">${l}</button>`).join('')}</div>
 </div>
 <div class="g12">
  <div class="c7 stack">
   <section class="card pad stack" id="steps"><div class="sh" style="margin:0"><h2>Steps</h2><span class="meta">${S.length?S.filter(x=>x.done).length+' of '+S.length+' done':'Break the job into small steps'}</span></div>
    ${S.length?`<ul class="jsteps">${S.map((x,i)=>`<li class="${x.done?'done':''}"><button class="jchk" data-step="${i}" aria-pressed="${!!x.done}" aria-label="${x.done?'Mark not done':'Mark done'}: ${esc(x.t)}"></button><span>${esc(x.t)}</span><button class="jdel" data-delstep="${i}" aria-label="Remove step ${esc(x.t)}">×</button></li>`).join('')}</ul>`:''}
    <form class="jadd" id="stepForm"><input class="in" name="t" placeholder="Add a step, e.g. First sketch to client" aria-label="New step" autocomplete="off"><button class="btn" type="submit">Add</button></form></section>
   <section class="card pad"><div class="sh"><h2>Brief and notes</h2><button class="btn quiet sm" data-edit="${esc(p.id)}">Edit</button></div>${p.notes?`<div class="pre">${esc(p.notes)}</div>`:'<div class="empty">No brief yet. Note what the client wants, sizes, formats and feedback.</div>'}</section>
  </div>
  <div class="c5 stack">
   <section class="card pad stack"><div class="sh" style="margin:0"><h2>Images</h2><span class="meta">${R.length} added</span></div>
    ${R.length?'':'<p class="meta" style="margin:0">Sketches, references, drafts and finals. The first one becomes the cover.</p>'}
    <label class="btn quiet" style="align-self:flex-start">Upload image<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label></section>
   <section class="card pad"><div class="sh"><h2>Details</h2></div><dl class="kv"><dt>Area</dt><dd>${esc(lab(AREAS,p.area))}</dd><dt>Client</dt><dd>${esc(p.client||'—')}</dd><dt>Deadline</dt><dd>${p.deadline?fmtD(p.deadline):'—'}</dd><dt>Budget</dt><dd>${p.budget?eur(+p.budget):'—'}</dd></dl>${p.link&&/^https:\/\//.test(p.link)?`<a class="btn quiet sm" style="margin-top:14px" href="${esc(p.link)}" target="_blank" rel="noopener">Open link ↗</a>`:''}</section>
   <section class="card pad"><div class="sh"><h2>Income</h2><button class="btn quiet sm" data-newmoney="${esc(p.id)}">+ Income</button></div><div class="list">${M.length?M.map(m=>`<div class="li"><div class="grow"><button class="tbtn" data-edit="${esc(m.id)}">${esc(m.source)}</button><div class="meta">${fmtD(m.date)}</div></div><b style="font-weight:500">${eur(+m.amount)}</b></div>`).join(''):'<div class="empty">No payments logged yet.</div>'}</div></section>
  </div></div></div>`}

/* Today as the hub */
function vTodayHub(){if(q)return vSearch();
 const t=today(),mon=t.slice(0,7),wkEnd=ymd(addDays(new Date(),7)),P=all('product'),posts=all('post'),M=all('money'),J=jopen();
 const mine=J.filter(p=>p.status!=='waiting'),focus=mine.filter(p=>p.deadline).sort(jbyDue)[0]||mine.find(p=>p.status==='active')||J.filter(p=>p.deadline).sort(jbyDue)[0];
 let poster;
 if(focus){const ni=jnext(focus);poster=`<section class="c12 poster"><div class="part">${jart(focus,true)}</div><div class="pov"><span class="plbl">Focus · ${esc(jdue(focus)||lab(PRSTAT,focus.status))}</span><h2>${esc(focus.name)}</h2><span class="meta">${esc([lab(AREAS,focus.area),focus.client].filter(Boolean).join(' · '))}</span><p>${ni>=0?'Next: '+esc(jsteps(focus)[ni].t)+'.':'No open steps. Add the next one.'}</p><div class="acts">${ni>=0?`<button class="btn" data-step="${ni}" data-for="${esc(focus.id)}">Done</button>`:''}<a class="btn quiet" href="${jlink(focus)}">Open project</a></div></div></section>`}
 else{const n=nextUpR();poster=all('product').length||posts.length?`<section class="c12 poster"><div class="part">${art(n.p,true)}</div><div class="pov"><span class="plbl">${esc(n.lbl)}</span><h2>${esc(n.title)}</h2>${n.meta?`<span class="meta">${esc(n.meta)}</span>`:''}<p>${esc(n.cap)}</p><div class="acts">${n.acts}</div></div></section>`:`<section class="c12 poster mini"><div class="part"><span class="monogram" aria-hidden="true">D</span></div><div class="pov"><span class="plbl">Derare Desk</span><h2>Start with a project</h2><p>A client job, a drawing, a template pack or a render. Add it with a deadline and steps, and Today shows what's next.</p><div class="acts"><button class="btn" data-new="project">+ Project</button><button class="btn quiet" data-new="product">+ Render product</button></div></div></section>`}
 const ups=[...J.filter(p=>p.deadline&&p.deadline<=wkEnd).map(p=>({d:p.deadline,h:`<div class="li">${jthumb(p)}<div class="grow"><a class="tbtn" href="${jlink(p)}" style="text-decoration:none">${esc(p.name)}</a><div class="meta" style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))} · ${esc(lab(AREAS,p.area))}</div></div></div>`})),
  ...posts.filter(x=>x.date&&x.date>=t&&x.date<=wkEnd).map(x=>{const pr=items.get(x.product);return {d:x.date,h:`<div class="li"><div class="thumb ph">${pr?art(pr):''}</div><div class="grow"><button class="tbtn" data-edit="${esc(x.id)}">${esc(x.title)}</button><div class="meta">${wday(x.date)} ${fmtD(x.date)} · ${esc(x.channel||'')} post</div></div></div>`}})].sort((a,b)=>a.d.localeCompare(b.d));
 const gal=P.filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage));
 const Jl=J.sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1)||jbyDue(a,b)).slice(0,5);
 return `<div class="g12">${poster}${reviewCard()}
  <section class="c8 card pad"><div class="sh"><h2>Projects</h2><a class="more" href="#projects">All projects ›</a></div><div class="list">${Jl.length?Jl.map(p=>{const s=jsteps(p);return `<div class="li">${jthumb(p)}<div class="grow"><a class="tbtn" href="${jlink(p)}" style="text-decoration:none">${esc(p.name)}</a>${exTag(p)}<div class="meta">${esc(lab(PRSTAT,p.status))} · ${esc(lab(AREAS,p.area))}${p.deadline?` · <span style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))}</span>`:''}</div>${jbar(p)}</div>${s.length?`<span class="meta">${s.filter(x=>x.done).length}/${s.length}</span>`:''}</div>`}).join(''):`<div class="empty">No open projects. <button class="tbtn" data-new="project">Add one</button></div>`}</div></section>
  <section class="c4 card pad month"><div class="sh"><h2>This month</h2><a class="more" href="#money">Money ›</a></div>
   <div class="m"><span class="meta">Income</span><span class="num">${eur(M.filter(m=>(m.date||'').startsWith(mon)).reduce((a,m)=>a+(+m.amount||0),0))}</span></div>
   <div class="m"><span class="meta">Projects in progress</span><span class="num">${all('project').filter(p=>p.status==='active').length}</span></div>
   <div class="m"><span class="meta">Deadlines this week</span><span class="num">${J.filter(p=>p.deadline&&p.deadline<=wkEnd).length}</span></div>
   <div class="m"><span class="meta">Posts to approve</span><span class="num">${posts.filter(x=>x.status==='draft').length}</span></div></section>
  <section class="c8 card pad"><div class="sh"><h2>Rendering studio</h2><a class="more" href="#products">Studio ›</a></div>${gal.length?`<div class="strip">${gal.map(p=>gcard(p,'sm')).join('')}</div>`:'<div class="empty">Nothing in production. Add a product in Studio.</div>'}</section>
  <section class="c4 card pad"><div class="sh"><h2>Next 7 days</h2><a class="more" href="#calendar">Calendar ›</a></div><div class="list">${ups.length?ups.map(u=>u.h).join(''):'<div class="empty">No deadlines or posts in the next 7 days.</div>'}</div></section>
  <div class="c12">${exNote()}</div></div>`}

VF.today=vTodayHub;VF.projects=vProjects;VF.project=vProject;
/* Studio page title */
const studioR=VF.products;VF.products=()=>studioR().replace('<span class="plbl">Products</span>','<span class="plbl">Rendering studio</span>');
/* Calendar: deadlines on top */
const calR=VF.calendar;VF.calendar=()=>{const wkEnd=ymd(addDays(new Date(),30)),D=jopen().filter(p=>p.deadline&&p.deadline<=wkEnd).sort(jbyDue);
 const card=D.length?`<section class="card pad"><div class="sh"><h2>Deadlines</h2><span class="meta">next 30 days</span></div><div class="list">${D.map(p=>`<div class="li"><div class="when"><b>${wday(p.deadline)}</b><span class="meta">${fmtD(p.deadline)}</span></div>${jthumb(p)}<div class="grow"><a class="tbtn" href="${jlink(p)}" style="text-decoration:none">${esc(p.name)}</a><div class="meta" style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))} · ${esc(lab(AREAS,p.area))}</div></div></div>`).join('')}</div></section>`:'';
 const out=calR();const i=out.indexOf('</section>')+10;return out.slice(0,i)+card+out.slice(i)};
/* Clients wording */
const cliR=VF.brands;VF.brands=()=>cliR().replace('<span class="monogram" aria-hidden="true">B</span>','<span class="monogram" aria-hidden="true">C</span>').replace('<span class="plbl">Brands</span>','<span class="plbl">Clients and brands</span>').replace(/ talks? open/,m=>m.includes('talks')?' conversations open':' conversation open').replace('+ Brand','+ Client').replace('No brands yet. Add the makers whose products you render.','No clients yet. Add clients, brands and partners you work with.').replace(/ brands? in your list/,m=>m.replace('brand','contact'));
/* Money: client income first */
const monR=VF.money;VF.money=()=>{const y=String(new Date().getFullYear()),M=all('money').filter(m=>(m.date||'').startsWith(y)),by=k=>eur(M.filter(m=>m.type===k).reduce((a,m)=>a+(+m.amount||0),0));
 return monR().replace(/Affiliate [^<]*Other [^<]*</,`Clients ${by('client')} · Affiliate ${by('affiliate')} · Brand jobs ${by('brand')} · Products ${by('product')}<`).replace('No income yet. Add affiliate payouts and brand jobs as they come in.','No income yet. Log client payments, affiliate payouts and product sales as they come in.')};

document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;
 const J=()=>items.get(d.for||decodeURIComponent(location.hash.slice(9)));
 if('jarea' in d){jarea=d.jarea;render()}
 else if(d.jview){jview=d.jview;render()}
 else if(d.pstat){const p=J();if(p&&p.kind==='project'&&p.status!==d.pstat){put({...p,status:d.pstat});toast('Status: '+lab(PRSTAT,d.pstat))}}
 else if('step' in d){const p=J();if(!p||p.kind!=='project')return;const S=jsteps(p).map(x=>({...x})),i=+d.step;if(!S[i])return;S[i].done=!S[i].done;
  const allDone=S.every(x=>x.done);put({...p,steps:S,status:p.status==='planned'||p.status==='idea'?'active':p.status});toast(S[i].done?(allDone?'All steps done':'Step done'):'Step reopened')}
 else if('delstep' in d){const p=J();if(!p)return;const S=jsteps(p).filter((_,i)=>i!==+d.delstep);put({...p,steps:S})}
 else if(d.newmoney){const p=items.get(d.newmoney);openSheet('money',null,{project:d.newmoney,source:p?.client||p?.name||'',type:'client'})}});
document.addEventListener('submit',e=>{if(e.target.id!=='stepForm')return;e.preventDefault();const p=items.get(decodeURIComponent(location.hash.slice(9)));const v=String(new FormData(e.target).get('t')||'').trim();if(!p||!v)return;e.target.reset();
 put({...p,steps:[...jsteps(p),{t:v.slice(0,140),done:false}]});setTimeout(()=>document.querySelector('#stepForm input')?.focus(),30)});

/* ================= BENTO LAYER (overrides the visuals above) ================= */
const AIC={arch:'<path d="M4 20V10l8-6 8 6v10"/><path d="M9.5 20v-5.5h5V20"/>',derare:'<path d="M5 4h9a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h9"/>',studio:'<path d="M12 3 20 7.5v9L12 21l-8-4.5v-9z"/><path d="m4 7.5 8 4.5 8-4.5M12 12v9"/>',other:'<rect x="4.5" y="4.5" width="15" height="15" rx="3"/>'};
const aic=a=>`<svg viewBox="0 0 24 24" aria-hidden="true">${AIC[a]||AIC.other}</svg>`;
art=function(p){const img=p?curImg(p):'';return img?`<img class="art" src="${esc(img)}" alt="">`:`<span>${ini(p?.name)}</span>`};
thumb=coreThumb;
jart=function(p){const img=p?curImg(p):'';return img?`<img class="art" src="${esc(img)}" alt="">`:aic(p?.area)};
jthumb=p=>`<div class="athumb a-${esc(p.area||'other')}">${curImg(p)?`<img src="${esc(curImg(p))}" alt="">`:aic(p.area)}</div>`;
pageHero=()=>'';
const stats=list=>`<div class="phead">${list.map(([k,v,acc])=>`<div class="stat${acc?' acc':''}"><span class="k">${esc(k)}</span><b>${v}</b></div>`).join('')}</div>`;
const duePill=p=>p.deadline&&p.status!=='done'?`<span class="pill${jlate(p)?' late':''}">${esc(jdue(p))}</span>`:'';
jcard=function(p){const ni=jnext(p);return `<a class="pcard a-${esc(p.area||'other')}" href="${jlink(p)}"><div class="cov">${curImg(p)?`<img src="${esc(curImg(p))}" alt="">`:aic(p.area)}<span class="pill">${esc(lab(PRSTAT,p.status))}</span></div><div class="bd"><b>${esc(p.name)}</b><span class="meta">${esc([lab(AREAS,p.area),p.client].filter(Boolean).join(' · '))}</span>${duePill(p)?`<span>${duePill(p)}</span>`:''}${jbar(p)}${ni>=0?`<span class="nx">${esc(jsteps(p)[ni].t)}</span>`:''}</div></a>`};
function prodCard(p){const n=nextStep(p),img=curImg(p);return `<a class="pcard a-studio" href="${plink(p)}"><div class="cov">${img?`<img src="${esc(img)}" alt="Render of ${esc(p.name)}">`:aic('studio')}<span class="pill">${esc(lab(STAGES,p.stage))}</span></div><div class="bd"><b>${esc(p.name)}</b>${exTag(p)}<span class="meta">${esc([p.brand,p.category].filter(Boolean).join(' · ')||'No brand yet')}</span><span class="nx">${esc(n.t)}</span></div></a>`}
const monthSum=k=>all('money').filter(m=>(m.date||'').startsWith(k)).reduce((a,m)=>a+(+m.amount||0),0);

/* ---- Today ---- */
VF.today=function(){if(q)return vSearch();
 const t=today(),mon=t.slice(0,7),wk=ymd(addDays(new Date(),7)),P=all('product'),posts=all('post'),J=jopen(),Jall=all('project'),B=all('brand');
 const mine=J.filter(p=>p.status!=='waiting'),focus=mine.filter(p=>p.deadline).sort(jbyDue)[0]||mine.find(p=>p.status==='active')||J.filter(p=>p.deadline).sort(jbyDue)[0];
 let ft;
 if(focus){const ni=jnext(focus),img=curImg(focus);ft=`<section class="tile focus s2 r2">${img?`<div class="cover"><img class="art" src="${esc(img)}" alt=""></div>`:''}<div class="th"><span class="k">Focus</span></div>${duePill(focus)}<h2>${esc(focus.name)}</h2><span class="sub">${esc([lab(AREAS,focus.area),focus.client].filter(Boolean).join(' · '))}</span>${jbar(focus)}
  <div class="stepbox"><b>${ni>=0?esc(jsteps(focus)[ni].t):'No open steps yet'}</b>${ni>=0?`<button class="btn sm" data-step="${ni}" data-for="${esc(focus.id)}">Done</button>`:''}<a class="btn quiet sm" href="${jlink(focus)}">Open</a></div></section>`}
 else if(P.length||posts.length){const n=nextUpR();ft=`<section class="tile focus s2 r2"><div class="th"><span class="k">${esc(n.lbl)}</span></div><h2>${esc(n.title)}</h2>${n.meta?`<span class="sub">${esc(n.meta)}</span>`:''}<p class="sub" style="margin:0">${esc(n.cap)}</p><div class="stepbox" style="flex-wrap:wrap">${n.acts.replace(/class="btn quiet"/g,'class="btn quiet sm"').replace(/class="btn"/g,'class="btn sm"')}</div></section>`}
 else ft=`<section class="tile focus s2 r2"><div class="th"><span class="k">Derare Desk</span></div><h2>Start with your first project</h2><p class="sub" style="margin:0">A client drawing, a logo, a template pack or a render. Give it a deadline and steps, and this tile always shows what's next.</p><div class="stepbox" style="flex-wrap:wrap"><button class="btn sm" data-new="project">+ Project</button><button class="btn quiet sm" data-new="product">+ Render product</button></div></section>`;
 const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);return monthSum(ymd(d).slice(0,7))}),mx=Math.max(1,...months);
 const due=J.filter(p=>p.deadline&&p.deadline<=wk).sort(jbyDue),drafts=posts.filter(x=>x.status==='draft').sort(byDate);
 const counts=STAGES.map(([k])=>P.filter(p=>p.stage===k).length),smx=Math.max(1,...counts);
 const ups=[...due.map(p=>({d:p.deadline,h:`<a href="${jlink(p)}"><span class="day1"><b>${parseD(p.deadline).getDate()}</b><small>${wday(p.deadline)}</small></span><span class="g"><b>${esc(p.name)}</b><span class="meta" style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))}</span></span><span class="dot ${esc(p.area)}"></span></a>`})),
  ...posts.filter(x=>x.date&&x.date>=t&&x.date<=wk).map(x=>({d:x.date,h:`<button data-edit="${esc(x.id)}"><span class="day1"><b>${parseD(x.date).getDate()}</b><small>${wday(x.date)}</small></span><span class="g"><b>${esc(x.title)}</b><span class="meta">${esc(x.channel||'')} · ${esc(lab(PSTAT,x.status))}</span></span><span class="dot studio"></span></button>`}))].sort((a,b)=>a.d.localeCompare(b.d)).slice(0,6);
 const Jl=[...J].sort((a,b)=>(a.status==='active'?0:1)-(b.status==='active'?0:1)||jbyDue(a,b)).slice(0,6);
 const open=B.filter(b=>['contacted','talking','offer'].includes(b.status)),fu=B.filter(b=>b.next&&b.next<=t&&!['won','lost'].includes(b.status));
 const r=items.get('weekly-review');
 return `<div class="bento">${ft}
  <a class="tile" href="#money"><div class="th"><span class="k">Income · ${new Date().toLocaleDateString('en-GB',{month:'long'})}</span></div><span class="big">${eur(monthSum(mon))}</span><div class="spark" role="img" aria-label="Income, last 6 months">${months.map((v,i)=>`<i class="${i===5?'cur':''}" style="height:${Math.max(6,v/mx*100)}%"></i>`).join('')}</div></a>
  <a class="tile" href="#calendar"><div class="th"><span class="k">Due this week</span></div><span class="big">${due.length}</span><span class="sub clamp">${due.length?esc(due.slice(0,2).map(p=>p.name).join(', ')):'No deadlines in the next 7 days'}</span></a>
  <section class="tile"><div class="th"><span class="k">Posts to approve</span></div><span class="big">${drafts.length}</span>${drafts.length?`<div class="acts" style="margin-top:auto"><button class="btn sm acc" data-approve="${esc(drafts[0].id)}">Approve next</button></div>`:'<span class="sub">Nothing waiting</span>'}</section>
  <a class="tile" href="#projects"><div class="th"><span class="k">In progress</span></div><span class="big">${Jall.filter(p=>p.status==='active').length}</span><span class="sub">${Jall.filter(p=>p.status==='waiting').length} waiting · ${Jall.filter(p=>p.status==='planned').length} planned</span></a>
  <section class="tile s2 r2"><div class="th"><h2>Projects</h2><a href="#projects">All projects</a></div><div>${Jl.length?Jl.map(p=>{const s=jsteps(p);return `<a class="jrow" href="${jlink(p)}">${jthumb(p)}<span class="g"><b>${esc(p.name)}</b><span class="meta">${esc(lab(PRSTAT,p.status))}${p.deadline?` · <span style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))}</span>`:''}</span>${jbar(p)}</span>${s.length?`<span class="meta mono">${s.filter(x=>x.done).length}/${s.length}</span>`:''}</a>`}).join(''):'<div class="empty">No open projects yet.</div>'}</div><button class="btn quiet sm" data-new="project" style="align-self:flex-start;margin-top:auto">+ Project</button></section>
  <a class="tile r2 pw" href="#products"><div class="th"><span class="k">Rendering studio</span></div><span class="big">${P.filter(p=>p.stage!=='live').length}</span><span class="sub">in production · ${counts[6]} live</span><div class="stagebars">${STAGES.map(([k,l],i)=>`<div><span class="l">${l}</span><span class="b"><i style="width:${counts[i]/smx*100}%"></i></span><b>${counts[i]}</b></div>`).join('')}</div></a>
  <section class="tile r2 pw"><div class="th"><h2>Next 7 days</h2><a href="#calendar">All</a></div>${ups.length?`<div class="agenda">${ups.map(u=>u.h).join('')}</div>`:'<span class="sub">Nothing scheduled. A good week to start something.</span>'}</section>
  ${r&&r.kind==='review'?`<section class="tile s2 rev"><div class="th"><h2>Weekly review</h2><span class="meta">${r.at?new Date(r.at).toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short'}):''}</span></div>${r.note?`<p class="sub" style="margin:0">${esc(r.note)}</p>`:''}<ol>${(r.steps||[]).slice(0,3).map(x=>{const h=x.link&&/^#[\w-]+$/.test(x.link)?x.link:'';return `<li>${h?`<a href="${h}">${esc(x.text)}</a>`:esc(x.text)}</li>`}).join('')}</ol></section>`:''}
  ${r&&r.kind==='review'?'':`<section class="tile s2"><div class="th"><span class="k">Quick add</span></div><div class="quick"><button class="btn quiet sm" data-new="project">+ Project</button><button class="btn quiet sm" data-new="product">+ Render product</button><button class="btn quiet sm" data-new="money">+ Income</button><button class="btn quiet sm" data-new="brand">+ Client</button></div></section>`}<a class="tile s2" href="#brands"><div class="th"><span class="k">Clients and brands</span></div><span class="big">${open.length}</span><span class="sub">${open.length===1?'conversation':'conversations'} open${fu.length?` · ${fu.length} follow-up${fu.length>1?'s':''} due: ${esc(fu.slice(0,2).map(b=>b.name).join(', '))}`:''}</span></a>
 </div>${exNote()}`};

/* ---- Projects ---- */
const projBase=vProjects;
VF.projects=()=>{const A=all('project'),wk=ymd(addDays(new Date(),7));
 return `<div class="stack">${q?'':stats([['In progress',A.filter(p=>p.status==='active').length,1],['Waiting',A.filter(p=>p.status==='waiting').length],['Due this week',jopen().filter(p=>p.deadline&&p.deadline<=wk).length],['Done',A.filter(p=>p.status==='done').length]])}${projBase().replace(/^<div class="stack">/,'').replace(/<\/div>$/,'').replace('<div class="gallery">','<div class="cards">')}</div>`};

VF.project=function(){const p=items.get(decodeURIComponent(location.hash.slice(9)));if(!p||p.kind!=='project')return `<div class="tile"><div class="empty">This project no longer exists. <a href="#projects">Back to projects</a></div></div>`;
 const S=jsteps(p),ni=jnext(p),R=p.renders||[],img=curImg(p),M=all('money').filter(m=>m.project===p.id),paid=M.reduce((a,m)=>a+(+m.amount||0),0),done=S.filter(x=>x.done).length;
 return `<div class="stack">
 <div class="dhead"><div><div class="kick"><span class="dot ${esc(p.area)}"></span>${esc(lab(AREAS,p.area))}${p.client?' · '+esc(p.client):''}${duePill(p)}${p.example?'<span class="chip">Example</span>':''}</div><h1>${esc(p.name)}</h1></div><div class="acts"><button class="btn quiet" data-edit="${esc(p.id)}">Edit</button></div></div>
 <section class="tile nexttile"><div class="g"><span class="k">Next step${S.length?` · ${done} of ${S.length} done`:''}</span><b>${ni>=0?esc(S[ni].t):S.length?'All steps done':'Plan the first step below'}</b>${jbar(p)}</div>${ni>=0?`<button class="btn acc" data-step="${ni}">Done</button>`:S.length&&p.status!=='done'?'<button class="btn acc" data-pstat="done">Mark project done</button>':''}</section>
 <div class="g12">
  <div class="c7 stack">
   <section class="tile" id="steps"><div class="th"><h2>Steps</h2><span class="meta">${S.length?done+' of '+S.length:'Break the job into small steps'}</span></div>
    ${S.length?`<ul class="jsteps">${S.map((x,i)=>`<li class="${x.done?'done':''}"><button class="jchk" data-step="${i}" aria-pressed="${!!x.done}" aria-label="${x.done?'Mark not done':'Mark done'}: ${esc(x.t)}"></button><span>${esc(x.t)}</span><button class="jdel" data-delstep="${i}" aria-label="Remove step ${esc(x.t)}">×</button></li>`).join('')}</ul>`:''}
    <form class="jadd" id="stepForm"><input class="in" name="t" placeholder="Add a step" aria-label="New step" autocomplete="off"><button class="btn" type="submit">Add</button></form></section>
   <section class="tile"><div class="th"><h2>Brief and notes</h2><button class="btn quiet sm" data-edit="${esc(p.id)}">Edit</button></div>${p.notes?`<div class="pre">${esc(p.notes)}</div>`:'<div class="empty">What the client wants, sizes, formats, feedback.</div>'}</section>
  </div>
  <div class="c5 stack">
   <section class="tile imgtile"><div class="th"><h2>Images</h2><span class="meta">${R.length}</span></div><label class="viewer" id="drop">${img?`<img src="${esc(img)}" alt="Image for ${esc(p.name)}">`:'<span>Drop a sketch, reference or final here<br>or tap to choose</span>'}<input type="file" id="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload image"></label>
    ${R.length?`<div class="thumbs">${R.map(r=>`<button aria-pressed="${r.id===(p.cur||R[0].id)}" data-thumb="${esc(r.id)}" aria-label="Show image"><img src="${esc(rsrc(r))}" alt=""></button>`).join('')}<label aria-label="Add image">+<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label></div>`:''}</section>
   <section class="tile"><div class="th"><h2>Status</h2></div><div class="statuspick" role="group" aria-label="Status">${PRSTAT.map(([k,l])=>`<button data-pstat="${k}" aria-pressed="${p.status===k}">${l}</button>`).join('')}</div></section>
   <section class="tile"><div class="th"><h2>Details</h2></div><dl class="kv"><dt>Client</dt><dd>${esc(p.client||'—')}</dd><dt>Deadline</dt><dd>${p.deadline?fmtD(p.deadline):'—'}</dd><dt>Budget</dt><dd>${p.budget?eur(+p.budget):'—'}</dd><dt>Paid</dt><dd>${eur(paid)}</dd></dl>${p.link&&/^https:\/\//.test(p.link)?`<a class="btn quiet sm" style="align-self:flex-start" href="${esc(p.link)}" target="_blank" rel="noopener">Open link ↗</a>`:''}</section>
   <section class="tile"><div class="th"><h2>Income</h2><button class="btn quiet sm" data-newmoney="${esc(p.id)}">+ Income</button></div>${M.length?M.map(m=>`<div class="jrow"><span class="g"><button class="tbtn" data-edit="${esc(m.id)}">${esc(m.source)}</button><span class="meta">${fmtD(m.date)}</span></span><b class="mono" style="font-weight:500">${eur(+m.amount)}</b></div>`).join(''):'<span class="sub">No payments logged yet.</span>'}</section>
  </div></div></div>`};

/* ---- Studio ---- */
VF.products=()=>{const P=all('product');
 const head=stats([['In production',P.filter(p=>['built','rendered','checked'].includes(p.stage)).length,1],['Ideas',P.filter(p=>['idea','research'].includes(p.stage)).length],['Scheduled',P.filter(p=>p.stage==='scheduled').length],['Live',P.filter(p=>p.stage==='live').length]]);
 if(pview!=='gallery')return `<div class="stack">${q?'':head}${vProductsR()}</div>`;
 const L=P.filter(hit).filter(x=>!stageF||x.stage===stageF).sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage));
 return `<div class="stack">${q?'':head}<div class="tools"><div class="acts">${segHtml()}${stageF?`<button class="chip dark" data-stagefilter="">${esc(lab(STAGES,stageF))} ✕</button>`:''}</div><button class="btn sm" data-new="product">+ Product</button></div>${L.length?`<div class="cards">${L.map(prodCard).join('')}</div>`:'<div class="tile"><div class="empty">No products yet. Add a lamp, chair or table to render.</div></div>'}${exNote()}</div>`};
VF.product=()=>vProduct();

/* ---- Calendar, clients, money ---- */
VF.calendar=()=>{const t=today(),w7=ymd(addDays(new Date(),7)),w30=ymd(addDays(new Date(),30)),posts=all('post'),D=jopen().filter(p=>p.deadline&&p.deadline<=w30).sort(jbyDue);
 const dl=D.length?`<section class="tile"><div class="th"><h2>Deadlines</h2><span class="meta">next 30 days</span></div><div class="agenda">${D.map(p=>`<a href="${jlink(p)}"><span class="day1"><b>${parseD(p.deadline).getDate()}</b><small>${wday(p.deadline)}</small></span><span class="g"><b>${esc(p.name)}</b><span class="meta" style="${jlate(p)?'color:var(--red)':''}">${esc(jdue(p))} · ${esc(lab(AREAS,p.area))}</span></span><span class="dot ${esc(p.area)}"></span></a>`).join('')}</div></section>`:'';
 return `<div class="stack">${stats([['Deadlines, 30 days',D.length,1],['Posts, 7 days',posts.filter(x=>x.date&&x.date>=t&&x.date<=w7).length],['To approve',posts.filter(x=>x.status==='draft').length]])}${dl}<div class="sh" style="margin:8px 0 0"><h2>Posts</h2></div>${vCalendar()}</div>`};
VF.brands=()=>{const B=all('brand'),t=today();
 return `<div class="stack">${stats([['Open conversations',B.filter(b=>['contacted','talking','offer'].includes(b.status)).length,1],['Follow-ups due',B.filter(b=>b.next&&b.next<=t&&!['won','lost'].includes(b.status)).length],['Won',B.filter(b=>b.status==='won').length],['Contacts',B.length]])}${vBrands().replace('+ Brand','+ Client').replace('No brands yet. Add the makers whose products you render.','No clients yet. Add clients, brands and partners you work with.')}</div>`};
VF.money=()=>{const y=String(new Date().getFullYear()),M=all('money').filter(m=>(m.date||'').startsWith(y)),yr=M.reduce((a,m)=>a+(+m.amount||0),0),pct=Math.round(yr/25000*100);
 const body=vMoney().replace(/<section class="c5 hicard">[\s\S]*?<\/section>/,'').replace('<section class="c7 card pad"><div class="sh"><h2>Last 6 months','<section class="c12 card pad"><div class="sh"><h2>Last 6 months').replace('No income yet. Add affiliate payouts and brand jobs as they come in.','No income yet. Log client payments, affiliate payouts and product sales.');
 return `<div class="stack">${stats([['Income '+y,eur(yr),1],['This month',eur(monthSum(today().slice(0,7)))],['Kleinunternehmer limit',pct+'% of 25.000 €']])}<p class="note" style="margin:0">The limit is a guide only. Check the details with a Steuerberater.</p>${body}</div>`};

/* ---- shell: date line, motion without the sliding pill ---- */
(function(){const RANK={today:0,projects:1,project:1.5,products:2,product:2.5,calendar:3,brands:4,money:5};const rm=matchMedia('(prefers-reduced-motion: reduce)');let last=null;
 window.afterRender=function(){const r=route(),v=document.getElementById('view'),dl=document.getElementById('dateLine');
  if(dl)dl.textContent=r==='today'?new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long'}):'';
  document.querySelectorAll('.navpill').forEach(x=>x.remove());
  if(r!==last){if(last!==null&&!rm.matches){v.classList.remove('enter');void v.offsetWidth;v.classList.add('enter')}last=r}}})();
