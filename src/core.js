{
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>(crypto.randomUUID?crypto.randomUUID():Date.now().toString(36)+Math.random().toString(36).slice(2));
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const today=()=>ymd(new Date());
const parseD=s=>{const [y,m,d]=String(s||'').split('-').map(Number);return y?new Date(y,m-1,d):null};
const addDays=(d,n)=>{const x=new Date(d);x.setDate(x.getDate()+n);return x};
const eur=n=>new Intl.NumberFormat('de-DE',{style:'currency',currency:'EUR',minimumFractionDigits:(Math.round(n||0)===(n||0)?0:2),maximumFractionDigits:2}).format(n||0);
const fmtD=s=>{const d=parseD(s);return d?d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'No date'};
const wday=s=>{const d=parseD(s);return d?d.toLocaleDateString('en-GB',{weekday:'short'}):''};

const STAGES=[['idea','Idea'],['research','Researched'],['built','Scene built'],['rendered','Rendered'],['checked','Checked'],['scheduled','Scheduled'],['live','Live']];
const PSTAT=[['draft','Waiting for approval'],['approved','Approved'],['posted','Posted']];
const BSTAT=[['lead','To contact'],['contacted','Contacted'],['talking','In talks'],['offer','Offer sent'],['won','Won'],['lost','Lost']];
const MTYPE=[['client','Client project'],['affiliate','Affiliate'],['brand','Brand job'],['product','Product sale'],['other','Other']];
const AREAS=[['arch','Architecture & interior'],['derare','Derare Studio'],['studio','Rendering studio'],['other','Other']];
const PRSTAT=[['idea','Idea'],['planned','Planned'],['active','In progress'],['waiting','Waiting'],['done','Done']];
const SCHEMA={
 product:{title:'Product',f:[['name','Product','text',1],['brand','Brand / maker','text'],['category','Category','select',['Lighting','Seating','Tables','Storage','Decor','Textiles','Other']],['stage','Stage','select',STAGES],['price','Price (€)','number'],['commission','Commission (%)','number'],['programme','Affiliate programme','text'],['link','Product link (https)','url'],['model','3D model source','text','wide'],['specs','Specs: dimensions, materials, colours','textarea'],['notes','Notes','textarea']]},
 post:{title:'Post',f:[['title','Post title','text',1],['product','Product','product'],['channel','Channel','select',['Instagram','TikTok','LinkedIn']],['format','Format','select',['Reel 9:16','Post 4:5','Carousel','Story','LinkedIn post']],['date','Date','date'],['status','Status','select',PSTAT],['caption','Caption','textarea']]},
 project:{title:'Project',f:[['name','Project','text',1],['area','Area','select',AREAS],['status','Status','select',PRSTAT],['client','Client','text'],['deadline','Deadline','date'],['budget','Budget (€)','number'],['link','Link (https)','url','wide'],['notes','Brief and notes','textarea']]},
 brand:{title:'Client',f:[['name','Name / company','text',1],['type','Type','select',['Client','Brand','Partner']],['contact','Contact person','text'],['email','Email','text'],['status','Status','select',BSTAT],['next','Next follow-up','date'],['notes','Notes','textarea']]},
 money:{title:'Income',f:[['source','Source','text',1],['type','Type','select',MTYPE],['project','Project','project'],['amount','Amount (€)','number'],['date','Date','date'],['note','Note','text','wide']]}
};
const lab=(list,v)=>(list.find(o=>o[0]===v)||[v,v||'—'])[1];
const ICON={
 projects:'<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M3 10h18"/>',
 today:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 products:'<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 brands:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.8-3.5 3.3-5.5 6.5-5.5s5.7 2 6.5 5.5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 14.8c1.6.9 2.6 2.6 3 5.2"/>',
 money:'<rect x="2.5" y="6" width="19" height="13" rx="2"/><circle cx="12" cy="12.5" r="2.8"/><path d="M6 9.5v6M18 9.5v6"/>'
};
const VIEWS=[['today','Today'],['projects','Projects'],['products','Studio'],['calendar','Calendar'],['brands','Clients'],['money','Money']];
const DOCK=['today','projects','products','calendar','money'];
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[k]}</svg>`;

let db=null,assets=null,sample=null,mode='boot',loaded=false;
const items=new Map(),local=new Map();
const LS='render-desk-v1';
const all=k=>[...items.values()].filter(i=>i.kind===k);

function toast(t){document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.setAttribute('role','status');el.textContent=t;document.body.append(el);setTimeout(()=>el.remove(),2600)}
function setState(){const s=$('#saveState');if(s)s.innerHTML=mode==='db'?'<span class="dot on"></span>Saved to account':mode==='local'?'<span class="dot"></span>This browser only':'<span class="dot"></span>Connecting…'}
function localSave(){try{localStorage.setItem(LS,JSON.stringify([...items.values()]))}catch{}}
function localLoad(){try{JSON.parse(localStorage.getItem(LS)||'[]').forEach(i=>items.set(i.id,i))}catch{}}
async function put(it){it.updated=Date.now();items.set(it.id,it);render();
 if(mode==='db'){try{await db.doc('items/'+it.id).set(JSON.parse(JSON.stringify(it)))}catch(e){toast('Not saved: '+(e.message||e))}}else localSave()}
async function del(id){items.delete(id);render();if(mode==='db'){try{await db.doc('items/'+id).delete()}catch(e){toast('Not deleted: '+(e.message||e))}}else localSave()}

/* ---------- routing ---------- */
function route(){const h=location.hash.slice(1);if(h.startsWith('product-'))return 'product';if(h.startsWith('project-'))return 'project';if(h==='pipeline'||h==='studio')return 'products';return VIEWS.some(v=>v[0]===h)?h:'today'}
const pid=()=>location.hash.slice(9);
const plink=p=>'#product-'+encodeURIComponent(p.id);
const jlink=p=>'#project-'+encodeURIComponent(p.id);

/* ---------- logic ---------- */
const rsrc=r=>local.get(r.id)||('/_blob/'+r.id);
function curImg(p){if(!p)return'';const r=(p.renders||[]).find(r=>r.id===p.cur)||(p.renders||[])[0];return r?rsrc(r):''}
function verdict(p){if(!p.check)return null;return /ready to post/i.test(p.check)&&!/verdict:\s*fix first/i.test(p.check)?'ready':'fix'}
const postsOf=p=>all('post').filter(x=>x.product===p.id);
function nextStep(p){const v=verdict(p),posts=postsOf(p);
 switch(p.stage){
  case 'idea':return p.specs?{t:'Mark as researched',a:'advance'}:{t:'Add specs and link',a:'edit'};
  case 'research':return {t:'Build the scene, then mark it built',a:'advance',b:'Scene built'};
  case 'built':return (p.renders||[]).length?{t:'Mark as rendered',a:'advance'}:{t:'Upload the first render',a:'open',b:'Upload'};
  case 'rendered':return !curImg(p)?{t:'Upload a render',a:'open',b:'Upload'}:!v?{t:'Check the render against specs',a:'open',b:'Check'}:v==='fix'?{t:'Fix the render, then check again',a:'open',b:'Open'}:{t:'Render passed, mark as checked',a:'advance'};
  case 'checked':return !(p.caps||[]).length?{t:'Write captions',a:'open',b:'Captions'}:!posts.length?{t:'Save captions as posts',a:'open',b:'Open'}:{t:'Mark as scheduled',a:'advance'};
  case 'scheduled':return posts.some(x=>x.status==='posted')?{t:'A post is live, mark product live',a:'advance'}:posts.some(x=>x.status==='draft')?{t:'Approve its posts',a:'cal',b:'Review'}:{t:'Post it, then mark as posted',a:'cal',b:'Calendar'};
  default:return {t:'Live. Log income as it comes in',a:'money',b:'Log income'}}}
const stageIdx=s=>STAGES.findIndex(x=>x[0]===s);

let q='';
const hit=i=>!q||[i.name,i.title,i.brand,i.source,i.contact,i.channel,i.category,i.notes,i.note,i.client].join(' ').toLowerCase().includes(q);
function exTag(i){return i.example?' <span class="chip">Example</span>':''}
function exNote(){return [...items.values()].some(i=>i.example)?'<p class="note">Items marked “Example” are sample data. Edit or delete them.</p>':''}
const byDate=(a,b)=>(a.date||'9999').localeCompare(b.date||'9999');
function pchip(s){return `<span class="chip ${s==='draft'?'hi':s==='posted'?'ok':''}"><i></i>${esc(lab(PSTAT,s))}</span>`}
function ini(s){return esc(String(s||'?').split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase())}
function thumb(p,size=''){const img=curImg(p);return `<div class="thumb ph" ${size}>${img?`<img src="${esc(img)}" alt="">`:`<span>${ini(p?.name)}</span>`}</div>`}

/* ---------- nav ---------- */
function hello(){const h=new Date().getHours();return (h<12?'Good morning':h<18?'Good afternoon':'Good evening')+', Chidera'}
function drawNav(){const r=route(),cur=r==='product'?'products':r==='project'?'projects':r;const waiting=all('post').filter(p=>p.status==='draft').length;
 const cnt={projects:all('project').filter(p=>['active','waiting'].includes(p.status)).length||'',products:all('product').filter(p=>p.stage!=='live').length||'',calendar:waiting||'',brands:all('brand').filter(b=>['contacted','talking','offer'].includes(b.status)).length||''};
 $('#nav').innerHTML=VIEWS.map(([k,l])=>`<a href="#${k}" title="${l}" ${k===cur?'aria-current="page"':''}>${svg(k)}<span class="lb">${l}</span>${cnt[k]?`<em>${cnt[k]}</em>`:''}</a>`).join('');
 $('#dock').innerHTML=VIEWS.filter(v=>DOCK.includes(v[0])).map(([k,l])=>`<a href="#${k}" ${k===cur?'aria-current="page"':''}>${svg(k)}${l}</a>`).join('');
 $('#assist').innerHTML=`<div><b>Claude assistant</b><span>${sample?'Checks renders, writes captions and emails':'Switches on in the live app'}</span></div><a href="#calendar">${waiting} waiting for you <span aria-hidden="true">›</span></a>`;
 const pt=$('#pageTitle');pt.classList.toggle('crumb',r==='product'||r==='project');if(r==='product')pt.innerHTML='<a href="#products">‹ Studio</a>';else if(r==='project')pt.innerHTML='<a href="#projects">‹ Projects</a>';else pt.textContent=r==='today'?hello():lab(VIEWS,cur)}

/* ---------- Today ---------- */
function vSearch(){const res=[...items.values()].filter(i=>SCHEMA[i.kind]&&hit(i));
 return `<section class="card pad"><div class="sh"><h2>${res.length} result${res.length===1?'':'s'} for “${esc(q)}”</h2></div><div class="list">${res.length?res.map(i=>`<div class="li">${i.kind==='product'?thumb(i):`<div class="thumb ph"><span>${ini(i.name||i.title||i.source)}</span></div>`}<div class="grow"><div class="t">${esc(i.name||i.title||i.source)}${exTag(i)}</div><div class="meta">${esc(SCHEMA[i.kind].title)}${i.brand?' · '+esc(i.brand):''}${i.channel?' · '+esc(i.channel):''}</div></div>${i.kind==='product'?`<a class="btn quiet sm" href="${plink(i)}">Open</a>`:i.kind==='project'?`<a class="btn quiet sm" href="${jlink(i)}">Open</a>`:`<button class="btn quiet sm" data-edit="${esc(i.id)}">Open</button>`}</div>`).join(''):'<div class="empty">Nothing found.</div>'}</div></section>`}

function hero(){const t=today();const waiting=all('post').filter(p=>p.status==='draft').sort(byDate);
 if(waiting.length){const p=waiting[0],prod=items.get(p.product);
  return `<section class="next"><div class="ph ${prod&&curImg(prod)?'':'none'}">${prod&&curImg(prod)?`<img src="${esc(curImg(prod))}" alt="Render of ${esc(prod.name)}">`:'<span>No render yet</span>'}</div><div class="body"><div class="lbl">Next up · approve post${waiting.length>1?` · 1 of ${waiting.length}`:''}</div><h2>${esc(p.title)}</h2><div class="meta" style="color:inherit;opacity:.7">${esc(p.channel||'')} · ${esc(p.format||'')} · ${p.date?wday(p.date)+' '+fmtD(p.date):'No date yet'}</div><p class="cap">${esc(p.caption||'No caption yet. Open it to add one, or write captions on the product page.')}</p><div class="acts"><button class="btn onhi" data-approve="${esc(p.id)}">Approve</button><button class="btn quiet" data-edit="${esc(p.id)}">Edit</button>${prod?`<a class="btn quiet" href="${plink(prod)}">Product</a>`:''}</div></div></section>`}
 const due=all('brand').filter(b=>b.next&&b.next<=t&&!['won','lost'].includes(b.status));
 if(due.length){const b=due[0];return `<section class="next"><div class="ph none"><span>${ini(b.name)}</span></div><div class="body"><div class="lbl">Next up · brand follow-up</div><h2>${esc(b.name)}</h2><div class="meta" style="color:inherit;opacity:.7">${esc(lab(BSTAT,b.status))} · due ${fmtD(b.next)}</div><p class="cap">${esc(b.notes||'Send a short follow-up and set the next date.')}</p><div class="acts">${sample?`<button class="btn onhi" data-mail="${esc(b.id)}">Draft email</button>`:''}<button class="btn quiet" data-edit="${esc(b.id)}">Update</button></div></div></section>`}
 const P=all('product').filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage));
 if(P.length){const p=P[0],n=nextStep(p);return `<section class="next"><div class="ph ${curImg(p)?'':'none'}">${curImg(p)?`<img src="${esc(curImg(p))}" alt="">`:`<span>${ini(p.name)}</span>`}</div><div class="body"><div class="lbl">Next up · ${esc(lab(STAGES,p.stage))}</div><h2>${esc(p.name)}</h2><div class="meta" style="color:inherit;opacity:.7">${esc(p.brand||'No brand yet')}</div><p class="cap">${esc(n.t)}.</p><div class="acts">${stepBtn(p,n,'btn onhi')}<a class="btn quiet" href="${plink(p)}">Open product</a></div></div></section>`}
 return `<section class="next"><div class="ph none"><span>Start here</span></div><div class="body"><div class="lbl">Next up</div><h2>Add your first product</h2><p class="cap">Pick a lamp, chair or table you’d like to render. Add its specs and affiliate link, and the desk tells you the next step from there.</p><div class="acts"><button class="btn onhi" data-new="product">+ Product</button><button class="btn quiet" id="loadEx">Load examples</button></div></div></section>`}
function stepBtn(p,n,cls){const id=esc(p.id);
 if(n.a==='advance')return `<button class="${cls}" data-advance="${id}">${esc(n.b||'Done')}</button>`;
 if(n.a==='edit')return `<button class="${cls}" data-edit="${id}">Add</button>`;
 if(n.a==='cal')return `<a class="${cls}" href="#calendar">${esc(n.b)}</a>`;
 if(n.a==='money')return `<button class="${cls}" data-new="money">${esc(n.b)}</button>`;
 return `<a class="${cls}" href="${plink(p)}">${esc(n.b||'Open')}</a>`}

function vToday(){if(q)return vSearch();
 const P=all('product'),posts=all('post'),B=all('brand'),M=all('money');const t=today(),mon=t.slice(0,7);
 const monthSum=M.filter(m=>(m.date||'').startsWith(mon)).reduce((a,m)=>a+(+m.amount||0),0);
 const counts=STAGES.map(([k])=>P.filter(p=>p.stage===k).length),total=counts.reduce((a,b)=>a+b,0);
 const queue=P.filter(p=>p.stage!=='live').sort((a,b)=>stageIdx(b.stage)-stageIdx(a.stage)).slice(0,6);
 const week=posts.filter(p=>p.date&&p.date>=t&&p.date<=ymd(addDays(new Date(),7))).sort(byDate);
 return `<div class="g12">
  <div class="c8">${hero()}</div>
  <section class="c4 card pad month"><div class="sh"><h2>This month</h2><a class="more" href="#money">Money ›</a></div>
   <div class="m"><span class="meta">Income</span><span class="num">${eur(monthSum)}</span></div>
   <div class="m"><span class="meta">Posts published</span><span class="num">${posts.filter(p=>p.status==='posted'&&(p.date||'').startsWith(mon)).length}</span></div>
   <div class="m"><span class="meta">Brand talks open</span><span class="num">${B.filter(b=>['contacted','talking','offer'].includes(b.status)).length}</span></div>
   <div class="m"><span class="meta">Products live</span><span class="num">${counts[6]}</span></div></section>
  <section class="c12 card pad"><div class="sh"><h2>Pipeline <span class="meta">· ${total} product${total===1?'':'s'}</span></h2><a class="more" href="#products">Open board ›</a></div>
   <div class="pipe">${STAGES.map(([k,l],i)=>`<a href="#products" data-stagefilter="${k}" class="${k==='live'?'live':''}" aria-label="${l}: ${counts[i]}"><div class="trk"><span style="height:${counts[i]?Math.max(12,counts[i]/Math.max(1,...counts)*100):0}%"></span></div><div><b>${counts[i]}</b><span class="meta">${l}</span></div></a>`).join('')}</div></section>
  <section class="c8 card pad"><div class="sh"><h2>Queue</h2><span class="meta">The next step for each product</span></div><div class="list">${queue.length?queue.map(p=>{const n=nextStep(p);return `<div class="li">${thumb(p)}<div class="grow"><a class="tbtn" href="${plink(p)}" style="text-decoration:none">${esc(p.name)}</a>${exTag(p)}<div class="meta">${esc(lab(STAGES,p.stage))} · ${esc(n.t)}</div></div>${stepBtn(p,n,'btn quiet sm')}</div>`}).join(''):'<div class="empty">Nothing in production. Add a product to get a queue.</div>'}</div></section>
  <section class="c4 card pad"><div class="sh"><h2>This week</h2><a class="more" href="#calendar">Calendar ›</a></div><div class="list">${week.length?week.map(p=>`<div class="li"><div class="when"><b>${wday(p.date)}</b><span class="meta">${fmtD(p.date)}</span></div><div class="grow"><div class="t">${esc(p.title)}</div><div class="meta">${esc(p.channel||'')}</div></div></div>`).join(''):'<div class="empty">No posts planned for the next 7 days.</div>'}</div></section>
  <div class="c12">${exNote()}</div>
 </div>`}

/* ---------- Products ---------- */
let pview='board',stageF='';
function vProducts(){const P=all('product').filter(hit).filter(p=>!stageF||p.stage===stageF);
 const head=`<div class="acts" style="justify-content:space-between"><div class="acts"><div class="seg" role="group" aria-label="View">${[['board','Board'],['list','List']].map(([k,l])=>`<button aria-pressed="${pview===k}" data-pview="${k}">${l}</button>`).join('')}</div>${stageF?`<button class="chip dark" data-stagefilter="">${esc(lab(STAGES,stageF))} ✕</button>`:''}</div><button class="btn sm" data-new="product">+ Product</button></div>`;
 if(pview==='list')return `<div class="stack">${head}<section class="card pad">${P.length?`<table class="stk"><thead><tr><th>Product</th><th>Stage</th><th>Next step</th><th class="r">Per sale</th></tr></thead><tbody>${P.sort((a,b)=>stageIdx(a.stage)-stageIdx(b.stage)).map(p=>{const per=(+p.price||0)*(+p.commission||0)/100;return `<tr><td data-l="Product"><a class="tbtn" href="${plink(p)}" style="text-decoration:none">${esc(p.name)}</a>${exTag(p)}<div class="meta">${esc(p.brand||'')}</div></td><td data-l="Stage">${esc(lab(STAGES,p.stage))}</td><td data-l="Next step" class="meta">${esc(nextStep(p).t)}</td><td data-l="Per sale" class="r">${per?eur(per):'—'}</td></tr>`}).join('')}</tbody></table>`:'<div class="empty">No products yet.</div>'}</section>${exNote()}</div>`;
 return `<div class="stack">${head}<div class="board">${STAGES.filter(([k])=>!stageF||k===stageF).map(([k,l])=>{const list=P.filter(p=>p.stage===k).sort((a,b)=>(b.updated||0)-(a.updated||0));
 return `<section class="col"><div class="h"><b>${l}</b><span>${list.length}</span></div>${list.map(p=>{const per=(+p.price||0)*(+p.commission||0)/100;return `<a class="pc" href="${plink(p)}">${thumb(p)}<div class="grow"><span class="t">${esc(p.name)}</span><span class="meta">${esc(p.brand||'No brand')}${per?' · ≈ '+eur(per)+' per sale':''}</span><span class="meta" style="color:var(--ink)">→ ${esc(nextStep(p).t)}</span>${p.example?'<span><span class="chip">Example</span></span>':''}</div></a>`}).join('')||'<div class="empty">Empty</div>'}</section>`}).join('')}</div>${exNote()}</div>`}

/* ---------- Product page ---------- */
let lang='en';
const DISC={en:'Ad | *Affiliate link: I earn a commission if you buy, the price stays the same for you.\nVisualisation: created digitally in Blender.',de:'Werbung | *Affiliate-Link: Bei einem Kauf erhalte ich eine Provision, für dich ändert sich der Preis nicht.\nVisualisierung: digital in Blender erstellt.'};
function vProduct(){const p=items.get(decodeURIComponent(pid()));if(!p)return `<section class="card pad"><div class="empty">This product no longer exists. <a href="#products">Back to products</a></div></section>`;
 const si=stageIdx(p.stage),n=nextStep(p),v=verdict(p),posts=postsOf(p).sort(byDate),per=(+p.price||0)*(+p.commission||0)/100,img=curImg(p);
 return `<div class="stack">
 <div class="ptop"><div><h1 style="font-size:clamp(24px,3.4vw,32px)">${esc(p.name)}</h1><p class="meta" style="margin-top:8px">${[p.brand,p.category,p.price?eur(+p.price):'',p.commission?p.commission+'% commission':'',per?'≈ '+eur(per)+' per sale':''].filter(Boolean).map(esc).join(' · ')||'Add brand, price and commission'}${exTag(p)}</p></div>
  <div class="acts"><button class="btn quiet" data-edit="${esc(p.id)}">Edit</button>${p.link&&/^https:\/\//.test(p.link)?`<a class="btn quiet" href="${esc(p.link)}" target="_blank" rel="noopener">Product page ↗</a>`:''}</div></div>
 <nav class="steps card" aria-label="Stage">${STAGES.map(([k,l],i)=>`<button class="${i<si?'done':i===si?'cur':''}" data-setstage="${k}" aria-current="${i===si?'step':'false'}"><i></i>${l}</button>`).join('')}</nav>
 <section class="card pad" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px 16px"><span class="chip hi"><i></i>Next step</span><span style="flex:1 1 220px;font-weight:500">${esc(n.t)}</span>${n.a!=='open'?stepBtn(p,n,'btn'):n.b==='Upload'?'<label class="btn" style="position:relative">Upload render<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label>':n.b==='Check'?'<button class="btn" data-run="check">Check now</button>':n.b==='Captions'?'<button class="btn" data-run="caps">Write captions</button>':''}</section>
 <div class="g12">
  <section class="c7 card pad stack sticky"><div class="sh" style="margin:0"><h2>Renders</h2><span class="meta">${(p.renders||[]).length} uploaded</span></div>
   <label class="ph viewer" id="drop">${img?`<img src="${esc(img)}" alt="Selected render of ${esc(p.name)}">`:'<span>Drop a render here<br>or tap to choose an image</span>'}<input type="file" id="file" accept="image/png,image/jpeg,image/webp" aria-label="Upload render"></label>
   <div class="thumbs">${(p.renders||[]).map(r=>`<button aria-pressed="${r.id===(p.cur||p.renders[0].id)}" data-thumb="${esc(r.id)}" aria-label="Show render"><img src="${esc(rsrc(r))}" alt=""></button>`).join('')}<label aria-label="Add render">+<input type="file" class="addfile" accept="image/png,image/jpeg,image/webp"></label></div>
  </section>
  <div class="c5 stack">
   <section class="card pad"><div class="sh"><h2>Specs</h2><button class="btn quiet sm" data-edit="${esc(p.id)}">Edit</button></div>${p.specs?`<div class="pre">${esc(p.specs)}</div>`:'<div class="empty">No specs yet. Dimensions, materials and colours make the render check possible.</div>'}${p.model?`<dl class="kv" style="margin-top:16px"><dt>3D model</dt><dd>${esc(p.model)}</dd></dl>`:''}</section>
   <section class="card pad stack"><div class="sh" style="margin:0"><h2>Render check</h2>${v?`<span class="chip ${v==='ready'?'ok':'red'}"><i></i>${v==='ready'?'Ready to post':'Fix first'}</span>`:'<span class="chip warn"><i></i>Not checked</span>'}</div>
    ${p.check?`<div class="box pre" id="checkOut">${esc(p.check)}</div>`:'<div class="box pre meta" id="checkOut">Claude compares the selected render with the specs: proportions, colours, materials, details and realism.</div>'}
    <div class="acts"><button class="btn" id="doCheck">${p.check?'Check again':'Check against specs'}</button></div></section>
   <section class="card pad stack"><div class="sh" style="margin:0"><h2>Captions</h2><div class="seg" role="group" aria-label="Caption language">${[['en','EN'],['de','DE'],['both','Both']].map(([k,l])=>`<button aria-pressed="${lang===k}" data-lang="${k}">${l}</button>`).join('')}</div></div>
    ${(p.caps||[]).length?`<div class="caps">${p.caps.map((c,i)=>`<details class="cap"${i===0?' open':''}><summary><span class="chip dark">${esc(c.channel)}</span><span class="meta">${esc(c.text.split('\n')[0])}</span></summary><div class="in"><div class="pre">${esc(c.text)}</div><div class="acts"><button class="btn quiet sm" data-copy="${i}">Copy</button><button class="btn sm" data-savecap="${i}">Save as post</button></div></div></details>`).join('')}</div>`:'<div class="box meta">Instagram, TikTok and LinkedIn captions from the specs, each ending with “Werbung”, the affiliate note and “Visualisierung”.</div>'}
    <div class="acts"><button class="btn" id="doCaps">${(p.caps||[]).length?'Write new captions':'Write captions'}</button></div>
    <p class="note">Also switch on each platform’s own label for digitally made content and, for brand deals, the paid partnership tool.</p></section>
   <section class="card pad"><div class="sh"><h2>Posts</h2><button class="btn quiet sm" data-newpost="${esc(p.id)}">+ Post</button></div><div class="list">${posts.length?posts.map(x=>`<div class="li"><div class="grow"><button class="tbtn" data-edit="${esc(x.id)}">${esc(x.channel||'')} · ${esc(x.format||'')}</button><div class="meta">${x.date?wday(x.date)+' '+fmtD(x.date):'No date'}</div></div>${pchip(x.status)}</div>`).join(''):'<div class="empty">No posts yet. Save a caption as a post.</div>'}</div></section>
  </div></div></div>`}

/* ---------- Calendar ---------- */
let chan='all';
function vCalendar(){const list=all('post').filter(hit).filter(p=>chan==='all'||p.channel===chan);const t=today(),from=ymd(addDays(new Date(),-7));
 const dated=list.filter(p=>p.date&&p.date>=from).sort(byDate),none=list.filter(p=>!p.date),days=[...new Set(dated.map(p=>p.date))];
 return `<div class="stack"><div class="acts" style="justify-content:space-between"><div class="seg" role="group" aria-label="Channel">${['all','Instagram','TikTok','LinkedIn'].map(c=>`<button aria-pressed="${chan===c}" data-chan="${c}">${c==='all'?'All':c}</button>`).join('')}</div><button class="btn sm" data-new="post">+ Post</button></div>
 <section class="card pad">${days.length?days.map(d=>`<div class="day ${d===t?'today':''}"><div class="d"><b>${parseD(d).getDate()}</b><span class="meta">${wday(d)} · ${parseD(d).toLocaleDateString('en-GB',{month:'short'})}</span></div><div>${dated.filter(p=>p.date===d).map(postRow).join('')}</div></div>`).join(''):'<div class="empty">No dated posts yet.</div>'}</section>
 ${none.length?`<section class="card pad"><div class="sh"><h2>No date yet</h2><span class="meta">${none.length}</span></div>${none.map(postRow).join('')}</section>`:''}${exNote()}</div>`}
function postRow(p){const prod=items.get(p.product);return `<div class="post">${prod?thumb(prod):''}<div class="grow"><button class="tbtn" data-edit="${esc(p.id)}">${esc(p.title)}</button>${exTag(p)}<div class="meta">${esc(p.channel||'—')} · ${esc(p.format||'')}</div></div>${pchip(p.status)}${p.status==='draft'?`<button class="btn sm" data-approve="${esc(p.id)}">Approve</button>`:p.status==='approved'?`<button class="btn quiet sm" data-posted="${esc(p.id)}">Mark posted</button>`:''}</div>`}

/* ---------- Brands ---------- */
function vBrands(){const B=all('brand').filter(hit).sort((a,b)=>(a.next||'9999').localeCompare(b.next||'9999'));const t=today();
 return `<div class="stack"><div class="acts" style="justify-content:flex-end"><button class="btn sm" data-new="brand">+ Brand</button></div><div class="brands">${B.length?B.map(b=>{const over=b.next&&b.next<t&&!['won','lost'].includes(b.status);return `<section class="card pad stack"><div class="li" style="padding:0"><div class="thumb ph"><span>${ini(b.name)}</span></div><div class="grow"><div class="t">${esc(b.name)}${exTag(b)}</div><div class="meta">${esc(b.contact||'No contact yet')}${b.email?' · '+esc(b.email):''}</div></div></div>
 <div class="acts"><span class="chip ${b.status==='won'?'ok':b.status==='lost'?'red':b.status==='lead'?'':'warn'}"><i></i>${esc(lab(BSTAT,b.status))}</span><span class="meta" style="${over?'color:var(--red)':''}">${b.next?(over?'Follow-up overdue · ':'Follow-up ')+fmtD(b.next):'No follow-up set'}</span></div>
 ${b.notes?`<p class="pre" style="font-size:14px">${esc(b.notes)}</p>`:''}<div class="acts"><button class="btn quiet sm" data-edit="${esc(b.id)}">Edit</button><button class="btn sm" data-mail="${esc(b.id)}">Draft email</button></div></section>`}).join(''):'<section class="card pad"><div class="empty">No brands yet. Add the makers whose products you render.</div></section>'}</div>${exNote()}</div>`}

/* ---------- Money ---------- */
function vMoney(){const M=all('money').filter(hit).sort((a,b)=>(b.date||'').localeCompare(a.date||''));const y=String(new Date().getFullYear());
 const yr=M.filter(m=>(m.date||'').startsWith(y)).reduce((a,m)=>a+(+m.amount||0),0);
 const months=[...Array(6)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-5+i);const k=ymd(d).slice(0,7);return {l:d.toLocaleDateString('en-GB',{month:'short'}),v:M.filter(m=>(m.date||'').startsWith(k)).reduce((a,m)=>a+(+m.amount||0),0)}});
 const mx=Math.max(1,...months.map(m=>m.v)),byType=MTYPE.map(([k,l])=>[l,M.filter(m=>m.type===k&&(m.date||'').startsWith(y)).reduce((a,m)=>a+(+m.amount||0),0)]);
 return `<div class="stack"><div class="acts" style="justify-content:flex-end"><button class="btn sm" data-new="money">+ Income</button></div><div class="g12">
 <section class="c5 hicard"><span style="font-size:13px;opacity:.72">Income ${y}</span><span class="big">${eur(yr)}</span><div class="meter" role="img" aria-label="${Math.round(yr/25000*100)} percent of 25,000 euros"><span style="width:${Math.min(100,yr/25000*100)}%"></span></div><span style="font-size:13px;opacity:.72">${Math.round(yr/25000*100)}% of €25,000, the yearly Kleinunternehmer limit. Check the details with a Steuerberater.</span><div class="acts" style="margin-top:8px;gap:16px;font-size:13px">${byType.map(([l,v])=>`<span><span style="opacity:.72">${l}</span> <b style="font-weight:600">${eur(v)}</b></span>`).join('')}</div></section>
 <section class="c7 card pad"><div class="sh"><h2>Last 6 months</h2></div><div class="bars">${months.map((m,i)=>`<div class="${i===5?'cur':''}"><em>${m.v?eur(m.v):''}</em><i style="height:${m.v/mx*100}%"></i><small>${m.l}</small></div>`).join('')}</div></section>
 <section class="c12 card pad"><div class="sh"><h2>Entries</h2><span class="meta">${M.length}</span></div>${M.length?`<table class="stk"><thead><tr><th>Date</th><th>Source</th><th>Type</th><th class="r">Amount</th><th></th></tr></thead><tbody>${M.map(m=>`<tr><td data-l="Date">${fmtD(m.date)}</td><td data-l="Source">${esc(m.source)}${exTag(m)}${m.note?`<div class="meta">${esc(m.note)}</div>`:''}</td><td data-l="Type">${esc(lab(MTYPE,m.type))}</td><td data-l="Amount" class="r"><b style="font-weight:500">${eur(+m.amount)}</b></td><td class="r"><button class="btn quiet sm" data-edit="${esc(m.id)}">Edit</button></td></tr>`).join('')}</tbody></table>`:'<div class="empty">No income yet. Add affiliate payouts and brand jobs as they come in.</div>'}</section></div>${exNote()}</div>`}

const VF={today:vToday,products:vProducts,product:vProduct,calendar:vCalendar,brands:vBrands,money:vMoney};
window.RD={VF,AREAS,PRSTAT,jlink,all,items,esc,eur,fmtD,wday,ymd,today,addDays,parseD,STAGES,lab,stageIdx,nextStep,stepBtn,curImg,plink,thumb,ini,exTag,exNote,pchip,byDate,hero,verdict,postsOf,get sample(){return sample},get mode(){return mode},BSTAT,PSTAT,render,drawNav};
/* ---------- render ---------- */
function render(){drawNav();setState();const v=$('#view');
 if(!loaded){v.innerHTML='<section class="card pad"><div class="empty">Loading your desk…</div></section>';return}
 const r=route(),html=(VF[r]||VF.today)();
 if(v.dataset.route===r+location.hash&&v.firstChild){const tpl=document.createElement('div');tpl.innerHTML=html;morphKids(v,tpl)}else v.innerHTML=html;
 v.dataset.route=r+location.hash;if(window.afterRender)afterRender()}
/* update only what changed, so images, scroll and focus stay put */
function morphKids(a,b){const A=[...a.childNodes],B=[...b.childNodes];
 B.forEach((n,i)=>{if(i<A.length)morphNode(A[i],n);else a.appendChild(n)});
 for(let i=B.length;i<A.length;i++)A[i].remove()}
function morphNode(x,y){
 if(x.nodeType!==y.nodeType||x.nodeName!==y.nodeName||(x.nodeName==='IMG'&&x.getAttribute('src')!==y.getAttribute('src'))||(x.nodeName==='INPUT'&&x.type!==y.type)){x.replaceWith(y);return}
 if(x.nodeType!==1){if(x.nodeValue!==y.nodeValue)x.nodeValue=y.nodeValue;return}
 for(const at of [...x.attributes])if(!y.hasAttribute(at.name))x.removeAttribute(at.name);
 for(const at of [...y.attributes])if(x.getAttribute(at.name)!==at.value)x.setAttribute(at.name,at.value);
 if(x.nodeName==='TEXTAREA'||x.nodeName==='SELECT')return;
 if(x.innerHTML!==y.innerHTML)morphKids(x,y)}

/* ---------- sheet ---------- */
function openSheet(kind,it,preset={}){const sc=SCHEMA[kind];const isNew=!it;it=it||{id:uid(),kind,created:Date.now(),...(kind==='product'?{stage:'idea'}:kind==='post'?{status:'draft',channel:'Instagram',date:today()}:kind==='brand'?{status:'lead',type:'Client'}:kind==='project'?{status:'planned',area:'arch'}:{type:'client',date:today()}),...preset};
 const field=([k,l,t,o])=>{const v=it[k]??'';const wide=(t==='textarea'||o==='wide')?' wide':'';const id='f-'+k;
  if(t==='select'){const opts=o.map(x=>Array.isArray(x)?x:[x,x]);return `<label class="f${wide}" for="${id}">${l}<select class="in" id="${id}" name="${k}">${opts.map(([a,b])=>`<option value="${esc(a)}" ${a===v?'selected':''}>${esc(b)}</option>`).join('')}</select></label>`}
  if(t==='project')return `<label class="f" for="${id}">${l}<select class="in" id="${id}" name="${k}"><option value="">None</option>${all('project').map(p=>`<option value="${esc(p.id)}" ${p.id===v?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`;
  if(t==='product')return `<label class="f" for="${id}">${l}<select class="in" id="${id}" name="${k}"><option value="">None</option>${all('product').map(p=>`<option value="${esc(p.id)}" ${p.id===v?'selected':''}>${esc(p.name)}</option>`).join('')}</select></label>`;
  if(t==='textarea')return `<label class="f wide" for="${id}">${l}<textarea class="in" id="${id}" name="${k}">${esc(v)}</textarea></label>`;
  return `<label class="f${wide}" for="${id}">${l}<input class="in" id="${id}" name="${k}" type="${t==='number'?'number':t==='date'?'date':t==='url'?'url':'text'}" ${t==='number'?'step="any" inputmode="decimal"':''} value="${esc(v)}" ${o===1?'required':''}></label>`};
 $('#layer').innerHTML=`<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-label="${sc.title}"><h2>${isNew?'New '+sc.title.toLowerCase():esc(it[sc.f[0][0]]||sc.title)}</h2><form id="sheetForm" novalidate>${sc.f.map(field).join('')}<div class="foot"><div>${isNew?'':'<button type="button" class="btn quiet sm" id="delBtn">Delete</button>'}</div><div class="acts"><button type="button" class="btn quiet" id="cancelBtn">Cancel</button><button class="btn" type="submit">Save</button></div></div></form></div></div>`;
 const f=$('#sheetForm');setTimeout(()=>f.querySelector('input,select,textarea')?.focus(),30);
 f.onsubmit=e=>{e.preventDefault();const fd=new FormData(f);if(!String(fd.get(sc.f[0][0])||'').trim()){toast(sc.f[0][1]+' is needed');return}
  const out={...it};for(const [k,,t] of sc.f){let v=fd.get(k);if(t==='number')v=v===''?'':+v;if(t==='url'&&v&&!/^https:\/\//.test(v)){toast('Links must start with https://');return}out[k]=typeof v==='string'?v.trim():v}
  delete out.example;closeSheet();put(out);toast('Saved');if(isNew&&kind==='product')location.hash=plink(out);if(isNew&&kind==='project')location.hash=jlink(out)};
 $('#cancelBtn').onclick=closeSheet;$('#veil').onclick=e=>{if(e.target.id==='veil')closeSheet()};
 const d=$('#delBtn');if(d)d.onclick=()=>{if(d.dataset.sure){closeSheet();del(it.id);toast('Deleted');if(route()==='product'&&kind==='product')location.hash='products';if(route()==='project'&&kind==='project')location.hash='projects'}else{d.dataset.sure=1;d.textContent='Tap again to delete';d.style.color='var(--red)'}}}
function closeSheet(){$('#layer').innerHTML=''}
function showText(title,text){$('#layer').innerHTML=`<div class="veil" id="veil"><div class="sheet" role="dialog" aria-modal="true" aria-label="${esc(title)}"><h2>${esc(title)}</h2><div class="box pre" id="txtOut">${esc(text)}</div><div class="acts" style="justify-content:flex-end;margin-top:16px"><button class="btn quiet" id="cancelBtn">Close</button><button class="btn" id="copyTxt">Copy</button></div></div></div>`;
 $('#cancelBtn').onclick=closeSheet;$('#veil').onclick=e=>{if(e.target.id==='veil')closeSheet()};$('#copyTxt').onclick=()=>copy($('#txtOut').textContent,$('#txtOut'))}
async function copy(t,el){try{await navigator.clipboard.writeText(t);toast('Copied')}catch{if(el){const r=document.createRange();r.selectNodeContents(el);const s=getSelection();s.removeAllRanges();s.addRange(r)}toast('Selected. Press Ctrl/Cmd + C')}}

/* ---------- Claude ---------- */
function noAI(){toast('Claude works in the live app. Open Derare Desk from Claude to use it.')}
async function imgBlob(p){const r=(p.renders||[]).find(r=>r.id===p.cur)||(p.renders||[])[0];if(!r)return null;return (await fetch(rsrc(r))).blob()}
async function doCheck(){const p=items.get(decodeURIComponent(pid()));if(!p)return;if(!sample)return noAI();if(!curImg(p)){toast('Upload a render first');return}
 const out=$('#checkOut'),btn=$('#doCheck');out.classList.remove('meta');out.textContent='Looking at the render…';btn?.setAttribute('aria-busy','true');out.scrollIntoView({block:'nearest',behavior:'smooth'});
 try{const lim=await sample.limits();if(!lim.images)throw{message:'Image checks are not available for this account.'};const blob=await imgBlob(p);
  const r=await sample(`You are a meticulous QA reviewer for photoreal product visualisations used in advertising. Compare the attached render with the product specs. The render must show the product exactly as it really is: never prettier, bigger or different.\n\nProduct: ${p.name}${p.brand?' by '+p.brand:''}\nSpecs:\n${p.specs||'(no specs given)'}\n\nAnswer in English, plain text, short lines, with these sections:\nMatches\nDifferences or risks (proportions and dimensions, colour, materials, details, logos)\nRealism fixes (lighting, materials, scale cues, imperfections)\nVerdict: Ready to post / Fix first\nOnly judge against the specs given and say what cannot be verified from the image.`,{images:[blob],modelTier:'default',onText:({text})=>{const o=$('#checkOut');if(o)o.textContent=text}});
  put({...items.get(p.id),check:r.text})}
 catch(e){const o=$('#checkOut');if(o)o.textContent=e.code==='not_granted'?'Claude access was not allowed for this app.':e.code==='rate_limited'?'Limit reached for now. Try again later.':'Could not check: '+(e.message||e)}
 finally{$('#doCheck')?.removeAttribute('aria-busy')}}
async function doCaps(){const p=items.get(decodeURIComponent(pid()));if(!p)return;if(!sample)return noAI();const btn=$('#doCaps');btn?.setAttribute('aria-busy','true');if(btn){btn.textContent='Writing…';btn.scrollIntoView({block:'nearest',behavior:'smooth'})}
 try{const L=lang==='both'?'German first, then English below it':lang==='de'?'German (du-form)':'English';
  const v=await sample.json(`Write social media captions for a faceless account that posts photoreal product visualisations (renders made in Blender) of interior products placed in beautiful rooms.\nProduct: ${p.name}${p.brand?' by '+p.brand:''}\nCategory: ${p.category||''}\nSpecs: ${p.specs||'(none)'}\nNotes: ${p.notes||''}\nLanguage: ${L}.\nRules: no hype words, no claims beyond the specs, no prices unless given. Calm, design-literate voice. The hook describes what people see and makes them stop scrolling.\nReturn JSON: {"instagram":{"hook":string,"body":string,"hashtags":[up to 5 strings without #]},"tiktok":{"hook":string,"body":string,"hashtags":[up to 4]},"linkedin":{"text":string}}. Instagram body max 600 characters, TikTok body max 250, LinkedIn text 400 to 900 characters about design and visualisation craft.`,{modelTier:'default'});
  const disc=lang==='both'?DISC.de+'\n\n'+DISC.en:DISC[lang==='de'?'de':'en'],tag=a=>(a||[]).map(h=>'#'+String(h).replace(/^#/,'').replace(/\s+/g,'')).join(' ');
  put({...items.get(p.id),caps:[{channel:'Instagram',text:`${v.instagram.hook}\n\n${v.instagram.body}\n\n${disc}\n\n${tag(v.instagram.hashtags)}`},{channel:'TikTok',text:`${v.tiktok.hook} ${v.tiktok.body}\n\n${disc}\n${tag(v.tiktok.hashtags)}`},{channel:'LinkedIn',text:`${v.linkedin.text}\n\n${disc}`}]})}
 catch(e){toast(e.code==='not_granted'?'Claude access was not allowed.':e.code==='rate_limited'?'Limit reached. Try later.':'Could not write captions: '+(e.message||e))}
 finally{const b=$('#doCaps');if(b){b.removeAttribute('aria-busy');b.textContent='Write captions'}}}
async function doMail(id){const b=items.get(id);if(!b)return;if(!sample)return noAI();showText('Email to '+b.name,'Writing…');
 try{const r=await sample(`Draft a short, warm, professional cold email (German if the brand seems German, otherwise English) from Chidera Martins, a Berlin designer who makes photoreal interior product visualisations and posters for social media, to ${b.contact||'the marketing team'} at ${b.name}. Offer visuals of their products in styled rooms that they can use themselves, mention the portfolio as [portfolio link], suggest a short call. No flattery, no hype, under 140 words, with a subject line. Notes: ${b.notes||'none'}. Plain text only.`,{modelTier:'default',onText:({text})=>{const o=$('#txtOut');if(o)o.textContent=text}});const o=$('#txtOut');if(o)o.textContent=r.text}
 catch(e){const o=$('#txtOut');if(o)o.textContent='Could not draft: '+(e.message||e)}}

/* ---------- upload ---------- */
async function upload(file){const p=items.get(decodeURIComponent(pid()));if(!p||!file)return;if(!/^image\/(png|jpeg|webp)$/.test(file.type)){toast('Use a PNG, JPEG or WebP image');return}
 let id;if(assets){try{toast('Uploading…');id=(await assets.upload(file)).id}catch(e){toast('Upload failed: '+(e.message||e));return}}else{id='local-'+uid();local.set(id,URL.createObjectURL(file))}
 const renders=[...(p.renders||[]),{id,name:file.name,at:Date.now()}];if(p.kind==='project'){put({...p,renders,cur:id});toast('Image added');return}
 put({...p,renders,cur:id,check:'',stage:stageIdx(p.stage)<3?'rendered':p.stage});toast('Render added')}

/* ---------- events ---------- */
document.addEventListener('click',e=>{const t=e.target.closest('button,a');if(!t)return;const d=t.dataset;const P=()=>items.get(decodeURIComponent(pid()));
 if('new' in d){e.preventDefault();openSheet(d.new||({projects:'project',project:'project',products:'product',product:'post',calendar:'post',brands:'brand',money:'money'}[route()]||'project'))}
 else if(d.newpost){openSheet('post',null,{product:d.newpost,title:items.get(d.newpost)?.name||''})}
 else if(d.edit){const it=items.get(d.edit);if(it)openSheet(it.kind,it)}
 else if(d.advance){const p=items.get(d.advance);const i=stageIdx(p.stage)+1;if(STAGES[i]){put({...p,stage:STAGES[i][0]});toast('Moved to '+STAGES[i][1])}}
 else if(d.setstage){const p=P();if(p&&p.stage!==d.setstage){put({...p,stage:d.setstage});toast('Stage: '+lab(STAGES,d.setstage))}}
 else if(d.approve){put({...items.get(d.approve),status:'approved'});toast('Approved')}
 else if(d.posted){put({...items.get(d.posted),status:'posted'});toast('Marked as posted')}
 else if(d.chan){chan=d.chan;render()}
 else if(d.pview){pview=d.pview;render()}
 else if('stagefilter' in d){stageF=d.stagefilter;if(route()!=='products'){e.preventDefault();location.hash='products'}else render()}
 else if(d.lang){lang=d.lang;render()}
 else if(d.thumb){put({...P(),cur:d.thumb})}
 else if(d.copy){const box=t.closest('.in')?.querySelector('.pre');copy(P().caps[+d.copy].text,box)}
 else if(d.savecap){const p=P(),c=p.caps[+d.savecap];put({id:uid(),kind:'post',created:Date.now(),title:p.name+' · '+c.channel,product:p.id,channel:c.channel,format:c.channel==='LinkedIn'?'LinkedIn post':'Reel 9:16',status:'draft',date:'',caption:c.text});toast('Saved as post. Waiting for your approval')}
 else if(d.mail){doMail(d.mail)}
 else if(d.run==='check'||t.id==='doCheck')doCheck();else if(d.run==='caps')doCaps();else if(t.id==='doCaps')doCaps();else if(t.id==='loadEx')loadExamples()});
document.addEventListener('change',e=>{if(e.target.id==='file'||e.target.classList.contains('addfile'))upload(e.target.files[0])});
document.addEventListener('dragover',e=>{if(e.target.closest?.('#drop'))e.preventDefault()});
document.addEventListener('drop',e=>{if(e.target.closest?.('#drop')){e.preventDefault();upload(e.dataTransfer.files[0])}});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeSheet()});
$('#q').addEventListener('input',e=>{q=e.target.value.toLowerCase().trim();render()});
addEventListener('hashchange',()=>{closeSheet();if(route()!=='products')stageF='';render();scrollTo(0,0)});

function loadExamples(){const d=n=>ymd(addDays(new Date(),n));const pa=uid(),pb=uid();
 [{id:pa,kind:'product',name:'Globe pendant lamp, opal glass',brand:'Example Lighting Co.',category:'Lighting',stage:'rendered',price:189,commission:6,programme:'Brand affiliate programme',specs:'Diameter 40 cm, cable 200 cm\nOpal glass shade, brushed brass fitting\nE27, max 60 W\nColour: white / brass',example:true},
  {id:pb,kind:'product',name:'Oak lounge chair',brand:'Example Furniture',category:'Seating',stage:'built',price:640,commission:5,specs:'W 72 × D 80 × H 76 cm, seat height 40 cm\nSolid oak, oiled; wool upholstery in sand',example:true},
  {id:uid(),kind:'product',name:'Travertine side table',brand:'',category:'Tables',stage:'idea',example:true},
  {id:uid(),kind:'post',title:'Globe pendant · Instagram',product:pa,channel:'Instagram',format:'Reel 9:16',date:d(2),status:'draft',caption:'Soft light, hard edges. An opal globe that glows like a low winter sun.\n\nWerbung | *Affiliate-Link…',example:true},
  {id:uid(),kind:'post',title:'Globe pendant · TikTok',product:pa,channel:'TikTok',format:'Reel 9:16',date:d(3),status:'approved',example:true},
  {id:uid(),kind:'brand',name:'Example Furniture',contact:'Marketing team',status:'contacted',next:d(1),notes:'Sent portfolio link, waiting for reply.',example:true},
  {id:uid(),kind:'money',source:'Affiliate payout',type:'affiliate',amount:18.4,date:d(-3),example:true}
 ].forEach(i=>{i.created=Date.now();put(i)});toast('Examples loaded')}

/*OVERLAY*/
/* ---------- boot ---------- */
render();
if(!window.claude?.use){mode='local';localLoad();loaded=true;render()}
else{
 const timer=setTimeout(()=>{if(!loaded){mode='local';localLoad();loaded=true;render();toast('Could not reach your account. Saving in this browser for now.')}},10000);
 claude.use('db').then(x=>{if(!x){clearTimeout(timer);if(!loaded){mode='local';localLoad();loaded=true;render()}return}
  db=x;x.collection('items').onSnapshot(snap=>{clearTimeout(timer);mode='db';items.clear();snap.docs.forEach(d=>items.set(d.id,{...d.data(),id:d.id}));loaded=true;if(!document.querySelector('.veil'))render();else{drawNav();setState()}},err=>{clearTimeout(timer);if(!loaded){mode='local';localLoad();loaded=true;render()}toast('Sync problem: '+(err.message||err))})}).catch(()=>{});
 claude.use('assets').then(x=>{assets=x}).catch(()=>{});
 claude.use('sample').then(x=>{sample=x;if(loaded)drawNav()}).catch(()=>{});
 claude.use('desktop').then(async d=>{if(!d)return;
  if(d.app?.dock){try{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');g.fillStyle='#141414';g.beginPath();g.roundRect(0,0,256,256,64);g.fill();const path=new Path2D(document.querySelector('#mk path').getAttribute('d'));g.translate(60,60);g.scale(136/587.5,136/587.5);g.fillStyle='#ecef4c';g.fill(path,'evenodd');d.app.dock.setIcon(c.toDataURL('image/png')).catch(()=>{})}catch{}}
  if(!d.fs&&d.install){const st=await d.install.state().catch(()=>'unavailable');const b=$('#installBtn');if(st==='available'||(st==='installed'&&d.install.open)){b.hidden=false;b.textContent=st==='installed'?'Open app':'Install as app';b.onclick=()=>d.install[st==='installed'?'open':'request']().then(r=>{if(r==='installed')b.hidden=true}).catch(()=>{})}}}).catch(()=>{});
}
}
