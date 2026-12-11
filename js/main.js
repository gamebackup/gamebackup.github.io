/*
 * x3e main script.
 * Loaded at the end of <body>, so every element it reads already exists.
 * Sections: particles and theme, search, mirror failover, game overlay,
 * volume, cloak settings, update check, offline caching, countdown,
 * collapsible sections.
 */

function debounce(fn, ms) { let t; return function(...a) { clearTimeout(t); t = setTimeout(() => fn.apply(this, a), ms); }; }
		const canvas = document.getElementById('particle-canvas');
		const ctx = canvas.getContext('2d');
		let particles = [];
		function resizeCanvas() { canvas.width = window.innerWidth; canvas.height = window.innerHeight; }
		resizeCanvas();
		window.addEventListener('resize', resizeCanvas);
		class Particle {
		  constructor() { this.reset(); }
		  reset() {
		    this.x = Math.random() * canvas.width;
		    this.y = Math.random() * canvas.height;
		    this.size = Math.random() * 1.5 + 0.3;
		    this.speedX = (Math.random() - 0.5) * 0.4;
		    this.speedY = -Math.random() * 0.6 - 0.1;
		    this.life = 1;
		    this.decay = Math.random() * 0.003 + 0.001;
		    this.hue = randomHue();
		  }
		  update() {
		    this.x += this.speedX; this.y += this.speedY; this.life -= this.decay;
		    if (this.life <= 0) this.reset();
		  }
		  draw() {
		    ctx.save();
		    ctx.globalAlpha = this.life * 0.8;
		    ctx.fillStyle = `hsl(${this.hue}, 100%, 65%)`;
		    ctx.shadowColor = `hsl(${this.hue}, 100%, 65%)`;
		    ctx.shadowBlur = 6;
		    ctx.beginPath();
		    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
		    ctx.fill();
		    ctx.restore();
		  }
		}
		for (let i = 0; i < 200; i++) { const p = new Particle(); p.life = Math.random(); particles.push(p); }
		let particlesRAF = null;
		function animateParticles() {
		  ctx.clearRect(0, 0, canvas.width, canvas.height);
		  particles.forEach(p => { p.update(); p.draw(); });
		  particlesRAF = requestAnimationFrame(animateParticles);
		}
		animateParticles();
		document.addEventListener('visibilitychange', () => {
		  if (document.hidden && particlesRAF) { cancelAnimationFrame(particlesRAF); particlesRAF = null; }
		  else if (!document.hidden && !particlesRAF) animateParticles();
		});
		function pauseParticles() { if (particlesRAF) { cancelAnimationFrame(particlesRAF); particlesRAF = null; } }
		function resumeParticles() { if (!particlesRAF) animateParticles(); }

		/* ========== THEME (HALLOWEEN) ========== */
		function isHalloween() {
		  return document.documentElement.classList.contains('halloween');
		}
		// Embers instead of sparks when the spooky theme is on.
		function randomHue() {
		  const hues = isHalloween() ? [28, 285] : [320, 185];
		  return Math.random() < 0.7 ? hues[0] : hues[1];
		}
		function setHalloween(on, remember) {
		  document.documentElement.classList.toggle('halloween', on);
		  const btn = document.getElementById('pumpkin-btn');
		  if (btn) {
		    btn.setAttribute('aria-pressed', on ? 'true' : 'false');
		    btn.title = on ? 'Halloween theme: on' : 'Halloween theme: off';
		  }
		  particles.forEach(p => { p.hue = randomHue(); });
		  if (remember) {
		    try { localStorage.setItem('x3e-theme', on ? 'halloween' : 'default'); } catch (e) {}
		  }
		}
		function toggleHalloween() { setHalloween(!isHalloween(), true); }
		document.addEventListener('DOMContentLoaded', () => {
		  setHalloween(isHalloween(), false);
		});

		function sanitizeQuery(s) {
		  return s.replace(/<[^>]*>/g, '').replace(/[^\w\s'-]/g, '').trim().toLowerCase();
		}
		function searchGames() {
		  let input = sanitizeQuery(document.getElementById('gameSearch').value);
		  let buttons = document.querySelectorAll('.button-grid button');
		  let sections = document.querySelectorAll('.section');
		  buttons.forEach(button => {
		    let gameName = button.innerText.toLowerCase();
		    button.style.display = gameName.includes(input) ? "" : "none";
		  });
		  sections.forEach(section => {
		    section.classList.remove('collapsed');
		    const secH2 = section.querySelector(':scope > h2');
		    if (secH2) secH2.setAttribute('aria-expanded', 'true');
		    let visibleButtons = section.querySelectorAll('.button-grid button:not([style*="display: none"])');
		    section.style.display = (visibleButtons.length === 0 && input !== "") ? "none" : "";
		  });
		}
		function randomGame() {
		  const buttons = document.querySelectorAll('.button-grid button');
		  const visible = Array.from(buttons).filter(b => b.style.display !== 'none');
		  const pool = visible.length ? visible : buttons;
		  if (!pool.length) return;
		  const pick = pool[Math.floor(Math.random() * pool.length)];
		  const m = (pick.getAttribute('onclick') || '').match(/playGame\('([^']+)'\)/);
		  if (m) playGame(m[1]);
		}

		(function(){
		  var title = document.querySelector('.glitch-title');
		  if (!title) return;
		  var original = 'x3e unblocked games';
		  var raf = null, frame = 0;
		  var alpha = 'abcdefghijklmnopqrstuvwxyz';
		  var charData = [];
		  for (var ci = original.length - 1, pos = 0; ci >= 0; ci--) {
		    var lc = original[ci].toLowerCase();
		    if (alpha.indexOf(lc) !== -1) {
		      charData[ci] = { idx: alpha.indexOf(lc), pow: pos };
		      pos++;
		    }
		  }
		  var countSpan = title.querySelector('#game-count-number');
		  function getTextNode() {
		    for (var i = 0; i < title.childNodes.length; i++) {
		      if (title.childNodes[i].nodeType === 3) return title.childNodes[i];
		    }
		    return null;
		  }
		  function setText(t) {
		    var node = getTextNode();
		    if (node) node.textContent = t + ': ';
		    title.setAttribute('data-text', t + ': ' + (countSpan ? countSpan.textContent : '272'));
		  }
		  function animate() {
		    frame++;
		    var chars = original.split('');
		    for (var i = 0; i < chars.length; i++) {
		      var d = charData[i];
		      if (!d) continue;
		      chars[i] = alpha[(d.idx + Math.floor(frame / Math.pow(26, d.pow))) % 26];
		    }
		    setText(chars.join(''));
		    raf = requestAnimationFrame(animate);
		  }
		  function stop() {
		    if (raf) { cancelAnimationFrame(raf); raf = null; }
		    frame = 0;
		    setText(original);
		  }
		  title.addEventListener('mouseenter', function(){ if (!raf) raf = requestAnimationFrame(animate); });
		  title.addEventListener('mouseleave', stop);
		})();

		/* ── Mirror failover ──
		   Mirrors each gamebackup.github.io/<repo>/<path>/ URL onto a CDN that is less
		   likely to be filtered. The game HTML is fetched as text and handed to the
		   iframe as a blob URL with a <base> tag, because CDNs serve .html as
		   text/plain and an iframe pointed straight at one would only show source.
		   Blob URLs inherit the top page's origin, so saves stay local to this site.

		   Hosts are now probed in parallel (direct origin first, the rest staggered)
		   and the first one to answer wins, so a filtered host costs milliseconds
		   instead of a full timeout. Hosts that fail are remembered and skipped. */

		/* A proxy origin you control, e.g. 'https://x3e.example.com' (see
		   proxy/README.md). It must also be listed in sw.js to work offline.
		   Leave empty to disable. */
		const X3E_PROXY_ORIGIN = '';
		/* Games that need cross-origin isolation: they use SharedArrayBuffer, which browsers
		   hand out only to cross-origin isolated documents. sw.js serves this origin with
		   COOP/COEP, so they play in the overlay like everything else and the tab fallback is
		   only for a browser where isolation is unavailable. Matched by prefix, so the
		   ?play=<game> deep links below count as well. */
		const X3E_ISOLATION_PREFIXES = [
		  'https://gamebackup.github.io/emu_games/azahar/'
		];
		function x3eNeedsIsolation(url) {
		  return X3E_ISOLATION_PREFIXES.some(function (prefix) { return (url || '').indexOf(prefix) === 0; });
		}

		/* These games need cross-origin isolation to get SharedArrayBuffer. A sandboxed
		   frame is never cross-origin isolated, even when it is same-origin with an
		   isolated parent, so the overlay drops the sandbox attribute for them and puts
		   it back for everything else. */
		const X3E_FRAME_SANDBOX = 'allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox allow-top-navigation allow-pointer-lock allow-downloads allow-storage-access-by-user-activation';
		function x3eApplyFrameSandbox(frame, needsIsolation) {
		  if (!frame) return;
		  if (needsIsolation) { frame.removeAttribute('sandbox'); return; }
		  if (frame.getAttribute('sandbox') !== X3E_FRAME_SANDBOX) frame.setAttribute('sandbox', X3E_FRAME_SANDBOX);
		}

		/* `prefix(repo)` returns the base URL (trailing slash) that the game's
		   index.html and its relative assets resolve against on that host. */
		const X3E_MIRRORS = [
		  { label: 'jsdelivr-cdn',          prefix: r => 'https://cdn.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'jsdelivr-fastly',       prefix: r => 'https://fastly.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'jsdelivr-gcore',        prefix: r => 'https://gcore.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'jsdelivr-quantil',      prefix: r => 'https://quantil.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'jsdelivr-originfastly', prefix: r => 'https://originfastly.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'jsdelivr-testingcf',    prefix: r => 'https://testingcf.jsdelivr.net/gh/gamebackup/' + r + '@main/' },
		  { label: 'statically',            prefix: r => 'https://cdn.statically.io/gh/gamebackup/' + r + '/main/' },
		  { label: 'githack',               prefix: r => 'https://raw.githack.com/gamebackup/' + r + '/main/' },
		  { label: 'githack-cdn',           prefix: r => 'https://rawcdn.githack.com/gamebackup/' + r + '/main/' }
		];
		const X3E_MIRROR_TIMEOUT  = 7000;                 // how long one host may take
		const X3E_PRIMARY_TIMEOUT = 2500;                 // quick probe of the real origin
		const X3E_STAGGER_MS      = 300;                  // gap between starting each probe
		const X3E_RACE_MS         = 12000;                // give up on a game after this
		const X3E_DEAD_TTL        = 6 * 60 * 60 * 1000;   // skip a failed host for 6 hours

		/* Hosts that just failed, so we stop paying for them on every launch. */
		function x3eDeadHosts() {
		  try {
			const raw = JSON.parse(localStorage.getItem('x3e-mirror-dead') || '{}');
			const now = Date.now(), live = {};
			let pruned = false;
			for (const k in raw) { if (raw[k] > now) live[k] = raw[k]; else pruned = true; }
			if (pruned) localStorage.setItem('x3e-mirror-dead', JSON.stringify(live));
			return live;
		  } catch (e) { return {}; }
		}
		function x3eMarkDead(label) {
		  if (!label || label === 'direct') return;   // the real origin is always worth a try
		  try {
			const dead = x3eDeadHosts();
			dead[label] = Date.now() + X3E_DEAD_TTL;
			localStorage.setItem('x3e-mirror-dead', JSON.stringify(dead));
		  } catch (e) {}
		}

		/* Turn a game URL into the list of hosts we can try for it. A game may be a
		   directory (probe its index.html) or a single .html file (probe the file). */
		function x3eMirrorCandidates(gameUrl) {
		  const m = /^https?:\/\/gamebackup\.github\.io\/([^/]+)\/(.*)$/.exec(gameUrl);
		  if (!m) return null;
		  const repo = m[1];
		  const rest = m[2].replace(/\/?index\.html$/, '').replace(/^\/+/, '');
		  const isFile = /\.html?$/i.test(rest);
		  const dir  = isFile ? rest.replace(/[^/]+$/, '') : (rest ? rest.replace(/\/+$/, '') + '/' : '');
		  const leaf = isFile ? rest.replace(/^.*\//, '') : 'index.html';

		  // The real origin is probed with the game URL itself; it is never rewritten.
		  const directBase = 'https://gamebackup.github.io/' + repo + '/' + dir;
		  const list = [{ label: 'direct', kind: 'direct', probe: gameUrl, base: directBase, budget: X3E_PRIMARY_TIMEOUT }];
		  const add = (label, prefix) => list.push({
			label, kind: 'mirror',
			probe: prefix + dir + leaf,
			base: prefix + dir,          // <base href> so the game's relative assets resolve
			budget: X3E_MIRROR_TIMEOUT
		  });

		  if (X3E_PROXY_ORIGIN) add('proxy', X3E_PROXY_ORIGIN.replace(/\/+$/, '') + '/' + repo + '/');

		  const dead = x3eDeadHosts();
		  for (const mir of X3E_MIRRORS) {
			if (dead[mir.label]) continue;
			add(mir.label, mir.prefix(repo));
		  }

		  // collapse accidental double slashes (but never the one in https://)
		  for (const c of list) c.base = c.base.replace(/([^:])\/{2,}/g, '$1/');

		  // Put whichever host won last time right after the direct probe.
		  const known = x3eKnownGood();
		  if (known && known !== 'direct') {
			const idx = list.findIndex(c => c.label === known);
			if (idx > 1) list.splice(1, 0, list.splice(idx, 1)[0]);
		  }
		  return list;
		}

		function x3eShowLoadStatus(msg) {
		  let el = document.getElementById('x3e-load-status');
		  if (!el) {
			el = document.createElement('div');
			el.id = 'x3e-load-status';
			el.style.cssText = 'position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);color:#9aa0a6;font:14px system-ui,sans-serif;text-align:center;pointer-events:none;';
			document.getElementById('game-overlay').appendChild(el);
		  }
		  el.textContent = msg;
		}
		function x3eHideLoadStatus() {
		  const el = document.getElementById('x3e-load-status');
		  if (el) el.remove();
		}

		/* Remember which origin last worked. On a filtered network the direct
		   origin fails every time, so re-probing it on every launch costs the
		   user a stall before reaching the mirror that actually works. */
		function x3eRememberWinner(label) {
		  try { localStorage.setItem('x3e-mirror', label); } catch (e) {}
		}
		function x3eKnownGood() {
		  try { return localStorage.getItem('x3e-mirror') || ''; } catch (e) { return ''; }
		}

		/* Probe one host after `delay` ms and resolve with { cand, html }, or reject.
		   Controllers are registered immediately so a winner also cancels probes
		   that have not started yet instead of letting them hit the network. */
		function x3eProbe(cand, delay, ctrls) {
		  return new Promise((resolve, reject) => {
			const ctrl = new AbortController();
			ctrls.push(ctrl);
			let settled = false;
			const fail = err => {
			  if (settled) return;
			  settled = true;
			  reject(err);
			};
			const start = setTimeout(() => {
			  if (ctrl.signal.aborted) { fail(new DOMException('Aborted', 'AbortError')); return; }
			  let timedOut = false;
			  const timer = setTimeout(() => { timedOut = true; ctrl.abort(); }, cand.budget);
			  fetch(cand.probe, { signal: ctrl.signal, cache: 'no-store' })
				.then(res => {
				  if (!res.ok) {
					const err = new Error('status ' + res.status);
					err.httpStatus = res.status;
					throw err;
				  }
				  return res.text();
				})
				.then(html => {
				  clearTimeout(timer);
				  if (settled) return;
				  settled = true;
				  resolve({ cand, html });
				})
				.catch(err => {
				  clearTimeout(timer);
				  // A probe cancelled by the winner is not a dead host. A 404 only means
				  // this one game is missing; only blocked/unreachable hosts are remembered.
				  if (err.name !== 'AbortError' && !err.httpStatus) x3eMarkDead(cand.label);
				  else if (timedOut) x3eMarkDead(cand.label);
				  fail(err);
				});
			}, delay);
			ctrl.signal.addEventListener('abort', () => {
			  clearTimeout(start);
			  fail(new DOMException('Aborted', 'AbortError'));
			}, { once: true });
		  });
		}

		/* Race every candidate host and return the first that answers, along with the
		   URL to load the game from and the prefix its files resolve under (used as
		   the offline-cache key). Returns null when no host answered at all. */
		async function x3eResolveCandidates(cands) {
		  const ctrls = [];
		  // The direct origin starts at once so an unfiltered network stays on it;
		  // every other host is staggered slightly to avoid a thundering herd.
		  const probes = cands.map((cand, i) => x3eProbe(cand, i === 0 ? 0 : i * X3E_STAGGER_MS, ctrls));
		  const settled = Promise.any(probes);
		  settled.catch(() => {});   // all-failed case is handled below
		  const cap = new Promise((_, reject) => setTimeout(() => reject(new Error('race timeout')), X3E_RACE_MS));

		  let winner = null;
		  try {
			winner = await Promise.race([settled, cap]);
		  } catch (e) {
			winner = null;
		  } finally {
			ctrls.forEach(c => { try { c.abort(); } catch (e) {} });
		  }
		  if (!winner) return null;

		  x3eRememberWinner(winner.cand.label);
		  const base = winner.cand.base;
		  if (winner.cand.kind === 'direct') {
			// primary is reachable: keep the original, unmodified path
			return { base, src: winner.cand.probe };
		  }
		  // mirror won: inject a <base> so the game's own relative assets resolve
		  const inhead = winner.html.match(/<head[^>]*>/i);
		  const tag = '<base href="' + base + '">';
		  const patched = inhead
			? winner.html.replace(inhead[0], inhead[0] + tag)
			: tag + winner.html;
		  return { base, src: URL.createObjectURL(new Blob([patched], { type: 'text/html' })) };
		}

		async function x3eLaunchViaMirrors(gameUrl) {
		  const cands = x3eMirrorCandidates(gameUrl);
		  if (!cands) { document.getElementById('game-frame').src = gameUrl; return; }

		  x3eShowLoadStatus('Loading…');
		  const hit = await x3eResolveCandidates(cands);
		  if (!hit) {
			x3eShowLoadStatus('Could not load this game. Check your connection and try again.');
			return;
		  }
		  document.getElementById('game-frame').src = hit.src;
		  x3eHideLoadStatus();
		}

		/* ── Recently played games ── */
		const RECENT_GAMES_KEY = 'x3e-recentGames';
		const RECENT_GAMES_LIMIT = 10;

		function getRecentGames() {
		  try {
			const list = JSON.parse(localStorage.getItem(RECENT_GAMES_KEY) || '[]');
			return Array.isArray(list) ? list.filter(g => g && typeof g.url === 'string') : [];
		  } catch (e) { return []; }
		}

		/* Use the label the game already has on the page, so the recent list keeps
		   the same names, stars and warnings as the category button. */
		function gameLabelForUrl(gameUrl) {
		  const btn = Array.from(document.querySelectorAll('.button-grid button')).find(b => {
			const m = (b.getAttribute('onclick') || '').match(/playGame\('([^']+)'\)/);
			return m && m[1] === gameUrl;
		  });
		  if (btn) return btn.innerText.replace(/\s*💾\s*$/, '').trim();
		  try {
			const leaf = decodeURIComponent(gameUrl.replace(/\/$/, '').split('/').pop());
			return leaf || gameUrl;
		  } catch (e) { return gameUrl; }
		}

		function recordRecentGame(gameUrl) {
		  if (!gameUrl) return;
		  const list = getRecentGames().filter(g => g.url !== gameUrl);
		  list.unshift({ name: gameLabelForUrl(gameUrl), url: gameUrl });
		  try {
			localStorage.setItem(RECENT_GAMES_KEY, JSON.stringify(list.slice(0, RECENT_GAMES_LIMIT)));
		  } catch (e) {}
		}

		function renderRecentGames() {
		  const grid = document.getElementById('recent-games-grid');
		  const recent = getRecentGames();
		  if (!grid || !recent.length) return;
		  grid.innerHTML = '';
		  recent.slice(0, RECENT_GAMES_LIMIT).forEach(g => {
			const btn = document.createElement('button');
			btn.textContent = g.name;
			btn.setAttribute('onclick', "playGame('" + g.url + "')");
			grid.appendChild(btn);
		  });
		}

		function playGame(gameUrl) {
		  if (!gameUrl) { alert("Placeholder: Game coming soon!"); return; }
		  recordRecentGame(gameUrl);
		  document.activeElement && document.activeElement.blur();
		  const needsIsolation = x3eNeedsIsolation(gameUrl);
		  if (needsIsolation && !window.crossOriginIsolated) { window.open(gameUrl, '_blank', 'noopener'); return; }
		  x3eApplyFrameSandbox(document.getElementById('game-frame'), needsIsolation);
		  sessionStorage.setItem('x3e-scrollY', window.scrollY);
		  document.body.style.overflow = 'hidden';
		  document.getElementById('game-overlay').style.display = 'block';
		  if (needsIsolation) {
			// Same-origin, and the query string has to survive: a mirror would answer from
			// another origin, where the frame is no longer isolated and the emulator cannot
			// start. Load the real URL directly.
			x3eHideLoadStatus();
			document.getElementById('game-frame').src = gameUrl;
			return;
		  }
		  if (/^https?:\/\/gamebackup\.github\.io\/[^/]+\//.test(gameUrl || '')) {
			x3eLaunchViaMirrors(gameUrl);
		  } else {
			x3eHideLoadStatus();
			document.getElementById('game-frame').src = gameUrl;
		  }
		}
		function closeGame() {
		  document.body.style.overflow = '';
		  document.getElementById('game-overlay').style.display = 'none';
		  const closingFrame = document.getElementById('game-frame');
		  closingFrame.src = '';
		  x3eApplyFrameSandbox(closingFrame, false);
		  renderRecentGames();
		  const saved = sessionStorage.getItem('x3e-scrollY');
		  if (saved !== null) { window.scrollTo(0, parseInt(saved, 10)); sessionStorage.removeItem('x3e-scrollY'); }
		}

		/* ── Volume Control ── */
		let volumeLevel = parseInt(localStorage.getItem('x3e-volume'), 10);
		if (isNaN(volumeLevel) || volumeLevel < 0 || volumeLevel > 100) volumeLevel = 100;
		function setVolume(val) {
		  volumeLevel = Math.max(0, Math.min(100, parseInt(val, 10) || 0));
		  localStorage.setItem('x3e-volume', volumeLevel);
		  document.getElementById('volume-slider').value = volumeLevel;
		  document.getElementById('volume-label').textContent = volumeLevel + '%';
		  document.getElementById('volume-icon').textContent = volumeLevel === 0 ? '🔇' : volumeLevel < 50 ? '🔉' : '🔊';
		  const f = document.getElementById('game-frame');
		  if (f.src && f.contentDocument) {
		    try {
		      f.contentDocument.querySelectorAll('audio, video').forEach(el => el.volume = volumeLevel / 100);
		    } catch(e) {}
		  }
		}
		function toggleMute() {
		  setVolume(volumeLevel === 0 ? 100 : 0);
		}
		function applyVolumeToFrame(f) {
		  if (!f || !f.contentDocument || volumeLevel === 100) return;
		  try {
		    f.contentDocument.querySelectorAll('audio, video').forEach(el => el.volume = volumeLevel / 100);
		  } catch(e) {}
		}

		/* ── Ctrl+F → Search ── */
		document.addEventListener('keydown', function(e) {
		  if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
		    e.preventDefault();
		    const input = document.getElementById('gameSearch');
		    if (input) { input.focus(); input.select(); }
		  }
		});

		document.addEventListener('DOMContentLoaded', function() {
		  setVolume(volumeLevel);
		  const frame = document.getElementById('game-frame');
		  // The frame has no sandbox attribute in the markup: this is the one place it comes from.
		  x3eApplyFrameSandbox(frame, false);
		  frame.addEventListener('load', () => applyVolumeToFrame(frame));
		});

		function clearAllSaveData() {
		  if (!confirm('Are you sure you want to continue? This will delete all save progress for EVERY game on x3e.')) return;
		  if (!confirm('This cannot be undone. All localStorage and IndexedDB data will be wiped. Continue?')) return;
		  localStorage.clear();
		  indexedDB.databases().then(dbs => dbs.forEach(db => { if (db.name) indexedDB.deleteDatabase(db.name); }));
		  document.cookie.split(';').forEach(c => { document.cookie = c.replace(/^ +/, '').replace(/=.*/, '=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/'); });
		  alert('All save data cleared. Reloading page.');
		  location.reload();
		}

		const cloakPresets = {
		  "x3e unblocked games": { title: "x3e unblocked games",           icon: "https://cdn.jsdelivr.net/gh/gamebackup/gamebackup.github.io@main/images/Cat-looks-inside-meme.png", label: "x3e Games",          url: "x3e" },
		  "Google":               { title: "Google",                        icon: "https://cdn.jsdelivr.net/gh/gamebackup/gamebackup.github.io@main/images/googleiconv2.png",           label: "Google",             url: "google.com" },
		  "YouTube":              { title: "YouTube",                       icon: "https://www.youtube.com/s/desktop/2f549df7/img/favicon_32x32.png",                                   label: "YouTube",            url: "youtube.com" },
		  "Canvas":               { title: "Dashboard",                     icon: "https://du11hjcvx0uqb.cloudfront.net/br/dist/images/favicon-e10d657a73.ico",                         label: "Canvas",             url: "instructure.com" },
		  "Khan":                 { title: "Khan Academy",                  icon: "https://cdn.kastatic.org/images/favicon.ico",                                                        label: "Khan Academy",       url: "khanacademy.org" },
		  "Docs":                 { title: "Google Docs",                   icon: "https://ssl.gstatic.com/docs/documents/images/kix-favicon7.ico",                                     label: "Google Docs",        url: "docs.google.com" },
		  "Desmos":               { title: "Desmos | Graphing Calculator",  icon: "https://www.desmos.com/favicon.ico",                                                                 label: "Desmos",             url: "desmos.com" },
		  "Drive":                { title: "My Drive - Google Drive",       icon: "https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_32dp.png",                          label: "Google Drive",       url: "drive.google.com" },
		  "Google Classroom":     { title: "Home - Classroom",              icon: "https://edu.google.com/images/svg/gsuite-icons/classroom.svg",                                       label: "Google Classroom",   url: "classroom.google.com" },
		  "XtraMath":             { title: "XtraMath",                      icon: "https://cdn.prod.website-files.com/62db0786ca1a5127000f16e6/68f393b6311816a40a8da3c6_XM-FAVICON.png", label: "XtraMath",         url: "xtramath.org" }
		};
		let currentCloakKey = "x3e unblocked games";
		function applyCloak(presetKey) {
		  if (!cloakPresets[presetKey]) return;
		  currentCloakKey = presetKey;
		  const preset = cloakPresets[presetKey];
		  document.title = preset.title;
		  let link = document.querySelector("link[rel~='icon']");
		  if (!link) { link = document.createElement('link'); link.rel = 'icon'; document.head.appendChild(link); }
		  link.href = preset.icon;
		  localStorage.setItem("userCloak", presetKey);
		  document.querySelectorAll('.cloak-card').forEach(card => {
		    card.classList.toggle('active', card.dataset.key === presetKey);
		  });
		}
		function buildCloakCards() {
		  const grid = document.getElementById('cloak-grid');
		  grid.innerHTML = '';
		  Object.entries(cloakPresets).forEach(([key, preset]) => {
		    const card = document.createElement('div');
		    card.className = 'cloak-card' + (key === currentCloakKey ? ' active' : '');
		    card.dataset.key = key;
		    card.onclick = () => applyCloak(key);
		    card.innerHTML = `
		      <img src="${preset.icon}" alt="${preset.label}" onerror="this.style.display='none'">
		      <div>
		        <div class="cloak-card-name">${preset.label}</div>
		        <div class="cloak-card-url">${preset.url}</div>
		      </div>`;
		    grid.appendChild(card);
		  });
		}
		document.addEventListener('DOMContentLoaded', function() {
    const savedCloak = localStorage.getItem("userCloak") || "x3e unblocked games";
    currentCloakKey = savedCloak;
    applyCloak(savedCloak);
});
		function openSettings() {
		  pauseParticles();
		  buildCloakCards();
		  const modal = document.getElementById('settings-modal');
		  modal.style.display = 'flex';
		  void modal.offsetWidth;
		}
		function closeSettings() {
		  resumeParticles();
		  document.getElementById('settings-modal').style.display = 'none';
		}
		document.addEventListener('DOMContentLoaded', () => {
		  document.getElementById('settings-modal').addEventListener('click', function(e) {
		    if (e.target === this) closeSettings();
		  });
		});
	


		(function() {
		    const CHECK_INTERVAL = 10 * 60 * 1000;
		    const RAW_URL = "https://raw.githubusercontent.com/gamebackup/gamebackup.github.io/refs/heads/main/index.html";
		    const notificationBar = document.getElementById('update-notification');
		    let updateAvailable = false;

		    function getCurrentVersion() {
		        const meta = document.querySelector('meta[name="x3e-version"]');
		        return meta ? meta.content : null;
		    }

		    async function checkForUpdate() {
		        try {
		            let text;
		            const rangeRes = await fetch(RAW_URL + "?t=" + Date.now(), {
		                headers: { 'Range': 'bytes=0-1500' }
		            });
		            if (rangeRes.status === 206 || rangeRes.ok) {
		                text = await rangeRes.text();
		            } else {
		                const fullRes = await fetch(RAW_URL + "?t=" + Date.now());
		                text = await fullRes.text();
		            }
		            const match = text.match(/<meta\s+name="x3e-version"\s+content="([^"]+)"/i);
		            const remoteVersion = match ? match[1] : null;
		            const currentVersion = getCurrentVersion();
		            if (remoteVersion && currentVersion && remoteVersion !== currentVersion) {
		                updateAvailable = true;
		                notificationBar.classList.remove('hidden');
		            } else {
		                if (updateAvailable) {
		                    updateAvailable = false;
		                    notificationBar.classList.add('hidden');
		                }
		            }
		        } catch (err) {
		            console.warn("Update check failed:", err);
		        }
		    }

		    window.applyUpdate  = () => location.reload();
		    window.dismissUpdate = () => notificationBar.classList.add('hidden');

		    setInterval(checkForUpdate, CHECK_INTERVAL);
		    setTimeout(() => checkForUpdate(), 2000);
		})();
	


const CACHEABLE_BASE = 'https://gamebackup.github.io';
const MAX_SELECT     = 5;
const CACHE_WAIT_MS  = 12000; 
const CACHE_MAX_MS   = 25000;   

let selectedGames = [];
let cachingLock = false;
let cachedGamesList = JSON.parse(localStorage.getItem('x3e-cachedGames') || '[]');
let cacheQueue      = [];
let cacheIndex      = 0;
let cacheIframe     = null;
// Where each cached game's files actually live. A filtered game gets cached under
// a mirror, not its own URL, so bookkeeping cannot assume the gamebackup path.
let cachedBases = {};
try { cachedBases = JSON.parse(localStorage.getItem('x3e-cachedBases') || '{}'); } catch (e) { cachedBases = {}; }

/* Every prefix a cached game's files could live under: the origin it was actually
   served from (a mirror, when the real origin was filtered) and its own directory on
   the real origin. Always test both — a stale record must never hide a real file. */
function cachedPrefixesFor(url) {
  const i = url.lastIndexOf('/');
  const own = i > 0 ? url.slice(0, i + 1) : url + '/';
  const recorded = cachedBases[url];
  return recorded && recorded !== own ? [recorded, own] : [own];
}

const NON_CACHEABLE_GAMES = [
  'https://gamebackup.github.io/chord/',
  'https://gamebackup.github.io/standalone_games/hk/hollow knight.html',
  'https://wikispeedruns.com/',
  'https://www.gutenberg.org/',
  'https://gamebackup.github.io/standalone_games/slimerancher/',
  'https://docs.google.com/document/d/1jzSbG6A-Kh1sx0ze3pT1ijICN4DpRJps2ZfJXWb28-Q/edit?usp=sharing',
  'https://gamebackup.github.io/standalone_games/celeste/',
  'https://webosumania.com/',
  'https://gamebackup.github.io/standalone_games/pkrogue/'
];

function isGameCacheable(url) {
  if (typeof url !== 'string' || !url.startsWith(CACHEABLE_BASE)) return false;
  if (NON_CACHEABLE_GAMES.includes(url)) return false;
  return true;
}

cachedGamesList = cachedGamesList.filter(url => !NON_CACHEABLE_GAMES.includes(url));
Object.keys(cachedBases).forEach(u => { if (!cachedGamesList.includes(u)) delete cachedBases[u]; });
localStorage.setItem('x3e-cachedGames', JSON.stringify(cachedGamesList));
localStorage.setItem('x3e-cachedBases', JSON.stringify(cachedBases));

NON_CACHEABLE_GAMES.forEach(url => swPost({ type: 'CLEAR_GAME', prefix: url }));

function swPost(msg) {
  if (!navigator.serviceWorker) return;
  if (navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage(msg);
    return;
  }
  navigator.serviceWorker.ready.then(r => { if (r.active) r.active.postMessage(msg); }).catch(() => {});
}
function swReady() {
  return new Promise(resolve => {
    if (!navigator.serviceWorker) { resolve(false); return; }
    if (navigator.serviceWorker.controller) { resolve(true); return; }
    navigator.serviceWorker.ready.then(r => resolve(!!r.active)).catch(() => resolve(false));
  });
}

function getAllGameEntries() {
  const seen = new Set(), out = [];
  document.querySelectorAll('.button-grid button').forEach(btn => {
    const m = (btn.getAttribute('onclick') || '').match(/playGame\('([^']+)'\)/);
    if (!m) return;
    const url = m[1];
    if (seen.has(url)) return;
    seen.add(url);
    out.push({ name: btn.innerText.trim(), url, cacheable: isGameCacheable(url) });
  });
  return out;
}

function requestCachedUrls() {
  return new Promise(resolve => {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) { resolve([]); return; }
    const channel = new MessageChannel();
    channel.port1.onmessage = e => resolve(e.data && e.data.type === 'CACHED_URLS' ? e.data.urls : []);
    try {
      navigator.serviceWorker.controller.postMessage({ type: 'GET_CACHED_URLS' }, [channel.port2]);
    } catch(e) { resolve([]); }
    setTimeout(() => resolve([]), 3000);
  });
}

function openGamePicker() {
  if (cachingLock) return;
  pauseParticles();
  selectedGames = [];
  document.getElementById('game-picker-overlay').classList.add('open');
  document.getElementById('picker-view').style.display   = 'flex';
  document.getElementById('progress-view').style.display = 'none';
  document.getElementById('picker-search').value = '';
  buildPickerList('');
  updateCounter();
  requestCachedUrls().then(urls => {
    const before = cachedGamesList.join('\n');
    pruneCachedList(urls);
    if (cachedGamesList.join('\n') !== before) {
      buildPickerList(document.getElementById('picker-search').value);
    }
  });
}

function closeGamePicker() {
  if (cachingLock) return;
  resumeParticles();
  document.getElementById('game-picker-overlay').classList.remove('open');
  if (cacheIframe) { cacheIframe.remove(); cacheIframe = null; }
}

function closeGamePickerAndReset() {
  cachingLock = false;
  closeGamePicker();
  updateOfflineBadge();
  markCachedButtons();
}

function buildPickerList(filter) {
  const list = document.getElementById('picker-game-list');
  list.innerHTML = '';
  const f = filter.toLowerCase();
  getAllGameEntries()
    .filter(g => !f || g.name.toLowerCase().includes(f))
    .forEach(g => {
      const isSelected = selectedGames.some(s => s.url === g.url);
      const isCached   = cachedGamesList.includes(g.url);
      const div = document.createElement('div');
      div.className = 'picker-game-card'
        + (isSelected   ? ' selected'    : '')
        + (!g.cacheable ? ' uncacheable' : '')
        + (isCached     ? ' is-cached'   : '');

      if (g.cacheable) {
        div.onclick = () => toggleGame(g);
      }

      div.innerHTML = `
        <div class="pgc-check ${isSelected ? 'on' : ''}">${isSelected ? '✓' : ''}</div>
        <div class="pgc-info">
          <div class="pgc-name">${g.name}</div>
          ${isCached      ? '<div class="pgc-sub cached-tag">💾 Already cached</div>'              : ''}
          ${!g.cacheable  ? '<div class="pgc-sub external-tag">🔒 Cannot cache</div>'  : ''}
        </div>`;
      list.appendChild(div);
    });
}
const debouncedBuildPickerList = debounce((v) => buildPickerList(v), 150);

function toggleGame(g) {
  if (!g.cacheable) return;
  const idx = selectedGames.findIndex(s => s.url === g.url);
  if (idx > -1) { selectedGames.splice(idx, 1); }
  else {
    if (selectedGames.length >= MAX_SELECT) { flashCounter(); return; }
    selectedGames.push(g);
  }
  buildPickerList(document.getElementById('picker-search').value);
  updateCounter();
}

function updateCounter() {
  document.getElementById('selection-counter').textContent = `${selectedGames.length} / ${MAX_SELECT} selected`;
  document.getElementById('load-games-btn').disabled = selectedGames.length === 0;
}

function flashCounter() {
  const el = document.getElementById('selection-counter');
  el.classList.add('flash-red');
  setTimeout(() => el.classList.remove('flash-red'), 600);
}


async function startCaching() {
  if (!selectedGames.length) return;

  const ok = await swReady();
  if (!ok) {
    alert('Offline caching requires a Service Worker, which is blocked or unavailable in your browser. Try a different browser or check your network settings.');
    return;
  }

  swPost({ type: 'START_SESSION' });

  cacheQueue = [...selectedGames];
  cacheIndex = 0;

  document.getElementById('picker-view').style.display   = 'none';
  document.getElementById('progress-view').style.display = 'flex';
  cachingLock = true;

  const pl = document.getElementById('progress-game-list');
  pl.innerHTML = '';
  cacheQueue.forEach((g, i) => {
    const div = document.createElement('div');
    div.className = 'prog-item';
    div.id = `prog-item-${i}`;
    div.innerHTML = `<span class="prog-icon" id="prog-icon-${i}">⏳</span><span class="prog-name">${g.name}</span>`;
    pl.appendChild(div);
  });

  document.getElementById('prog-done-msg').style.display  = 'none';
  document.getElementById('prog-close-btn').style.display = 'none';
  document.getElementById('prog-bar-fill').style.width    = '0%';

  cacheNextGame();
}

async function cacheNextGame() {
  if (cacheIndex >= cacheQueue.length) { finishCaching(); return; }
  const g = cacheQueue[cacheIndex], n = cacheQueue.length;

  document.getElementById('prog-status').textContent = `Caching "${g.name}"… (${cacheIndex + 1} of ${n})`;
  document.getElementById('prog-bar-fill').style.width = `${(cacheIndex / n) * 100}%`;

  const icon = document.getElementById(`prog-icon-${cacheIndex}`);
  const item = document.getElementById(`prog-item-${cacheIndex}`);
  if (icon) icon.textContent = '🔄';
  if (item) item.classList.add('loading');

  const advance = () => { cacheIndex++; setTimeout(cacheNextGame, 800); };

  // Find a host that actually answers, using the same fallback playGame uses.
  // Without this a filtered origin hands us its block page, and we would happily
  // "cache" that instead of the game.
  const cands = x3eMirrorCandidates(g.url);
  const hit = cands ? await x3eResolveCandidates(cands) : null;
  if (!hit) {
    if (icon) icon.textContent = '⚠️';
    if (item) item.classList.remove('loading');
    advance();
    return;
  }

  if (cacheIframe) cacheIframe.remove();
  cacheIframe = document.createElement('iframe');
  Object.assign(cacheIframe.style, {
    position: 'fixed', top: '-9999px', left: '-9999px',
    width: '1px', height: '1px', opacity: '0', pointerEvents: 'none', border: 'none'
  });
  document.body.appendChild(cacheIframe);

  let done = false;
  const markDone = () => {
    if (done) return;
    done = true;
    if (icon) icon.textContent = '✅';
    if (item) { item.classList.remove('loading'); item.classList.add('done'); }
    if (!cachedGamesList.includes(g.url)) {
      cachedGamesList.push(g.url);
      localStorage.setItem('x3e-cachedGames', JSON.stringify(cachedGamesList));
    }
    // Remember where the files came from, so the offline check and the purge
    // look under the origin that actually served them.
    cachedBases[g.url] = hit.base;
    localStorage.setItem('x3e-cachedBases', JSON.stringify(cachedBases));
    advance();
  };

  cacheIframe.onload  = () => setTimeout(markDone, CACHE_WAIT_MS);
  cacheIframe.onerror = () => markDone();
  setTimeout(markDone, CACHE_MAX_MS);
  cacheIframe.src = hit.src;
}

function finishCaching() {
  if (cacheIframe) { cacheIframe.remove(); cacheIframe = null; }

  swPost({ type: 'STOP_SESSION' });

  document.getElementById('prog-bar-fill').style.width = '100%';
  const n = cacheQueue.length;
  document.getElementById('prog-status').textContent = `✅ ${n} game${n !== 1 ? 's' : ''} preloaded for offline play!`;
  const msg = document.getElementById('prog-done-msg');
  msg.textContent = `${n} game${n !== 1 ? 's' : ''} are now available offline. Enjoy playing even without internet!`;
  msg.style.display = 'block';
  document.getElementById('prog-close-btn').style.display = 'block';
  selectedGames = [];
  updateOfflineBadge();
  markCachedButtons();
}


function updateOfflineBadge() {
  const badge = document.getElementById('offline-badge');
  const count = document.getElementById('offline-badge-count');
  const purgeBtn = document.getElementById('purge-cache-btn');
  const n = cachedGamesList.length;
  badge.style.display = n > 0 ? 'inline-flex' : 'none';
  count.textContent = n;
  if (purgeBtn) purgeBtn.disabled = n === 0;
}

function purgeAllGameCaches() {
  if (cachedGamesList.length === 0) {
    alert('No cached games to unload.');
    return;
  }
  if (!confirm(`Unload all ${cachedGamesList.length} cached game(s)? This won't affect the main site.`)) return;

  const sendClear = (prefix) => new Promise(resolve => {
    if (!navigator.serviceWorker) { resolve(); return; }
    const target = navigator.serviceWorker.controller;
    if (!target) { resolve(); return; }
    const channel = new MessageChannel();
    channel.port1.onmessage = () => resolve();
    try {
      target.postMessage({ type: 'CLEAR_GAME', prefix }, [channel.port2]);
    } catch(e) { resolve(); return; }
    setTimeout(resolve, 2000);
  });

  // Clear wherever each game's files actually live, plus the real origin's copy
  // in case that is the origin that answered when the game was preloaded.
  const prefixes = new Set();
  cachedGamesList.forEach(url => cachedPrefixesFor(url).forEach(p => prefixes.add(p)));

  Promise.all([...prefixes].map(sendClear)).then(() => {
    cachedGamesList = [];
    cachedBases = {};
    localStorage.setItem('x3e-cachedGames', JSON.stringify([]));
    localStorage.setItem('x3e-cachedBases', JSON.stringify({}));
    updateOfflineBadge();
    markCachedButtons();
    alert('All cached game data has been removed.');
    location.reload();   
  });
}

function markCachedButtons() {
  document.querySelectorAll('.button-grid button').forEach(btn => {
    const m = (btn.getAttribute('onclick') || '').match(/playGame\('([^']+)'\)/);
    if (m && cachedGamesList.includes(m[1]) && !btn.querySelector('.cache-dot')) {
      const dot = document.createElement('span');
      dot.className = 'cache-dot';
      dot.textContent = ' 💾';
      dot.style.cssText = 'font-size:.72em; opacity:.75;';
      dot.title = 'Available offline';
      btn.appendChild(dot);
    }
  });
}

/* Drop games whose files are no longer in the cache, checking the prefix each
   game was actually cached under, then forget the bases of the games we dropped. */
function pruneCachedList(cachedUrls) {
  cachedGamesList = cachedGamesList.filter(url => {
    const prefixes = cachedPrefixesFor(url);
    return cachedUrls.some(cached => prefixes.some(p => cached.startsWith(p)));
  });
  const keep = {};
  cachedGamesList.forEach(u => { if (cachedBases[u]) keep[u] = cachedBases[u]; });
  cachedBases = keep;
  localStorage.setItem('x3e-cachedGames', JSON.stringify(cachedGamesList));
  localStorage.setItem('x3e-cachedBases', JSON.stringify(cachedBases));
  updateOfflineBadge();
  markCachedButtons();
}

function handleCachedUrlsResponse(urls) {
  pruneCachedList(urls);
}


document.addEventListener('DOMContentLoaded', () => {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js', { scope: '/' })
      .then(reg => {
        navigator.serviceWorker.ready.then(r => {
          if (r.active) r.active.postMessage({ type: 'GET_CACHED_URLS' });
        });
      })
      .catch(() => {});
    navigator.serviceWorker.addEventListener('message', e => {
      if (e.data?.type === 'CACHED_URLS') handleCachedUrlsResponse(e.data.urls);
    });
  }
  updateOfflineBadge();
  markCachedButtons();
  document.getElementById('game-picker-overlay')
    .addEventListener('click', e => { if (e.target.id === 'game-picker-overlay' && !cachingLock) closeGamePicker(); });
});
		(function() {
    renderRecentGames();

    // Count unique game URLs instead of assuming the recent list is always ten
    // entries. The recent list changes with what the visitor has played.
    const urls = new Set();
    document.querySelectorAll('.button-grid button').forEach(btn => {
        const m = (btn.getAttribute('onclick') || '').match(/playGame\('([^']+)'\)/);
        if (m) urls.add(m[1]);
    });
    const gameCount = urls.size;

    const countSpan = document.getElementById('game-count-number');
    const titleDiv  = document.querySelector('.glitch-title');

    if (countSpan) {
        countSpan.textContent = gameCount;
    }
    if (titleDiv) {
        titleDiv.setAttribute('data-text', 'x3e unblocked games: ' + gameCount);
    }
})();



        const COUNTDOWN_TARGET = new Date('2027-01-21T00:00:00').getTime();

        function updateCountdown() {
            const now = new Date().getTime();
            const distance = COUNTDOWN_TARGET - now;

            if (distance < 0) {
                document.getElementById('countdown-days').textContent = '00';
                document.getElementById('countdown-hours').textContent = '00';
                document.getElementById('countdown-minutes').textContent = '00';
                document.getElementById('countdown-seconds').textContent = '00';
                if (countdownInterval) clearInterval(countdownInterval);
                return false;
            }

            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            document.getElementById('countdown-days').textContent = String(days).padStart(2, '0');
            document.getElementById('countdown-hours').textContent = String(hours).padStart(2, '0');
            document.getElementById('countdown-minutes').textContent = String(minutes).padStart(2, '0');
            document.getElementById('countdown-seconds').textContent = String(seconds).padStart(2, '0');
            return true;
        }

        // Declared before the first tick: the first call runs before the interval
        // exists, and it is what decides whether a timer is needed at all.
        let countdownInterval = null;
        if (updateCountdown()) countdownInterval = setInterval(updateCountdown, 1000);
    


        (function() {
          var storage;
          try { storage = window.localStorage; } catch (e) { storage = null; }

          function store(key, value) {
            if (storage) { try { storage.setItem(key, value); } catch (e) {} }
          }
          function read(key) {
            if (!storage) return null;
            try { return storage.getItem(key); } catch (e) { return null; }
          }

          document.querySelectorAll('.section').forEach(function(section) {
            var grid = section.querySelector(':scope > .button-grid');
            var h2 = section.querySelector(':scope > h2');
            if (!grid || !h2) return;
            // The recents list is always expanded: no arrow, no collapsing.
            if (/^10\s+most\s+recent/i.test(h2.textContent.trim())) return;
            section.classList.add('collapsible');
            h2.setAttribute('tabindex', '0');
            h2.setAttribute('role', 'button');
            h2.setAttribute('aria-expanded', 'true');
            var key = 'x3e-collapsed-' + h2.textContent.trim();
            function setCollapsed(collapsed) {
              section.classList.toggle('collapsed', collapsed);
              h2.setAttribute('aria-expanded', String(!collapsed));
              store(key, collapsed ? '1' : '0');
            }
            function toggle() {
              setCollapsed(!section.classList.contains('collapsed'));
            }
            h2.addEventListener('click', toggle);
            h2.addEventListener('keydown', function(e) {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
            });
            if (read(key) === '1') setCollapsed(true);
          });
        })();
