// Concept B — "Schedario": organised by life area. Cabinet (home) → binder (area) → year → sheet (document).
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { group: 'year', within: '', sortIdx: 0, chosen: null, sorted: 0, recent: [7, 15, 4], tab: 'card' }

const tray = () => D.documents.filter((d) => d.inbox)
const filed = () => D.documents.filter((d) => !d.inbox)
const inArea = (id) => filed().filter((d) => d.area === id)
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const fake = (w) => toast(`Demo — ${w}`)
const cvar = (a) => `style="--c:${a.color}"`

function cabinet() {
	const t = tray()
	const deadlines = D.documents.filter((d) => d.due && d.paid === false).sort((a, b) => a.due.localeCompare(b.due))
	return `
  <h1>Buongiorno, Marco</h1><div class="muted">Lo schedario di casa: ${filed().length} documenti in ${D.areas.length} raccoglitori.</div>
  ${
		t.length
			? `<section class="tray" data-tour="tray"><div class="tray-head"><h2 style="margin:0">Nuovi da sistemare <span class="muted">(${t.length})</span></h2>
    <a class="btn primary" href="#/sort">Sistemali ora ${I('chevron', 16)}</a></div>
    <div class="tray-row">${t.map((d, i) => `<a class="tray-item" href="#/sort/${i}">${U.paper(d)}<small><b>${U.esc(d.title)}</b></small></a>`).join('')}</div></section>`
			: `<section class="tray"><h2 style="margin:0">Vassoio vuoto ${I('check', 20)}</h2><div class="muted">Tutto è nel suo raccoglitore.</div></section>`
	}
  <div class="binders" data-tour="binders">
    ${D.areas
			.map((a) => {
				const docs = inArea(a.id).sort((x, y) => y.date.localeCompare(x.date))
				return `
      <a class="binder" href="#/area/${a.id}" ${cvar(a)}>${I(a.icon, 26)}<span class="count">${docs.length}</span><h2>${a.name}</h2><p>${a.desc}</p>
      ${docs[0] ? `<div class="last">Ultimo: ${U.esc(docs[0].title)}</div>` : ''}</a>`
			})
			.join('')}
    <button class="binder new" data-action="new-area"><span>${I('plus', 26)}<br>Nuovo raccoglitore</span></button>
  </div>
  <div class="lower">
    <div class="panel"><h2>Scadenze</h2>${deadlines
			.map((d) => {
				const a = U.area(d.area)
				return `<a class="line" href="#/doc/${d.id}"><span class="tagdot" style="background:${a.color}"></span><div><b>${U.esc(d.title)}</b><small>entro il ${U.date(d.due)}</small></div><span class="end">${U.money(d.amount)}</span></a>`
			})
			.join('')}</div>
    <div class="panel"><h2>Aperti di recente</h2>${S.recent
			.map(U.doc)
			.map((d) => `<a class="line" href="#/doc/${d.id}"><span class="tagdot" style="background:${U.area(d.area).color}"></span><div><b>${U.esc(d.title)}</b><small>${U.area(d.area).name}</small></div></a>`)
			.join('')}</div>
    <div class="panel"><h2>Ricerche fissate</h2>${D.savedSearches.map((s) => `<a class="line" href="#/find?q=${encodeURIComponent(s.query)}">${I('search', 16)}<b>${s.name}</b></a>`).join('')}
      <a class="line" href="#/trash">${I('trash', 16)}<b>Cestino</b></a></div>
  </div>`
}

