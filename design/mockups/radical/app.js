// Scenario 3 — "Ripensato": every screen restructured, nothing removed.
//  - one box at the top to search, ask (AI chat) or jump to a place; five sections instead of ~20 entries:
//    Oggi · Archivio · Raccolte · Regole · Impostazioni
//  - Oggi: what to sort (Inbox) as cards with the suggestions to accept, deadlines from custom fields, recent items
//  - Archivio: a timeline by month with big thumbnails (or grid / table), filter chips, pinned searches
//  - the document is a reader: page strip with page tools, the page, and an editable card; the rest in a drawer
//  - Raccolte: every attribute, saved view, share link and the trash in one visual place
//  - Regole: workflows and mail as "Quando… allora…" sentences
//  - Impostazioni: one searchable page; the maintenance part shows only to the superuser
const S = { q: '', ask: false, chips: {}, mode: 'timeline', sort: 'created', sel: new Set(), within: 'all', drawer: 'notes', setq: '' }
const tagChip = (n) => {
	const t = U.tag(n)
	return `<span class="tg" style="--t:${t.color}">${U.esc(n)}</span>`
}
const SECTIONS = [
	['oggi', 'Oggi', 'dashboard', 'dashboard'],
	['archivio', 'Archivio', 'archive', 'filters'],
	['raccolte', 'Raccolte', 'attributes', 'tags'],
	['regole', 'Regole', 'bolt', 'workflows'],
	['impostazioni', 'Impostazioni', 'gear', 'uisettings'],
]
const mi = (label, f = '', act = 'fake', extra = '') =>
	`<button class="mi" ${f ? F(f) : ''} data-act="${act}" data-w="${U.esc(
		label
			.replace(/<[^>]+>/g, '')
			.trim()
			.toLowerCase()
	)}" ${extra}>${label}</button>`

App.frame = (r) => {
	const n = r.name === 'doc' ? 'archivio' : r.name
	document.getElementById('hdr').innerHTML = `
    <a class="mark" href="#/oggi">archivio<span>.</span></a>
    <form class="omni" id="omni" ${F('globalsearch')}>${I(S.ask ? 'sparkle' : 'search', 20)}<input id="oq" autocomplete="off" placeholder="${S.ask ? 'Fai una domanda ai tuoi documenti…' : 'Cerca, o scrivi dove vuoi andare…'}" aria-label="Cerca o chiedi" value="${U.esc(S.ask ? '' : S.q)}">
      <span class="omni-modes"><button type="button" class="${S.ask ? '' : 'on'}" data-act="ask" data-v="0">Cerca</button><button type="button" class="${S.ask ? 'on' : ''}" data-act="ask" data-v="1" ${F('chat')}>${I('sparkle', 14)} Chiedi</button></span><div class="omni-res" id="ores" hidden></div></form>
    <div class="hdr-end">
      <button class="hb" data-act="upload" ${F('upload')} title="Aggiungi documenti">${I('plus', 20)}</button>
      <div class="rel"><button class="hb" data-pop="bell" ${F('notifications')} title="Notifiche">${I('bell', 20)}<i class="dot"></i></button><div class="pop pop-r" id="pop-bell" hidden><div class="pop-h">Novità</div><div class="pop-n">Bolletta luce: letta e aggiunta</div><div class="pop-n">scansione_0042.pdf: era un duplicato</div></div></div>
      <div class="rel"><button class="me" data-pop="me" title="Account"><span class="avatar" style="background:${DEMO.me.color}">${DEMO.me.initials}</span></button><div class="pop pop-r" id="pop-me" hidden><div class="pop-h">${DEMO.me.name} · ${DEMO.me.kind}</div>${mi(`${I('profile')} Profilo e sicurezza`, 'profile', 'go', 'data-href="#/impostazioni?s=profilo"')}${mi(`${I('help')} Documentazione`, 'docs')}${mi(`${I('logout')} Esci`, 'logout')}<div class="pop-h">Prova come (demo)</div>${App.accountsHtml('mi')}</div></div>
    </div>
    <nav class="sections">${SECTIONS.map(([k, l, ic, f]) => `<a href="#/${k}" class="${n === k ? 'on' : ''}" ${F(f)}>${l}</a>`).join('')}</nav>`
	document.getElementById('tabsm').innerHTML = SECTIONS.map(([k, l, ic]) => `<a href="#/${k}" class="${n === k ? 'on' : ''}">${I(ic, 20)}<span>${l}</span></a>`).join('')
	document.getElementById('extras').innerHTML = `<div class="tray" id="tray" ${F('uploadtray')} hidden></div>`
}

