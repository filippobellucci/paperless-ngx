// Concept B — "Patrimonio": organised by what the family owns and does. Map (home) → folder (a person, a family
// area, a company area or a property) → year → sheet (document). Visibility follows the folder by default.
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { group: 'year', within: '', sortIdx: 0, chosen: null, sorted: 0, recent: [216, 7, 214], tab: 'card' }

const tray = () => U.visible().filter((d) => d.inbox)
const filed = () => U.visible().filter((d) => !d.inbox)
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const fake = (w) => toast(`Demo — ${w}`)
// A folder is {kind: 'mine'|'area'|'prop', id}; its documents and its default visibility.
function folder(kind, id) {
	if (kind === 'mine') return { kind, id: 'mine', name: 'I miei documenti', icon: 'lock', color: U.space('me').color, desc: 'Privati: li vedi solo tu', vis: 'me', docs: filed().filter((d) => d.vis === 'me') }
	if (kind === 'prop') {
		const p = U.prop(id)
		return p && { kind, id, name: p.name, icon: p.icon, color: p.color, desc: p.desc, vis: 'company', docs: filed().filter((d) => d.prop === id) }
	}
	const a = U.area(id)
	return a && { kind, id, name: a.name, icon: a.icon, color: a.color, desc: a.desc, vis: a.space, docs: filed().filter((d) => d.area === id && d.vis !== 'me') }
}
const canFolder = (f) => (f.vis === 'me' ? !D.me.shared : f.vis === 'family' ? D.me.family : D.me.company)
const binderCard = (f, href) => `<a class="binder" href="${href}" style="--c:${f.color}">${I(f.icon, 26)}<span class="count">${f.docs.length}</span><h2>${f.name}</h2><p>${f.desc}</p>${f.docs[0] ? `<div class="last">Ultimo: ${U.esc([...f.docs].sort((x, y) => y.date.localeCompare(x.date))[0].title)}</div>` : ''}</a>`

function map() {
	const t = tray()
	const deadlines = U.visible()
		.filter((d) => d.due && d.paid === false)
		.sort((a, b) => a.due.localeCompare(b.due))
	const people = D.users.filter((u) => !u.shared && u.family)
	return `
  <h1>Buongiorno, ${D.me.name}</h1><div class="muted">Tutto quello che la famiglia possiede e fa, in un posto solo.</div>
  ${
		t.length
			? `<section class="tray" data-tour="tray"><div class="tray-head"><h2 style="margin:0">Nuovi da sistemare <span class="muted">(${t.length})</span></h2><a class="btn primary" href="#/sort">Sistemali ora ${I('chevron', 16)}</a></div>
    <div class="tray-row">${t.map((d, i) => `<a class="tray-item" href="#/sort/${i}">${U.paper(d)}<small><b>${U.esc(d.title)}</b></small>${U.visBadge(d, 'vis')}</a>`).join('')}</div></section>`
			: `<section class="tray"><h2 style="margin:0">Vassoio vuoto ${I('check', 20)}</h2><div class="muted">Ogni cosa è al suo posto.</div></section>`
	}
  ${
		!D.me.shared
			? `<section class="zone"><div class="zone-head" style="--v:${U.space('me').color}">${I('user', 20)}<h2>Persone</h2><span>${U.visBadge({ vis: 'me', owner: D.me.name })}</span></div>
    <div class="people">${people.map((u) => (u === D.me ? `<a class="person" href="#/f/mine/mine" style="--c:${u.color}"><span class="avatar big" style="background:${u.color}">${u.initials}</span><b>${u.name}</b><small>${filed().filter((d) => d.vis === 'me').length} documenti privati</small></a>` : `<div class="person locked" title="Privato"><span class="avatar big" style="background:${u.color}">${u.initials}</span><b>${u.name}</b><small>${I('lock', 12)} privati di ${u.name}</small></div>`)).join('')}</div></section>`
			: ''
	}
  ${
		D.me.family
			? `<section class="zone"><div class="zone-head" style="--v:${U.space('family').color}">${I('home', 20)}<h2>Casa e famiglia</h2><span>${U.visBadge({ vis: 'family' })}</span></div>
    <div class="binders">${D.areas
			.filter((a) => a.space === 'family')
			.map((a) => binderCard(folder('area', a.id), `#/f/area/${a.id}`))
			.join('')}</div></section>`
			: ''
	}
  ${
		D.me.company
			? `<section class="zone company" data-tour="company"><div class="zone-head" style="--v:${U.space('company').color}">${I('building', 20)}<h2>La società — Saffi Patrimoni s.s.</h2><span>${U.visBadge({ vis: 'company' })}</span></div>
    <div class="props">${D.properties
			.map((p) => {
				const f = folder('prop', p.id)
				return `<a class="prop" href="#/f/prop/${p.id}" style="--c:${p.color}"><div class="prop-art">${I(p.icon, 40)}</div><div><h2>${p.name}</h2><p>${p.desc}</p><small>${f.docs.length} documenti · ${f.docs.filter((d) => d.due && d.paid === false).length} da pagare</small></div></a>`
			})
			.join('')}
      <button class="prop new" data-action="new-prop">${I('plus', 26)}<span>Nuovo immobile o attività<br><small>es. l'agriturismo, quando partirà</small></span></button></div>
    <div class="binders">${D.areas
			.filter((a) => a.space === 'company')
			.map((a) => binderCard(folder('area', a.id), `#/f/area/${a.id}`))
			.join('')}</div></section>`
			: ''
	}
  <div class="lower">
    <div class="panel"><h2>Scadenze</h2>${deadlines.map((d) => `<a class="line" href="#/doc/${d.id}"><span class="tagdot" style="background:${U.space(d.vis).color}"></span><div><b>${U.esc(d.title)}</b><small>entro il ${U.date(d.due)}</small></div><span class="end">${U.money(d.amount)}</span></a>`).join('') || '<p class="muted">Nessuna.</p>'}</div>
    <div class="panel"><h2>Aperti di recente</h2>${
			S.recent
				.map(U.doc)
				.filter((d) => d && U.canSee(d))
				.map((d) => `<a class="line" href="#/doc/${d.id}"><span class="tagdot" style="background:${U.space(d.vis).color}"></span><div><b>${U.esc(d.title)}</b><small>${U.area(d.area).name}</small></div></a>`)
				.join('') || '<p class="muted">Ancora niente.</p>'
		}</div>
    <div class="panel"><h2>Altro</h2>${D.me.company ? `<button class="line" data-action="bundle">${I('download', 16)}<b>Fascicolo società 2026</b></button>` : ''}<a class="line" href="#/find?q=garanzia">${I('search', 16)}<b>Garanzie attive</b></a><a class="line" href="#/trash">${I('trash', 16)}<b>Cestino</b></a></div>
  </div>`
}