function binder(id) {
	const a = U.area(id)
	if (!a) return cabinet()
	const w = S.within.toLowerCase()
	const docs = inArea(id)
		.filter((d) => !w || `${d.title} ${d.from} ${d.content}`.toLowerCase().includes(w))
		.sort((x, y) => y.date.localeCompare(x.date))
	const key = (d) => (S.group === 'year' ? d.date.slice(0, 4) : S.group === 'from' ? d.from : d.type)
	const groups = {}
	docs.forEach((d) => (groups[key(d)] ||= []).push(d))
	const order = Object.keys(groups).sort((x, y) => (S.group === 'year' ? y.localeCompare(x) : x.localeCompare(y)))
	return `
  <section class="band" style="--c:${a.color};background:${a.color}">
    <div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} ${a.name}</div>
    <h1>${I(a.icon, 30)} ${a.name}</h1><div>${a.desc} · ${inArea(id).length} documenti</div>
    <div class="band-tools"><input id="within" type="search" placeholder="Cerca in ${a.name}…" value="${U.esc(S.within)}" aria-label="Cerca nel raccoglitore">
      ${[
				['year', 'Per anno'],
				['from', 'Per mittente'],
				['type', 'Per tipo'],
			]
				.map(([k, l]) => `<button class="btn ${S.group === k ? 'on' : ''}" data-action="group" data-g="${k}">${l}</button>`)
				.join('')}
      <button class="btn" data-action="area-menu" data-id="${a.id}">${I('more', 16)}</button></div>
  </section>
  ${!docs.length ? `<div class="panel empty"><h2>Nessun documento</h2><p class="muted">Niente corrisponde a “${U.esc(S.within)}” in questo raccoglitore.</p></div>` : ''}
  ${order
		.map(
			(g) =>
				`<section class="year"><h2>${U.esc(g)}</h2><div class="sheets">${groups[g]
					.map(
						(d) => `
    <a class="sheetcard" href="#/doc/${d.id}">${U.paper(d)}<b>${U.esc(d.title)}</b><small>${U.date(d.date, 1)}${d.amount ? ' · ' + U.money(d.amount) : ''}</small></a>`
					)
					.join('')}</div></section>`
		)
		.join('')}`
}

function docView(id) {
	const d = U.doc(id)
	if (!d) return '<h1>Documento non trovato</h1>'
	const a = U.area(d.area)
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const tabs = {
		card: `<dl><dt>Da</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd><dt>Tipo</dt><dd>${d.type}</dd>
      ${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}${d.due ? `<dt>Scadenza</dt><dd>${U.date(d.due)}${d.paid === false ? ' — da pagare' : ''}</dd>` : ''}
      <dt>Di</dt><dd>${d.owner}</dd>${d.tags.length ? `<dt>Etichette</dt><dd>${d.tags.map((t) => '#' + t).join(' ')}</dd>` : ''}${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl>`,
		notes: `${d.notes.map((n) => `<p style="margin:0 0 10px;line-height:28px">“${U.esc(n.text)}” <span style="color:#7a6d60">— ${n.who}</span></p>`).join('') || '<p style="color:#7a6d60;line-height:28px;margin:0">Nessuna nota sul cartellino.</p>'}
      <form data-form="note" data-id="${d.id}" style="display:flex;gap:6px"><input name="t" aria-label="Nota" placeholder="Scrivi una nota…" style="flex:1;font:inherit;padding:6px 10px;border:1px solid #e4dccd;border-radius:8px"><button class="btn primary" style="padding:6px 12px">Aggiungi</button></form>`,
		more: `<dl><dt>Testo letto</dt><dd style="font-weight:400">${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pag.</dd><dt>Aggiunto</dt><dd>${U.date(d.added)}</dd>
      <dt>Visibile a</dt><dd>Tutta la famiglia</dd><dt>Storia</dt><dd style="font-weight:400">Aggiunto da ${d.owner}; spostato in ${a.name}</dd><dt>Duplicati</dt><dd>nessuno</dd></dl>`,
	}
	return `
  <div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} <a href="#/area/${a.id}">${a.name}</a> ${I('chevron', 14)} ${d.date.slice(0, 4)}</div>
  <div class="doc">
    <div class="desk">${U.paper(d, true)}<p class="muted" style="text-align:center;margin-bottom:0">Pagina 1 di ${d.pages}</p></div>
    <aside class="indexcard" ${cvar(a)} data-tour="indexcard">
      <h2>${U.esc(d.title)}</h2>
      <div class="tabs">${[
				['card', 'Cartellino'],
				['notes', `Note${d.notes.length ? ' (' + d.notes.length + ')' : ''}`],
				['more', 'Altro'],
			]
				.map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-action="tab" data-t="${k}">${l}</button>`)
				.join('')}</div>
      ${tabs[S.tab]}
      <div class="acts">
        ${d.paid === false ? `<button class="btn" data-action="paid" data-id="${d.id}">${I('check', 15)} Pagata</button>` : ''}
        <button class="btn" data-action="fake" data-w="scaricherebbe il PDF">${I('download', 15)} Scarica</button>
        <button class="btn" data-action="fake" data-w="stamperebbe il documento">${I('printer', 15)} Stampa</button>
        <button class="btn" data-action="share">${I('share', 15)} Condividi</button>
        <button class="btn" data-action="move" data-id="${d.id}">${I('archive', 15)} Sposta</button>
        <button class="btn" data-action="doc-more">${I('more', 15)}</button>
      </div>
    </aside>
  </div>`
}

function sortView(idx) {
	const t = tray()
	if (!t.length) return `<div class="panel empty">${I('check', 48)}<h1>Vassoio vuoto</h1><p class="muted">Hai sistemato tutto. ${S.sorted ? `${S.sorted} documenti messi nei raccoglitori.` : ''}</p><a class="btn primary" href="#/">Torna allo schedario</a></div>`
	S.sortIdx = Math.max(0, Math.min(Number(idx ?? S.sortIdx) || 0, t.length - 1))
	const d = t[S.sortIdx]
	if (S.chosen == null || S.chosenFor !== d.id) {
		S.chosen = d.area
		S.chosenFor = d.id
	}
	const total = t.length + S.sorted
	return `
  <div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} Nuovi da sistemare</div>
  <h1>In quale raccoglitore va?</h1>
  <div class="steps">${Array.from({ length: total }, (_, i) => `<i class="${i < S.sorted ? 'done' : ''}"></i>`).join('')}</div>
  <div class="sort">
    <div class="desk">${U.paper(d, true)}<p class="muted" style="text-align:center;margin-bottom:0">Arrivato da: ${d.source}</p></div>
    <form data-form="sort">
      <div class="pick" data-tour="pick">${D.areas.map((a) => `<button type="button" ${cvar(a)} class="${S.chosen === a.id ? 'on' : ''}" data-action="choose" data-a="${a.id}">${I(a.icon, 20)} ${a.name}${a.id === d.area ? '<span class="hint">consigliato</span>' : ''}</button>`).join('')}</div>
      <h2 style="margin-top:24px;font-size:18px">Il cartellino</h2>
      <div class="f"><label for="t">Titolo</label><input id="t" name="title" value="${U.esc(d.title)}"></div>
      <div class="pair"><div class="f"><label for="fr">Da</label><input id="fr" name="from" value="${U.esc(d.from)}"></div>
      <div class="f"><label for="dt">Data</label><input id="dt" type="date" name="date" value="${d.date}"></div></div>
      ${d.amount != null ? `<div class="pair"><div class="f"><label>Importo</label><input value="${U.money(d.amount)}"></div><div class="f"><label>Scadenza</label><input type="date" value="${d.due || ''}"></div></div>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px">
        <button class="btn primary big" type="submit" data-tour="put">Metti in ${U.area(S.chosen).name}</button>
        <button class="btn ghost" type="button" data-action="later">Dopo</button>
        <button class="btn ghost" type="button" data-action="bin">${I('trash', 16)} Butta</button></div>
    </form>
  </div>`
}