// ---------- Oggi ----------
App.routes.oggi = () => {
	const docs = U.docs(),
		inbox = U.inbox()
	const due = docs
		.filter((x) => x.fields.Scadenza && (x.fields.Pagata === false || U.daysTo(x.fields.Scadenza) > 0))
		.sort((a, b) => a.fields.Scadenza.localeCompare(b.fields.Scadenza))
		.slice(0, 6)
	return `<section class="hello"><h1>${inbox.length ? `${inbox.length} documenti da sistemare` : 'Tutto in ordine'}<em>, ${DEMO.me.name}.</em></h1>
    <p class="stats" ${F('stats')}><b>${docs.length}</b> documenti · <b>${new Set(docs.map((x) => x.from)).size}</b> mittenti · <b>${(docs.length * 2.3).toFixed(0)}k</b> caratteri letti · PDF e immagini</p></section>
  <label class="dropstrip" ${F('dragdrop')}>${I('upload', 22)}<span><b>Trascina qui i documenti</b> o <button class="lnk" data-act="upload">sceglili</button>. Arrivano anche da scanner (cartella sorvegliata) ed email.</span></label>
  <div class="today">
    <section class="col-sort" ${F('suggest')}><h2>Da sistemare</h2>
      ${
				inbox
					.map(
						(x) => `<article class="sortcard"><a href="#/doc/${x.id}" class="sc-thumb">${U.paper(x)}</a><div class="sc-body"><p class="sentence"><b>${x.type}</b> di <b>${U.esc(x.from)}</b>, ${U.date(x.created)}${x.fields.Importo != null ? `, <b>${U.money(x.fields.Importo)}</b>` : ''}. Etichette proposte: ${
							x.tags
								.filter((t) => t !== 'Inbox')
								.map(tagChip)
								.join(' ') || '—'
						}</p>
        <div class="sc-act"><button class="b pri" data-act="accept" data-id="${x.id}">${I('check', 16)} Va bene</button><a class="b" href="#/doc/${x.id}">${I('edit', 16)} Correggi</a></div></div></article>`
					)
					.join('') || `<p class="calm">${I('check', 18)} Nessun documento in attesa.</p>`
			}
    </section>
    <section class="col-due"><h2>Scadenze</h2>${
			due
				.map((x) => {
					const d = U.daysTo(x.fields.Scadenza)
					return `<a class="due ${d <= 10 && x.fields.Pagata === false ? 'soon' : ''}" href="#/doc/${x.id}"><span class="due-date"><b>${x.fields.Scadenza.slice(8)}</b>${U.months[Number(x.fields.Scadenza.slice(5, 7)) - 1].slice(0, 3)}</span><span class="due-t">${U.esc(x.title)}<small>${x.fields.Pagata === false ? `da pagare · ${U.money(x.fields.Importo)}` : 'rinnovo o fine'}</small></span></a>`
				})
				.join('') || '<p class="calm">Nessuna scadenza.</p>'
		}</section>
    <section class="col-rec"><h2>Ripresi di recente</h2><div ${F('opendocs')}>${
			(App.state.open.length ? App.state.open : [7, 216, 15])
				.map(U.doc)
				.filter((x) => x && U.mine(x))
				.map((x) => `<a class="rec" href="#/doc/${x.id}">${U.paper(x)}<span>${U.esc(x.title)}</span></a>`)
				.join('') || '<p class="calm">Ancora niente.</p>'
		}</div>
      <h2 class="mt">Ricerche fissate</h2><div class="pins" ${F('savedviews')}>${U.views()
				.map((v) => `<button class="pin" data-act="pin" data-v="${v.id}">${I('pin', 14)} ${v.name}</button>`)
				.join('')}</div>
      <button class="lnk mt" data-act="fake" data-w="permetterebbe di scegliere cosa mostrare in Oggi" ${F('dashboard')}>${I('grip', 14)} Scegli cosa vedere qui</button> · <button class="lnk" data-act="tour" ${F('tour')}>Tour guidato</button></section>
  </div>`
}