function folderView(kind, id) {
	const f = folder(kind, id)
	if (!f || !canFolder(f)) return `<div class="panel empty">${I('lock', 40)}<h1>Non disponibile</h1><p class="muted">Con l'account ${D.me.name} questa cartella non è visibile.</p><a class="btn" href="#/">Torna alla mappa</a></div>`
	const w = S.within.toLowerCase()
	const docs = f.docs.filter((d) => !w || `${d.title} ${d.from} ${d.content}`.toLowerCase().includes(w)).sort((x, y) => y.date.localeCompare(x.date))
	const groupsFor =
		kind === 'prop'
			? [
					['area', 'Per argomento'],
					['year', 'Per anno'],
					['from', 'Per mittente'],
				]
			: [
					['year', 'Per anno'],
					['from', 'Per mittente'],
					['type', 'Per tipo'],
				]
	if (!groupsFor.some(([k]) => k === S.group)) S.group = groupsFor[0][0]
	const key = (d) => (S.group === 'year' ? d.date.slice(0, 4) : S.group === 'from' ? d.from : S.group === 'area' ? U.area(d.area).name : d.type)
	const groups = {}
	docs.forEach((d) => (groups[key(d)] ||= []).push(d))
	const order = Object.keys(groups).sort((x, y) => (S.group === 'year' ? y.localeCompare(x) : x.localeCompare(y)))
	const p = kind === 'prop' ? U.prop(id) : null
	return `
  <section class="band" style="--c:${f.color};background:${f.color}">
    <div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} ${f.vis === 'company' ? 'La società' : f.vis === 'me' ? 'Persone' : 'Casa e famiglia'} ${I('chevron', 14)} ${f.name}</div>
    <h1>${I(f.icon, 30)} ${f.name}</h1><div>${f.desc} · ${f.docs.length} documenti · <span class="onband">${U.visBadge({ vis: f.vis, owner: D.me.name })}</span></div>
    <div class="band-tools"><input id="within" type="search" placeholder="Cerca qui dentro…" value="${U.esc(S.within)}" aria-label="Cerca nella cartella">
      ${groupsFor.map(([k, l]) => `<button class="btn ${S.group === k ? 'on' : ''}" data-action="group" data-g="${k}">${l}</button>`).join('')}
      <button class="btn" data-action="folder-menu" data-name="${U.esc(f.name)}" aria-label="Altro">${I('more', 16)}</button></div>
  </section>
  ${
		p
			? `<div class="factsrow" data-tour="propfacts">${(p.id === 'mazzini'
					? [
							['Indirizzo', 'Via Mazzini 22, Bologna'],
							['Acquistato', 'giugno 2021'],
							['Inquilina', 'Elena Conti, fino a feb 2030'],
							['Canone', '€ 950 al mese'],
							['Prossima tassa', 'saldo IMU, 16 dic'],
						]
					: [
							['Comune', 'Monteveglio (BO)'],
							['Stato', 'da ristrutturare'],
							['Progetto', 'agriturismo, 6 camere'],
							['Preventivo', '€ 184.000'],
						]
				)
					.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`)
					.join('')}</div>`
			: ''
	}
  ${!docs.length ? `<div class="panel empty"><h2>Nessun documento</h2><p class="muted">${w ? `Niente corrisponde a “${U.esc(S.within)}”.` : 'Questa cartella è vuota.'}</p></div>` : ''}
  ${order.map((g) => `<section class="year"><h2>${U.esc(g)}</h2><div class="sheets">${groups[g].map((d) => `<a class="sheetcard" href="#/doc/${d.id}">${U.paper(d)}<b>${U.esc(d.title)}</b><small>${U.date(d.date, 1)}${d.amount ? ' · ' + U.money(d.amount) : ''}</small></a>`).join('')}</div></section>`).join('')}`
}

function docView(id) {
	const d = U.doc(id)
	if (!d || !U.canSee(d)) return `<div class="panel empty">${I('lock', 40)}<h1>Non disponibile</h1><p class="muted">Non hai il permesso di vedere questo documento.</p><a class="btn" href="#/">Mappa</a></div>`
	const a = U.area(d.area),
		p = U.prop(d.prop)
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const home = d.vis === 'me' ? ['#/f/mine/mine', 'I miei documenti'] : p ? [`#/f/prop/${p.id}`, p.name] : [`#/f/area/${a.id}`, a.name]
	const tabs = {
		card: `<dl><dt>Da</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd><dt>Tipo</dt><dd>${d.type}</dd>${p ? `<dt>Immobile</dt><dd>${p.short}</dd>` : ''}
      ${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}${d.due ? `<dt>Scadenza</dt><dd>${U.date(d.due)}${d.paid === false ? ' — da pagare' : ''}</dd>` : ''}<dt>Aggiunto da</dt><dd>${d.owner}</dd>${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl>`,
		notes: `${d.notes.map((n) => `<p style="margin:0 0 10px;line-height:28px">“${U.esc(n.text)}” <span style="color:#7a6d60">— ${n.who}</span></p>`).join('') || '<p style="color:#7a6d60;line-height:28px;margin:0">Nessuna nota.</p>'}
      <form data-form="note" data-id="${d.id}" style="display:flex;gap:6px"><input name="t" aria-label="Nota" placeholder="Scrivi una nota…" class="noteinput"><button class="btn primary" style="padding:6px 12px">Aggiungi</button></form>`,
		more: `<dl><dt>Testo letto</dt><dd style="font-weight:400">${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pag.</dd><dt>Aggiunto</dt><dd>${U.date(d.added)}</dd><dt>Permessi</dt><dd style="font-weight:400">proprietario ${d.owner}${d.vis === 'me' ? '' : `, gruppo ${d.vis === 'family' ? 'Famiglia' : 'Società'}`}</dd><dt>Duplicati</dt><dd>nessuno</dd></dl>`,
	}
	return `
  <div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} <a href="${home[0]}">${home[1]}</a> ${I('chevron', 14)} ${d.date.slice(0, 4)}</div>
  <div class="doc">
    <div class="desk">${U.paper(d, true)}<p class="muted" style="text-align:center;margin-bottom:0">Pagina 1 di ${d.pages}</p></div>
    <aside class="indexcard" style="--c:${(p || a).color}" data-tour="indexcard">
      <div class="visline">${U.visBadge(d)}<button class="linkbtn" data-action="change-vis" data-id="${d.id}">cambia</button></div>
      <h2>${U.esc(d.title)}</h2>
      <div class="tabs">${[
				['card', 'Cartellino'],
				['notes', `Note${d.notes.length ? ' (' + d.notes.length + ')' : ''}`],
				['more', 'Altro'],
			]
				.map(([k, l]) => `<button class="${S.tab === k ? 'on' : ''}" data-action="tab" data-t="${k}">${l}</button>`)
				.join('')}</div>
      ${tabs[S.tab]}
      <div class="acts">${d.paid === false ? `<button class="btn" data-action="paid" data-id="${d.id}">${I('check', 15)} Pagata</button>` : ''}
        <button class="btn" data-action="fake" data-w="scaricherebbe il PDF">${I('download', 15)} Scarica</button><button class="btn" data-action="share">${I('share', 15)} Condividi</button>
        <button class="btn" data-action="move" data-id="${d.id}">${I('folder', 15)} Sposta</button><button class="btn" data-action="doc-more">${I('more', 15)}</button></div>
    </aside>
  </div>`
}