function findView(q) {
	q = (q || '').trim()
	const words = q.toLowerCase().split(/\s+/).filter(Boolean)
	const hits = filed().filter((d) => {
		if (q === 'bollette non pagate') return d.type === 'Bolletta' || d.paid === false
		const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name} ${d.date.slice(0, 4)}`.toLowerCase()
		return words.every((w) => hay.includes(w))
	})
	const by = {}
	hits.forEach((d) => (by[d.area] ||= []).push(d))
	return `<div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} Ricerca</div>
  <h1>“${U.esc(q)}”</h1><div class="muted">${hits.length} documenti in ${Object.keys(by).length} raccoglitori · <button class="btn ghost" style="padding:0" data-action="pin">${I('star', 14)} Fissa questa ricerca</button></div>
  ${!hits.length ? `<div class="panel empty" style="margin-top:20px"><h2>Niente trovato</h2><p class="muted">Prova una parola sola, o sfoglia i raccoglitori.</p><a class="btn" href="#/">Schedario</a></div>` : ''}
  ${Object.entries(by)
		.map(([id, ds]) => {
			const a = U.area(id)
			return `<section style="margin-top:28px"><h2 style="display:flex;gap:8px;align-items:center"><span class="tagdot" style="background:${a.color};width:14px;height:14px"></span><a href="#/area/${id}" style="text-decoration:none">${a.name}</a></h2>
    <div class="sheets">${ds.map((d) => `<a class="sheetcard" href="#/doc/${d.id}">${U.paper(d)}<b>${U.esc(d.title)}</b><small>${U.date(d.date, 1)}</small></a>`).join('')}</div></section>`
		})
		.join('')}`
}

function addView() {
	return `<div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} Aggiungi</div><h1>Aggiungi al vassoio</h1>
  <p class="muted">Quello che aggiungi finisce in “Nuovi da sistemare”; poi scegli il raccoglitore.</p>
  <label class="drop" id="drop">${I('upload', 44)}<h2>Trascina qui i file</h2><span class="btn primary" data-action="upload">Scegli i file</span>
    <div id="upl" style="max-width:420px;margin:20px auto 0"></div></label>
  <div class="lower" style="margin-top:22px"><div class="panel">${I('camera', 24)}<h3>Foto dal telefono</h3><p class="muted">Inquadra il foglio: viene raddrizzato e letto.</p></div>
  <div class="panel">${I('mail', 24)}<h3>Email</h3><p class="muted">Inoltra a documenti@casa.local.</p></div>
  <div class="panel">${I('printer', 24)}<h3>Scanner</h3><p class="muted">Cartella condivisa “Scansioni”.</p></div></div>`
}

const CORNER = [
	['famiglia', 'users', 'Famiglia', 'Chi può vedere e modificare cosa'],
	['raccoglitori', 'archive', 'Raccoglitori ed etichette', 'Aree, etichette, mittenti, tipi, campi, cartelle su disco'],
	['automazioni', 'bolt', 'Automazioni', 'Regole, caselle email'],
	['aspetto', 'sun', 'Aspetto', 'Lingua, tema, date'],
	['avanzate', 'gear', 'Avanzate', 'Lettura testo (OCR), codici a barre, assistente AI'],
	['stato', 'pulse', 'Stato', 'Salute del sistema, attività, log'],
	['condivisioni', 'share', 'Link condivisi', 'Link pubblici attivi'],
]
function cornerView(sec) {
	const tile = ([k, ic, t, s]) => `<a href="#/corner/${k}">${I(ic, 24)}<h3 style="margin-top:8px">${t}</h3><small>${s}</small></a>`
	if (!sec)
		return `<div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} Retro</div><h1>Il retro dello schedario</h1>
    <p class="muted">Impostazioni e strumenti. Nella vita di tutti i giorni non serve venire qui.</p><div class="corner" data-tour="corner">${CORNER.map(tile).join('')}<a href="#/trash">${I('trash', 24)}<h3 style="margin-top:8px">Cestino</h3><small>Documenti eliminati negli ultimi 30 giorni</small></a></div>`
	const c = CORNER.find((x) => x[0] === sec) || CORNER[0]
	const body = {
		famiglia: D.users.map((u) => `<div class="line"><span class="avatar" style="background:${u.color}">${u.initials}</span><div><b>${u.name}</b><small>${u.role}</small></div><span class="end"><button class="btn" data-action="fake" data-w="aprirebbe i permessi">Permessi</button></span></div>`).join('') + `<p><button class="btn primary" data-action="fake" data-w="aggiungerebbe una persona">${I('plus', 16)} Aggiungi persona</button></p>`,
		raccoglitori: D.areas.map((a) => `<div class="line"><span class="tagdot" style="background:${a.color}"></span><div><b>${a.name}</b><small>${a.desc}</small></div><span class="end muted">${inArea(a.id).length}</span></div>`).join('') + `<p class="muted">Un raccoglitore è un'etichetta principale. Etichette, mittenti (${D.correspondents.length}), tipi di documento, campi (importo, scadenza) e cartelle sul disco sono qui sotto.</p><p><button class="btn" data-action="fake" data-w="aprirebbe etichette e mittenti">Etichette e mittenti</button> <button class="btn" data-action="fake" data-w="aprirebbe tipi e campi">Tipi e campi</button></p>`,
		automazioni: D.automations.map((a) => `<div class="line"><div><b>${a.name}</b><small>${a.when} → ${a.then}</small></div><span class="end"><button class="switch ${a.on ? 'on' : ''}" data-action="toggle" aria-label="Attiva"></button></span></div>`).join('') + `<p><button class="btn primary" data-action="fake" data-w="aprirebbe l'editor delle regole">${I('plus', 16)} Nuova regola</button> <button class="btn" data-action="fake" data-w="aprirebbe le caselle email">Caselle email</button></p>`,
		aspetto: `<div class="f"><label>Lingua</label><select><option>Italiano</option><option>English</option></select></div><div class="f"><label>Tema</label><select><option>Come il sistema</option><option>Chiaro</option><option>Scuro</option></select></div><div class="f"><label>Date</label><select><option>16 novembre 2026</option><option>16/11/2026</option></select></div>`,
		avanzate: `<p class="muted">Cambia queste opzioni solo se sai cosa fanno.</p><div class="f"><label>Lingue del testo</label><input value="ita+eng"></div><div class="f"><label>Rilettura</label><select><option>Salta pagine con testo</option><option>Sempre</option></select></div><p><button class="btn" data-action="fake" data-w="aprirebbe codici a barre">Codici a barre</button> <button class="btn" data-action="fake" data-w="aprirebbe le opzioni AI">Assistente AI</button> <button class="btn" data-action="fake" data-w="aprirebbe l'amministrazione Django">Amministrazione tecnica</button></p>`,
		stato: `<p>Database ✓ · Ricerca ✓ · Code ✓ · Versione 2.20</p><div class="line"><div><b>Bolletta luce letta</b><small>14 nov, 08:12</small></div></div><div class="line"><div><b>Email controllata (1 allegato)</b><small>14 nov, 08:10</small></div></div><p><button class="btn" data-action="fake" data-w="mostrerebbe i log">Mostra i log</button></p>`,
		condivisioni: `<div class="line"><div><b>Polizza RC auto Panda</b><small>Scade il 30 nov · aperto 2 volte</small></div><span class="end"><button class="btn" data-action="fake" data-w="revocherebbe il link">Revoca</button></span></div>`,
	}[c[0]]
	return `<div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} <a href="#/corner">Retro</a> ${I('chevron', 14)} ${c[2]}</div><h1>${c[2]}</h1><div class="panel" style="margin-top:16px;max-width:760px">${body}</div>`
}
const trashView = () => `<div class="crumbs"><a href="#/">Schedario</a> ${I('chevron', 14)} Cestino</div><h1>Cestino</h1><div class="panel" style="margin-top:16px"><div class="line"><div><b>Volantino supermercato</b><small>Buttato da Giulia il 12 nov</small></div><span class="end"><button class="btn" data-action="fake" data-w="ripristinerebbe il documento">Rimetti a posto</button></span></div></div>`