// ---------- Archivio ----------
function results() {
	let list = U.docs()
	if (S.pin) list = U.viewDocs(DEMO.savedViews.find((v) => v.id === S.pin))
	if (S.q && !S.ask) list = U.search(S.q, list)
	const c = S.chips
	if (c.tag) list = list.filter((x) => x.tags.includes(c.tag))
	if (c.from) list = list.filter((x) => x.from === c.from)
	if (c.year) list = list.filter((x) => x.created.startsWith(c.year))
	if (c.paid) list = list.filter((x) => x.fields.Pagata === false)
	return [...list].sort((a, b) => (S.sort === 'title' ? a.title.localeCompare(b.title) : S.sort === 'added' ? b.added.localeCompare(a.added) : b.created.localeCompare(a.created)))
}
App.routes.archivio = () => {
	const list = results(),
		all = U.docs()
	const chip = (k, v, label) => `<button class="fc ${S.chips[k] === v ? 'on' : ''}" data-act="chip" data-k="${k}" data-v="${U.esc(v)}">${label}</button>`
	const within = [
		['all', 'Titolo e contenuto', ''],
		['full', 'Testo completo', 'fulltext'],
		['asn', 'Numero d’archivio', 'asn'],
		['like', 'Simili a…', 'morelike'],
		['dups', 'Duplicati', 'duplicates'],
	]
	const months = {}
	list.forEach((x) => {
		const k = x.created.slice(0, 7)
		;(months[k] ||= []).push(x)
	})
	const body = !list.length
		? '<p class="calm big">Nessun documento. Togli un filtro o cerca altro.</p>'
		: S.mode === 'table'
			? `<div class="tbl-wrap"><table class="tbl"><thead><tr><th></th><th>Titolo</th><th>Da</th><th class="hs">Tipo</th><th>Data</th><th class="hs">ASN</th><th class="r">Importo</th></tr></thead><tbody>${list.map((x) => `<tr><td><input type="checkbox" data-act="sel" data-id="${x.id}" ${S.sel.has(x.id) ? 'checked' : ''} aria-label="Seleziona"></td><td><a href="#/doc/${x.id}">${U.hl(x.title, S.q)}</a></td><td>${U.esc(x.from)}</td><td class="hs">${x.type}</td><td class="mono">${U.num(x.created)}</td><td class="hs mono">${x.asn ?? ''}</td><td class="r mono">${U.money(x.fields.Importo)}</td></tr>`).join('')}</tbody></table></div>`
			: Object.entries(months)
					.map(([m, xs]) => `<section class="month"><h2>${U.months[Number(m.slice(5)) - 1]} <span>${m.slice(0, 4)}</span></h2><div class="${S.mode === 'grid' ? 'grid' : 'strip'}">${xs.map((x) => `<article class="dc ${S.sel.has(x.id) ? 'sel' : ''}"><a href="#/doc/${x.id}" class="dc-p">${U.paper(x)}</a><label class="dc-cb"><input type="checkbox" data-act="sel" data-id="${x.id}" ${S.sel.has(x.id) ? 'checked' : ''} aria-label="Seleziona"></label><a href="#/doc/${x.id}" class="dc-t">${U.hl(x.title, S.q)}</a><small>${U.esc(x.from)} · ${U.num(x.created)}</small></article>`).join('')}</div></section>`)
					.join('')
	return `<div class="arch-head"><h1>Archivio</h1><span class="count mono">${list.length} / ${all.length}</span>
    <div class="arch-tools">
      <div class="rel"><button class="b" data-pop="within">${I('search', 16)} ${within.find((w) => w[0] === S.within)[1]}</button><div class="pop" id="pop-within" hidden>${within.map(([k, l, f]) => `<button class="mi" data-act="within" data-v="${k}" ${f ? F(f) : ''}>${l}</button>`).join('')}</div></div>
      <div class="rel"><button class="b" data-pop="sort" ${F('sort')}>${I('sort', 16)} Ordina</button><div class="pop pop-r" id="pop-sort" hidden>${[
				['created', 'Data del documento'],
				['added', 'Data di aggiunta'],
				['title', 'Titolo'],
			]
				.map(([k, l]) => `<button class="mi" data-act="sort" data-v="${k}">${l}${S.sort === k ? ` ${I('check', 14)}` : ''}</button>`)
				.join('')}</div></div>
      <span class="seg" ${F('viewmodes')}>${[
				['timeline', 'cards', 'Linea del tempo'],
				['grid', 'grid', 'Griglia'],
				['table', 'list', 'Tabella'],
			]
				.map(([k, ic, l]) => `<button class="${S.mode === k ? 'on' : ''}" data-act="mode" data-v="${k}" title="${l}">${I(ic, 16)}</button>`)
				.join('')}</span>
      <div class="rel"><button class="b" data-pop="cols" ${F('columns')} title="Colonne della tabella">${I('columns', 16)}</button><div class="pop pop-r" id="pop-cols" hidden>${['Titolo', 'Da', 'Tipo', 'Data', 'Aggiunto', 'ASN', 'Note', 'Proprietario', 'Importo'].map((c) => `<label class="mi"><input type="checkbox" checked> ${c}</label>`).join('')}</div></div>
    </div></div>
  <div class="filters">
    ${S.pin ? `<button class="fc on" data-act="pin" data-v="${S.pin}">${I('pin', 14)} ${DEMO.savedViews.find((v) => v.id === S.pin).name} ${I('x', 12)}</button>` : ''}
    <span class="fl" ${F('filters')}>Etichetta</span>${[...new Set(all.flatMap((x) => x.tags))]
			.filter((t) => t !== 'Inbox')
			.slice(0, 7)
			.map((t) => chip('tag', t, tagChip(t)))
			.join('')}
    <span class="fl" ${F('datefilter')}>Anno</span>${[...new Set(all.map((x) => x.created.slice(0, 4)))]
			.sort()
			.reverse()
			.map((y) => chip('year', y, y))
			.join('')}
    <span class="fl" ${F('fieldquery')}>Campi</span>${chip('paid', '1', 'Da pagare')}
    <div class="rel"><button class="fc" data-pop="more">${I('filter', 14)} Altri filtri</button><div class="pop" id="pop-more" hidden>${['Mittente…', 'Tipo di documento…', 'Percorso di archiviazione…', 'Campo personalizzato…', 'Data di aggiunta…', 'Proprietario…', 'Tipo di file…'].map((l) => mi(l)).join('')}</div></div>
    <button class="fc ghost" data-act="pinsave">${I('pin', 14)} Fissa questa ricerca</button>
  </div>
  ${body}
  <div class="seltray" ${F('bulkedit')} ${S.sel.size ? '' : 'hidden'}><b>${S.sel.size} selezionati</b>${['Etichette', 'Da chi', 'Tipo', 'Percorso', 'Campi', 'Permessi'].map((l) => `<button class="b sm" data-act="bulk" data-w="${l.toLowerCase()}">${l}</button>`).join('')}<button class="b sm" data-act="fake" data-w="unirebbe in un PDF" ${F('merge')}>${I('merge', 14)} Unisci</button><button class="b sm" data-act="fake" data-w="eseguirebbe un workflow" ${F('runworkflow')}>${I('play', 14)} Workflow</button><button class="b sm" data-act="fake" data-w="creerebbe un pacchetto di link" ${F('bundles')}>${I('link', 14)} Pacchetto</button><button class="b sm" data-act="fake" data-w="scaricherebbe uno ZIP" ${F('bulkdownload')}>${I('download', 14)} ZIP</button><button class="b sm" data-act="fake" data-w="invierebbe per email">${I('send', 14)}</button><button class="b sm" data-act="fake" data-w="rielaborerebbe">${I('reprocess', 14)}</button><button class="b sm" data-act="fake" data-w="eliminerebbe">${I('trash', 14)}</button><button class="b sm ghost" data-act="unsel">${I('x', 14)}</button></div>`
}