// Places a new document can go: a folder implies its default visibility.
function places(d) {
	const out = []
	if (!D.me.shared) out.push({ key: 'mine', label: 'I miei (privato)', icon: 'lock', color: U.space('me').color, vis: 'me', area: d.area })
	if (D.me.family) D.areas.filter((a) => a.space === 'family').forEach((a) => out.push({ key: `area:${a.id}`, label: a.name, icon: a.icon, color: a.color, vis: 'family', area: a.id }))
	if (D.me.company) {
		D.properties.forEach((p) => out.push({ key: `prop:${p.id}`, label: p.short, icon: p.icon, color: p.color, vis: 'company', prop: p.id, area: U.area(d.area).space === 'company' ? d.area : 'immobili' }))
		D.areas.filter((a) => a.space === 'company').forEach((a) => out.push({ key: `area:${a.id}`, label: a.name, icon: a.icon, color: a.color, vis: 'company', area: a.id }))
	}
	return out
}
const suggestedKey = (d) => (d.vis === 'me' ? 'mine' : d.prop ? `prop:${d.prop}` : `area:${d.area}`)
function sortView(idx) {
	const t = tray()
	if (!t.length) return `<div class="panel empty">${I('check', 48)}<h1>Vassoio vuoto</h1><p class="muted">${S.sorted ? `${S.sorted} documenti messi al loro posto.` : 'Niente da sistemare.'}</p><a class="btn primary" href="#/">Torna alla mappa</a></div>`
	S.sortIdx = Math.max(0, Math.min(Number(idx ?? S.sortIdx) || 0, t.length - 1))
	const d = t[S.sortIdx]
	const ps = places(d)
	if (S.chosenFor !== d.id) {
		S.chosen = suggestedKey(d)
		S.chosenFor = d.id
	}
	const ch = ps.find((x) => x.key === S.chosen) || ps[0]
	const group = (vis, title) => {
		const xs = ps.filter((x) => x.vis === vis)
		return xs.length ? `<h3 class="pickhead" style="--v:${U.space(vis).color}">${I(U.space(vis).icon, 15)} ${title}</h3><div class="pick">${xs.map((x) => `<button type="button" style="--c:${x.color}" class="${S.chosen === x.key ? 'on' : ''}" data-action="choose" data-k="${x.key}">${I(x.icon, 18)} ${x.label}${x.key === suggestedKey(d) ? '<span class="hint">consigliato</span>' : ''}</button>`).join('')}</div>` : ''
	}
	return `
  <div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} Nuovi da sistemare</div>
  <h1>Dove va?</h1>
  <div class="steps">${Array.from({ length: t.length + S.sorted }, (_, i) => `<i class="${i < S.sorted ? 'done' : ''}"></i>`).join('')}</div>
  <div class="sort">
    <div class="desk">${U.paper(d, true)}<p class="muted" style="text-align:center;margin-bottom:0">Arrivato da: ${d.source}</p></div>
    <form data-form="sort">
      <div data-tour="pick">${group('company', 'La società')}${group('family', 'Casa e famiglia')}${group('me', 'Solo per me')}</div>
      ${d.confidence === 'bassa' ? `<p class="warn">${I('info', 16)} Non sono sicuro: parla di Via Mazzini ma è arrivato dallo scanner di casa.</p>` : ''}
      <p class="visnote" style="--v:${U.space(ch.vis).color}">${I('eye', 16)} In <b>${ch.label}</b> lo vedrà: <b>${ch.vis === 'me' ? 'solo tu' : ch.vis === 'family' ? 'tutta la famiglia' : 'chi ha accesso alla società'}</b>.</p>
      <h2 style="margin-top:20px;font-size:18px">Il cartellino</h2>
      <div class="f"><label for="t">Titolo</label><input id="t" name="title" value="${U.esc(d.title)}"></div>
      <div class="pair"><div class="f"><label for="fr">Da</label><input id="fr" name="from" value="${U.esc(d.from)}"></div><div class="f"><label for="dt">Data</label><input id="dt" type="date" name="date" value="${d.date}"></div></div>
      ${d.amount != null ? `<div class="pair"><div class="f"><label>Importo</label><input value="${U.money(d.amount)}"></div><div class="f"><label>Scadenza</label><input type="date" value="${d.due || ''}"></div></div>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:8px"><button class="btn primary big" type="submit" data-tour="put">Metti in ${ch.label}</button><button class="btn ghost" type="button" data-action="later">Dopo</button><button class="btn ghost" type="button" data-action="bin">${I('trash', 16)} Butta</button></div>
    </form>
  </div>`
}

function findView(q) {
	q = (q || '').trim()
	const words = q.toLowerCase().split(/\s+/).filter(Boolean)
	const hits = filed().filter((d) => {
		const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name} ${d.prop ? U.prop(d.prop).name : ''} ${d.date.slice(0, 4)}`.toLowerCase()
		return words.every((w) => hay.includes(w))
	})
	const by = {}
	hits.forEach((d) => {
		const k = d.vis === 'me' ? 'f:mine:mine' : d.prop ? `f:prop:${d.prop}` : `f:area:${d.area}`
		;(by[k] ||= []).push(d)
	})
	return `<div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} Ricerca</div><h1>“${U.esc(q)}”</h1><div class="muted">${hits.length} documenti in ${Object.keys(by).length} cartelle</div>
  ${!hits.length ? `<div class="panel empty" style="margin-top:20px"><h2>Niente trovato</h2><p class="muted">Prova una parola sola, o sfoglia la mappa.</p></div>` : ''}
  ${Object.entries(by)
		.map(([k, ds]) => {
			const [, kind, id] = k.split(':')
			const f = folder(kind, id)
			return `<section style="margin-top:28px"><h2 style="display:flex;gap:8px;align-items:center"><span class="tagdot" style="background:${f.color};width:14px;height:14px"></span><a href="#/f/${kind}/${id}" style="text-decoration:none">${f.name}</a> ${U.visBadge({ vis: f.vis, owner: D.me.name })}</h2><div class="sheets">${ds.map((d) => `<a class="sheetcard" href="#/doc/${d.id}">${U.paper(d)}<b>${U.esc(d.title)}</b><small>${U.date(d.date, 1)}</small></a>`).join('')}</div></section>`
		})
		.join('')}`
}

