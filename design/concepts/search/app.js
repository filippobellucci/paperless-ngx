// Concept C — "Trova": one search box is the whole navigation. Documents open as an overlay; settings and
// actions are reachable by typing too ("cestino", "impostazioni", "aggiungi").
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { q: '', mode: 'find', facet: {}, sel: new Set(), sortIdx: 0, sorted: 0, recent: [7, 15, 25, 4] }

const pending = () => D.documents.filter((d) => d.inbox)
const filed = () => D.documents.filter((d) => !d.inbox)
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const fake = (w) => toast(`Demo — ${w}`)
const COMMANDS = [
	{ k: 'impostazioni preferenze tema lingua', label: 'Impostazioni', icon: 'gear', href: '#/settings' },
	{ k: 'famiglia utenti permessi persone', label: 'Famiglia e permessi', icon: 'users', href: '#/settings?s=famiglia' },
	{ k: 'automazioni regole email workflow', label: 'Automazioni', icon: 'bolt', href: '#/settings?s=automazioni' },
	{ k: 'cestino eliminati', label: 'Cestino', icon: 'trash', href: '#/settings?s=cestino' },
	{ k: 'aggiungi carica scansiona upload', label: 'Aggiungi documenti', icon: 'plus', action: 'add' },
	{ k: 'sistema nuovi da sistemare inbox', label: 'Sistema i nuovi documenti', icon: 'inbox', href: '#/sort' },
	{ k: 'stato log attività sistema', label: 'Stato del sistema', icon: 'pulse', href: '#/settings?s=stato' },
]

