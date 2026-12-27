/* Derare Desk – web runtime.
   The app was first built as a Claude artifact and asks for `claude.use('db')` and `claude.use('assets')`.
   This file gives it the same small interface, backed by Supabase (login, database, file storage),
   so the app code stays identical in both places. */
(function () {
  const C = window.DESK_CONFIG || {};
  const ready = !!(C.url && C.anon && window.supabase);
  const sb = ready ? window.supabase.createClient(C.url, C.anon, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
  window.deskSupabase = sb;
  let user = null;
  let resolveReady;
  const signedIn = new Promise(r => (resolveReady = r));

  /* ---------- service worker: serves _blob/<id> files from storage with the login token ---------- */
  async function shareToken(session) {
    try {
      const c = await caches.open('desk-auth');
      await c.put('auth.json', new Response(JSON.stringify(session ? { token: session.access_token, uid: session.user.id, url: C.url, anon: C.anon } : {}), { headers: { 'content-type': 'application/json' } }));
    } catch {}
    try { navigator.serviceWorker?.controller?.postMessage({ type: 'auth', token: session?.access_token || '', uid: session?.user?.id || '', url: C.url, anon: C.anon }); } catch {}
  }
  async function swReady() {
    if (!('serviceWorker' in navigator)) return;
    try {
      await navigator.serviceWorker.register('sw.js');
      await navigator.serviceWorker.ready;
      if (!navigator.serviceWorker.controller) await new Promise(r => { navigator.serviceWorker.addEventListener('controllerchange', r, { once: true }); setTimeout(r, 3000); });
    } catch {}
  }

  /* ---------- login screen ---------- */
  const css = `
  .dlog{position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:#0F1213 url(wp/flower.jpg) center/cover;font-family:"Inter Tight",system-ui,sans-serif;color:#F4F1EC}
  .dlog::before{content:"";position:absolute;inset:0;background:rgba(10,12,13,.45);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
  .dlog form{position:relative;width:min(380px,100%);display:flex;flex-direction:column;gap:12px;padding:28px;border-radius:30px;background:linear-gradient(155deg,rgba(255,255,255,.16),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.25),0 20px 60px rgba(0,0,0,.35);-webkit-backdrop-filter:blur(28px) saturate(170%);backdrop-filter:blur(28px) saturate(170%)}
  .dlog h1{margin:0;font-size:28px;letter-spacing:-.03em;font-weight:700}
  .dlog p{margin:0;color:#CFC8BE;font-size:14px;line-height:1.45}
  .dlog label{display:flex;flex-direction:column;gap:6px;font-size:13px;font-weight:600;color:#CFC8BE}
  .dlog input{height:46px;border-radius:14px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.28);color:#fff;padding:0 14px;font:inherit;font-size:16px}
  .dlog input:focus{outline:2px solid #E9DFD0;outline-offset:1px}
  .dlog button{height:48px;border:0;border-radius:999px;background:#E9DFD0;color:#1B1B1D;font:inherit;font-weight:700;font-size:16px;cursor:pointer}
  .dlog .lnk{height:auto;background:none;color:#E9DFD0;font-weight:600;font-size:14px;padding:4px;text-decoration:underline;text-underline-offset:3px}
  .dlog .row{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
  .dlog .msg{min-height:20px;font-size:14px;color:#FFB4A6}
  .dlog .msg.ok{color:#BDE5C2}`;
  function loginScreen(mode = 'in', note = '') {
    let el = document.getElementById('dlog');
    if (!el) {
      const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
      el = document.createElement('div'); el.id = 'dlog'; el.className = 'dlog'; document.body.appendChild(el);
    }
    const t = {
      in: ['Derare Desk', 'Sign in to your work hub.', 'Sign in'],
      up: ['Create your account', 'One account for your phone and your computer.', 'Create account'],
      reset: ['Reset password', 'We send you a link to set a new password.', 'Send link'],
      newpw: ['New password', 'Choose a new password for Derare Desk.', 'Save password'],
    }[mode];
    el.innerHTML = `<form novalidate><h1>${t[0]}</h1><p>${t[1]}</p>
      ${mode !== 'newpw' ? '<label>Email<input name="email" type="email" autocomplete="email" required></label>' : ''}
      ${mode !== 'reset' ? `<label>Password<input name="pw" type="password" autocomplete="${mode === 'in' ? 'current-password' : 'new-password'}" minlength="8" required></label>` : ''}
      <div class="msg${note ? ' ok' : ''}" role="status">${note}</div>
      <button type="submit">${t[2]}</button>
      <div class="row">${mode === 'in' ? '<button type="button" class="lnk" data-m="up">Create account</button><button type="button" class="lnk" data-m="reset">Forgot password?</button>' : mode === 'newpw' ? '' : '<button type="button" class="lnk" data-m="in">Back to sign in</button>'}</div></form>`;
    const f = el.querySelector('form'), msg = el.querySelector('.msg');
    el.querySelectorAll('[data-m]').forEach(b => (b.onclick = () => loginScreen(b.dataset.m)));
    f.onsubmit = async e => {
      e.preventDefault();
      if (!sb) { msg.textContent = 'This copy is not connected to a database yet.'; return; }
      const email = f.email?.value.trim(), pw = f.pw?.value;
      if (mode !== 'newpw' && !email) { msg.textContent = 'Enter your email.'; return; }
      if (mode !== 'reset' && (!pw || pw.length < 8)) { msg.textContent = 'The password needs at least 8 characters.'; return; }
      msg.className = 'msg'; msg.textContent = 'One moment…';
      let r;
      if (mode === 'in') r = await sb.auth.signInWithPassword({ email, password: pw });
      else if (mode === 'up') r = await sb.auth.signUp({ email, password: pw, options: { emailRedirectTo: location.href.split('#')[0] } });
      else if (mode === 'reset') r = await sb.auth.resetPasswordForEmail(email, { redirectTo: location.href.split('#')[0] });
      else r = await sb.auth.updateUser({ password: pw });
      if (r.error) { msg.textContent = r.error.message; return; }
      if (mode === 'up' && !r.data.session) { loginScreen('in', 'Check your email and tap the link to confirm your account, then sign in.'); return; }
      if (mode === 'reset') { msg.className = 'msg ok'; msg.textContent = 'Sent. Open the link in the email on this device.'; return; }
    };
    setTimeout(() => el.querySelector('input')?.focus(), 50);
  }
  function hideLogin() { document.getElementById('dlog')?.remove(); }

  /* ---------- database: one row per app item, private to the signed-in user ---------- */
  const rows = new Map();
  const listeners = [];
  const CACHE = 'desk-cache-v1';
  let emitT = 0;
  function snapshot() { return { docs: [...rows].map(([id, data]) => ({ id, data: () => data })) }; }
  function emit() { clearTimeout(emitT); emitT = setTimeout(() => { const s = snapshot(); listeners.forEach(l => { try { l.next(s); } catch {} }); try { localStorage.setItem(CACHE + ':' + user.id, JSON.stringify([...rows])); } catch {} }, 30); }
  async function loadAll() {
    const all = []; let from = 0;
    for (;;) {
      const { data, error } = await sb.from('items').select('id,data').range(from, from + 999);
      if (error) throw error;
      all.push(...data); if (data.length < 1000) break; from += 1000;
    }
    rows.clear(); all.forEach(r => rows.set(r.id, r.data)); emit();
  }
  let channel = null;
  function subscribe() {
    channel?.unsubscribe();
    channel = sb.channel('items-' + user.id)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'items', filter: 'owner=eq.' + user.id }, p => {
        if (p.eventType === 'DELETE') rows.delete(p.old.id); else rows.set(p.new.id, p.new.data);
        emit();
      })
      .subscribe();
  }
  // Coming back to the app (phone unlocked, tab focused): fetch again in case realtime missed something.
  document.addEventListener('visibilitychange', () => { if (!document.hidden && user) loadAll().catch(() => {}); });
  const db = {
    collection() {
      return {
        onSnapshot(next, err) {
          listeners.push({ next, err });
          try { const c = JSON.parse(localStorage.getItem(CACHE + ':' + user.id) || 'null'); if (c && !rows.size) { c.forEach(([id, d]) => rows.set(id, d)); next(snapshot()); } } catch {}
          loadAll().then(subscribe).catch(e => { if (!rows.size) err?.(e); });
          return () => { channel?.unsubscribe(); };
        },
      };
    },
    doc(path) {
      const id = path.split('/').pop();
      return {
        async set(data) { rows.set(id, data); const { error } = await sb.from('items').upsert({ owner: user.id, id, data, updated_at: new Date().toISOString() }, { onConflict: 'owner,id' }); if (error) throw error; },
        async delete() { rows.delete(id); const { error } = await sb.from('items').delete().eq('owner', user.id).eq('id', id); if (error) throw error; },
      };
    },
  };

  /* ---------- files: stored under <user id>/<file id> in the private bucket "assets" ---------- */
  const assets = {
    async upload(file) {
      const id = (crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random()).replace(/[^a-z0-9]/gi, '');
      const { error } = await sb.storage.from('assets').upload(user.id + '/' + id, file, { contentType: file.type || 'application/octet-stream', upsert: false });
      if (error) throw error;
      return { id };
    },
  };

  /* ---------- sign out, used by Settings ---------- */
  window.deskSignOut = async () => {
    try { await sb?.auth.signOut(); } catch {}
    try { localStorage.removeItem(CACHE + ':' + (user?.id || '')); await caches.delete('desk-blobs'); } catch {}
    await shareToken(null); location.reload();
  };
  window.deskAccount = () => user?.email || '';

  /* ---------- boot ---------- */
  async function start() {
    await swReady();
    if (!sb) { loginScreen('in'); return; }
    sb.auth.onAuthStateChange(async (ev, session) => {
      if (ev === 'PASSWORD_RECOVERY') { loginScreen('newpw'); return; }
      await shareToken(session);
      if (session && !user) { user = session.user; hideLogin(); resolveReady(); }
      else if (!session && user) location.reload();
    });
    const { data } = await sb.auth.getSession();
    if (data.session) { await shareToken(data.session); if (!user) { user = data.session.user; resolveReady(); } }
    else if (!/type=recovery/.test(location.hash)) loginScreen('in');
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();

  window.claude = {
    async use(name) {
      if (name === 'db') { await signedIn; return db; }
      if (name === 'assets') { await signedIn; return assets; }
      return null; // AI captions and desktop file access exist only in the Claude version
    },
  };
})();