function addView() {
	return `<div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} Aggiungi</div><h1>Aggiungi al vassoio</h1><p class="muted">Quello che aggiungi finisce in “Nuovi da sistemare”: lì scegli dove va, e quindi chi lo vede.</p>
  <label class="drop" id="drop">${I('upload', 44)}<h2>Trascina qui i file</h2><span class="btn primary" data-action="upload">Scegli i file</span><div id="upl" style="max-width:420px;margin:20px auto 0"></div></label>
  <div class="lower" style="margin-top:22px"><div class="panel">${I('camera', 24)}<h3>Foto dal telefono</h3><p class="muted">Inquadra il foglio: viene raddrizzato e letto.</p></div><div class="panel">${I('mail', 24)}<h3>Email</h3><p class="muted">famiglia@… e societa@…: ognuna porta nella sua parte della mappa.</p></div><div class="panel">${I('printer', 24)}<h3>Scanner</h3><p class="muted">Cartella condivisa “Scansioni”.</p></div></div>`
}

const CORNER = [
	['persone', 'users', 'Persone e accessi', 'Account personali, condiviso e aziendali'],
	['cartelle', 'folder', 'Cartelle e immobili', 'Aree, immobili, etichette, mittenti, campi'],
	['automazioni', 'bolt', 'Automazioni', 'Regole, caselle email'],
	['aspetto', 'sun', 'Aspetto', 'Lingua, tema, date'],
	['avanzate', 'gear', 'Avanzate', 'OCR, codici a barre, assistente AI'],
	['stato', 'pulse', 'Stato', 'Salute del sistema, attività, log'],
]
function cornerView(sec) {
	const tile = ([k, ic, t, s]) => `<a href="#/corner/${k}">${I(ic, 24)}<h3 style="margin-top:8px">${t}</h3><small>${s}</small></a>`
	if (!sec) return `<div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} Impostazioni</div><h1>Impostazioni</h1><p class="muted">Nella vita di tutti i giorni non serve venire qui.</p><div class="corner" data-tour="corner">${CORNER.map(tile).join('')}<a href="#/trash">${I('trash', 24)}<h3 style="margin-top:8px">Cestino</h3><small>Ultimi 30 giorni</small></a></div>`
	const c = CORNER.find((x) => x[0] === sec) || CORNER[0]
	const body = {
		persone: `<p class="muted">Tre livelli: <b>Solo mio</b> (lo vede chi l'ha aggiunto), <b>Famiglia</b> (tutti gli account di famiglia), <b>Società</b> (chi ha accesso alla società).</p>
      ${D.users.map((u) => `<div class="line"><span class="avatar" style="background:${u.color}">${u.initials}</span><div><b>${u.name}</b><small>${u.kind}${u.note ? ' · ' + u.note : ''}</small></div><span class="end acc">${u.family ? U.visBadge({ vis: 'family' }) : ''} ${u.company ? U.visBadge({ vis: 'company' }) : ''}</span><button class="btn" data-action="acc" data-u="${u.id}">Modifica</button></div>`).join('')}
      <p><button class="btn primary" data-action="new-account">${I('plus', 16)} Crea account</button></p>`,
		cartelle: `<h3>Immobili e attività</h3>${D.properties.map((p) => `<div class="line"><span class="tagdot" style="background:${p.color}"></span><div><b>${p.name}</b><small>${p.desc}</small></div></div>`).join('')}<h3 style="margin-top:16px">Aree</h3>${D.areas.map((a) => `<div class="line"><span class="tagdot" style="background:${a.color}"></span><div><b>${a.name}</b><small>${U.space(a.space).name}</small></div></div>`).join('')}<p class="muted">Un immobile è un'etichetta della società; un'area è un'etichetta principale.</p>`,
		automazioni: D.automations.map((a) => `<div class="line"><div><b>${a.name}</b><small>${a.when} → ${a.then}</small></div><span class="end"><button class="switch ${a.on ? 'on' : ''}" data-action="toggle" aria-label="Attiva"></button></span></div>`).join(''),
		aspetto: `<div class="f"><label>Lingua</label><select><option>Italiano</option><option>English</option></select></div><div class="f"><label>Tema</label><select><option>Come il sistema</option><option>Chiaro</option><option>Scuro</option></select></div>`,
		avanzate: `<p class="muted">Cambia queste opzioni solo se sai cosa fanno.</p><p><button class="btn" data-action="fake" data-w="aprirebbe OCR">Lettura testo</button> <button class="btn" data-action="fake" data-w="aprirebbe i permessi avanzati">Permessi avanzati</button> <button class="btn" data-action="fake" data-w="aprirebbe l'amministrazione Django">Amministrazione tecnica</button></p>`,
		stato: `<p>Database ✓ · Ricerca ✓ · Code ✓</p><p><button class="btn" data-action="fake" data-w="mostrerebbe i log">Mostra i log</button></p>`,
	}[c[0]]
	return `<div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} <a href="#/corner">Impostazioni</a> ${I('chevron', 14)} ${c[2]}</div><h1>${c[2]}</h1><div class="panel" style="margin-top:16px;max-width:820px" data-tour="corner-body">${body}</div>`
}
const trashView = () => `<div class="crumbs"><a href="#/">Mappa</a> ${I('chevron', 14)} Cestino</div><h1>Cestino</h1><div class="panel" style="margin-top:16px"><div class="line"><div><b>Volantino supermercato</b><small>Buttato da Giulia il 12 nov</small></div><span class="end"><button class="btn" data-action="fake" data-w="ripristinerebbe il documento">Rimetti a posto</button></span></div></div>`