function search(q) {
	const words = q.toLowerCase().split(/\s+/).filter(Boolean)
	return filed()
		.map((d) => {
			const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name} ${d.date.slice(0, 4)}`.toLowerCase()
			const score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0) + (d.title.toLowerCase().includes(w) ? 1 : 0), 0)
			return { d, ok: words.every((w) => hay.includes(w) || (w === 'bollette' && d.type === 'Bolletta')), score }
		})
		.filter((x) => x.ok)
		.sort((a, b) => b.score - a.score || b.d.date.localeCompare(a.d.date))
		.map((x) => x.d)
}
const hl = (text, q) => {
	let s = U.esc(text)
	q.split(/\s+/)
		.filter((w) => w.length > 1)
		.forEach((w) => {
			s = s.replace(new RegExp(`(${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig'), '<mark>$1</mark>')
		})
	return s
}

function startBelow() {
	const p = pending()
	const deadlines = D.documents
		.filter((d) => d.due && d.paid === false)
		.sort((a, b) => a.due.localeCompare(b.due))
		.slice(0, 4)
	return `
  <div class="hints">${['bollette 2026', 'garanzia', 'Panda', '730', 'referto', 'mutuo'].map((h) => `<button class="chip" data-action="hint" data-q="${h}">${I('search', 14)} ${h}</button>`).join('')}</div>
  <div class="start">
    ${p.length ? `<a class="tile hot" href="#/sort" data-tour="pending"><div class="num">${p.length}</div><b>nuovi da sistemare</b><div class="muted">Un minuto: controlli e confermi ${I('chevron', 14)}</div></a>` : `<div class="tile"><div class="num">${I('check', 48)}</div><b>Niente da sistemare</b></div>`}
    <div class="tile"><h2>Da pagare</h2>${deadlines.map((d) => `<a class="mini" href="#/d/${d.id}"><span>${U.esc(d.title)}</span><span>${U.money(d.amount)}</span></a>`).join('')}</div>
  </div>
  <h2 style="margin-top:36px">Recenti</h2>
  <div class="recent">${S.recent
		.map(U.doc)
		.filter(Boolean)
		.map((d) => `<a href="#/d/${d.id}">${U.paper(d)}${U.esc(d.title)}</a>`)
		.join('')}</div>
  <h2 style="margin-top:36px">Ricerche salvate</h2>
  <div class="hints" style="margin:0">${D.savedSearches.map((s) => `<button class="chip" data-action="hint" data-q="${s.name === 'Bollette da pagare' ? 'bollette' : s.name === 'Garanzie attive' ? 'garanzia' : 'detraibile'}">${I('star', 14)} ${s.name}</button>`).join('')}</div>`
}

function resultsBelow() {
	const q = S.q.trim()
	const cmds = COMMANDS.filter((c) => q.length > 2 && c.k.split(' ').some((k) => k.startsWith(q.toLowerCase())))
	if (S.mode === 'ask') return askBelow(q)
	let list = search(q)
	const facets = { area: {}, year: {}, from: {} }
	list.forEach((d) => {
		facets.area[d.area] = (facets.area[d.area] || 0) + 1
		facets.year[d.date.slice(0, 4)] = (facets.year[d.date.slice(0, 4)] || 0) + 1
		facets.from[d.from] = (facets.from[d.from] || 0) + 1
	})
	list = list.filter((d) => (!S.facet.area || d.area === S.facet.area) && (!S.facet.year || d.date.startsWith(S.facet.year)) && (!S.facet.from || d.from === S.facet.from))
	const fchip = (k, v, label, n) => `<button class="chip ${S.facet[k] === v ? 'on' : ''}" data-action="facet" data-k="${k}" data-v="${U.esc(v)}">${label} <span class="muted">${n}</span></button>`
	return `
  ${cmds.map((c) => `<a class="cmd" ${c.href ? `href="${c.href}"` : `href="#" data-action="${c.action}"`}>${I(c.icon)} ${c.label}<small>vai</small></a>`).join('')}
  <div class="facets" data-tour="facets">
    ${
			Object.keys(facets.area).length > 1 || S.facet.area
				? `<span class="lbl">Area</span>${Object.entries(facets.area)
						.map(([k, n]) => fchip('area', k, `<span class="dot" style="background:${U.area(k).color}"></span>${U.area(k).name}`, n))
						.join('')}`
				: ''
		}
    ${
			Object.keys(facets.year).length > 1 || S.facet.year
				? `<span class="lbl">Anno</span>${Object.entries(facets.year)
						.sort()
						.reverse()
						.map(([k, n]) => fchip('year', k, k, n))
						.join('')}`
				: ''
		}
    <button class="chip" data-action="adv">${I('plus', 14)} Filtri</button>
  </div>
  <div class="res-head"><span class="count">${list.length === 1 ? '1 documento' : list.length + ' documenti'}</span><span><button class="chip" data-action="save-search">${I('star', 14)} Salva ricerca</button> <button class="chip" data-action="ask-this">${I('sparkle', 14)} Chiedi su questi</button></span></div>
  ${!list.length ? `<div class="empty"><b>Nessun documento per “${U.esc(q)}”.</b><p class="muted">Prova un'altra parola, o chiedi: <button class="chip" data-action="mode" data-m="ask">${I('sparkle', 14)} Chiedi</button></p></div>` : ''}
  <div>${list
		.map(
			(d) => `<a class="result" href="#/d/${d.id}"><input type="checkbox" data-action="sel" data-id="${d.id}" ${S.sel.has(d.id) ? 'checked' : ''} aria-label="Seleziona">${U.paper(d)}
    <div><div class="t">${hl(d.title, q)}</div><div class="s"><span style="color:${U.area(d.area).color}">●</span> ${U.area(d.area).name} · ${U.esc(d.from)}</div>
    <div class="snip muted">${hl(d.content.slice(0, 110), q)}</div></div>
    <div class="end">${U.money(d.amount)}<small>${U.date(d.date, 1)}</small></div></a>`
		)
		.join('')}</div>
  ${S.sel.size ? `<div class="selbar"><b>${S.sel.size} selezionati</b><button class="chip" data-action="fake" data-w="scaricherebbe uno ZIP">Scarica</button><button class="chip" data-action="fake" data-w="cambierebbe l'area">Area</button><button class="chip" data-action="bulk-more">Altro…</button><button class="chip" data-action="unsel" style="margin-left:auto">${I('x', 14)}</button></div>` : ''}`
}

function askBelow(q) {
	if (!q) return `<div class="answer muted">Fai una domanda sui tuoi documenti, per esempio: <div class="src">${['Quanto abbiamo speso di luce nel 2026?', "Quando scade l'assicurazione della Panda?", 'Quali garanzie scadono presto?'].map((x) => `<button class="chip" data-action="hint" data-q="${x}">${x}</button>`).join('')}</div></div>`
	const l = q.toLowerCase()
	let text, src
	if (l.includes('luce')) {
		src = D.documents.filter((d) => d.tags.includes('luce'))
		text = `Nel 2026 le bollette della luce (Enel Energia) arrivate finora sommano <b>${U.money(src.reduce((s, d) => s + d.amount, 0))}</b> su ${src.length} bollette; l'ultima, da ${U.money(87.4)}, è ancora da pagare entro il 2 dicembre.`
	} else if (l.includes('assicura') || l.includes('panda')) {
		src = [U.doc(7)]
		text = `La polizza RC auto della Panda (UnipolSai) scade il <b>1 marzo 2027</b>. Giulia ha lasciato una nota: chiedere un preventivo anche ad Allianz prima del rinnovo.`
	} else if (l.includes('garanzi')) {
		src = D.documents.filter((d) => d.tags.includes('garanzia'))
		text = `Ci sono ${src.length} documenti di garanzia. Quella del <b>frigorifero Samsung</b> scade il 20 dicembre 2026, tra ${U.daysTo('2026-12-20')} giorni.`
	} else {
		src = search(q.split(' ').slice(-1)[0]).slice(0, 3)
		text = src.length ? `Ho trovato ${src.length} documenti che potrebbero rispondere. Il più recente è “${U.esc(src[0].title)}”.` : 'Non ho trovato documenti su questo.'
	}
	return `<div class="answer" data-tour="answer">${I('sparkle', 18)} ${text}<div class="src">${src.map((d) => `<a class="chip" href="#/d/${d.id}">${I('file', 14)} ${U.esc(d.title)}</a>`).join('')}</div>
    <p class="muted" style="font-size:13px;margin:12px 0 0">Risposta di prova: nel prodotto viene dall'assistente AI (se attivato) e cita sempre i documenti.</p></div>`
}

