// Concept A — "Spazi": the archive is split into spaces (Tutto / Solo mio / Famiglia / Società) chosen in the
// sidebar; inside each space the navigation is by task (Home, Da archiviare, Archivio, Scadenze, Aggiungi).
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { space: 'all', sel: new Set(), q: '', area: '', from: '', year: '', prop: '', queueIdx: 0, filed: 0, settings: 'persone', recent: [7, 216, 15] }

// ---------- helpers ----------
const spacesFor = (u = D.me) => [{ id: 'all', name: 'Tutto', icon: 'layers', color: '#3b3f46' }, ...D.spaces.filter((s) => (s.id === 'me' ? !u.shared : s.id === 'family' ? u.family : u.company))]
const inSpace = (d) => S.space === 'all' || d.vis === S.space
const docs = () => U.visible().filter(inSpace)
const inbox = () => docs().filter((d) => d.inbox)
const filedDocs = () => docs().filter((d) => !d.inbox)
const areasFor = (vis) => D.areas.filter((a) => (vis === 'company' ? a.space === 'company' : a.space === 'family'))
const spaceObj = () => spacesFor().find((s) => s.id === S.space) || spacesFor()[0]
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const fake = (w) => toast(`Demo — ${w}`)
const areaChip = (id) => {
	const a = U.area(id)
	return `<span class="chip"><span class="dot" style="background:${a.color}"></span>${a.name}</span>`
}
const propChip = (id) => {
	const p = U.prop(id)
	return p ? `<span class="chip">${I('building', 13)} ${p.short}</span>` : ''
}
const dueChip = (d) => {
	if (!d.due || d.paid !== false) return ''
	const n = U.daysTo(d.due)
	return `<span class="chip ${n <= 10 ? 'warn' : ''}">${n < 0 ? 'scaduta' : n === 0 ? 'oggi' : `tra ${n} giorni`}</span>`
}
const spaceTitle = () => (S.space === 'all' ? 'Tutti i documenti' : S.space === 'me' ? 'Solo miei' : S.space === 'family' ? 'Famiglia' : 'Società — Saffi Patrimoni s.s.')

// ---------- sidebar ----------
function side(route) {
	const n = inbox().length
	return `<div class="brand"><span class="brand-mark">${I('folder', 18)}</span><span>Archivio di famiglia</span></div>
  <div class="spaces" role="tablist" aria-label="Spazio" data-tour="spaces">${spacesFor()
		.map((s) => `<button role="tab" aria-selected="${S.space === s.id}" class="${S.space === s.id ? 'on' : ''}" style="--v:${s.color}" data-action="space" data-s="${s.id}">${I(s.icon, 17)}<span>${s.id === 'me' ? 'Solo mio' : s.name}</span><b>${U.visible().filter((d) => s.id === 'all' || d.vis === s.id).length}</b></button>`)
		.join('')}</div>
  <div class="navlist">
    ${[
			['home', 'home', 'Home'],
			['inbox', 'inbox', 'Da archiviare'],
			['archive', 'archive', 'Archivio'],
			['deadlines', 'calendar', 'Scadenze'],
			['add', 'plus', 'Aggiungi'],
		]
			.map(([k, ic, l]) => `<a href="#/${k}" data-nav="${k}" class="${route === k || (route === 'doc' && k === 'archive') || (route === 'trash' && k === 'archive') ? 'on' : ''}">${I(ic)}<span>${l}</span>${k === 'inbox' && n ? `<b class="count">${n}</b>` : ''}</a>`)
			.join('')}
  </div>
  <div class="side-spacer"></div>
  <a href="#/settings" data-nav="settings" class="${route === 'settings' ? 'on' : ''}">${I('gear')}<span>Impostazioni</span></a>
  <button class="me" data-action="menu" data-tour="account"><span class="avatar" style="background:${D.me.color}">${D.me.initials}</span><span><b>${D.me.name}</b><small>${D.me.kind}</small></span></button>`
}