function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const p = (path || '/').split('/').filter(Boolean)
	const params = new URLSearchParams(qs || '')
	const v = { f: () => folderView(p[1], p[2]), doc: () => docView(p[1]), sort: () => sortView(p[1]), find: () => findView(params.get('q')), add: addView, corner: () => cornerView(p[1]), trash: trashView }[p[0]] || map
	document.getElementById('view').innerHTML = v()
	const av = document.getElementById('me-avatar')
	av.textContent = D.me.initials
	av.style.background = D.me.color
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
			if (!U.doc(106)) D.documents.push({ ...U.doc(25), id: 106, title: 'Preventivo tetto casale — secondo fornitore', from: 'Coperture Reno', type: 'Preventivo', area: 'fornitori', vis: D.me.company ? 'company' : 'family', prop: D.me.company ? 'casale' : null, inbox: true, source: `Caricato da ${D.me.name}`, owner: D.me.name, date: '2026-11-16', content: 'Rifacimento copertura — € 61.500', amount: 61500, due: null, notes: [] })
			document.getElementById('bt').innerHTML = 'Fatto: è nel <a href="#/">vassoio</a>'
		}
	}, 350)
}
const sheet = (h) => {
	const s = document.getElementById('sheet')
	s.innerHTML = `<div>${h}</div>`
	s.hidden = false
}
const close = () => {
	document.getElementById('sheet').hidden = true
}
const visOptions = (cur, act, id) =>
	D.spaces
		.filter((s) => (s.id === 'me' ? !D.me.shared : s.id === 'family' ? D.me.family : D.me.company))
		.map((s) => `<button class="item" data-action="${act}" data-id="${id}" data-v="${s.id}">${U.visBadge({ vis: s.id, owner: D.me.name })}<span class="muted" style="margin-left:auto;font-size:13px">${s.desc}</span>${cur === s.id ? I('check', 16) : ''}</button>`)
		.join('')

