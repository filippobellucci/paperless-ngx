// Concept C — "Trova": one archive, one search box. Visibility is a lens (Tutto / Mio / Famiglia / Società) and a
// badge on every result; the company year is a generated "fascicolo". Documents open as an overlay; settings and
// places are reachable by typing too ("persone", "cestino", "fascicolo").
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { q: '', mode: 'find', lens: 'all', facet: {}, sel: new Set(), sortIdx: 0, sorted: 0, recent: [216, 7, 214, 15] }

const lenses = () => [{ id: 'all', name: 'Tutto', icon: 'layers', color: '#111' }, ...D.spaces.filter((s) => (s.id === 'me' ? !D.me.shared : s.id === 'family' ? D.me.family : D.me.company)).map((s) => ({ ...s, name: s.id === 'me' ? 'Solo mio' : s.name }))]
const inLens = (d) => S.lens === 'all' || d.vis === S.lens
const pending = () => U.visible().filter((d) => d.inbox)
const filed = () => U.visible().filter((d) => !d.inbox && inLens(d))
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const fake = (w) => toast(`Demo — ${w}`)
const COMMANDS = [
	{ k: 'persone account accessi utenti famiglia permessi', label: 'Persone e accessi', icon: 'users', href: '#/settings?s=persone' },
	{ k: 'impostazioni preferenze tema lingua', label: 'Impostazioni', icon: 'gear', href: '#/settings' },
	{ k: 'fascicolo commercialista anno società', label: 'Fascicolo società 2026', icon: 'folder', href: '#/fasc/2026', company: true },
	{ k: 'automazioni regole email', label: 'Automazioni', icon: 'bolt', href: '#/settings?s=automazioni' },
	{ k: 'cestino eliminati', label: 'Cestino', icon: 'trash', href: '#/settings?s=cestino' },
	{ k: 'aggiungi carica scansiona', label: 'Aggiungi documenti', icon: 'plus', action: 'add' },
	{ k: 'sistema nuovi', label: 'Sistema i nuovi documenti', icon: 'inbox', href: '#/sort' },
]
function search(q) {
	const words = q.toLowerCase().split(/\s+/).filter(Boolean)
	return filed()
		.map((d) => {
			const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name} ${d.prop ? U.prop(d.prop).name : ''} ${d.date.slice(0, 4)}`.toLowerCase()
			const score = words.reduce((s, w) => s + (hay.includes(w) ? 1 : 0) + (d.title.toLowerCase().includes(w) ? 1 : 0), 0)
			return { d, ok: words.every((w) => hay.includes(w) || (w === 'bollette' && d.type === 'Bolletta') || (w === 'fatture' && d.type === 'Fattura')), score }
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
const lensBar = () =>
	`<div class="lenses" role="tablist" aria-label="Cosa vedere" data-tour="lenses">${lenses()
		.map((l) => `<button role="tab" aria-selected="${S.lens === l.id}" class="${S.lens === l.id ? 'on' : ''}" style="--v:${l.color}" data-action="lens" data-l="${l.id}">${I(l.icon, 15)} ${l.name} <span>${U.visible().filter((d) => !d.inbox && (l.id === 'all' || d.vis === l.id)).length}</span></button>`)
		.join('')}</div>`

function startBelow() {
	const p = pending()
	const deadlines = U.visible()
		.filter((d) => d.due && d.paid === false && inLens(d))
		.sort((a, b) => a.due.localeCompare(b.due))
		.slice(0, 5)
	return `
  <div class="hints">${(D.me.company ? ['IMU', 'Via Mazzini', 'garanzia', 'Panda', '730', 'fatture 2026'] : ['bolletta', 'garanzia', 'Panda', '730', 'referto']).map((h) => `<button class="chip" data-action="hint" data-q="${h}">${I('search', 14)} ${h}</button>`).join('')}</div>
  <div class="start">
    ${p.length ? `<a class="tile hot" href="#/sort" data-tour="pending"><div class="num">${p.length}</div><b>nuovi da sistemare</b><div class="muted">Controlli, scegli chi li vede, confermi ${I('chevron', 14)}</div></a>` : `<div class="tile"><div class="num">${I('check', 48)}</div><b>Niente da sistemare</b></div>`}
    <div class="tile"><h2>Da pagare</h2>${deadlines.map((d) => `<a class="mini" href="#/d/${d.id}"><span class="dot" style="background:${U.space(d.vis).color}"></span><span>${U.esc(d.title)}</span><span>${U.money(d.amount)}</span></a>`).join('') || '<p class="muted">Niente.</p>'}</div>
  </div>
  ${D.me.company && (S.lens === 'all' || S.lens === 'company') ? `<h2 style="margin-top:36px">Fascicoli della società</h2><div class="fascs">${['2026', '2025'].map((y) => `<a class="fasc" href="#/fasc/${y}" style="--v:${U.space('company').color}">${I('folder', 22)}<b>Società ${y}</b><small>${U.visible().filter((d) => d.vis === 'company' && !d.inbox && d.date.startsWith(y)).length} documenti · pronto da scaricare</small></a>`).join('')}</div>` : ''}
  <h2 style="margin-top:36px">Recenti</h2>
  <div class="recent">${S.recent
		.map(U.doc)
		.filter((d) => d && U.canSee(d) && inLens(d))
		.map((d) => `<a href="#/d/${d.id}">${U.paper(d)}${U.esc(d.title)}<br>${U.visBadge(d)}</a>`)
		.join('')}</div>`
}

function resultsBelow() {
	const q = S.q.trim()
	if (S.mode === 'ask') return askBelow(q)
	const cmds = COMMANDS.filter((c) => q.length > 2 && (!c.company || D.me.company) && c.k.split(' ').some((k) => k.startsWith(q.toLowerCase())))
	let list = search(q)
	const facets = { area: {}, year: {} }
	list.forEach((d) => {
		facets.area[d.area] = (facets.area[d.area] || 0) + 1
		facets.year[d.date.slice(0, 4)] = (facets.year[d.date.slice(0, 4)] || 0) + 1
	})
	list = list.filter((d) => (!S.facet.area || d.area === S.facet.area) && (!S.facet.year || d.date.startsWith(S.facet.year)))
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
  <div class="res-head"><span class="count">${list.length === 1 ? '1 documento' : list.length + ' documenti'}${S.lens !== 'all' ? ` in “${lenses().find((l) => l.id === S.lens).name}”` : ''}</span><span><button class="chip" data-action="save-search">${I('star', 14)} Salva</button> <button class="chip" data-action="ask-this">${I('sparkle', 14)} Chiedi su questi</button></span></div>
  ${!list.length ? `<div class="empty"><b>Nessun documento per “${U.esc(q)}”${S.lens !== 'all' ? ' qui' : ''}.</b><p class="muted">${S.lens !== 'all' ? `<button class="chip" data-action="lens" data-l="all">Cerca in Tutto</button> ` : ''}<button class="chip" data-action="mode" data-m="ask">${I('sparkle', 14)} Chiedi</button></p></div>` : ''}
  <div>${list
		.map(
			(d) => `<a class="result" href="#/d/${d.id}"><input type="checkbox" data-action="sel" data-id="${d.id}" ${S.sel.has(d.id) ? 'checked' : ''} aria-label="Seleziona">${U.paper(d)}
    <div><div class="t">${hl(d.title, q)}</div><div class="s">${U.visBadge(d)} ${U.area(d.area).name}${d.prop ? ' · ' + U.prop(d.prop).short : ''} · ${U.esc(d.from)}</div><div class="snip muted">${hl(d.content.slice(0, 110), q)}</div></div>
    <div class="end">${U.money(d.amount)}<small>${U.date(d.date, 1)}</small></div></a>`
		)
		.join('')}</div>
  ${S.sel.size ? `<div class="selbar"><b>${S.sel.size} selezionati</b><button class="chip" data-action="bulk-vis">${I('eye', 14)} Chi li vede</button><button class="chip" data-action="fake" data-w="scaricherebbe uno ZIP">Scarica</button><button class="chip" data-action="bulk-more">Altro…</button><button class="chip" data-action="unsel" style="margin-left:auto">${I('x', 14)}</button></div>` : ''}`
}

function askBelow(q) {
	if (!q) return `<div class="answer muted">Fai una domanda sui documenti che puoi vedere, per esempio: <div class="src">${['Quanto IMU ha pagato la società nel 2026?', 'Quando scade il contratto di Via Mazzini?', 'Quali garanzie scadono presto?'].map((x) => `<button class="chip" data-action="hint" data-q="${x}">${x}</button>`).join('')}</div></div>`
	const l = q.toLowerCase()
	const vis = U.visible()
	let text, src
	if ((l.includes('imu') || l.includes('mazzini')) && !D.me.company) {
		src = []
		text = 'Non posso rispondere: i documenti della società non sono visibili con il tuo account.'
	} else if (l.includes('imu')) {
		src = vis.filter((d) => d.type === 'Modello F24' && d.prop === 'mazzini')
		text = `Nel 2026 l'IMU di Via Mazzini è di <b>${U.money(2480)}</b>: acconto di ${U.money(1240)} pagato il 16 giugno, saldo di ${U.money(1240)} <b>da pagare entro il 16 dicembre</b>.`
	} else if (l.includes('contratto') || l.includes('mazzini')) {
		src = [U.doc(216)]
		text = `Il contratto con Elena Conti è un 4+4 iniziato il 1 marzo 2026: la prima scadenza è il <b>28 febbraio 2030</b>. Canone ${U.money(950)} al mese.`
	} else if (l.includes('garanzi')) {
		src = vis.filter((d) => d.tags.includes('garanzia'))
		text = `La garanzia del <b>frigorifero Samsung</b> scade il 20 dicembre 2026, tra ${U.daysTo('2026-12-20')} giorni.`
	} else {
		src = search(q.split(' ').slice(-1)[0]).slice(0, 3)
		text = src.length ? `Ho trovato ${src.length} documenti che potrebbero rispondere. Il più recente è “${U.esc(src[0].title)}”.` : 'Non ho trovato documenti su questo.'
	}
	return `<div class="answer" data-tour="answer">${I('sparkle', 18)} ${text}<div class="src">${src.map((d) => `<a class="chip" href="#/d/${d.id}">${I('file', 14)} ${U.esc(d.title)}</a>`).join('')}</div><p class="muted" style="font-size:13px;margin:12px 0 0">Risposta di prova. Nel prodotto viene dall'assistente AI, usa solo i documenti che puoi vedere e li cita sempre.</p></div>`
}

function home() {
	return `<h1>${S.mode === 'ask' ? 'Chiedi ai tuoi documenti.' : D.me.shared ? 'Cosa cerchi?' : `Cosa cerchi, ${D.me.name.split(' ')[0]}?`}</h1>
  <div class="boxwrap"><form class="box" id="box" role="search">${I(S.mode === 'ask' ? 'sparkle' : 'search', 24)}<input id="q" autocomplete="off" placeholder="${S.mode === 'ask' ? 'Scrivi una domanda…' : 'IMU, Via Mazzini, bolletta, garanzia…'}" value="${U.esc(S.q)}" aria-label="Cerca">
    <div class="modes"><button type="button" class="${S.mode === 'find' ? 'on' : ''}" data-action="mode" data-m="find">Cerca</button><button type="button" class="${S.mode === 'ask' ? 'on' : ''}" data-action="mode" data-m="ask">${I('sparkle', 14)} Chiedi</button></div></form>${lensBar()}</div>
  <div id="below">${S.q || S.mode === 'ask' ? resultsBelow() : startBelow()}</div>`
}

const VIS_WORDS = { me: 'solo io', family: 'tutta la famiglia', company: 'chi ha accesso alla società' }
function sortView() {
	const p = pending()
	if (!p.length) return `<div class="empty">${I('check', 56)}<h1>Tutto sistemato.</h1><p class="muted">${S.sorted} documenti archiviati.</p><a class="btn dark big" href="#/">Torna alla ricerca</a></div>`
	S.sortIdx = Math.min(S.sortIdx, p.length - 1)
	const d = p[S.sortIdx],
		a = U.area(d.area),
		pr = U.prop(d.prop)
	const w = (field, label, unsure) => `<button class="${unsure ? 'unsure' : ''}" data-action="edit" data-f="${field}" data-id="${d.id}">${U.esc(label)}</button>`
	const unsure = d.confidence === 'bassa'
	return `<a href="#/" class="chip" style="margin-bottom:18px">${I('back', 14)} Ricerca</a>
  <h1>Da sistemare <span class="count">${S.sortIdx + 1} di ${p.length}</span></h1>
  <div class="stack">${p.length > 1 ? '<div class="ghostcard"></div>' : ''}
    <div class="card" data-tour="card" style="--v:${U.space(d.vis).color}"><div class="thumb">${U.paper(d)}</div>
    <div><p class="sentence">È ${/^[AEIOU]/.test(d.type) ? "un'" : 'una '}${w('type', d.type)} di ${w('from', d.from)} del ${w('date', U.date(d.date))}${d.amount != null ? `, ${w('amount', U.money(d.amount))}` : ''}${d.due && d.paid === false ? ` da pagare entro il ${w('due', U.date(d.due))}` : ''}. Va in ${w('area', a.name)}${pr ? `, immobile ${w('prop', pr.short)}` : ''}, e la vede ${w('vis', VIS_WORDS[d.vis], unsure)}.</p>
      <p class="muted" style="margin-top:-8px">Titolo: ${w('title', d.title)} · arrivato da ${d.source}</p>
      ${unsure ? `<p style="color:var(--warn);font-weight:600">${I('info', 16)} Non sono sicuro di chi deve vederlo: parla di Via Mazzini ma viene dallo scanner di casa.</p>` : ''}
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn primary big" data-action="ok" data-tour="ok">${I('check', 18)} Giusto</button><button class="btn big" data-action="skip">Salta</button><button class="btn big" data-action="drop" aria-label="Elimina">${I('trash', 18)}</button></div>
      <div class="keys"><kbd>Invio</kbd> giusto · <kbd>→</kbd> salta · clic su una parola sottolineata per cambiarla</div></div></div>
  </div>`
}

function fascView(y) {
	if (!D.me.company) return `<div class="empty">${I('lock', 48)}<h1>Non disponibile</h1><p class="muted">Serve l'accesso alla società.</p></div>`
	const ds = U.visible().filter((d) => d.vis === 'company' && !d.inbox && d.date.startsWith(y))
	const by = {}
	ds.forEach((d) => (by[d.area] ||= []).push(d))
	const missing =
		y === '2026'
			? [
					['F24 saldo IMU — Via Mazzini', 'da archiviare (è tra i nuovi)'],
					['Rendiconto 2026 approvato dai soci', 'atteso ad aprile 2027'],
				]
			: []
	return `<a href="#/" class="chip" style="margin-bottom:18px">${I('back', 14)} Ricerca</a>
  <h1>Società ${y}</h1><p class="muted">Tutto quello che riguarda l'anno ${y} di Saffi Patrimoni s.s., generato in automatico. ${U.visBadge({ vis: 'company' })}</p>
  <div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:24px" data-tour="fasc"><button class="btn primary" data-action="fake" data-w="scaricherebbe lo ZIP del ${y}">${I('download', 16)} Scarica ZIP</button><button class="btn" data-action="fake" data-w="creerebbe un link al fascicolo valido 30 giorni">${I('share', 16)} Link per il commercialista</button></div>
  ${missing.length ? `<h2>Mancano ancora</h2><div class="set-sec">${missing.map(([t, s]) => `<div class="set-row"><div>${t}<small>${s}</small></div><span class="muted">${I('clock', 16)}</span></div>`).join('')}</div>` : ''}
  ${Object.entries(by)
		.map(([k, xs]) => `<h2>${U.area(k).name}</h2><div class="set-sec">${xs.map((d) => `<a class="set-row" href="#/d/${d.id}" style="text-decoration:none"><div>${U.esc(d.title)}<small>${U.date(d.date)}${d.prop ? ' · ' + U.prop(d.prop).short : ''}</small></div><span>${U.money(d.amount)}</span></a>`).join('')}</div>`)
		.join('')}`
}

const SETTINGS = {
	persone: ['Persone e accessi', null],
	aspetto: [
		'Aspetto',
		[
			['Lingua', 'sel', ['Italiano', 'English']],
			['Tema', 'sel', ['Come il sistema', 'Chiaro', 'Scuro']],
			["Vista all'apertura", 'sel', ['Tutto', 'Famiglia', 'Società']],
			['Suggerimenti AI', 'sw', true],
		],
	],
	categorie: [
		'Aree, immobili, mittenti',
		[
			[
				'Aree della famiglia',
				'txt',
				D.areas
					.filter((a) => a.space === 'family')
					.map((a) => a.name)
					.join(', '),
			],
			[
				'Aree della società',
				'txt',
				D.areas
					.filter((a) => a.space === 'company')
					.map((a) => a.name)
					.join(', '),
			],
			['Immobili e attività', 'txt', D.properties.map((p) => p.short).join(', ')],
			['Mittenti', 'txt', `${D.correspondents.length} riconosciuti`],
			['Campi (importo, IVA, scadenza…)', 'txt', '4'],
		],
	],
	automazioni: ['Automazioni', D.automations.map((a) => [a.name, 'sw', a.on, `${a.when} → ${a.then}`]).concat([['Caselle email', 'btn', 'famiglia@…, societa@…']])],
	avanzate: [
		'Avanzate',
		[
			['Lingue del testo (OCR)', 'in', 'ita+eng'],
			['Codici a barre', 'sw', false],
			['Assistente AI', 'sw', true, "Risponde solo con i documenti che l'account può vedere"],
			['Permessi per singola persona', 'btn', 'Apri'],
			['Amministrazione tecnica (Django)', 'btn', 'Apri'],
		],
	],
	stato: [
		'Stato e attività',
		[
			['Database', 'txt', 'ok'],
			['Indice di ricerca', 'txt', 'ok'],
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
function peopleSection(f) {
	const rows = D.users.filter((u) => !f || `${u.name} ${u.kind} persone account accessi`.toLowerCase().includes(f))
	if (!rows.length) return ''
	return `<h2 id="s-persone">Persone e accessi</h2><div class="set-sec" data-tour="people">
    <div class="set-row"><div>Tre livelli: <b>Solo mio</b> · <b>Famiglia</b> · <b>Società</b><small>Ogni documento ne ha uno, scelto quando lo sistemi.</small></div></div>
    ${rows.map((u) => `<div class="set-row"><span class="avatar" style="background:${u.color}">${u.initials}</span><div>${u.name}<small>${u.kind}${u.note ? ' · ' + u.note : ''}</small></div><span class="accs"><label>Famiglia <button class="switch ${u.family ? 'on' : ''}" data-action="acc" data-u="${u.id}" data-k="family" aria-label="Famiglia per ${u.name}"></button></label><label>Società <button class="switch ${u.company ? 'on' : ''}" data-action="acc" data-u="${u.id}" data-k="company" aria-label="Società per ${u.name}"></button></label></span></div>`).join('')}
    <div class="set-row"><div>Nuovo account<small>Personale, condiviso di casa o aziendale. Non è obbligatorio averne uno.</small></div><button class="btn primary" data-action="new-account">${I('plus', 16)} Crea</button></div></div>`
}
function settingsView(focus) {
	const f = (S.setq || '').toLowerCase()
	const ctl = ([label, kind, v]) => (kind === 'sel' ? `<select aria-label="${label}">${v.map((o) => `<option>${o}</option>`).join('')}</select>` : kind === 'sw' ? `<button class="switch ${v ? 'on' : ''}" data-action="toggle" aria-label="${label}"></button>` : kind === 'in' ? `<input value="${v}" aria-label="${label}">` : kind === 'btn' ? `<button class="btn" data-action="fake" data-w="aprirebbe ${label.toLowerCase()}">${v}</button>` : `<span class="muted">${v}</span>`)
	const secs = Object.entries(SETTINGS)
		.map(([k, [title, rows]]) => {
			if (k === 'persone') return peopleSection(f)
			const r = rows.filter((row) => !f || `${title} ${row[0]} ${row[3] || ''}`.toLowerCase().includes(f))
			if (!r.length) return ''
			return `<h2 id="s-${k}" style="${k === focus ? 'color:var(--accent)' : ''}">${title}</h2><div class="set-sec">${r.map((row) => `<div class="set-row"><div>${row[0]}${row[3] ? `<small>${row[3]}</small>` : ''}</div>${ctl(row)}</div>`).join('')}</div>`
		})
		.join('')
	return `<a href="#/" class="chip" style="margin-bottom:18px">${I('back', 14)} Ricerca</a><h1>Impostazioni</h1>
  <input class="setsearch" id="setq" placeholder="Cerca un'impostazione: account, tema, email, OCR…" value="${U.esc(S.setq || '')}" aria-label="Cerca impostazioni">
  <div id="secs" data-tour="settings">${secs || '<p class="muted">Nessuna impostazione trovata.</p>'}</div>`
}

function docPanel(id) {
	const d = U.doc(id)
	if (!d || !U.canSee(d)) return `<div class="panel"><div class="pv"></div><div class="info"><button class="iconbtn close" data-action="close" aria-label="Chiudi">${I('x', 18)}</button><h3>Non disponibile</h3><p class="muted">Non hai il permesso di vedere questo documento.</p></div></div>`
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const a = U.area(d.area),
		p = U.prop(d.prop)
	const similar = U.visible()
		.filter((x) => x.id !== d.id && !x.inbox && (x.from === d.from || (d.prop && x.prop === d.prop)))
		.slice(0, 4)
	return `<div class="panel" role="dialog" aria-label="${U.esc(d.title)}">
    <div class="pv">${U.paper(d, true)}<p class="muted" style="text-align:center">Pagina 1 di ${d.pages}</p></div>
    <div class="info" data-tour="panel"><button class="iconbtn close" data-action="close" aria-label="Chiudi">${I('x', 18)}</button>
      <div class="visrow" style="--v:${U.space(d.vis).color}">${U.visBadge(d)}<button class="chip" data-action="change-vis" data-id="${d.id}">Cambia</button></div>
      <h3>${U.esc(d.title)}</h3>
      <dl class="kv"><dt>Da</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd><dt>Area</dt><dd>${a.name}</dd>${p ? `<dt>Immobile</dt><dd>${p.short}</dd>` : ''}
      ${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}${d.due ? `<dt>Scadenza</dt><dd>${U.date(d.due)}${d.paid === false ? ' · <span style="color:var(--warn)">da pagare</span>' : ''}</dd>` : ''}<dt>Aggiunto da</dt><dd>${d.owner}</dd></dl>
      <div class="acts">${d.paid === false ? `<button class="btn primary" data-action="paid" data-id="${d.id}">${I('check', 16)} Pagata</button>` : ''}<button class="btn" data-action="fake" data-w="scaricherebbe il PDF">${I('download', 16)} Scarica</button><button class="btn" data-action="share">${I('share', 16)} Condividi</button><button class="btn" data-action="fake" data-w="renderebbe i campi modificabili">${I('edit', 16)} Modifica</button><button class="btn" data-action="doc-more">${I('more', 16)} Altro</button></div>
      <h2>Note</h2>${d.notes.map((n) => `<div class="note">${U.esc(n.text)} <span class="muted">— ${n.who}</span></div>`).join('') || '<p class="muted">Nessuna nota.</p>'}
      ${similar.length ? `<h2 style="margin-top:18px">${d.prop ? 'Stesso immobile' : 'Simili'}</h2><div class="hints" style="margin:0 0 14px">${similar.map((x) => `<a class="chip" href="#/d/${x.id}">${U.esc(x.title)}</a>`).join('')}</div>` : ''}
      <details><summary>Dettagli tecnici</summary><dl class="kv" style="font-size:14px"><dt>Testo</dt><dd style="font-weight:400">${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pag.</dd><dt>Aggiunto</dt><dd>${U.date(d.added)}</dd><dt>Permessi</dt><dd style="font-weight:400">proprietario ${d.owner}${d.vis === 'me' ? '' : `, gruppo ${d.vis === 'family' ? 'Famiglia' : 'Società'}`}</dd>${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl></details>
    </div></div>`
}

let lastBase = '#/'
function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const p = (path || '/').split('/').filter(Boolean)
	const params = new URLSearchParams(qs || '')
	if (!lenses().some((l) => l.id === S.lens)) S.lens = 'all'
	const me = document.getElementById('me')
	me.textContent = D.me.initials
	me.style.background = D.me.color
	me.style.borderColor = D.me.color
	const ov = document.getElementById('overlay')
	if (p[0] === 'd') {
		ov.innerHTML = docPanel(p[1])
		ov.hidden = false
		if (document.getElementById('view').innerHTML) return
	} else {
		ov.hidden = true
		lastBase = location.hash || '#/'
	}
	const base = p[0] === 'd' ? lastBase.slice(1).split('?')[0].split('/').filter(Boolean) : p
	const main = document.getElementById('view')
	main.innerHTML = base[0] === 'sort' ? sortView() : base[0] === 'settings' ? settingsView(params.get('s')) : base[0] === 'fasc' ? fascView(base[1] || '2026') : home()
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
	if (params.get('s')) document.getElementById(`s-${params.get('s')}`)?.scrollIntoView({ block: 'start' })
}
const sheet = (h) => {
	const s = document.getElementById('sheet')
	s.innerHTML = `<div>${h}</div>`
	s.hidden = false
}
const closeSheet = () => {
	document.getElementById('sheet').hidden = true
}
const visChoices = (cur, act, id) =>
	D.spaces
		.filter((s) => (s.id === 'me' ? !D.me.shared : s.id === 'family' ? D.me.family : D.me.company))
		.map((s) => `<button class="item" data-action="${act}" data-id="${id}" data-v="${s.id}">${U.visBadge({ vis: s.id, owner: D.me.name })}<span class="muted" style="margin-left:auto;font-size:13px;font-weight:500">${s.desc}</span>${cur === s.id ? I('check', 16) : ''}</button>`)
		.join('')
function setVis(d, v) {
	d.vis = v
	if (v === 'me') d.owner = D.me.name
	if (v !== 'company') {
		d.prop = null
		if (U.area(d.area).space === 'company') d.area = 'casa'
	} else if (U.area(d.area).space !== 'company') d.area = 'fornitori'
}
function addSheet() {
	sheet(`<h2>Aggiungi documenti</h2><label class="drop" id="drop">${I('upload', 36)}<div><b>Trascina qui i file</b> o</div><button class="btn primary" data-action="upload" style="margin-top:10px">Scegli i file</button><div id="upl" style="margin-top:14px"></div></label><p class="muted" style="font-size:14px">Anche: foto dal telefono, email a famiglia@… o societa@…, cartella dello scanner. Tutto passa da “Da sistemare”, dove scegli chi lo vede.</p>`)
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
			if (!U.doc(106)) D.documents.push({ ...U.doc(25), id: 106, title: 'Garanzia aspirapolvere Dyson', from: 'Dyson', type: 'Garanzia', area: 'acquisti', vis: 'family', prop: null, inbox: true, source: `Caricato da ${D.me.name}`, owner: D.me.name, date: '2026-11-16', content: 'Dyson V15 — garanzia 2 anni', amount: 599, due: '2028-11-16', notes: [] })
			document.getElementById('bt').innerHTML = 'Fatto: <a href="#/sort" data-action="go">è in Da sistemare</a>'
			if (!location.hash.startsWith('#/d/') && !location.hash.startsWith('#/settings')) render()
		}
	}, 350)
}
function editWord(field, id) {
	const d = U.doc(id)
	if (field === 'vis') return sheet(`<h2>Chi lo vede?</h2>${visChoices(d.vis, 'setvis', id)}`)
	const areas = D.areas.filter((a) => (d.vis === 'company' ? a.space === 'company' : a.space === 'family'))
	const opts = { area: areas.map((a) => [a.id, a.name]), type: D.types.map((t) => [t, t]), from: D.correspondents.map((c) => [c, c]), prop: [['', 'Nessuno'], ...D.properties.map((p) => [p.id, p.short])] }[field]
	sheet(`<h2>Cambia</h2>${opts ? opts.map(([v, l]) => `<button class="item" data-action="setword" data-f="${field}" data-id="${id}" data-v="${U.esc(v)}">${U.esc(l)}${(d[field] || '') === v ? ` ${I('check', 16)}` : ''}</button>`).join('') : `<input id="wordv" class="setsearch" value="${U.esc(field === 'amount' ? d.amount : d[field])}" ${field === 'date' || field === 'due' ? 'type="date"' : ''}><button class="btn primary" data-action="setword" data-f="${field}" data-id="${id}">Ok</button>`}`)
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
		case 'lens':
			S.lens = t.dataset.l
			S.facet = {}
			S.sel.clear()
			return render()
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
			return sheet(`<h2>Filtri</h2><p class="muted">Mittente, tipo, immobile, importo, IVA, scadenza, pagata, data di aggiunta, aggiunto da, tipo di file, numero d'archivio, duplicati. Si possono anche scrivere: <b>da:Neri anno:2026</b>.</p><button class="btn dark" data-action="closesheet">Ok</button>`)
		case 'save-search':
			return fake('salverebbe la ricerca sotto la casella')
		case 'ask-this':
			S.mode = 'ask'
			return render()
		case 'unsel':
			S.sel.clear()
			document.getElementById('below').innerHTML = resultsBelow()
			return
		case 'bulk-vis':
			return sheet(`<h2>Chi vede i ${S.sel.size} documenti?</h2>${visChoices('', 'bulkvis', '')}`)
		case 'bulkvis':
			S.sel.forEach((id) => setVis(U.doc(id), t.dataset.v))
			S.sel.clear()
			closeSheet()
			toast(`Ora: ${U.space(t.dataset.v).name}`)
			return render()
		case 'bulk-more':
			return sheet(`<h2>Altre azioni</h2>${['Unisci in un PDF', 'Ruota', 'Rileggi il testo', 'Esegui una regola', 'Email', 'Link di condivisione', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'close':
			location.hash = lastBase
			return
		case 'paid':
			U.doc(t.dataset.id).paid = true
			toast('Segnata come pagata')
			{
				const ov = document.getElementById('overlay')
				if (!ov.hidden) ov.innerHTML = docPanel(t.dataset.id)
			}
			return render()
		case 'change-vis':
			return sheet(`<h2>Chi lo vede?</h2>${visChoices(U.doc(t.dataset.id).vis, 'setvis', t.dataset.id)}<button class="btn" data-action="closesheet">Annulla</button>`)
		case 'setvis': {
			const x = U.doc(t.dataset.id)
			setVis(x, t.dataset.v)
			closeSheet()
			toast(`Ora lo vede: ${U.space(t.dataset.v).name}`)
			const ov = document.getElementById('overlay')
			if (!ov.hidden) ov.innerHTML = docPanel(x.id)
			return render()
		}
		case 'share':
			return sheet(`<h2>Condividi fuori dalla famiglia</h2><p class="muted">Link che si apre senza account, valido 7 giorni.</p><button class="btn primary" data-action="fake" data-w="copierebbe il link">Copia link</button> <button class="btn" data-action="closesheet">Annulla</button>`)
		case 'doc-more':
			return sheet(`<h2>Altro</h2>${['Stampa', "Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni', 'Chiedi su questo documento', 'Rileggi il testo', 'Esegui una regola', 'Permessi per persona', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-w="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'menu':
			return sheet(`<h2>${D.me.name}</h2><p class="muted">${D.me.kind}</p><a class="item" href="#/settings?s=persone" data-action="go">${I('users', 18)} Persone e accessi</a><a class="item" href="#/settings" data-action="go">${I('gear', 18)} Impostazioni</a><a class="item" href="#/settings?s=cestino" data-action="go">${I('trash', 18)} Cestino</a><h3 style="margin:14px 0 4px">Prova come un altro account (demo)</h3>${D.users.map((u) => `<button class="item" data-action="as" data-u="${u.id}"><span class="avatar" style="background:${u.color}">${u.initials}</span>${u.name}<span class="muted" style="margin-left:auto;font-size:13px;font-weight:500">${u.kind}</span></button>`).join('')}<button class="item" data-action="fake" data-w="farebbe il logout">${I('back', 18)} Esci</button>`)
		case 'as':
			D.me = D.users.find((u) => u.id === t.dataset.u)
			S.lens = 'all'
			S.q = ''
			S.mode = 'find'
			closeSheet()
			toast(`Ora sei ${D.me.name}`)
			location.hash = '#/'
			return render()
		case 'acc': {
			const u = D.users.find((x) => x.id === t.dataset.u)
			u[t.dataset.k] = !u[t.dataset.k]
			toast(`${u.name}: ${t.dataset.k === 'company' ? 'società' : 'famiglia'} ${u[t.dataset.k] ? 'sì' : 'no'}`)
			return render()
		}
		case 'new-account':
			return sheet(
				`<h2>Crea account</h2>${[
					['user', 'Personale', 'Documenti privati suoi più quelli di famiglia'],
					['home', 'Condiviso di casa', 'Solo i documenti di famiglia'],
					['building', 'Aziendale', 'Solo i documenti della società'],
				]
					.map(([ic, n, s]) => `<button class="item" data-action="fake" data-w="creerebbe un account ${n.toLowerCase()}">${I(ic, 18)}<span>${n}<br><small class="muted" style="font-weight:500">${s}</small></span></button>`)
					.join('')}`
			)
		case 'go':
			closeSheet()
			location.hash = t.getAttribute('href').slice(1)
			return
		case 'add':
			return addSheet()
		case 'upload':
			return upload()
		case 'ok':
			d.inbox = false
			S.sorted++
			toast(`Archiviato · lo vede: ${U.space(d.vis).name}`)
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
			x[f] = v === '' && f === 'prop' ? null : v
			if (f === 'prop' && v) setVis(x, 'company')
			x.confidence = 'alta'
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