// ---------- screens ----------
function home() {
	const n = inbox().length
	const deadlines = docs()
		.filter((d) => d.due && d.paid === false)
		.sort((a, b) => a.due.localeCompare(b.due))
	const sp = spaceObj()
	const company = S.space === 'company'
	const areaTiles = (vis) =>
		`<div class="tiles">${areasFor(vis)
			.map((a) => {
				const c = filedDocs().filter((d) => d.area === a.id).length
				return `<a class="tile" href="#/archive?area=${a.id}" style="--c:${a.color}">${I(a.icon, 22)}<b>${a.name}</b><small>${c} documenti</small></a>`
			})
			.join('')}</div>`
	return `
  <div class="page-head"><div><div class="eyebrow" style="color:${sp.color}">${I(sp.icon, 15)} ${sp.id === 'all' ? 'Tutto quello che puoi vedere' : sp.desc || ''}</div><h1>${spaceTitle()}</h1></div>
    <a class="btn" href="#/add">${I('plus', 18)} Aggiungi documenti</a></div>
  <div class="stack">
    ${
			n
				? `<div class="card hero" data-tour="hero"><div class="big-num">${n}</div><div><b>document${n === 1 ? 'o' : 'i'} nuov${n === 1 ? 'o' : 'i'} da archiviare</b>
      <p class="muted">Per ognuno: controlli i dati proposti e scegli chi può vederlo.</p></div><a class="btn primary big" href="#/inbox">Inizia ${I('chevron', 18)}</a></div>`
				: `<div class="card hero"><div>${I('check', 32)}</div><div><b>Tutto archiviato</b><p class="muted">Nessun documento in attesa in questo spazio.</p></div></div>`
		}
    ${
			S.space === 'all'
				? `<div class="spacecards">${spacesFor()
						.slice(1)
						.map((s) => {
							const ds = U.visible().filter((d) => d.vis === s.id)
							return `<button class="spacecard" style="--v:${s.color}" data-action="space" data-s="${s.id}">${I(s.icon, 26)}<b>${s.id === 'me' ? 'Solo mio' : s.name}</b><small>${s.desc}</small><span>${ds.filter((d) => !d.inbox).length} documenti · ${ds.filter((d) => d.inbox).length} da archiviare</span></button>`
						})
						.join('')}</div>`
				: ''
		}
    ${
			company
				? `<div class="grid2">
      <div class="card" data-tour="fiscal"><div class="card-head"><h2>Anno fiscale 2026</h2><button class="btn" data-action="bundle">${I('download', 16)} Fascicolo 2026</button></div>
        ${[
					['Modello Redditi SP 2026', true, 214],
					['F24 acconto IMU — Via Mazzini', true, 215],
					['Registrazione contratto di locazione', true, 217],
					['F24 saldo IMU — Via Mazzini (16 dic)', false, 202],
					['Rendiconto 2026 approvato dai soci', false, null],
				]
					.map(([t, ok, id]) => `<${id ? `a href="#/doc/${id}"` : 'div'} class="row"><span class="tick ${ok ? 'ok' : ''}">${I(ok ? 'check' : 'clock', 14)}</span><div class="row-title">${t}</div></${id ? 'a' : 'div'}>`)
					.join('')}
      </div>
      <div class="card"><h2>Immobili</h2>${D.properties
				.map((p) => {
					const c = filedDocs().filter((d) => d.prop === p.id).length
					return `<a class="row" href="#/archive?prop=${p.id}"><span class="propicon" style="--c:${p.color}">${I(p.icon, 20)}</span><div><div class="row-title">${p.name}</div><div class="row-sub">${p.desc}</div></div><div class="row-end muted">${c} doc.</div></a>`
				})
				.join('')}
        <button class="btn ghost" data-action="fake" data-w="aggiungerebbe un immobile (un'etichetta)">${I('plus', 16)} Aggiungi immobile o attività</button></div>
    </div>`
				: ''
		}
    <div class="grid2">
      <div class="card"><div class="card-head"><h2>Prossime scadenze</h2><a href="#/deadlines">Tutte</a></div>
        ${
					deadlines
						.slice(0, 5)
						.map((d) => `<a class="row" href="#/doc/${d.id}"><div><div class="row-title">${U.esc(d.title)}</div><div class="row-sub">${S.space === 'all' ? U.visBadge(d) + ' · ' : ''}entro il ${U.date(d.due)}</div></div><div class="row-end"><b>${U.money(d.amount)}</b><br>${dueChip(d)}</div></a>`)
						.join('') || '<p class="muted">Nessuna scadenza.</p>'
				}</div>
      <div class="card"><h2>Aperti di recente</h2>${
				S.recent
					.map(U.doc)
					.filter((d) => d && U.canSee(d) && inSpace(d))
					.map((d) => `<a class="row" href="#/doc/${d.id}"><div class="thumb">${U.paper(d)}</div><div><div class="row-title">${U.esc(d.title)}</div><div class="row-sub">${U.visBadge(d)}</div></div></a>`)
					.join('') || '<p class="muted">Ancora niente.</p>'
			}</div>
    </div>
    ${S.space === 'family' || S.space === 'me' ? `<div class="card"><h2>Categorie</h2>${areaTiles('family')}</div>` : ''}
    ${company ? `<div class="card"><h2>Categorie della società</h2>${areaTiles('company')}</div>` : ''}
  </div>`
}

const VIS_HELP = { me: 'Lo vedi solo tu', family: 'Tutti gli account di famiglia', company: 'Solo chi ha accesso alla società' }
function visPicker(cur, name = 'vis') {
	const opts = D.spaces.filter((s) => (s.id === 'me' ? !D.me.shared : s.id === 'family' ? D.me.family : D.me.company))
	return `<div class="vispick" role="radiogroup" aria-label="Chi lo vede">${opts.map((s) => `<label class="${cur === s.id ? 'on' : ''}" style="--v:${s.color}"><input type="radio" name="${name}" value="${s.id}" ${cur === s.id ? 'checked' : ''}>${I(s.icon, 20)}<b>${s.name}</b><small>${VIS_HELP[s.id]}</small></label>`).join('')}</div>`
}