document.addEventListener('click', (e) => {
	const t = e.target.closest('[data-action]')
	if (!t) {
		if (e.target.id === 'sheet') close()
		return
	}
	e.preventDefault()
	switch (t.dataset.action) {
		case 'group':
			S.group = t.dataset.g
			return render()
		case 'tab':
			S.tab = t.dataset.t
			return render()
		case 'choose':
			S.chosen = t.dataset.k
			return render()
		case 'later':
			S.sortIdx = (S.sortIdx + 1) % tray().length
			location.hash = `#/sort/${S.sortIdx}`
			return render()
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
		case 'change-vis':
			return sheet(`<h2>Chi lo vede?</h2>${visOptions(U.doc(t.dataset.id).vis, 'setvis', t.dataset.id)}<p class="muted" style="font-size:13px">Cambiando livello il documento cambia anche parte della mappa.</p><button class="btn" data-action="close">Annulla</button>`)
		case 'setvis': {
			const d = U.doc(t.dataset.id)
			d.vis = t.dataset.v
			if (d.vis === 'me') d.owner = D.me.name
			if (d.vis !== 'company') {
				d.prop = null
				if (U.area(d.area).space === 'company') d.area = 'casa'
			} else if (U.area(d.area).space !== 'company') d.area = 'fornitori'
			close()
			toast(`Ora lo vede: ${U.space(d.vis).name}`)
			return render()
		}
		case 'move': {
			const d = U.doc(t.dataset.id)
			return sheet(
				`<h2>Sposta in…</h2>${places(d)
					.map((x) => `<button class="item" data-action="moveto" data-id="${d.id}" data-k="${x.key}"><span class="tagdot" style="background:${x.color}"></span>${x.label}<span style="margin-left:auto">${U.visBadge({ vis: x.vis, owner: D.me.name })}</span></button>`)
					.join('')}`
			)
		}
		case 'moveto': {
			const d = U.doc(t.dataset.id)
			const x = places(d).find((y) => y.key === t.dataset.k)
			Object.assign(d, { vis: x.vis, area: x.area, prop: x.prop || null })
			if (x.vis === 'me') d.owner = D.me.name
			close()
			toast(`Spostato in ${x.label}`)
			return render()
		}
		case 'share':
			return sheet(`<h2>Condividi fuori dalla famiglia</h2><p class="muted">Un link che si apre senza account, per 7 giorni (per esempio per il commercialista).</p><button class="btn primary" data-action="fake" data-w="copierebbe il link">Copia link</button> <button class="btn" data-action="close">Annulla</button>`)
		case 'bundle':
			return sheet(`<h2>Fascicolo società 2026</h2><p class="muted">Tutti i documenti della società del 2026, divisi per immobile e argomento, in uno ZIP o in un link che scade.</p><button class="btn primary" data-action="fake" data-w="scaricherebbe lo ZIP">Scarica ZIP</button> <button class="btn" data-action="fake" data-w="creerebbe un link">Link</button>`)
		case 'doc-more':
			return sheet(`<h2>Altro</h2>${['Stampa', "Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni', "Chiedi all'assistente", 'Rileggi il testo', 'Esegui una regola', 'Permessi per persona', 'Butta nel cestino'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'folder-menu':
			return sheet(`<h2>${U.esc(t.dataset.name)}</h2>${['Seleziona più documenti', 'Scarica tutto (ZIP)', 'Rinomina', 'Cambia colore'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'new-prop':
			return sheet(`<h2>Nuovo immobile o attività</h2><div class="f"><label>Nome</label><input placeholder="es. Agriturismo Il Casale"></div><div class="f"><label>Tipo</label><select><option>Immobile</option><option>Attività (es. agriturismo)</option></select></div><p class="muted" style="font-size:13px">Sarà visibile solo a chi ha accesso alla società.</p><button class="btn primary" data-action="fake" data-w="creerebbe la cartella (un'etichetta della società)">Crea</button>`)
		case 'new-account':
			return sheet(
				`<h2>Crea account</h2>${[
					['user', 'Personale', 'I suoi documenti privati più quelli di famiglia'],
					['home', 'Condiviso di casa', 'Solo i documenti di famiglia'],
					['building', 'Aziendale', 'Solo i documenti della società'],
				]
					.map(([ic, n, s]) => `<button class="item" data-action="fake" data-w="creerebbe un account ${n.toLowerCase()}">${I(ic, 18)}<span><b>${n}</b><br><small class="muted">${s}</small></span></button>`)
					.join('')}`
			)
		case 'acc': {
			const u = D.users.find((x) => x.id === t.dataset.u)
			return sheet(`<h2>${u.name}</h2><p class="muted">${u.kind}</p><div class="line"><b>Vede i documenti di famiglia</b><span class="end"><button class="switch ${u.family ? 'on' : ''}" data-action="flip" data-u="${u.id}" data-k="family" aria-label="Famiglia"></button></span></div><div class="line"><b>Accesso alla società</b><span class="end"><button class="switch ${u.company ? 'on' : ''}" data-action="flip" data-u="${u.id}" data-k="company" aria-label="Società"></button></span></div><p><button class="btn" data-action="close">Fatto</button></p>`)
		}
		case 'flip': {
			const u = D.users.find((x) => x.id === t.dataset.u)
			u[t.dataset.k] = !u[t.dataset.k]
			t.classList.toggle('on')
			render()
			return
		}
		case 'menu':
			return sheet(`<h2>${D.me.name}</h2><p class="muted">${D.me.kind}</p><a class="item" href="#/corner" data-action="go">${I('gear', 18)} Impostazioni</a><a class="item" href="#/trash" data-action="go">${I('trash', 18)} Cestino</a><h3>Prova come un altro account (demo)</h3>${D.users.map((u) => `<button class="item" data-action="as" data-u="${u.id}"><span class="avatar" style="background:${u.color}">${u.initials}</span>${u.name}<span class="muted" style="margin-left:auto;font-size:13px">${u.kind}</span></button>`).join('')}<button class="item" data-action="fake" data-w="farebbe il logout">${I('back', 18)} Esci</button>`)
		case 'as':
			D.me = D.users.find((u) => u.id === t.dataset.u)
			close()
			toast(`Ora sei ${D.me.name}`)
			location.hash = '#/'
			return render()
		case 'go':
			close()
			location.hash = t.getAttribute('href').slice(1)
			return
		case 'toggle':
			t.classList.toggle('on')
			return toast('Aggiornato (demo)')
		case 'upload':
			return upload()
		case 'close':
			return close()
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
		const x = places(d).find((y) => y.key === S.chosen) || places(d)[0]
		Object.assign(d, { title: v.title, from: v.from, date: v.date, vis: x.vis, area: x.area, prop: x.prop || null, inbox: false })
		if (x.vis === 'me') d.owner = D.me.name
		S.sorted++
		S.chosenFor = null
		toast(`Messo in ${x.label}`)
		location.hash = '#/sort/0'
		return render()
	}
	if (f.dataset.form === 'note') {
		const t = new FormData(f).get('t')
		if (t) {
			U.doc(f.dataset.id).notes.push({ who: D.me.name, when: D.today, text: t })
			render()
		}
	}
})
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') close()
})
addEventListener('hashchange', () => {
	S.tab = 'card'
	scrollTo(0, 0)
	render()
})
render()