function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const p = (path || '/').split('/').filter(Boolean)
	const params = new URLSearchParams(qs || '')
	const v = { area: () => binder(p[1]), doc: () => docView(p[1]), sort: () => sortView(p[1]), find: () => findView(params.get('q')), add: addView, corner: () => cornerView(p[1]), trash: trashView }[p[0]] || cabinet
	document.getElementById('view').innerHTML = v()
	document.querySelectorAll('[data-i]').forEach((el) => {
		if (!el.firstChild) el.innerHTML = I(el.dataset.i, 18)
	})
	const w = document.getElementById('within')
	if (w)
		w.addEventListener('input', () => {
			S.within = w.value
			const pos = w.selectionStart
			render()
			const n = document.getElementById('within')
			n.focus()
			n.setSelectionRange(pos, pos)
		})
	if (p[0] !== 'find') document.getElementById('findq').value = ''
}
function upload() {
	const box = document.getElementById('upl')
	if (!box) return
	box.innerHTML = `<b>scansione_2026-11-16.pdf</b><div class="bar"><i id="b"></i></div><small id="bt" class="muted">Caricamento…</small>`
	let n = 0
	const t = setInterval(() => {
		n += 20
		const b = document.getElementById('b')
		if (!b) return clearInterval(t)
		b.style.width = Math.min(n, 100) + '%'
		document.getElementById('bt').textContent = n < 60 ? 'Caricamento…' : n < 100 ? 'Lettura del testo…' : ''
		if (n >= 100) {
			clearInterval(t)
			if (!U.doc(106)) D.documents.push({ ...U.doc(26), id: 106, title: 'Garanzia aspirapolvere Dyson', from: 'Dyson', type: 'Garanzia', area: 'acquisti', inbox: true, source: 'Caricato da Marco', date: '2026-11-16', content: 'Dyson V15 — garanzia 2 anni', amount: 599, due: '2028-11-16', pages: 1, notes: [], tags: ['garanzia'] })
			document.getElementById('bt').innerHTML = 'Fatto: è nel <a href="#/">vassoio</a>'
		}
	}, 350)
}