function inboxView() {
	const q = inbox()
	const total = q.length + S.filed
	if (!q.length) return `<div class="page-head"><h1>Da archiviare</h1></div><div class="card done">${I('check', 56)}<h2>Tutto archiviato!</h2><p class="muted">I nuovi documenti arriveranno qui da scanner, email e caricamenti.</p><a class="btn primary" href="#/archive">Vai all'archivio</a></div>`
	S.queueIdx = Math.min(S.queueIdx, q.length - 1)
	const d = q[S.queueIdx]
	if (S.draftFor !== d.id) {
		S.draftFor = d.id
		S.draftVis = d.vis
	}
	const unsure = d.confidence === 'bassa'
	const sg = (label, low) => `<span class="sugg ${low ? 'low' : ''}">${I('sparkle', 13)} ${label}</span>`
	const areas = areasFor(S.draftVis)
	return `
  <div class="page-head"><div><h1>Da archiviare</h1><div class="muted">${q.length} da controllare in “${spaceObj().name}” · arrivato da: ${d.source}</div></div><div class="muted">${S.filed} di ${total} fatti</div></div>
  <div class="progress"><i style="width:${(S.filed / total) * 100}%"></i></div>
  <div class="review">
    <div class="card queue">${q.map((x, i) => `<button class="${i === S.queueIdx ? 'on' : ''}" data-action="pick" data-idx="${i}"><b>${U.esc(x.title)}</b><small>${U.visBadge(x)}</small></button>`).join('')}</div>
    <div class="preview-wrap">${U.paper(d, true)}</div>
    <form class="card form" data-form="file" data-tour="review-form">
      <div class="field"><label>Chi lo vede? ${sg(unsure ? 'non sono sicuro' : 'proposto', unsure)}</label>${visPicker(S.draftVis)}</div>
      ${unsure ? `<div class="warnbox">Ho proposto “Società” perché parla dell'immobile di Via Mazzini, ma è arrivato dallo scanner di casa: controlla.</div>` : ''}
      <div class="field"><label>Titolo ${sg('proposto')}</label><input name="title" value="${U.esc(d.title)}"></div>
      <div class="two"><div class="field"><label>Data</label><input type="date" name="date" value="${d.date}"></div>
        <div class="field"><label>Tipo</label><select name="type">${D.types.map((t) => `<option ${t === d.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div></div>
      <div class="field"><label>Da chi ${sg('riconosciuto')}</label><input name="from" value="${U.esc(d.from)}"></div>
      <div class="two"><div class="field"><label>Categoria</label><select name="area">${areas.map((a) => `<option value="${a.id}" ${a.id === d.area ? 'selected' : ''}>${a.name}</option>`).join('')}</select></div>
      ${S.draftVis === 'company' ? `<div class="field"><label>Immobile</label><select name="prop"><option value="">Nessuno</option>${D.properties.map((p) => `<option value="${p.id}" ${p.id === d.prop ? 'selected' : ''}>${p.short}</option>`).join('')}</select></div>` : '<div></div>'}</div>
      ${d.amount != null ? `<div class="two"><div class="field"><label>Importo</label><input value="${U.money(d.amount)}"></div><div class="field"><label>Scadenza</label><input type="date" value="${d.due || ''}"></div></div>` : ''}
      <div class="form-actions"><button class="btn primary big" type="submit" data-tour="confirm">${I('check', 18)} Conferma e avanti</button>
        <button class="btn ghost" type="button" data-action="skip">Salta</button><button class="btn ghost danger" type="button" data-action="del-inbox">${I('trash', 16)} Elimina</button></div>
    </form>
  </div>`
}

function filtered() {
	const q = S.q.toLowerCase()
	return filedDocs()
		.filter((d) => {
			if (S.area && d.area !== S.area) return false
			if (S.from && d.from !== S.from) return false
			if (S.year && !d.date.startsWith(S.year)) return false
			if (S.prop && d.prop !== S.prop) return false
			if (!q) return true
			const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name} ${d.prop ? U.prop(d.prop).name : ''}`.toLowerCase()
			return q.split(/\s+/).every((w) => hay.includes(w))
		})
		.sort((a, b) => b.date.localeCompare(a.date))
}
function archiveView() {
	const list = filtered()
	const all = filedDocs()
	const years = [...new Set(all.map((d) => d.date.slice(0, 4)))].sort().reverse()
	const areas = D.areas.filter((a) => all.some((d) => d.area === a.id))
	const froms = [...new Set(all.map((d) => d.from))].sort()
	const opt = (v, cur, l) => `<option value="${U.esc(v)}" ${v === cur ? 'selected' : ''}>${U.esc(l)}</option>`
	const showProp = S.space === 'company' || (S.space === 'all' && D.me.company)
	return `
  <div class="page-head"><div><div class="eyebrow" style="color:${spaceObj().color}">${I(spaceObj().icon, 15)} ${spaceObj().id === 'me' ? 'Solo mio' : spaceObj().name}</div><h1>Archivio</h1><div class="muted">${all.length} documenti</div></div>
    <div class="actions"><button class="btn ghost" data-action="saved">${I('star', 16)} Ricerche salvate</button><a class="btn ghost" href="#/trash">${I('trash', 16)} Cestino</a></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap"><label class="search">${I('search')}<input id="q" type="search" placeholder="Cerca in ${spaceObj().id === 'all' ? 'tutto' : spaceObj().name}…" value="${U.esc(S.q)}" aria-label="Cerca"></label></div>
  <div class="filters">
    <select data-filter="area" aria-label="Categoria">${opt('', S.area, 'Tutte le categorie')}${areas.map((a) => opt(a.id, S.area, a.name)).join('')}</select>
    ${showProp ? `<select data-filter="prop" aria-label="Immobile">${opt('', S.prop, 'Tutti gli immobili')}${D.properties.map((p) => opt(p.id, S.prop, p.short)).join('')}</select>` : ''}
    <select data-filter="from" aria-label="Da chi">${opt('', S.from, 'Chiunque')}${froms.map((c) => opt(c, S.from, c)).join('')}</select>
    <select data-filter="year" aria-label="Anno">${opt('', S.year, 'Qualsiasi anno')}${years.map((y) => opt(y, S.year, y)).join('')}</select>
    <button class="btn ghost" data-action="more-filters">${I('plus', 16)} Altri filtri</button>
    ${S.q || S.area || S.from || S.year || S.prop ? `<button class="btn ghost" data-action="clear">Azzera</button>` : ''}
    <span class="muted" style="margin-left:auto">${list.length} risultati</span>
  </div>
  ${
		!list.length
			? `<div class="card done"><h2>Nessun documento trovato</h2><p class="muted">Prova con meno parole, togli un filtro o guarda in “Tutto”.</p></div>`
			: `<div class="card" style="padding:4px 8px"><table class="table"><thead><tr><th style="width:32px"><input type="checkbox" data-action="selall" aria-label="Seleziona tutti"></th><th>Documento</th><th class="hide-sm">Chi lo vede</th><th class="hide-sm">Categoria</th><th>Data</th><th class="hide-sm" style="text-align:right">Importo</th></tr></thead><tbody>
  ${list
		.map(
			(d) => `<tr><td><input type="checkbox" data-action="sel" data-id="${d.id}" ${S.sel.has(d.id) ? 'checked' : ''} aria-label="Seleziona"></td>
    <td><a href="#/doc/${d.id}">${U.esc(d.title)}</a><div class="row-sub">${U.esc(d.from)}</div></td><td class="hide-sm">${U.visBadge(d)}</td>
    <td class="hide-sm">${areaChip(d.area)} ${propChip(d.prop)}</td><td style="white-space:nowrap">${U.date(d.date, 1)}</td><td class="hide-sm" style="text-align:right">${U.money(d.amount)}</td></tr>`
		)
		.join('')}</tbody></table></div>`
	}
  ${S.sel.size ? `<div class="selbar"><b>${S.sel.size} selezionati</b><button class="btn" data-action="bulk-vis">${I('eye', 16)} Chi lo vede</button><button class="btn" data-action="fake" data-w="cambierebbe la categoria">Categoria</button><button class="btn" data-action="fake" data-w="scaricherebbe uno ZIP">${I('download', 16)} Scarica</button><button class="btn" data-action="bulk-more">Altro…</button><button class="btn" data-action="unsel" style="margin-left:auto">${I('x', 16)}</button></div>` : ''}`
}

function deadlinesView() {
	const list = docs()
		.filter((d) => d.due && (d.paid === false || U.daysTo(d.due) > 0))
		.sort((a, b) => a.due.localeCompare(b.due))
	const by = {}
	list.forEach((d) => {
		const k = d.due.slice(0, 7)
		;(by[k] ||= []).push(d)
	})
	return `<div class="page-head"><div><div class="eyebrow" style="color:${spaceObj().color}">${I(spaceObj().icon, 15)} ${spaceObj().id === 'me' ? 'Solo mio' : spaceObj().name}</div><h1>Scadenze</h1><div class="muted">Pagamenti, rinnovi, garanzie e contratti</div></div><button class="btn" data-action="fake" data-w="esporterebbe le scadenze nel calendario (ICS)">${I('calendar', 16)} Aggiungi al calendario</button></div>
  <div class="stack">${
		Object.entries(by)
			.map(([m, ds]) => `<div class="card"><h2>${U.months[Number(m.slice(5)) - 1]} ${m.slice(0, 4)}</h2>${ds.map((d) => `<div class="row"><a href="#/doc/${d.id}" style="text-decoration:none;color:inherit"><div class="row-title">${U.esc(d.title)}</div><div class="row-sub">${U.visBadge(d)} · ${U.date(d.due)}${d.paid === false ? '' : d.type === 'Contratto' ? ' · fine contratto' : ' · rinnovo / fine garanzia'}</div></a><div class="row-end">${d.amount ? `<b>${U.money(d.amount)}</b> ` : ''}${d.paid === false ? `<button class="btn" data-action="paid" data-id="${d.id}">${I('check', 14)} Pagata</button>` : ''}</div></div>`).join('')}</div>`)
			.join('') || '<div class="card done"><h2>Nessuna scadenza</h2></div>'
	}</div>`
}

function detail(id) {
	const d = U.doc(id)
	if (!d || !U.canSee(d)) return `<div class="card done">${I('lock', 40)}<h2>Documento non disponibile</h2><p class="muted">Non esiste o non hai il permesso di vederlo con l'account ${D.me.name}.</p><a class="btn" href="#/archive">Archivio</a></div>`
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const similar = U.visible()
		.filter((x) => x.id !== d.id && !x.inbox && (x.from === d.from || (d.prop && x.prop === d.prop)))
		.slice(0, 4)
	return `
  <div class="page-head"><div><a href="#/archive" class="btn ghost" style="padding-left:0">${I('back', 16)} Archivio</a>
    <h1 data-tour="doc-title">${U.esc(d.title)}</h1><div class="pill-list">${areaChip(d.area)}${propChip(d.prop)}<span class="chip">${d.type}</span>${dueChip(d)}</div></div>
    <div class="actions"><button class="btn" data-action="fake" data-w="scaricherebbe il PDF">${I('download', 16)} Scarica</button><button class="btn" data-action="share">${I('share', 16)} Condividi</button><button class="btn" data-action="doc-more" aria-label="Altre azioni">${I('more', 16)}</button></div></div>
  <div class="detail">
    <div class="preview-wrap">${U.paper(d, true)}<p class="muted" style="text-align:center">Pagina 1 di ${d.pages}</p></div>
    <div class="stack">
      <div class="card visbox" style="--v:${U.space(d.vis).color}" data-tour="visbox"><div>${U.visBadge(d)}<div class="row-sub" style="margin-top:6px">${d.vis === 'me' ? "Nessun altro lo vede, nemmeno gli amministratori nell'app." : d.vis === 'family' ? "Lo vedono Marco, Giulia, Luca e l'account Casa." : "Lo vedono Marco, Giulia e l'account Società — contabilità."}</div></div>
        <button class="btn" data-action="change-vis" data-id="${d.id}">Cambia</button></div>
      <div class="card"><div class="card-head"><h2>Informazioni</h2><button class="btn ghost" data-action="fake" data-w="renderebbe i campi modificabili">${I('edit', 16)} Modifica</button></div>
        <dl class="facts"><dt>Da chi</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd>${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}${d.due ? `<dt>Scadenza</dt><dd>${U.date(d.due)} ${d.paid ? '<span class="chip ok">pagata</span>' : ''}</dd>` : ''}<dt>Aggiunto da</dt><dd>${d.owner}</dd>${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl>
        ${d.paid === false ? `<div class="form-actions"><button class="btn primary" data-action="paid" data-id="${d.id}">${I('check', 16)} Segna come pagata</button></div>` : ''}</div>
      <div class="card"><h2>Note</h2>${d.notes.map((n) => `<div class="note">${U.esc(n.text)}<div class="row-sub">${n.who}, ${U.date(n.when, 1)}</div></div>`).join('') || '<p class="muted">Nessuna nota.</p>'}
        <form data-form="note" data-id="${d.id}" style="display:flex;gap:8px"><input class="noteinput" name="t" placeholder="Aggiungi una nota…" aria-label="Nota"><button class="btn">Aggiungi</button></form></div>
      ${similar.length ? `<div class="card"><h2>${d.prop ? 'Stesso immobile o mittente' : 'Documenti simili'}</h2>${similar.map((x) => `<a class="row" href="#/doc/${x.id}"><div><div class="row-title">${U.esc(x.title)}</div><div class="row-sub">${U.date(x.date, 1)}</div></div></a>`).join('')}</div>` : ''}
      <div class="card"><details class="tech"><summary>Dettagli tecnici</summary><dl class="facts"><dt>Testo riconosciuto</dt><dd>${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pagine</dd><dt>Aggiunto</dt><dd>${U.date(d.added)}</dd><dt>Permessi</dt><dd>proprietario ${d.owner}${d.vis === 'me' ? '' : `; gruppo ${d.vis === 'family' ? 'Famiglia' : 'Società'} (vede e modifica)`}</dd><dt>Cronologia</dt><dd>Creato da ${d.owner}</dd><dt>Duplicati</dt><dd>Nessuno</dd></dl></details></div>
    </div>
  </div>`
}

function addView() {
	const def = S.space === 'all' ? 'family' : S.space
	return `<div class="page-head"><div><h1>Aggiungi documenti</h1><div class="muted">Finiranno in “Da archiviare” con i dati già proposti.</div></div></div>
  <div class="grid2"><label class="drop" id="drop" data-tour="drop">${I('upload', 48)}<h2>Trascina qui i file</h2><p class="muted">PDF, foto, documenti Word — anche più file insieme</p><span class="btn primary" data-action="upload">Scegli dal computer</span></label>
  <div class="card form"><div class="field"><label>Chi li vede, di partenza</label>${visPicker(def, 'addvis')}</div><p class="muted" style="margin:0">Potrai cambiarlo documento per documento mentre archivi.</p></div></div>
  <div id="uploads"></div>
  <div class="ways"><div class="card">${I('camera', 28)}<h3>Dal telefono</h3><p class="muted">Apri questa pagina sul telefono e scatta una foto.</p></div>
    <div class="card">${I('mail', 28)}<h3>Per email</h3><p class="muted"><b>famiglia@…</b> → Famiglia · <b>societa@…</b> → Società</p></div>
    <div class="card">${I('printer', 28)}<h3>Dallo scanner</h3><p class="muted">Cartella condivisa <b>Scansioni</b>: arrivano come Famiglia.</p></div></div>`
}
const trashView = () => `<div class="page-head"><div><a href="#/archive" class="btn ghost" style="padding-left:0">${I('back', 16)} Archivio</a><h1>Cestino</h1><div class="muted">Restano qui 30 giorni. Vedi solo quelli che potevi vedere.</div></div><button class="btn danger" data-action="fake" data-w="svuoterebbe il cestino">Svuota</button></div>
  <div class="card"><div class="row"><div><div class="row-title">Volantino supermercato</div><div class="row-sub">${U.visBadge({ vis: 'family' })} · eliminato da Giulia il 12 nov</div></div><div class="row-end"><button class="btn" data-action="fake" data-w="ripristinerebbe il documento">Ripristina</button></div></div></div>`

// ---------- settings ----------
const tog = (label, on, sub = '') => `<div class="row" style="border:0"><span>${label}${sub ? `<div class="row-sub">${sub}</div>` : ''}</span><span class="row-end"><button type="button" class="switch ${on ? 'on' : ''}" data-action="toggle" aria-label="${label}"></button></span></div>`
const SETTINGS = {
	persone: [
		'Persone e accessi',
		() => `
    <div class="levels">${D.spaces.map((s) => `<div class="level" style="--v:${s.color}">${I(s.icon, 22)}<b>${s.name}</b><small>${VIS_HELP[s.id]}</small></div>`).join('')}</div>
    <div class="card" data-tour="people"><div class="card-head"><h2>Account</h2><button class="btn primary" data-action="new-account">${I('plus', 16)} Crea account</button></div>
    <table class="table"><thead><tr><th>Account</th><th class="hide-sm">Tipo</th><th>Famiglia</th><th>Società</th><th></th></tr></thead><tbody>
    ${D.users
			.map(
				(u) => `<tr><td><div style="display:flex;gap:10px;align-items:center"><span class="avatar" style="background:${u.color}">${u.initials}</span><div><b>${u.name}</b>${u.note ? `<div class="row-sub">${u.note}</div>` : ''}</div></div></td><td class="hide-sm">${u.kind}${u.admin ? ' · amministratore' : ''}</td>
      <td><button class="switch ${u.family ? 'on' : ''}" data-action="acc" data-u="${u.id}" data-k="family" aria-label="Famiglia per ${u.name}"></button></td><td><button class="switch ${u.company ? 'on' : ''}" data-action="acc" data-u="${u.id}" data-k="company" aria-label="Società per ${u.name}"></button></td>
      <td><button class="btn ghost" data-action="fake" data-w="aprirebbe i dettagli di ${u.name}">${I('more', 16)}</button></td></tr>`
			)
			.join('')}</tbody></table>
    <p class="muted">Ogni familiare può avere un suo account, ma non è obbligatorio: chi non lo ha usa l'account condiviso <b>Casa</b>, che vede solo i documenti di Famiglia.</p></div>
    <div class="card" style="margin-top:20px"><h2>Sicurezza</h2>${tog('Nessun documento senza proprietario', true, 'In Paperless un documento senza proprietario è visibile a tutti: qui non succede mai.')}${tog('Verifica in due passaggi per chi ha accesso alla società', false)}</div>`,
	],
	categorie: [
		'Categorie e immobili',
		() => `<div class="grid2"><div class="card"><h2>${I('home', 18)} Famiglia</h2>${areasFor('family')
			.map((a) => `<div class="row"><span class="dot" style="background:${a.color}"></span><div class="row-title">${a.name}</div></div>`)
			.join('')}</div>
    <div class="card"><h2>${I('building', 18)} Società</h2>${areasFor('company')
			.map((a) => `<div class="row"><span class="dot" style="background:${a.color}"></span><div class="row-title">${a.name}</div></div>`)
			.join('')}<h3 style="margin-top:14px">Immobili e attività</h3>${D.properties.map((p) => `<div class="row"><div class="row-title">${p.name}</div></div>`).join('')}</div></div>
    <p class="muted">Anche: mittenti (${D.correspondents.length}), tipi di documento, campi (importo, IVA, scadenza), cartelle sul disco. I mittenti della società sono visibili solo a chi ha accesso alla società.</p>`,
	],
	automazioni: [
		'Automazioni',
		() => `<div class="card">${D.automations.map((a) => `<div class="row"><div><div class="row-title">${a.name}</div><div class="row-sub">Quando: ${a.when} → ${a.then}</div></div><div class="row-end"><button class="switch ${a.on ? 'on' : ''}" data-action="toggle" aria-label="Attiva"></button></div></div>`).join('')}
    <div class="form-actions"><button class="btn primary" data-action="fake" data-w="aprirebbe l'editor delle regole">${I('plus', 16)} Nuova regola</button></div></div>
    <div class="card" style="margin-top:20px"><h2>Caselle email</h2><div class="row"><div><div class="row-title">famiglia@…</div><div class="row-sub">Arrivano come Famiglia</div></div><div class="row-end"><span class="chip ok">attiva</span></div></div><div class="row"><div><div class="row-title">societa@…</div><div class="row-sub">Arrivano come Società</div></div><div class="row-end"><span class="chip ok">attiva</span></div></div></div>`,
	],
	aspetto: ['Aspetto', () => `<div class="card form"><div class="field"><label>Lingua</label><select><option>Italiano</option><option>English</option></select></div><div class="field"><label>Tema</label><select><option>Automatico</option><option>Chiaro</option><option>Scuro</option></select></div><div class="field"><label>Spazio all'apertura</label><select><option>Tutto</option><option>Famiglia</option><option>Società</option></select></div>${tog("Suggerimenti dell'intelligenza artificiale", true)}</div>`],
	avanzate: ['Avanzate', () => `<div class="warnbox">Queste impostazioni servono di rado.</div><div class="card"><a class="row" href="#/settings/stato"><div class="row-title">Stato del sistema, attività e log</div></a><a class="row" href="javascript:void 0" data-action="fake" data-w="aprirebbe OCR, codici a barre e AI"><div class="row-title">Lettura del testo (OCR), codici a barre, assistente AI</div></a><a class="row" href="javascript:void 0" data-action="fake" data-w="aprirebbe i link di condivisione"><div class="row-title">Link di condivisione attivi</div></a><a class="row" href="javascript:void 0" data-action="fake" data-w="aprirebbe i permessi avanzati"><div class="row-title">Permessi avanzati per persona e gruppo</div></a><a class="row" href="javascript:void 0" data-action="fake" data-w="aprirebbe l'amministrazione Django"><div class="row-title">Amministrazione tecnica (Django)</div></a></div>`],
	stato: ['Stato e log', () => `<div class="card"><div class="pill-list"><span class="chip ok">Database ok</span><span class="chip ok">Ricerca ok</span><span class="chip ok">Code ok</span></div></div><div class="card" style="margin-top:20px"><h2>Attività recenti</h2>${['Fattura commercialista — letta', 'F24 saldo IMU — letto', 'Controllo email societa@… — 2 allegati'].map((t) => `<div class="row"><div class="row-title">${t}</div><div class="row-end"><span class="chip ok">ok</span></div></div>`).join('')}</div>`],
}
function settingsView(sec) {
	S.settings = SETTINGS[sec] ? sec : 'persone'
	const link = (k) => `<a href="#/settings/${k}" class="${k === S.settings ? 'on' : ''}">${SETTINGS[k][0]}</a>`
	return `<div class="page-head"><h1>Impostazioni</h1></div><div class="settings"><nav class="subnav"><div class="sep">Persone</div>${link('persone')}<div class="sep">Organizzazione</div>${link('categorie')}${link('automazioni')}<div class="sep">Per me</div>${link('aspetto')}<div class="sep">Tecnico</div>${link('avanzate')}${link('stato')}</nav>
  <div><h2>${SETTINGS[S.settings][0]}</h2>${SETTINGS[S.settings][1]()}</div></div>`
}

// ---------- router ----------
function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const parts = (path || '/home').split('/').filter(Boolean)
	if (qs) {
		const p = new URLSearchParams(qs)
		S.q = ''
		S.area = p.get('area') || ''
		S.prop = p.get('prop') || ''
		S.from = S.year = ''
	}
	if (!spacesFor().some((s) => s.id === S.space)) S.space = 'all'
	const sp = spaceObj()
	document.documentElement.style.setProperty('--accent', sp.id === 'all' ? '' : sp.color)
	if (sp.id === 'all') document.documentElement.style.removeProperty('--accent')
	const views = { home, inbox: inboxView, archive: archiveView, deadlines: deadlinesView, doc: () => detail(parts[1]), add: addView, settings: () => settingsView(parts[1]), trash: trashView }
	const mob = ['settings', 'doc'].includes(parts[0])
		? ''
		: `<div class="mobile-spaces">${spacesFor()
				.map((s) => `<button class="${S.space === s.id ? 'on' : ''}" style="--v:${s.color}" data-action="space" data-s="${s.id}">${I(s.icon, 15)} ${s.id === 'me' ? 'Mio' : s.name}</button>`)
				.join('')}</div>`
	document.getElementById('view').innerHTML = mob + (views[parts[0]] || home)()
	document.getElementById('side').innerHTML = side(parts[0] || 'home')
	const q = document.getElementById('q')
	if (q)
		q.addEventListener('input', () => {
			S.q = q.value
			const pos = q.selectionStart
			render()
			const n = document.getElementById('q')
			n.focus()
			n.setSelectionRange(pos, pos)
		})
}
function simulateUpload() {
	const box = document.getElementById('uploads')
	if (!box) return
	box.innerHTML = `<div class="card" style="margin-top:16px"><div class="upl">${I('file', 24)}<div style="flex:1"><b>scansione_2026-11-16.pdf</b><div class="progress" style="margin:6px 0 0"><i id="up" style="width:5%"></i></div><div class="row-sub" id="up-t">Caricamento…</div></div></div></div>`
	let p = 5
	const t = setInterval(() => {
		p += 19
		const bar = document.getElementById('up')
		if (!bar) return clearInterval(t)
		bar.style.width = Math.min(p, 100) + '%'
		document.getElementById('up-t').textContent = p < 60 ? 'Caricamento…' : p < 100 ? 'Lettura del testo…' : ''
		if (p >= 100) {
			clearInterval(t)
			const vis = document.querySelector('input[name=addvis]:checked')?.value || 'family'
			if (!U.doc(106)) D.documents.push({ ...U.doc(25), id: 106, title: vis === 'company' ? 'Preventivo tetto casale — secondo fornitore' : 'Garanzia aspirapolvere Dyson', from: vis === 'company' ? 'Coperture Reno' : 'Dyson', type: vis === 'company' ? 'Preventivo' : 'Garanzia', area: vis === 'company' ? 'fornitori' : 'acquisti', vis, prop: vis === 'company' ? 'casale' : null, inbox: true, source: `Caricato da ${D.me.name}`, confidence: 'alta', owner: D.me.name, date: '2026-11-16', content: 'Documento caricato ora', notes: [] })
			document.getElementById('up-t').innerHTML = 'Fatto: è in <a href="#/inbox">Da archiviare</a>'
			document.getElementById('side').innerHTML = side('add')
		}
	}, 350)
}
const sheet = (html) => {
	const s = document.getElementById('sheet')
	s.innerHTML = `<div>${html}</div>`
	s.hidden = false
}
const closeSheet = () => {
	document.getElementById('sheet').hidden = true
}

document.addEventListener('click', (e) => {
	const t = e.target.closest('[data-action]')
	if (!t) {
		if (e.target.id === 'sheet') closeSheet()
		return
	}
	const a = t.dataset.action
	if (a === 'sel' || a === 'selall') {
		if (a === 'sel') {
			const id = Number(t.dataset.id)
			t.checked ? S.sel.add(id) : S.sel.delete(id)
		} else filtered().forEach((d) => (t.checked ? S.sel.add(d.id) : S.sel.delete(d.id)))
		return render()
	}
	e.preventDefault()
	switch (a) {
		case 'space':
			S.space = t.dataset.s
			S.sel.clear()
			S.area = S.prop = S.from = S.year = ''
			S.queueIdx = 0
			closeSheet()
			if (!/^#\/(home|archive|inbox|deadlines|add)?$/.test(location.hash.split('?')[0])) location.hash = '#/home'
			return render()
		case 'pick':
			S.queueIdx = Number(t.dataset.idx)
			return render()
		case 'skip':
			S.queueIdx = (S.queueIdx + 1) % inbox().length
			return render()
		case 'del-inbox': {
			const d = inbox()[S.queueIdx]
			D.documents.splice(D.documents.indexOf(d), 1)
			toast('Spostato nel cestino')
			return render()
		}
		case 'clear':
			S.q = S.area = S.from = S.year = S.prop = ''
			history.replaceState(null, '', '#/archive')
			return render()
		case 'unsel':
			S.sel.clear()
			return render()
		case 'bulk-vis':
			return sheet(`<h2>Chi vede i ${S.sel.size} documenti?</h2>${visPicker('', 'bulkvis')}<div class="form-actions"><button class="btn primary" data-action="apply-bulk-vis">Applica</button></div>`)
		case 'apply-bulk-vis': {
			const v = document.querySelector('input[name=bulkvis]:checked')?.value
			if (!v) return toast('Scegli una visibilità')
			S.sel.forEach((id) => {
				const d = U.doc(id)
				d.vis = v
				if (v === 'me') d.owner = D.me.name
			})
			S.sel.clear()
			closeSheet()
			toast(`Ora: ${U.space(v).name}`)
			return render()
		}
		case 'bulk-more':
			return sheet(`<h2>Altre azioni</h2>${['Unisci in un PDF', 'Ruota pagine', 'Rileggi il testo', 'Esegui una regola', 'Email', 'Link di condivisione', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'more-filters':
			return sheet(`<h2>Altri filtri</h2><p class="muted">Tipo di documento, etichette, importo, IVA, scadenza, pagata/da pagare, data di aggiunta, aggiunto da, tipo di file, numero d'archivio, duplicati, testo completo.</p><button class="btn primary" data-action="close">Ok</button>`)
		case 'saved':
			return sheet(
				`<h2>Ricerche salvate</h2>${[
					['Fatture da pagare della società', 'company'],
					['Tutto su Via Mazzini', 'company'],
					['Garanzie attive', 'family'],
				]
					.filter(([, s]) => s !== 'company' || D.me.company)
					.map(([n, s]) => `<button class="item" data-action="space" data-s="${s}">${I('search', 16)} ${n} <span class="row-sub" style="margin-left:auto">${U.space(s).name}</span></button>`)
					.join('')}`
			)
		case 'share':
			return sheet(`<h2>Condividi fuori dalla famiglia</h2><p class="muted">Un link che si apre senza account, per esempio per il commercialista. Scade da solo.</p><div class="field"><label>Valido per</label><select><option>7 giorni</option><option>30 giorni</option></select></div><div class="form-actions"><button class="btn primary" data-action="fake" data-w="copierebbe il link">Crea e copia link</button></div>`)
		case 'bundle':
			return sheet(`<h2>Fascicolo società 2026</h2><p class="muted">Tutti i documenti della società con data 2026, divisi per categoria, in un unico ZIP. Si può anche creare un link che scade, per il commercialista.</p><div class="form-actions"><button class="btn primary" data-action="fake" data-w="scaricherebbe lo ZIP del 2026">${I('download', 16)} Scarica ZIP</button><button class="btn" data-action="fake" data-w="creerebbe un link al fascicolo">${I('share', 16)} Link per il commercialista</button></div>`)
		case 'doc-more':
			return sheet(`<h2>Altre azioni</h2>${['Stampa', "Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni', "Chiedi all'assistente", 'Rileggi il testo', 'Esegui una regola', 'Permessi avanzati', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'change-vis': {
			const d = U.doc(t.dataset.id)
			return sheet(`<h2>Chi vede “${U.esc(d.title)}”?</h2>${visPicker(d.vis, 'docvis')}<div class="form-actions"><button class="btn primary" data-action="apply-vis" data-id="${d.id}">Salva</button><button class="btn ghost" data-action="fake" data-w="aprirebbe i permessi per singola persona">Permessi per persona…</button><button class="btn ghost" data-action="close">Annulla</button></div>`)
		}
		case 'apply-vis': {
			const d = U.doc(t.dataset.id)
			const v = document.querySelector('input[name=docvis]:checked').value
			d.vis = v
			if (v === 'me') d.owner = D.me.name
			if (v === 'company' && U.area(d.area).space !== 'company') d.area = 'fornitori'
			if (v !== 'company' && U.area(d.area).space === 'company') d.area = 'casa'
			closeSheet()
			toast(`Ora lo vede: ${U.space(v).name}`)
			return render()
		}
		case 'new-account':
			return sheet(
				`<h2>Crea account</h2><div class="vispick">${[
					['user', 'Personale', 'Per un familiare: i suoi documenti privati più quelli di famiglia'],
					['home', 'Condiviso di casa', 'Per chi non vuole un account suo: solo Famiglia'],
					['building', 'Aziendale', 'Solo i documenti della società'],
				]
					.map(([ic, n, s], i) => `<label class="${i === 0 ? 'on' : ''}" style="--v:#3b3f46"><input type="radio" name="acct" ${i === 0 ? 'checked' : ''}>${I(ic, 20)}<b>${n}</b><small>${s}</small></label>`)
					.join('')}</div><div class="field" style="margin-top:12px"><label>Nome</label><input placeholder="es. Sofia"></div><div class="form-actions"><button class="btn primary" data-action="fake" data-w="creerebbe l'account e un invito">Crea e invia invito</button></div>`
			)
		case 'acc': {
			const u = D.users.find((x) => x.id === t.dataset.u)
			u[t.dataset.k] = !u[t.dataset.k]
			toast(`${u.name}: ${t.dataset.k === 'company' ? 'società' : 'famiglia'} ${u[t.dataset.k] ? 'attivata' : 'disattivata'}`)
			return render()
		}
		case 'menu':
			return sheet(`<h2>${D.me.name}</h2><p class="muted">${D.me.kind} · vede: ${[D.me.shared ? '' : 'i suoi', D.me.family ? 'Famiglia' : '', D.me.company ? 'Società' : ''].filter(Boolean).join(', ')}</p><h3>Prova come un altro account (demo)</h3>${D.users.map((u) => `<button class="item" data-action="as" data-u="${u.id}"><span class="avatar" style="background:${u.color}">${u.initials}</span>${u.name}<span class="row-sub" style="margin-left:auto">${u.kind}</span>${u === D.me ? I('check', 16) : ''}</button>`).join('')}<hr><button class="item" data-action="fake" data-w="aprirebbe il profilo">${I('user', 16)} Il mio profilo</button><button class="item" data-action="fake" data-w="farebbe il logout">${I('back', 16)} Esci</button>`)
		case 'as':
			D.me = D.users.find((u) => u.id === t.dataset.u)
			S.space = 'all'
			S.sel.clear()
			closeSheet()
			toast(`Ora sei ${D.me.name}`)
			location.hash = '#/home'
			return render()
		case 'paid':
			U.doc(t.dataset.id).paid = true
			toast('Segnata come pagata')
			return render()
		case 'toggle':
			t.classList.toggle('on')
			return toast('Impostazione aggiornata (demo)')
		case 'upload':
			return simulateUpload()
		case 'close':
			return closeSheet()
		case 'fake':
			closeSheet()
			return fake(t.dataset.w)
	}
})
document.addEventListener('change', (e) => {
	const f = e.target.dataset.filter
	if (f) {
		S[f] = e.target.value
		return render()
	}
	if (e.target.name === 'vis') {
		S.draftVis = e.target.value
		return render()
	}
	if (e.target.type === 'radio') {
		e.target
			.closest('.vispick')
			?.querySelectorAll('label')
			.forEach((l) => l.classList.toggle('on', l.contains(e.target)))
	}
})
document.addEventListener('submit', (e) => {
	e.preventDefault()
	const f = e.target
	if (f.dataset.form === 'file') {
		const d = inbox()[S.queueIdx]
		const v = Object.fromEntries(new FormData(f))
		Object.assign(d, { title: v.title, from: v.from, area: v.area, type: v.type, date: v.date, vis: v.vis, prop: v.prop || null, inbox: false })
		if (v.vis === 'me') d.owner = D.me.name
		S.filed++
		toast(`Archiviato · lo vede: ${U.space(d.vis).name}`)
		render()
	}
	if (f.dataset.form === 'note') {
		const text = new FormData(f).get('t')
		if (text) {
			U.doc(f.dataset.id).notes.push({ who: D.me.name, when: D.today, text })
			render()
		}
	}
})
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') closeSheet()
})
addEventListener('hashchange', () => {
	scrollTo(0, 0)
	render()
})
render()