function home() {
	return `<h1 data-tour="hello">${S.mode === 'ask' ? 'Chiedi ai tuoi documenti.' : 'Cosa cerchi, Marco?'}</h1>
  <div class="boxwrap"><form class="box" id="box" role="search">${I(S.mode === 'ask' ? 'sparkle' : 'search', 24)}
    <input id="q" autocomplete="off" placeholder="${S.mode === 'ask' ? 'Scrivi una domanda…' : 'bolletta, garanzia, Panda, 730…'}" value="${U.esc(S.q)}" aria-label="Cerca">
    <div class="modes"><button type="button" class="${S.mode === 'find' ? 'on' : ''}" data-action="mode" data-m="find">Cerca</button><button type="button" class="${S.mode === 'ask' ? 'on' : ''}" data-action="mode" data-m="ask">${I('sparkle', 14)} Chiedi</button></div></form></div>
  <div id="below">${S.q || S.mode === 'ask' ? resultsBelow() : startBelow()}</div>`
}

function sortView() {
	const p = pending()
	if (!p.length) return `<div class="empty">${I('check', 56)}<h1>Tutto sistemato.</h1><p class="muted">${S.sorted} documenti archiviati. Torneranno qui quando ne arrivano altri.</p><a class="btn dark big" href="#/">Torna alla ricerca</a></div>`
	S.sortIdx = Math.min(S.sortIdx, p.length - 1)
	const d = p[S.sortIdx]
	const a = U.area(d.area)
	const w = (field, label, unsure) => `<button class="${unsure ? 'unsure' : ''}" data-action="edit" data-f="${field}" data-id="${d.id}">${U.esc(label)}</button>`
	return `<a href="#/" class="chip" style="margin-bottom:18px">${I('back', 14)} Ricerca</a>
  <h1>Da sistemare <span class="count">${S.sortIdx + 1} di ${p.length}</span></h1>
  <div class="stack">${p.length > 1 ? '<div class="ghostcard"></div>' : ''}
    <div class="card" data-tour="card"><div class="thumb">${U.paper(d)}</div>
    <div><p class="sentence">È ${/^[AEIOU]/.test(d.type) ? "un'" : 'una '}${w('type', d.type)} di ${w('from', d.from)} del ${w('date', U.date(d.date))}${d.amount != null ? `, ${w('amount', U.money(d.amount))}` : ''}${d.due && d.paid === false ? ` da pagare entro il ${w('due', U.date(d.due))}` : ''}. La metto in ${w('area', a.name, d.confidence === 'bassa')}${d.owner !== 'Marco' ? `, è di ${w('owner', d.owner)}` : ''}.</p>
      <p class="muted" style="margin-top:-8px">Titolo: ${w('title', d.title)} · arrivato da ${d.source}</p>
      ${d.confidence === 'bassa' ? `<p style="color:var(--warn);font-weight:600">${I('info', 16)} Non sono sicuro dell'area: controllala.</p>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary big" data-action="ok" data-tour="ok">${I('check', 18)} Giusto</button>
      <button class="btn big" data-action="skip">Salta</button><button class="btn big" data-action="drop" aria-label="Elimina">${I('trash', 18)}</button></div>
      <div class="keys"><kbd>Invio</kbd> giusto · <kbd>→</kbd> salta · clic su una parola sottolineata per cambiarla</div></div></div>
  </div>`
}

const SETTINGS = {
	aspetto: [
		'Aspetto',
		[
			['Lingua', 'sel', ['Italiano', 'English']],
			['Tema', 'sel', ['Come il sistema', 'Chiaro', 'Scuro']],
			['Formato date', 'sel', ['16 novembre 2026', '16/11/2026']],
			['Risultati per pagina', 'sel', ['25', '50']],
			['Mostra i suggerimenti AI', 'sw', true],
			['Avvisami dei nuovi documenti', 'sw', true],
		],
	],
	famiglia: ['Famiglia e permessi', D.users.map((u) => [`${u.name}`, 'btn', u.role]).concat([['Nuovi documenti visibili a', 'sel', ['Tutta la famiglia', 'Solo a chi li aggiunge']]])],
	categorie: [
		'Aree, mittenti, etichette',
		[
			['Aree', 'txt', D.areas.map((a) => a.name).join(', ')],
			['Mittenti', 'txt', `${D.correspondents.length} riconosciuti`],
			['Tipi di documento', 'txt', `${D.types.length}`],
			['Campi (importo, scadenza…)', 'txt', '3'],
			['Cartelle sul disco', 'txt', 'Anno / Area / Titolo'],
		],
	],
	automazioni: ['Automazioni', D.automations.map((a) => [a.name, 'sw', a.on, `${a.when} → ${a.then}`]).concat([['Caselle email', 'btn', '1 casella']])],
	avanzate: [
		'Avanzate',
		[
			['Lingue del testo (OCR)', 'in', 'ita+eng'],
			['Rilettura pagine', 'sel', ['Salta pagine con testo', 'Sempre']],
			['Codici a barre', 'sw', false],
			['Assistente AI', 'sw', true, 'Usa un modello locale (Ollama)'],
			['Amministrazione tecnica (Django)', 'btn', 'Apri'],
		],
	],
	stato: [
		'Stato e attività',
		[
			['Database', 'txt', 'ok'],
			['Indice di ricerca', 'txt', 'ok, aggiornato 08:12'],
			['Attività recenti', 'btn', '12 oggi'],
			['Log', 'btn', 'Apri'],
			['Link condivisi attivi', 'btn', '1'],
		],
	],
	cestino: [
		'Cestino',
		[
			['Volantino supermercato', 'btn', 'Ripristina', 'Eliminato da Giulia il 12 nov'],
			['Svuota cestino', 'btn', 'Svuota'],
		],
	],
}
function settingsView(focus) {
	const f = (S.setq || '').toLowerCase()
	const ctl = ([label, kind, v]) => (kind === 'sel' ? `<select aria-label="${label}">${v.map((o) => `<option>${o}</option>`).join('')}</select>` : kind === 'sw' ? `<button class="switch ${v ? 'on' : ''}" data-action="toggle" aria-label="${label}"></button>` : kind === 'in' ? `<input value="${v}" aria-label="${label}">` : kind === 'btn' ? `<button class="btn" data-action="fake" data-w="aprirebbe ${label.toLowerCase()}">${v}</button>` : `<span class="muted">${v}</span>`)
	const secs = Object.entries(SETTINGS)
		.map(([k, [title, rows]]) => {
			const r = rows.filter((row) => !f || `${title} ${row[0]} ${row[3] || ''}`.toLowerCase().includes(f))
			if (!r.length) return ''
			return `<h2 id="s-${k}" style="${k === focus ? 'color:var(--accent)' : ''}">${title}</h2><div class="set-sec">${r.map((row) => `<div class="set-row"><div>${row[0]}${row[3] ? `<small>${row[3]}</small>` : ''}</div>${ctl(row)}</div>`).join('')}</div>`
		})
		.join('')
	return `<a href="#/" class="chip" style="margin-bottom:18px">${I('back', 14)} Ricerca</a><h1>Impostazioni</h1>
  <input class="setsearch" id="setq" placeholder="Cerca un'impostazione: tema, email, OCR…" value="${U.esc(S.setq || '')}" aria-label="Cerca impostazioni">
  <div id="secs" data-tour="settings">${secs || '<p class="muted">Nessuna impostazione trovata.</p>'}</div>`
}

function docPanel(id) {
	const d = U.doc(id)
	if (!d) return ''
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const a = U.area(d.area)
	const similar = filed()
		.filter((x) => x.id !== d.id && (x.from === d.from || x.type === d.type))
		.slice(0, 4)
	return `<div class="panel" role="dialog" aria-label="${U.esc(d.title)}">
    <div class="pv">${U.paper(d, true)}<p class="muted" style="text-align:center">Pagina 1 di ${d.pages}</p></div>
    <div class="info" data-tour="panel"><button class="iconbtn close" data-action="close" aria-label="Chiudi">${I('x', 18)}</button>
      <span class="chip"><span class="dot" style="background:${a.color}"></span>${a.name}</span>
      <h3>${U.esc(d.title)}</h3>
      <dl class="kv"><dt>Da</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd><dt>Tipo</dt><dd>${d.type}</dd>
      ${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}${d.due ? `<dt>Scadenza</dt><dd>${U.date(d.due)}${d.paid === false ? ' · <span style="color:var(--warn)">da pagare</span>' : ''}</dd>` : ''}<dt>Di</dt><dd>${d.owner}</dd></dl>
      <div class="acts">${d.paid === false ? `<button class="btn primary" data-action="paid" data-id="${d.id}">${I('check', 16)} Pagata</button>` : ''}
        <button class="btn" data-action="fake" data-w="scaricherebbe il PDF">${I('download', 16)} Scarica</button><button class="btn" data-action="share">${I('share', 16)} Condividi</button>
        <button class="btn" data-action="fake" data-w="renderebbe i campi modificabili">${I('edit', 16)} Modifica</button><button class="btn" data-action="doc-more">${I('more', 16)} Altro</button></div>
      <h2>Note</h2>${d.notes.map((n) => `<div class="note">${U.esc(n.text)} <span class="muted">— ${n.who}</span></div>`).join('') || '<p class="muted">Nessuna nota.</p>'}
      <h2 style="margin-top:18px">Simili</h2><div class="hints" style="margin:0 0 14px">${similar.map((x) => `<a class="chip" href="#/d/${x.id}">${U.esc(x.title)}</a>`).join('')}</div>
      <details><summary>Dettagli tecnici</summary><dl class="kv" style="font-size:14px"><dt>Testo</dt><dd style="font-weight:400">${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pag.</dd><dt>Aggiunto</dt><dd>${U.date(d.added)}</dd><dt>Visibile a</dt><dd>Tutta la famiglia</dd><dt>Storia</dt><dd style="font-weight:400">Aggiunto da ${d.owner}</dd>${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl></details>
    </div></div>`
}

let lastBase = '/'
function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const p = (path || '/').split('/').filter(Boolean)
	const params = new URLSearchParams(qs || '')
	const ov = document.getElementById('overlay')
	if (p[0] === 'd') {
		ov.innerHTML = docPanel(p[1])
		ov.hidden = false
		if (document.getElementById('view').innerHTML) return
	} else {
		ov.hidden = true
		lastBase = location.hash || '#/'
	}
	const base = p[0] === 'd' ? lastBase.slice(1).split('?')[0].split('/').filter(Boolean)[0] : p[0]
	const main = document.getElementById('view')
	main.classList.toggle('wide', false)
	main.innerHTML = base === 'sort' ? sortView() : base === 'settings' ? settingsView(params.get('s')) : home()
	document.querySelectorAll('[data-i]').forEach((el) => {
		if (!el.firstChild) el.innerHTML = I(el.dataset.i, 18)
	})
	const q = document.getElementById('q')
	if (q)
		q.addEventListener('input', () => {
			S.q = q.value
			S.facet = {}
			if (S.mode === 'find') document.getElementById('below').innerHTML = S.q ? resultsBelow() : startBelow()
		})
	const sq = document.getElementById('setq')
	if (sq)
		sq.addEventListener('input', () => {
			S.setq = sq.value
			const pos = sq.selectionStart
			render()
			const n = document.getElementById('setq')
			n.focus()
			n.setSelectionRange(pos, pos)
		})
	if (params.get('s')) document.getElementById(`s-${params.get('s')}`)?.scrollIntoView({ block: 'center' })
}
const sheet = (h) => {
	const s = document.getElementById('sheet')
	s.innerHTML = `<div>${h}</div>`
	s.hidden = false
}
const closeSheet = () => {
	document.getElementById('sheet').hidden = true
}
function addSheet() {
	sheet(`<h2>Aggiungi documenti</h2><label class="drop" id="drop">${I('upload', 36)}<div><b>Trascina qui i file</b> o</div><button class="btn primary" data-action="upload" style="margin-top:10px">Scegli i file</button><div id="upl" style="margin-top:14px"></div></label>
  <p class="muted" style="font-size:14px">Anche: foto dal telefono, email a documenti@casa.local, cartella dello scanner. Tutto passa da “Da sistemare”.</p>`)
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
			document.getElementById('bt').innerHTML = 'Fatto: <a href="#/sort" data-action="go">è in Da sistemare</a>'
			if (!location.hash.startsWith('#/d/') && !location.hash.startsWith('#/settings')) render()
		}
	}, 350)
}
function editWord(field, id) {
	const d = U.doc(id)
	const opts = { area: D.areas.map((a) => [a.id, a.name]), type: D.types.map((t) => [t, t]), from: D.correspondents.map((c) => [c, c]), owner: D.users.map((u) => [u.name, u.name]) }[field]
	sheet(`<h2>Cambia</h2>${opts ? opts.map(([v, l]) => `<button class="item" data-action="setword" data-f="${field}" data-id="${id}" data-v="${U.esc(v)}">${field === 'area' ? `<span class="chip" style="padding:0;border:0"><span class="dot" style="background:${U.area(v).color};width:12px;height:12px"></span></span>` : ''}${U.esc(l)}${d[field] === v ? ` ${I('check', 16)}` : ''}</button>`).join('') : `<input id="wordv" class="setsearch" value="${U.esc(field === 'amount' ? d.amount : d[field])}" ${field === 'date' || field === 'due' ? 'type="date"' : ''}><button class="btn primary" data-action="setword" data-f="${field}" data-id="${id}">Ok</button>`}`)
}

document.addEventListener('click', (e) => {
	const t = e.target.closest('[data-action]')
	if (!t) {
		if (e.target.id === 'overlay') location.hash = lastBase
		if (e.target.id === 'sheet') closeSheet()
		return
	}
	if (t.dataset.action === 'sel') {
		const id = Number(t.dataset.id)
		t.checked ? S.sel.add(id) : S.sel.delete(id)
		e.stopPropagation()
		e.preventDefault()
		setTimeout(() => {
			document.getElementById('below').innerHTML = resultsBelow()
		})
		return
	}
	e.preventDefault()
	const d = pending()[S.sortIdx]
	switch (t.dataset.action) {
		case 'reset':
			S.q = ''
			S.mode = 'find'
			S.facet = {}
			S.sel.clear()
			if (location.hash !== '#/') location.hash = '#/'
			else render()
			return
		case 'mode':
			S.mode = t.dataset.m
			return render()
		case 'hint':
			S.q = t.dataset.q
			S.facet = {}
			return render()
		case 'facet':
			S.facet[t.dataset.k] = S.facet[t.dataset.k] === t.dataset.v ? undefined : t.dataset.v
			document.getElementById('below').innerHTML = resultsBelow()
			return
		case 'adv':
			return sheet(`<h2>Filtri</h2><p class="muted">Mittente, tipo, etichette, importo, scadenza, data di aggiunta, proprietario, tipo di file, numero d'archivio, duplicati. Si possono anche scrivere: <b>da:Enel anno:2026</b>.</p><button class="btn dark" data-action="closesheet">Ok</button>`)
		case 'save-search':
			return fake('salverebbe la ricerca sotto la casella')
		case 'ask-this':
			S.mode = 'ask'
			return render()
		case 'unsel':
			S.sel.clear()
			document.getElementById('below').innerHTML = resultsBelow()
			return
		case 'bulk-more':
			return sheet(`<h2>Altre azioni</h2>${['Proprietario e permessi', 'Unisci in un PDF', 'Ruota', 'Rileggi il testo', 'Esegui una regola', 'Email', 'Link di condivisione', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'close':
			location.hash = lastBase
			return
		case 'paid':
			U.doc(t.dataset.id).paid = true
			toast('Segnata come pagata')
			return render()
		case 'share':
			return sheet(`<h2>Condividi</h2><p class="muted">Link che si apre senza account, valido 7 giorni.</p><button class="btn primary" data-action="fake" data-w="copierebbe il link">Copia link</button> <button class="btn" data-action="fake" data-w="invierebbe per email">Email</button>`)
		case 'doc-more':
			return sheet(`<h2>Altro</h2>${['Stampa', "Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni', 'Chiedi su questo documento', 'Rileggi il testo', 'Esegui una regola', 'Permessi', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'menu':
			return sheet(`<h2>Marco</h2><a class="item" href="#/settings" data-action="go">${I('gear', 18)} Impostazioni</a><a class="item" href="#/settings?s=famiglia" data-action="go">${I('users', 18)} Famiglia</a><a class="item" href="#/settings?s=cestino" data-action="go">${I('trash', 18)} Cestino</a><button class="item" data-action="fake" data-w="aprirebbe la guida">${I('info', 18)} Guida</button><button class="item" data-action="fake" data-w="farebbe il logout">${I('back', 18)} Esci</button>`)
		case 'go':
			closeSheet()
			location.hash = t.getAttribute('href').slice(1)
			return
		case 'add':
			return addSheet()
		case 'upload':
			return upload()
		case 'ok':
			Object.assign(d, { inbox: false })
			S.sorted++
			toast(`Archiviato in ${U.area(d.area).name}`)
			return render()
		case 'skip':
			S.sortIdx = (S.sortIdx + 1) % pending().length
			return render()
		case 'drop':
			D.documents.splice(D.documents.indexOf(d), 1)
			toast('Spostato nel cestino')
			return render()
		case 'edit':
			return editWord(t.dataset.f, t.dataset.id)
		case 'setword': {
			const x = U.doc(t.dataset.id)
			const f = t.dataset.f
			let v = t.dataset.v ?? document.getElementById('wordv').value
			if (f === 'amount') v = Number(String(v).replace(',', '.'))
			x[f] = v
			if (f === 'area') x.confidence = 'alta'
			closeSheet()
			return render()
		}
		case 'toggle':
			t.classList.toggle('on')
			return toast('Aggiornato (demo)')
		case 'closesheet':
			return closeSheet()
		case 'fake':
			closeSheet()
			return fake(t.dataset.w)
	}
})
document.addEventListener('submit', (e) => {
	e.preventDefault()
	if (e.target.id === 'box') {
		S.q = document.getElementById('q').value
		render()
	}
})
document.addEventListener('keydown', (e) => {
	if (e.key === 'Escape') {
		if (!document.getElementById('sheet').hidden) return closeSheet()
		if (location.hash.startsWith('#/d/')) location.hash = lastBase
	}
	if (location.hash.startsWith('#/sort') && document.getElementById('sheet').hidden && pending().length) {
		if (e.key === 'Enter') {
			e.preventDefault()
			document.querySelector('[data-action=ok]')?.click()
		}
		if (e.key === 'ArrowRight') document.querySelector('[data-action=skip]')?.click()
	}
	if (e.key === '/' && document.activeElement.tagName !== 'INPUT') {
		const q = document.getElementById('q')
		if (q) {
			e.preventDefault()
			q.focus()
		}
	}
})
addEventListener('hashchange', () => {
	if (!location.hash.startsWith('#/d/')) scrollTo(0, 0)
	render()
})
render()