document.addEventListener('click', (e) => {
	const t = e.target.closest('[data-action]')
	if (!t) return
	e.preventDefault()
	const sheet = (h) => {
		const s = document.getElementById('sheet')
		s.innerHTML = `<div>${h}</div>`
		s.hidden = false
	}
	const close = () => {
		document.getElementById('sheet').hidden = true
	}
	switch (t.dataset.action) {
		case 'group':
			S.group = t.dataset.g
			return render()
		case 'tab':
			S.tab = t.dataset.t
			return render()
		case 'choose':
			S.chosen = t.dataset.a
			return render()
		case 'later':
			location.hash = `#/sort/${(S.sortIdx + 1) % tray().length}`
			return
		case 'bin': {
			const d = tray()[S.sortIdx]
			D.documents.splice(D.documents.indexOf(d), 1)
			toast('Buttato nel cestino')
			return render()
		}
		case 'paid':
			U.doc(t.dataset.id).paid = true
			toast('Segnata come pagata')
			return render()
		case 'move':
			return sheet(`<h2>Sposta in…</h2>${D.areas.map((a) => `<button class="item" data-action="moveto" data-id="${t.dataset.id}" data-a="${a.id}"><span class="tagdot" style="background:${a.color}"></span>${a.name}</button>`).join('')}`)
		case 'moveto':
			U.doc(t.dataset.id).area = t.dataset.a
			close()
			toast(`Spostato in ${U.area(t.dataset.a).name}`)
			return render()
		case 'share':
			return sheet(`<h2>Condividi</h2><p class="muted">Un link che si apre senza account, per 7 giorni.</p><button class="btn primary" data-action="fake" data-w="copierebbe il link">Copia link</button> <button class="btn" data-action="fake" data-w="invierebbe per email">${I('mail', 15)} Email</button>`)
		case 'doc-more':
			return sheet(`<h2>Altro</h2>${["Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni', "Chiedi all'assistente", 'Rileggi il testo', 'Esegui una regola', 'Permessi', 'Butta nel cestino'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'area-menu':
			return sheet(`<h2>${U.area(t.dataset.id).name}</h2>${['Seleziona più documenti', 'Rinomina raccoglitore', 'Cambia colore', 'Scarica tutto (ZIP)', 'Condividi raccoglitore'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'new-area':
			return sheet(`<h2>Nuovo raccoglitore</h2><div class="f"><label>Nome</label><input placeholder="es. Animali, Viaggi"></div><button class="btn primary" data-action="fake" data-w="creerebbe il raccoglitore (un'etichetta)">Crea</button>`)
		case 'menu':
			return sheet(`<h2>Marco</h2><a class="item" href="#/corner" data-action="go">${I('gear', 18)} Retro dello schedario (impostazioni)</a><a class="item" href="#/trash" data-action="go">${I('trash', 18)} Cestino</a><button class="item" data-action="fake" data-w="aprirebbe la guida">${I('info', 18)} Guida</button><button class="item" data-action="fake" data-w="farebbe il logout">${I('back', 18)} Esci</button>`)
		case 'go':
			close()
			location.hash = t.getAttribute('href').slice(1)
			return
		case 'pin':
			return fake('fisserebbe la ricerca nello schedario')
		case 'toggle':
			t.classList.toggle('on')
			return toast('Aggiornato (demo)')
		case 'upload':
			return upload()
		case 'fake':
			close()
			return fake(t.dataset.w)
	}
})
document.addEventListener('submit', (e) => {
	e.preventDefault()
	const f = e.target
	if (f.id === 'find') {
		const q = document.getElementById('findq').value.trim()
		if (q) location.hash = `#/find?q=${encodeURIComponent(q)}`
		return
	}
	if (f.dataset.form === 'sort') {
		const d = tray()[S.sortIdx]
		const v = Object.fromEntries(new FormData(f))
		Object.assign(d, { title: v.title, from: v.from, date: v.date, area: S.chosen, inbox: false })
		S.sorted++
		S.chosen = null
		toast(`Messo in ${U.area(d.area).name}`)
		location.hash = '#/sort/0'
		return render()
	}
	if (f.dataset.form === 'note') {
		const t = new FormData(f).get('t')
		if (t) {
			U.doc(f.dataset.id).notes.push({ who: 'Marco', when: D.today, text: t })
			render()
		}
	}
})
document.getElementById('sheet').addEventListener('click', (e) => {
	if (e.target.id === 'sheet') e.currentTarget.hidden = true
})
addEventListener('hashchange', () => {
	S.tab = 'card'
	scrollTo(0, 0)
	render()
})
render()