// ---------- the reader ----------
App.routes.doc = (r) => {
	const x = U.doc(r.args[0])
	if (!x || !U.mine(x)) return `<p class="calm big">${I('lock')} Questo documento non esiste o non è tuo.</p>`
	App.openDoc(x.id)
	const tabs = [
		['notes', `Note${x.notes.length ? ` (${x.notes.length})` : ''}`, 'notes'],
		['versions', `Versioni (${x.versions})`, 'versions'],
		['history', 'Cronologia', 'history'],
		['permissions', 'Chi lo vede', 'permissions'],
		['content', 'Testo letto', 'content'],
		['metadata', 'File e metadati', 'metadata'],
		['duplicates', 'Duplicati', 'duplicates'],
	]
	const dr = {
		notes: `${x.notes.map((n) => `<p class="nt">“${U.esc(n.text)}” <small>— ${n.who}, ${U.num(n.when)}</small></p>`).join('') || '<p class="calm">Nessuna nota.</p>'}<form class="inl" data-form="note"><input placeholder="Aggiungi una nota" aria-label="Nota"><button class="b">Aggiungi</button></form>`,
		versions: `<p>Versione ${x.versions} (attuale), ${U.num(x.added)}</p>${x.versions > 1 ? '<p>Versione 1, 15/01/2026 · <button class="lnk" data-act="fake" data-w="ripristinerebbe la versione 1">ripristina</button></p>' : ''}<button class="b" data-act="fake" data-w="caricherebbe una nuova versione">${I('upload', 16)} Nuova versione</button>`,
		history: `<ol class="hist"><li>${U.num(x.added)} — aggiunto da ${U.user(x.owner).name}</li><li>${U.num(x.added)} — etichette assegnate in automatico</li></ol>`,
		permissions: `<p>Proprietario: <b>${U.user(x.owner).name}</b>. Nessun altro lo vede.</p><button class="b" data-act="fake" data-w="aprirebbe i permessi per utenti e gruppi">Condividi con un utente o gruppo…</button>`,
		content: `<pre class="mono txt">${U.esc(x.content.split(' — ').join('\n'))}</pre>`,
		metadata: `<dl class="kv mono">${[
			['File', `${x.title}.pdf`],
			['Originale', 'scansione.pdf · 412 KB'],
			['MIME', x.mime],
			['Archivio', 'PDF/A · 388 KB'],
			['Checksum', '9f1c…e21a'],
			['Percorso', DEMO.storagePaths.find((p) => p.id === x.path)?.path],
		]
			.map(([k, v]) => `<dt>${k}</dt><dd>${U.esc(v)}</dd>`)
			.join('')}</dl>`,
		duplicates: '<p class="calm">Nessun duplicato trovato.</p>',
	}
	const field = (l, v, f = '') => `<label class="cf" ${f ? F(f) : ''}><span>${l}</span><input value="${U.esc(v)}"></label>`
	return `<div class="reader">
    <div class="rd-top"><a class="b ghost" href="#/archivio">${I('left', 16)} Archivio</a>
      <div class="rd-act"><button class="b" data-act="fake" data-w="scaricherebbe il PDF" ${F('download')}>${I('download', 16)}<span class="hs"> Scarica</span></button><button class="b" data-act="share" ${F('sharelinks')}>${I('share', 16)}<span class="hs"> Condividi</span></button><button class="b" data-act="fake" data-w="stamperebbe" ${F('print')} title="Stampa">${I('printer', 16)}</button><button class="b" data-act="fake" data-w="invierebbe per email" ${F('email')} title="Email">${I('send', 16)}</button>
        <div class="rel"><button class="b" data-pop="dm" title="Altro">${I('more', 16)}</button><div class="pop pop-r" id="pop-dm" hidden>${mi(`${I('download', 16)} Scarica l'originale`)}${mi(`${I('unlock', 16)} Rimuovi password`, 'removepwd')}${mi(`${I('reprocess', 16)} Rileggi il testo (OCR)`, 'reprocess')}${mi(`${I('play', 16)} Esegui workflow`, 'runworkflow')}${mi(`${I('documents', 16)} Trova documenti simili`, 'morelike', 'like', `data-id="${x.id}"`)}${mi(`${I('trash', 16)} Elimina`, 'delete')}</div></div></div></div>
    <div class="rd-grid">
      <aside class="pages" ${F('pdfeditor')}><div class="pages-h">Pagine</div>${Array.from({ length: Math.min(x.pages, 4) }, (_, i) => `<div class="pg ${i === 0 ? 'on' : ''}">${U.paper(x)}<span class="pg-n mono">${i + 1}</span><span class="pg-tools"><button data-act="fake" data-w="ruoterebbe la pagina" title="Ruota">${I('rotate', 13)}</button><button data-act="fake" data-w="dividerebbe qui il documento" title="Dividi qui">${I('scissors', 13)}</button><button data-act="fake" data-w="eliminerebbe la pagina" title="Elimina pagina">${I('trash', 13)}</button></span></div>`).join('')}${x.pages > 4 ? `<small class="mono">+${x.pages - 4}</small>` : ''}</aside>
      <div class="page" ${F('preview')}>${U.paper(x, true)}</div>
      <aside class="card-ed" ${F('edit')}>
        <input class="title-in" value="${U.esc(x.title)}" aria-label="Titolo">
        <p class="meta mono">${x.asn ? `<span ${F('asn')}>N. ${x.asn}</span>` : `<span ${F('asn')}>senza numero d’archivio</span>`} · ${U.num(x.created)}</p>
        ${field('Da', x.from, 'correspondents')}${field('Tipo', x.type, 'doctypes')}
        <label class="cf" ${F('tags')}><span>Etichette</span><div class="tgs">${x.tags.map(tagChip).join(' ')}<button class="lnk" data-act="fake" data-w="aggiungerebbe un'etichetta">+ aggiungi</button></div></label>
        ${Object.entries(x.fields)
					.map(([k, v]) => `<label class="cf" ${F('customfields')}><span>${k}</span><input value="${U.val(v)}"></label>`)
					.join('')}
        <button class="lnk" data-act="fake" data-w="aggiungerebbe un campo personalizzato" ${F('customfields')}>+ campo</button>
        ${field('Archiviato in', DEMO.storagePaths.find((p) => p.id === x.path)?.name, 'storagepaths')}
        <div class="sugg" ${F('suggest')}>${I('sparkle', 15)} Suggerito: ${tagChip('Casa/Utenze')} <button class="lnk" data-act="fake" data-w="applicherebbe il suggerimento">usa</button></div>
        <button class="b pri wide" data-act="saved">Salva</button>
      </aside>
    </div>
    <section class="drawer"><nav>${tabs.map(([k, l, f]) => `<button class="${S.drawer === k ? 'on' : ''}" data-act="drawer" data-v="${k}" ${F(f)}>${l}</button>`).join('')}</nav><div class="dr-body">${dr[S.drawer]}</div></section>
  </div>`
}

// ---------- Raccolte ----------
App.routes.raccolte = () => {
	const block = (title, f, items, add = true) => `<section class="coll" ${F(f)}><div class="coll-h"><h2>${title}</h2>${add ? `<button class="lnk" data-act="attr" data-n="">+ nuovo</button>` : ''}</div><div class="coll-items">${items || '<p class="calm">Niente.</p>'}</div></section>`
	const cnt = (f) => U.docs().filter(f).length
	return `<h1 class="page-h">Raccolte</h1><p class="lead">Tutto ciò che dà ordine all’archivio. Tocca un elemento per vedere i documenti; la matita lo modifica (anche le regole di assegnazione automatica).</p>
  <div class="colls">
    ${block(
			'Etichette',
			'tags',
			DEMO.tags
				.filter(U.mine.bind(U))
				.map((t) => `<span class="it">${tagChip(t.name)}<small class="mono">${cnt((x) => x.tags.includes(t.name))}</small><button class="ed" data-act="attr" data-n="${U.esc(t.name)}" ${F('matching')} title="Modifica">${I('edit', 13)}</button></span>`)
				.join('')
		)}
    ${block(
			'Da chi arrivano',
			'correspondents',
			DEMO.correspondents
				.filter(U.mine.bind(U))
				.slice(0, 12)
				.map((c) => `<span class="it">${U.esc(c.name)}<small class="mono">${cnt((x) => x.from === c.name)}</small><button class="ed" data-act="attr" data-n="${U.esc(c.name)}" title="Modifica">${I('edit', 13)}</button></span>`)
				.join('')
		)}
    ${block(
			'Tipi di documento',
			'doctypes',
			DEMO.types
				.filter(U.mine.bind(U))
				.map((t) => `<span class="it">${t.name}<small class="mono">${cnt((x) => x.type === t.name)}</small><button class="ed" data-act="attr" data-n="${t.name}" title="Modifica">${I('edit', 13)}</button></span>`)
				.join('')
		)}
    ${block(
			'Dove si archiviano i file',
			'storagepaths',
			DEMO.storagePaths
				.filter(U.mine.bind(U))
				.map((p) => `<span class="it wide"><b>${p.name}</b><code>${p.path}</code></span>`)
				.join('')
		)}
    ${block(
			'Campi personalizzati',
			'customfields',
			DEMO.customFields
				.filter(U.mine.bind(U))
				.map((c) => `<span class="it">${c.name}<small>${c.type}</small></span>`)
				.join('')
		)}
    ${block(
			'Ricerche fissate',
			'savedviews',
			U.views()
				.map((v) => `<span class="it">${I('pin', 13)} ${v.name}<small>${v.dashboard ? 'in Oggi' : ''}</small></span>`)
				.join(''),
			false
		)}
    ${block(
			'Link condivisi',
			'sharelinks',
			DEMO.shareLinks
				.filter(U.mine.bind(U))
				.map((l) => `<span class="it wide" ${l.bundle ? F('bundles') : ''}><b>${l.bundle ? `${I('views', 13)} ${l.name}` : U.esc(U.doc(l.doc).title)}</b><small class="mono">/share/${l.slug} · fino al ${U.num(l.expires)}</small></span>`)
				.join('') + `<span class="it wide" ${F('bundles')}><small>Pacchetti: più documenti in un solo link</small></span>`,
			false
		)}
    ${block(
			'Cestino',
			'trash',
			DEMO.trash
				.filter(U.mine.bind(U))
				.map((t) => `<span class="it wide"><b>${t.title}</b><small>eliminato il ${U.num(t.deleted)}</small><button class="lnk" data-act="fake" data-w="ripristinerebbe">ripristina</button></span>`)
				.join(''),
			false
		)}
  </div>`
}

// ---------- Regole ----------
App.routes.regole = () => {
	const wf = DEMO.workflows.filter(U.mine.bind(U))
	return `<h1 class="page-h">Regole</h1><p class="lead">Cosa succede da solo quando arriva o cambia un documento, e da dove arrivano le email.</p>
  <section class="rules" ${F('workflows')}><div class="coll-h"><h2>Automazioni</h2><button class="lnk" data-act="fake" data-w="aprirebbe l'editor delle regole">+ nuova regola</button></div>
    ${wf.map((w) => `<article class="rule"><span class="sw ${w.on ? 'on' : ''}"></span><p><span class="kw">Quando</span> ${w.trigger.toLowerCase()} <span class="kw">allora</span> ${w.actions.toLowerCase()}.</p><button class="b sm" data-act="fake" data-w="aprirebbe la regola">Modifica</button></article>`).join('') || '<p class="calm">Nessuna automazione.</p>'}</section>
  <section class="rules"><div class="coll-h"><h2 ${F('mailaccounts')}>Email</h2><span><button class="lnk" data-act="fake" data-w="collegherebbe Gmail">Gmail</button> · <button class="lnk" data-act="fake" data-w="collegherebbe Outlook">Outlook</button> · <button class="lnk" data-act="fake" data-w="aggiungerebbe una casella IMAP">IMAP</button></span></div>
    ${
			DEMO.mailAccounts
				.filter(U.mine.bind(U))
				.map((a) => `<article class="rule"><span class="sw on"></span><p><b>${a.name}</b> <span class="mono">${a.user} · ${a.server}</span></p><button class="b sm" data-act="fake" data-w="controllerebbe la posta">Controlla ora</button></article>`)
				.join('') || '<p class="calm">Nessuna casella collegata a questo account.</p>'
		}
    <div ${F('mailrules')}>${
			DEMO.mailRules
				.filter(U.mine.bind(U))
				.map((m) => `<article class="rule"><span class="sw on"></span><p><span class="kw">Quando</span> arriva un'email con ${m.filter.toLowerCase()} <span class="kw">allora</span> importa gli allegati (proprietario dalla regola: ${m.assignOwner ? 'sì' : 'no'}) e ${m.action.toLowerCase()}.</p><button class="b sm" data-act="fake" data-w="modificherebbe la regola">Modifica</button></article>`)
				.join('') || '<p class="calm">Nessuna regola email.</p>'
		}</div>
    <details class="processed" ${F('processedmail')}><summary>Email già elaborate</summary>${U.mine({ owner: 'societa' }) ? DEMO.processedMail.map((p) => `<p class="mono">${p.when} · ${p.subject} · ${p.status}</p>`).join('') : '<p class="calm">Nessuna.</p>'}</details></section>`
}

// ---------- Impostazioni ----------
App.routes.impostazioni = (r) => {
	const su = DEMO.me.superuser,
		q = S.setq.toLowerCase()
	const row = (l, c, h = '') => `<div class="srow"><div><b>${l}</b>${h ? `<small>${h}</small>` : ''}</div><div>${c}</div></div>`
	const groups = [
		['aspetto', 'Aspetto', 'uisettings', `${row('Lingua', '<select><option>Italiano</option></select>')}${row('Tema', '<select><option>Come il sistema</option><option>Chiaro</option><option>Scuro</option></select>')}${row('Formato data', '<select><option>16 nov 2026</option></select>')}${row('Aggiornamenti', `<input type="checkbox" checked ${F('updates')} aria-label="Aggiornamenti">`, 'Avvisami quando esce una nuova versione')}${row('Scorciatoie da tastiera', `<button class="b sm" data-act="hotkeys" ${F('hotkeys')}>Mostra</button>`)}`],
		['notifiche', 'Notifiche', 'notifications', `${row('A fine elaborazione', '<input type="checkbox" checked aria-label="Fine">')}${row('Errori', '<input type="checkbox" checked aria-label="Errori">')}`],
		['permessi', 'Nuovi documenti', 'defaultperms', `${row('Proprietario predefinito', `<select><option>${DEMO.me.name}</option></select>`, 'Senza proprietario, un documento è visibile a tutti gli utenti')}${row('Condividi sempre con', '<input placeholder="Nessuno">')}`],
		['profilo', 'Profilo e sicurezza', 'profile', `${row('Email', `<input value="${DEMO.me.id}@…">`)}${row('Password', '<button class="b sm" data-act="fake" data-w="cambierebbe la password">Cambia</button>')}${row('Verifica in due passaggi', '<button class="b sm" data-act="fake" data-w="attiverebbe la 2FA">Attiva</button>')}<div ${F('api')}>${row('Token API', '<code>••••a91f</code>')}</div>`],
		...(su
			? [
					['config', 'Applicazione', 'config', `${row('Titolo e logo', '<input placeholder="Paperless-ngx">')}<div ${F('ocr')}>${row('Lettura del testo (OCR)', '<input value="ita+eng">', 'Lingue, modalità, PDF/A')}</div><div ${F('barcodes')}>${row('Codici a barre', '<input type="checkbox" checked aria-label="Codici">', 'Dividi, numero d’archivio, etichette')}</div>${row('Intelligenza artificiale', '<select><option>Spenta</option><option>Ollama</option></select>')}<div ${F('consumedir')}>${row('Cartella sorvegliata', '<code>/consume</code>', 'dal file di configurazione')}</div><div ${F('collate')}>${row('Fronte/retro', '<code>attivo</code>', 'dal file di configurazione')}</div>`],
					['utenti', 'Utenti e gruppi', 'users', `${DEMO.users.map((u) => row(`<span class="avatar sm" style="background:${u.color}">${u.initials}</span> ${u.full}`, '<button class="b sm" data-act="fake" data-w="modificherebbe l’utente">Modifica</button>', u.kind)).join('')}${row('Gruppi', '<button class="b sm" data-act="fake" data-w="creerebbe un gruppo">Nuovo gruppo</button>', 'Nessun gruppo condiviso')}`],
					['salute', 'Salute del sistema', 'status', `${row('Stato', '<span class="ok">tutto funziona</span>', 'Database, coda, indice, classificatore')}<div ${F('tasks')}>${row('Attività in background', `<span class="mono">${DEMO.tasks.length} recenti, 1 fallita</span>`)}</div><div ${F('logs')}>${row('Log', '<button class="b sm" data-act="logs">Apri</button>')}</div><div ${F('django')}>${row('Amministrazione tecnica', '<button class="b sm" data-act="fake" data-w="aprirebbe Django">Django</button>')}</div>`],
				]
			: []),
	]
	const shown = groups
		.map(([id, title, f, body]) => {
			const plain = `${title} ${body.replace(/<[^>]+>/g, ' ')}`.toLowerCase()
			return !q || plain.includes(q) ? `<section class="sgroup" id="s-${id}" ${F(f)}><h2>${title}</h2>${body}</section>` : ''
		})
		.join('')
	return `<h1 class="page-h">Impostazioni</h1><input class="setq" id="setq" value="${U.esc(S.setq)}" placeholder="Cerca un'impostazione: tema, token, OCR…" aria-label="Cerca impostazioni">${su ? '' : '<p class="lead">La manutenzione (configurazione, utenti, log) è visibile solo all’account di manutenzione.</p>'}${shown || '<p class="calm">Nessuna impostazione trovata.</p>'}`
}

// ---------- behaviour ----------
App.after = (r) => {
	const oq = document.getElementById('oq'),
		res = document.getElementById('ores')
	oq.addEventListener('input', () => {
		const q = oq.value.trim()
		if (!q || S.ask) {
			res.hidden = true
			return
		}
		const docs = U.search(q).slice(0, 5)
		const places = [
			['Archivio', '#/archivio'],
			['Raccolte', '#/raccolte'],
			['Etichette', '#/raccolte'],
			['Regole', '#/regole'],
			['Email', '#/regole'],
			['Cestino', '#/raccolte'],
			['Impostazioni', '#/impostazioni'],
			['Utenti', '#/impostazioni?s=utenti'],
			['Log', '#/impostazioni?s=salute'],
		].filter(([l]) => l.toLowerCase().startsWith(q.toLowerCase()))
		res.innerHTML = `${places.map(([l, h]) => `<a class="mi" href="${h}">${I('right', 15)} Vai a ${l}</a>`).join('')}${docs.map((x) => `<a class="mi" href="#/doc/${x.id}">${I('file', 15)} ${U.hl(x.title, q)}<small>${U.esc(x.from)}</small></a>`).join('')}<button class="mi" data-act="searchall">${I('search', 15)} Tutti i risultati per “${U.esc(q)}”</button>`
		res.hidden = false
	})
	const sq = document.getElementById('setq')
	sq?.addEventListener('input', () => {
		S.setq = sq.value
		const p = sq.selectionStart
		App.render()
		const n = document.getElementById('setq')
		n.focus()
		n.setSelectionRange(p, p)
	})
	if (r.params.get('s')) document.getElementById(`s-${r.params.get('s')}`)?.scrollIntoView({ block: 'start' })
}
App.uploaded = () => {
	const t = document.getElementById('tray')
	t.hidden = false
	t.innerHTML = `${I('check', 16)} Caricato e letto: è in <a href="#/oggi">Da sistemare</a> <button class="lnk" data-act="tray-x">chiudi</button>`
	App.closeSheet()
}
document.addEventListener('submit', (e) => {
	e.preventDefault()
	if (e.target.id === 'omni') {
		const q = document.getElementById('oq').value.trim()
		if (!q) return
		if (S.ask) {
			const a = App.chatAnswer(q)
			return App.sheet(`<p class="pop-h">${I('sparkle', 14)} Risposta</p><p class="ans">${a.text}</p><div class="tgs">${a.src.map((id) => `<a class="pin" href="#/doc/${id}">${I('file', 13)} ${U.esc(U.doc(id).title)}</a>`).join('')}</div><p class="calm sm">Usa solo i documenti che il tuo account può vedere.</p>`)
		}
		S.q = q
		S.pin = null
		location.hash = '#/archivio'
		App.render()
	}
	if (e.target.dataset.form === 'note') App.toast('Nota aggiunta (demo)')
})
document.addEventListener('click', (e) => {
	const pb = e.target.closest('[data-pop]')
	document.querySelectorAll('.pop:not([hidden])').forEach((m) => {
		if (!pb || m.id !== `pop-${pb.dataset.pop}`) m.hidden = true
	})
	if (pb) {
		const m = document.getElementById(`pop-${pb.dataset.pop}`)
		m.hidden = !m.hidden
		e.preventDefault()
		return
	}
	if (!e.target.closest('.omni')) {
		const o = document.getElementById('ores')
		if (o) o.hidden = true
	}
	const t = e.target.closest('[data-act]')
	if (!t) return
	const a = t.dataset.act
	if (a === 'sel') {
		e.stopPropagation()
		const id = Number(t.dataset.id)
		t.checked ? S.sel.add(id) : S.sel.delete(id)
		return App.render()
	}
	e.preventDefault()
	switch (a) {
		case 'as':
			S.sel.clear()
			S.pin = null
			S.chips = {}
			return App.switchUser(t.dataset.u)
		case 'go':
			location.hash = t.dataset.href
			return
		case 'ask':
			S.ask = t.dataset.v === '1'
			App.render()
			document.getElementById('oq').focus()
			return
		case 'chip':
			S.chips[t.dataset.k] = S.chips[t.dataset.k] === t.dataset.v ? '' : t.dataset.v
			return App.render()
		case 'pin':
			S.pin = S.pin === Number(t.dataset.v) ? null : Number(t.dataset.v)
			if (App.route().name !== 'archivio') {
				location.hash = '#/archivio'
				return
			}
			return App.render()
		case 'within':
			S.within = t.dataset.v
			return App.render()
		case 'sort':
			S.sort = t.dataset.v
			return App.render()
		case 'mode':
			S.mode = t.dataset.v
			return App.render()
		case 'unsel':
			S.sel.clear()
			return App.render()
		case 'drawer':
			S.drawer = t.dataset.v
			return App.render()
		case 'accept': {
			const x = U.doc(t.dataset.id)
			x.tags = x.tags.filter((n) => n !== 'Inbox')
			x.inbox = false
			App.toast('Sistemato')
			return App.render()
		}
		case 'like':
			S.q = U.doc(t.dataset.id).from
			S.within = 'like'
			location.hash = '#/archivio'
			return
		case 'searchall':
			S.q = document.getElementById('oq').value
			S.pin = null
			location.hash = '#/archivio'
			return App.render()
		case 'pinsave':
			return App.sheet(`<h2>Fissa questa ricerca</h2><label class="cf"><span>Nome</span><input value="La mia ricerca"></label><label class="ck"><input type="checkbox" checked> Mostrala in Oggi</label><div class="sh-act"><button class="b" data-act="close">Annulla</button><button class="b pri" data-act="fake" data-w="salverebbe la ricerca">Fissa</button></div>`)
		case 'bulk':
			return App.sheet(`<h2>Cambia ${t.dataset.w}</h2><p>Per ${S.sel.size} documenti.</p><input placeholder="Scegli…" aria-label="Valore"><div class="sh-act"><button class="b" data-act="close">Annulla</button><button class="b pri" data-act="fake" data-w="applicherebbe">Applica</button></div>`)
		case 'share':
			return App.sheet(`<h2>Condividi</h2><p class="calm">Un link che si apre senza account.</p><label class="cf"><span>Valido</span><select><option>7 giorni</option><option>30 giorni</option><option>Sempre</option></select></label><div class="sh-act"><button class="b" data-act="close">Chiudi</button><button class="b pri" data-act="fake" data-w="creerebbe e copierebbe il link">Crea link</button></div>`)
		case 'attr':
			return App.sheet(`<h2>${t.dataset.n ? U.esc(t.dataset.n) : 'Nuovo elemento'}</h2><label class="cf"><span>Nome</span><input value="${U.esc(t.dataset.n)}"></label><label class="cf"><span>Assegna in automatico quando</span><select><option>Paperless impara dai documenti</option><option>Contiene una qualsiasi parola</option><option>Contiene tutte le parole</option><option>Contiene esattamente</option><option>Espressione regolare</option><option>Parola simile</option><option>Mai</option></select></label><label class="cf"><span>Proprietario</span><select><option>${DEMO.me.name}</option></select></label><div class="sh-act"><button class="b" data-act="close">Annulla</button><button class="b pri" data-act="fake" data-w="salverebbe">Salva</button></div>`)
		case 'upload':
			return App.sheet(`<h2>Aggiungi documenti</h2><label class="dropstrip big">${I('upload', 26)}<span><b>Trascina qui</b> o <button class="lnk" data-act="do-upload">scegli dal computer</button></span></label><div id="up-box"></div><p class="calm sm">Anche: foto dal telefono, cartella dello scanner, caselle email, API.</p>`)
		case 'do-upload':
			return App.upload('up-box')
		case 'tray-x':
			document.getElementById('tray').hidden = true
			return
		case 'hotkeys':
			return App.sheet(
				`<h2>Scorciatoie</h2><dl class="kv mono">${[
					['/', 'Vai alla casella'],
					['Ctrl S', 'Salva'],
					['← →', 'Documento precedente/successivo'],
					['Esc', 'Chiudi'],
				]
					.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
					.join('')}</dl>`
			)
		case 'logs':
			return App.sheet(`<h2>Log</h2><pre class="mono txt">${DEMO.logs.join('\n')}</pre>`)
		case 'tour':
			return App.sheet(`<h2>Tour</h2><p>1 di 5 — La casella in alto cerca, risponde alle domande e porta dove vuoi.</p><div class="sh-act"><button class="b" data-act="close">Chiudi</button><button class="b pri" data-act="fake" data-w="andrebbe avanti">Avanti</button></div>`)
		case 'saved':
			return App.toast('Salvato (demo)')
		case 'close':
			return App.closeSheet()
		case 'fake':
			return App.fake(t.dataset.w)
	}
})
document.addEventListener('keydown', (e) => {
	if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
		e.preventDefault()
		document.getElementById('oq').focus()
	}
})
window.CHECK_ROUTES = ['#/oggi', '#/doc/7', '#/archivio', '#/raccolte', '#/regole', '#/impostazioni']
window.CHECK_ACTIONS = [['#/oggi', '[data-pop=me]']]
App.start('oggi')
