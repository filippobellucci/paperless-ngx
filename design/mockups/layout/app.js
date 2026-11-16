// Scenario 2 — "Riorganizzato": the look of scenario 1 pushed further, plus a different placement of the views.
//  - a narrow icon rail + a contextual panel replace the long sidebar (filters and saved views live in the panel)
//  - the document list is master-detail: the selected document previews on the right without leaving the list
//  - the document page uses a vertical section nav instead of 8 tabs; actions are a toolbar
//  - "Gestisci" merges Attributi, Viste, Link, Workflow and Cestino; "Sistema" merges the administration screens
//  - global search becomes a command palette (Ctrl+K) that also jumps to screens and actions
//  - "Da elaborare" is a dedicated screen for the Inbox tag, with suggestions to accept
const S = { q: '', mode: 'title-content', sort: 'created', viewmode: 'list', facet: {}, sel: new Set(), focus: null, view: null }
const tagChip = (n) => {
	const t = U.tag(n)
	return `<span class="chip" style="--t:${t.color}">${U.esc(n)}</span>`
}
const menu = (id, items, right) => `<div class="pop ${right ? 'pop-right' : ''}" id="pop-${id}" hidden>${items}</div>`
const popBtn = (id, label, cls = 'btn', f = '') => `<button class="${cls}" data-pop="${id}" ${f}>${label}</button>`
const mi = (label, f = '', act = 'fake', extra = '') =>
	`<button class="pop-item" ${f ? F(f) : ''} data-act="${act}" data-w="${U.esc(
		label
			.replace(/<[^>]+>/g, '')
			.trim()
			.toLowerCase()
	)}" ${extra}>${label}</button>`

// ---------- frame: rail, contextual panel, top bar ----------
App.frame = (r) => {
	const n = r.name,
		su = DEMO.me.superuser
	const rl = (route, icon, label, f, on, badge = '') => `<a class="rail-btn ${on ? 'on' : ''}" href="#/${route}" ${f ? F(f) : ''} title="${label}">${I(icon, 20)}<span>${label}</span>${badge ? `<b class="badge">${badge}</b>` : ''}</a>`
	document.getElementById('rail').innerHTML = `
    <a class="rail-logo" href="#/home" title="Paperless-ngx">${I('documents', 20)}</a>
    <button class="rail-add" data-act="upload-drawer" ${F('upload')} title="Carica">${I('plus', 22)}</button>
    ${rl('home', 'dashboard', 'Home', 'dashboard', n === 'home')}
    ${rl('docs', 'documents', 'Documenti', 'filters', n === 'docs' || n === 'doc')}
    ${rl('inbox', 'inbox', 'Da elaborare', 'suggest', n === 'inbox', U.inbox().length || '')}
    ${rl('manage/tags', 'attributes', 'Gestisci', 'tags', n === 'manage')}
    ${rl('mail', 'mail', 'Posta', 'mailaccounts', n === 'mail')}
    ${rl(su ? 'system/settings' : 'system/settings', 'gear', su ? 'Sistema' : 'Impostazioni', 'uisettings', n === 'system')}
    <div class="rail-spacer"></div>
    <button class="rail-btn" data-act="chat" ${F('chat')} title="Chat">${I('chat', 20)}<span>Chat</span></button>
    <div class="rel"><button class="rail-btn" data-pop="notif" ${F('notifications')} title="Notifiche">${I('bell', 20)}<span>Avvisi</span><b class="badge">2</b></button>
      ${menu('notif', `<div class="pop-head">Notifiche</div><div class="pop-note">Bolletta luce: elaborazione riuscita</div><div class="pop-note">scansione_0042.pdf: duplicato, non importato</div>`)}</div>
    <div class="rel"><button class="rail-me" data-pop="me" title="Account"><span class="avatar" style="background:${DEMO.me.color}">${DEMO.me.initials}</span></button>
      ${menu('me', `<div class="pop-head">${DEMO.me.name} · ${DEMO.me.kind}</div>${mi(`${I('profile')} Profilo e sicurezza`, 'profile', 'go', 'data-href="#/system/profile"')}${mi(`${I('help')} Documentazione`, 'docs')}${mi(`${I('logout')} Esci`, 'logout')}<div class="pop-head">Prova come (demo)</div>${App.accountsHtml('pop-item')}`)}</div>`
	const pl = (route, icon, label, on, f = '', extra = '') => `<a class="pl ${on ? 'on' : ''}" href="#/${route}" ${f ? F(f) : ''}>${I(icon)}<span>${label}</span>${extra}</a>`
	let panel = ''
	if (n === 'docs' || n === 'doc') {
		const docs = U.docs()
		const facet = (key, title, icon, values, f) => `<details class="facet" open ${f ? F(f) : ''}><summary>${I(icon)} ${title}</summary>${values.map(([v, label, c]) => `<button class="pl ${S.facet[key] === v ? 'on' : ''}" data-act="facet" data-k="${key}" data-v="${U.esc(v)}">${label}<small>${c}</small></button>`).join('')}</details>`
		const count = (f) => docs.filter(f).length
		panel = `<div class="panel-title">Documenti</div>
      ${pl('docs', 'documents', 'Tutti i documenti', n === 'docs' && !S.view, '', `<small>${docs.length}</small>`)}
      <div class="panel-sub" ${F('savedviews')}>Viste salvate <button class="mini" data-act="saveview" title="Salva la vista attuale">${I('plus', 14)}</button></div>
      ${U.views()
				.map((v) => `<button class="pl ${S.view === v.id ? 'on' : ''}" data-act="view" data-v="${v.id}">${I('views')}<span>${v.name}</span><small>${U.viewDocs(v).length}</small></button>`)
				.join('')}
      ${
				App.state.open.length
					? `<div class="panel-sub" ${F('opendocs')}>Aperti di recente</div>${App.state.open
							.map((id) => {
								const x = U.doc(id)
								return x && U.mine(x) ? pl(`doc/${id}`, 'file', U.esc(x.title), n === 'doc' && r.args[0] == id) : ''
							})
							.join('')}`
					: ''
			}
      <div class="panel-sub">Filtri ${Object.values(S.facet).some(Boolean) ? '<button class="mini" data-act="clear">azzera</button>' : ''}</div>
      ${facet(
				'tag',
				'Etichette',
				'tag',
				[...new Set(docs.flatMap((x) => x.tags))].sort().map((t) => [t, tagChip(t), count((x) => x.tags.includes(t))]),
				'filters'
			)}
      ${facet(
				'from',
				'Corrispondenti',
				'person',
				[...new Set(docs.map((x) => x.from))]
					.sort()
					.slice(0, 8)
					.map((c) => [c, U.esc(c), count((x) => x.from === c)])
			)}
      ${facet(
				'type',
				'Tipi di documento',
				'hash',
				[...new Set(docs.map((x) => x.type))].sort().map((c) => [c, c, count((x) => x.type === c)])
			)}
      ${facet(
				'year',
				'Data di creazione',
				'calendar',
				[...new Set(docs.map((x) => x.created.slice(0, 4)))]
					.sort()
					.reverse()
					.map((y) => [y, y, count((x) => x.created.startsWith(y))]),
				'datefilter'
			)}
      ${facet(
				'paid',
				'Campi: Pagata',
				'fields',
				[
					['no', 'Da pagare', count((x) => x.fields.Pagata === false)],
					['si', 'Pagata', count((x) => x.fields.Pagata === true)],
				],
				'fieldquery'
			)}
      <details class="facet"><summary>${I('folder')} Percorso · ${I('lock')} Proprietario</summary>${DEMO.storagePaths
				.filter(U.mine.bind(U))
				.map((p) => `<button class="pl" data-act="fake" data-w="filtrerebbe per percorso">${p.name}</button>`)
				.join('')}<button class="pl" data-act="fake" data-w="filtrerebbe per proprietario">Proprietario: io</button></details>`
	} else if (n === 'manage') {
		const s = r.args[0] || 'tags'
		panel = `<div class="panel-title">Gestisci</div><div class="panel-sub">Attributi</div>${pl('manage/tags', 'tag', 'Etichette', s === 'tags', 'tags')}${pl('manage/correspondents', 'person', 'Corrispondenti', s === 'correspondents', 'correspondents')}${pl('manage/types', 'hash', 'Tipi di documento', s === 'types', 'doctypes')}${pl('manage/paths', 'folder', 'Percorsi di archiviazione', s === 'paths', 'storagepaths')}${pl('manage/fields', 'fields', 'Campi personalizzati', s === 'fields', 'customfields')}
      <div class="panel-sub">Organizzazione</div>${pl('manage/views', 'views', 'Viste salvate', s === 'views', 'savedviews')}${pl('manage/workflows', 'workflow', 'Workflow', s === 'workflows', 'workflows')}${pl('manage/shares', 'link', 'Link condivisi', s === 'shares', 'sharelinks')}${pl('manage/trash', 'trash', 'Cestino', s === 'trash', 'trash')}`
	} else if (n === 'system') {
		const s = r.args[0] || 'settings'
		panel = `<div class="panel-title">${su ? 'Sistema' : 'Impostazioni'}</div><div class="panel-sub">Per me</div>${pl('system/settings', 'sun', 'Interfaccia', s === 'settings', 'uisettings')}${pl('system/permissions', 'lock', 'Permessi predefiniti', s === 'permissions', 'defaultperms')}${pl('system/notifications', 'bell', 'Notifiche', s === 'notifications')}${pl('system/profile', 'profile', 'Profilo e sicurezza', s === 'profile', 'profile')}
      ${
				su
					? `<div class="panel-sub">Applicazione</div>${pl('system/config', 'config', 'Configurazione', s === 'config', 'config')}${pl('system/ocr', 'scan', 'OCR', s === 'ocr', 'ocr')}${pl('system/barcodes', 'barcode', 'Codici a barre', s === 'barcodes', 'barcodes')}${pl('system/ai', 'sparkle', 'AI', s === 'ai')}
      <div class="panel-sub">Amministrazione</div>${pl('system/users', 'users', 'Utenti e gruppi', s === 'users', 'users')}${pl('system/tasks', 'tasks', 'Attività', s === 'tasks', 'tasks')}${pl('system/logs', 'logs', 'Log', s === 'logs', 'logs')}${pl('system/status', 'status', 'Stato del sistema', s === 'status', 'status')}`
					: ''
			}`
	} else if (n === 'mail') {
		panel = `<div class="panel-title">Posta</div>${pl('mail', 'mail', 'Caselle e regole', true)}<p class="panel-note">Le caselle hanno un proprietario: l'account aziendale vede solo le sue.</p>`
	} else {
		panel = `<div class="panel-title">Home</div><div class="panel-sub">In dashboard</div>${U.views()
			.filter((v) => v.dashboard)
			.map((v) => `<button class="pl" data-act="view" data-v="${v.id}">${I('views')}<span>${v.name}</span></button>`)
			.join('')}<button class="pl" data-act="fake" data-w="permetterebbe di scegliere e riordinare i widget">${I('grip')}<span>Personalizza dashboard</span></button><button class="pl" data-act="tour" ${F('tour')}>${I('tour')}<span>Tour guidato</span></button>`
	}
	document.getElementById('panel').innerHTML = panel
	document.getElementById('bar').innerHTML = `<button class="burger" data-act="toggle-panel" aria-label="Pannello">${I('menu', 20)}</button>
    <button class="palette-btn" data-act="palette" ${F('globalsearch')}>${I('search')} <span>Cerca documenti o vai a…</span><kbd>Ctrl K</kbd></button>
    <span class="who" title="Account">${DEMO.me.name}</span>`
	document.getElementById('extras').innerHTML = `<div class="tray" id="tray" ${F('uploadtray')} hidden></div>`
}

// ---------- home ----------
App.routes.home = () => {
	const docs = U.docs(),
		inbox = U.inbox()
	const due = docs.filter((x) => x.fields.Scadenza && x.fields.Pagata === false).sort((a, b) => a.fields.Scadenza.localeCompare(b.fields.Scadenza))
	return `<div class="head"><h1>Buongiorno, ${DEMO.me.name}</h1><p class="sub">Lunedì 16 novembre 2026</p></div>
  <div class="kpis" ${F('stats')}>
    <a class="kpi accent" href="#/inbox"><b>${inbox.length}</b><span>da elaborare</span></a>
    <div class="kpi"><b>${docs.length}</b><span>documenti</span></div><div class="kpi"><b>${due.length}</b><span>scadenze aperte</span></div><div class="kpi"><b>${new Set(docs.map((x) => x.mime)).size}</b><span>tipi di file · ${(docs.length * 2.3).toFixed(0)}k caratteri</span></div>
  </div>
  <div class="cols" ${F('dashboard')}>
    <section class="box"><div class="box-head"><h2>${I('inbox')} Da elaborare</h2><a href="#/inbox">Apri</a></div>${
			inbox
				.slice(0, 4)
				.map((x) => `<a class="line" href="#/doc/${x.id}"><span class="thumb-s">${U.paper(x)}</span><span><b>${U.esc(x.title)}</b><small>${U.esc(x.from)} · ${U.num(x.added)}</small></span></a>`)
				.join('') || '<p class="muted">Niente da elaborare.</p>'
		}</section>
    <section class="box"><div class="box-head"><h2>${I('calendar')} Scadenze</h2></div>${due.map((x) => `<a class="line" href="#/doc/${x.id}"><span class="date-badge"><b>${x.fields.Scadenza.slice(8)}</b>${U.months[Number(x.fields.Scadenza.slice(5, 7)) - 1].slice(0, 3)}</span><span><b>${U.esc(x.title)}</b><small>${U.money(x.fields.Importo)}</small></span></a>`).join('') || '<p class="muted">Nessuna.</p>'}</section>
    ${U.views()
			.filter((v) => v.dashboard)
			.map(
				(v) =>
					`<section class="box" ${F('savedviews')}><div class="box-head"><h2>${I('views')} ${v.name}</h2><button class="link" data-act="view" data-v="${v.id}">Tutti</button></div>${U.viewDocs(v)
						.slice(0, 4)
						.map(
							(x) =>
								`<a class="line" href="#/doc/${x.id}"><span><b>${U.esc(x.title)}</b><small>${x.tags
									.filter((t) => t !== 'Inbox')
									.map(tagChip)
									.join(' ')}</small></span></a>`
						)
						.join('')}</section>`
			)
			.join('')}
    <section class="box drop" ${F('dragdrop')}><div class="box-head"><h2>${I('upload')} Aggiungi documenti</h2></div><p>Trascina i file in qualsiasi punto della pagina, oppure <button class="link" data-act="upload-drawer">scegli dal computer</button>.</p><p class="muted small">Arrivano anche dalla cartella sorvegliata e dalle caselle email.</p></section>
  </div>`
}

// ---------- document list (master-detail) ----------
function list() {
	let docs = S.view ? U.viewDocs(DEMO.savedViews.find((v) => v.id === S.view)) : U.docs()
	if (S.q) docs = U.search(S.q, docs)
	const f = S.facet
	if (f.tag) docs = docs.filter((x) => x.tags.includes(f.tag))
	if (f.from) docs = docs.filter((x) => x.from === f.from)
	if (f.type) docs = docs.filter((x) => x.type === f.type)
	if (f.year) docs = docs.filter((x) => x.created.startsWith(f.year))
	if (f.paid) docs = docs.filter((x) => x.fields.Pagata === (f.paid === 'si'))
	return [...docs].sort((a, b) => (S.sort === 'title' ? a.title.localeCompare(b.title) : S.sort === 'added' ? b.added.localeCompare(a.added) : b.created.localeCompare(a.created)))
}
App.routes.docs = () => {
	const docs = list()
	if (!S.focus || !docs.some((x) => x.id === S.focus)) S.focus = docs[0]?.id
	const x = U.doc(S.focus)
	const modes = [
		['title-content', 'Titolo e contenuto', ''],
		['fulltext', 'Testo completo', 'fulltext'],
		['title', 'Solo titolo', ''],
		['asn', 'Numero d’archivio', 'asn'],
		['fields', 'Campi personalizzati', ''],
		['mime', 'Tipo di file', ''],
		['morelike', 'Simili a…', 'morelike'],
		['dups', 'Duplicati', 'duplicates'],
	]
	const active = Object.entries(S.facet).filter(([, v]) => v)
	return `<div class="head row"><h1>${S.view ? DEMO.savedViews.find((v) => v.id === S.view).name : 'Documenti'}</h1>
    <div class="tools">
      <div class="search"><div class="rel">${popBtn('mode', `${modes.find((m) => m[0] === S.mode)[1]} ${I('down', 12)}`, 'btn ghost sm')}${menu('mode', modes.map(([k, l, ff]) => `<button class="pop-item" data-act="mode" data-m="${k}" ${ff ? F(ff) : ''}>${l}</button>`).join(''))}</div><input id="lq" value="${U.esc(S.q)}" placeholder="Cerca qui" aria-label="Cerca"></div>
      <div class="rel">${popBtn('sort', `${I('sort')} Ordina`, 'btn sm', F('sort'))}${menu(
				'sort',
				[
					['created', 'Data di creazione'],
					['added', 'Data di aggiunta'],
					['title', 'Titolo'],
				]
					.map(([k, l]) => `<button class="pop-item" data-act="sort" data-s="${k}">${l}${S.sort === k ? ` ${I('check', 14)}` : ''}</button>`)
					.join(''),
				true
			)}</div>
      <div class="seg" ${F('viewmodes')}>${[
				['list', 'list'],
				['grid', 'grid'],
			]
				.map(([m, ic]) => `<button class="${S.viewmode === m ? 'on' : ''}" data-act="viewmode" data-m="${m}" aria-label="${m}">${I(ic)}</button>`)
				.join('')}</div>
      <div class="rel">${popBtn('cols', I('columns'), 'btn sm', F('columns'))}${menu('cols', ['Corrispondente', 'Etichette', 'Tipo', 'Creato', 'Aggiunto', 'ASN', 'Note', 'Proprietario', 'Importo'].map((c) => `<label class="pop-item"><input type="checkbox" checked> ${c}</label>`).join(''), true)}</div>
      <button class="btn sm" data-act="saveview">${I('save')} Salva vista</button>
    </div></div>
  ${active.length ? `<div class="active-filters">${active.map(([k, v]) => `<button class="chip removable" data-act="facet" data-k="${k}" data-v="${U.esc(v)}">${U.esc(v)} ${I('x', 12)}</button>`).join('')}</div>` : ''}
  <div class="md">
    <div class="md-list ${S.viewmode}">
      ${
				!docs.length
					? '<p class="muted pad">Nessun documento con questi filtri.</p>'
					: docs
							.map(
								(d) => `<div class="item ${d.id === S.focus ? 'focus' : ''} ${S.sel.has(d.id) ? 'sel' : ''}" data-act="focus" data-id="${d.id}">
        <input type="checkbox" data-act="sel" data-id="${d.id}" ${S.sel.has(d.id) ? 'checked' : ''} aria-label="Seleziona">
        ${S.viewmode === 'grid' ? `<span class="thumb-m">${U.paper(d)}</span>` : ''}
        <span class="item-main"><b>${U.hl(d.title, S.q)}</b><small>${U.esc(d.from)} · ${d.type}${d.asn ? ` · ASN ${d.asn}` : ''}</small><span class="chips">${d.tags.map(tagChip).join('')}</span></span>
        <span class="item-end">${U.num(d.created)}<small>${U.money(d.fields.Importo)}</small></span></div>`
							)
							.join('')
			}
    </div>
    <aside class="md-preview" ${F('preview')}>${
			x
				? `<div class="pv-head"><b>${U.esc(x.title)}</b><a class="btn sm primary" href="#/doc/${x.id}">${I('edit')} Apri</a></div><div class="pv-paper">${U.paper(x, true)}</div>
      <dl class="facts"><dt>Corrispondente</dt><dd>${U.esc(x.from)}</dd><dt>Creato</dt><dd>${U.date(x.created)}</dd><dt>Tipo</dt><dd>${x.type}</dd>${Object.entries(x.fields)
				.map(([k, v]) => `<dt>${k}</dt><dd>${U.val(v)}</dd>`)
				.join('')}</dl>
      <div class="pv-actions"><button class="btn sm" data-act="fake" data-w="scaricherebbe il PDF">${I('download')}</button><button class="btn sm" data-act="share" data-id="${x.id}">${I('share')}</button><button class="btn sm" data-act="morelike" data-id="${x.id}">${I('documents')} Simili</button></div>`
				: '<p class="muted pad">Seleziona un documento per vederne l’anteprima.</p>'
		}</aside>
  </div>
  <div class="bulkbar" ${F('bulkedit')} ${S.sel.size ? '' : 'hidden'}><b>${S.sel.size} selezionati</b>
    ${['Etichette', 'Corrispondente', 'Tipo', 'Percorso', 'Campi', 'Permessi'].map((l) => `<button class="btn sm" data-act="bulk" data-w="${l.toLowerCase()}">${l}</button>`).join('')}
    <div class="rel">${popBtn('bmore', `${I('more')} Azioni`, 'btn sm')}${menu('bmore', `${mi(`${I('merge')} Unisci`, 'merge')}${mi(`${I('rotate')} Ruota`)}${mi(`${I('reprocess')} Rielabora`)}${mi(`${I('play')} Esegui workflow`, 'runworkflow')}${mi(`${I('send')} Invia per email`)}${mi(`${I('link')} Pacchetto di link`, 'bundles')}${mi(`${I('trash')} Elimina`)}`)}</div>
    <button class="btn sm" data-act="fake" data-w="scaricherebbe uno ZIP" ${F('bulkdownload')}>${I('download')} ZIP</button><button class="btn sm ghost" data-act="unsel">${I('x')}</button></div>`
}

// ---------- document page: vertical sections ----------
App.routes.doc = (r) => {
	const x = U.doc(r.args[0])
	if (!x || !U.mine(x)) return `<p class="muted pad">${I('lock')} Documento non trovato o senza permesso.</p>`
	App.openDoc(x.id)
	const sec = r.args[1] || 'details'
	const secs = [
		['details', 'Dettagli', 'edit', 'edit'],
		['content', 'Testo riconosciuto', 'logs', 'content'],
		['notes', `Note${x.notes.length ? ` · ${x.notes.length}` : ''}`, 'note', 'notes'],
		['versions', `Versioni · ${x.versions}`, 'versions', 'versions'],
		['history', 'Cronologia', 'history', 'history'],
		['permissions', 'Permessi', 'lock', 'permissions'],
		['metadata', 'Metadati', 'info', 'metadata'],
		['duplicates', 'Duplicati', 'dup', 'duplicates'],
	]
	const fr = (l, c) => `<label class="field"><span>${l}</span>${c}</label>`
	const body =
		{
			details: `<div class="fgrid">${fr('Titolo', `<input value="${U.esc(x.title)}">`)}${fr('Data di creazione', `<input type="date" value="${x.created}">`)}${fr('Corrispondente', `<select ${F('correspondents')}><option>${U.esc(x.from)}</option></select>`)}${fr('Tipo di documento', `<select ${F('doctypes')}><option>${x.type}</option></select>`)}${fr('Percorso', `<select ${F('storagepaths')}><option>${DEMO.storagePaths.find((p) => p.id === x.path)?.name}</option></select>`)}${fr('Numero d’archivio (ASN)', `<input value="${x.asn ?? ''}" ${F('asn')}>`)}</div>
      ${fr('Etichette', `<div class="taginput" ${F('tags')}>${x.tags.map(tagChip).join('')}<button class="mini" data-act="fake" data-w="aggiungerebbe un'etichetta">${I('plus', 14)}</button></div>`)}
      <h3>Campi personalizzati</h3><div class="fgrid" ${F('customfields')}>${Object.entries(x.fields)
				.map(([k, v]) => fr(k, `<input value="${U.val(v)}">`))
				.join('')}<button class="btn sm" data-act="fake" data-w="aggiungerebbe un campo">${I('plus')} Aggiungi campo</button></div>
      <div class="suggest" ${F('suggest')}>${I('sparkle')} Suggerimenti: ${tagChip('Casa/Utenze')} <span class="chip">Enel Energia</span> <button class="link" data-act="fake" data-w="applicherebbe i suggerimenti">Applica</button></div>`,
			content: `<textarea class="mono" rows="14">${U.esc(x.content.split(' — ').join('\n'))}</textarea>`,
			notes: `${x.notes.map((n) => `<div class="note"><p>${U.esc(n.text)}</p><small>${n.who} · ${U.num(n.when)}</small></div>`).join('') || '<p class="muted">Nessuna nota.</p>'}<textarea rows="3" placeholder="Scrivi una nota" aria-label="Nota"></textarea><button class="btn sm primary" data-act="fake" data-w="aggiungerebbe la nota">Aggiungi</button>`,
			versions: `<div class="note"><b>Versione ${x.versions}</b> (attuale) · ${U.num(x.added)}</div>${x.versions > 1 ? '<div class="note">Versione 1 · 15/01/2026 <button class="link" data-act="fake" data-w="ripristinerebbe la versione 1">Ripristina</button></div>' : ''}<button class="btn sm" data-act="fake" data-w="caricherebbe una nuova versione">${I('upload')} Carica nuova versione</button>`,
			history: `<ul class="tl"><li><b>Creato</b> da ${U.user(x.owner).name} · ${U.num(x.added)}</li><li><b>Modificato</b>: etichette · ${U.num(x.added)}</li></ul>`,
			permissions: `<div class="fgrid">${fr('Proprietario', `<select><option>${U.user(x.owner).name}</option></select>`)}${fr('Può vedere', '<input placeholder="Nessun altro">')}${fr('Può modificare', '<input placeholder="Nessun altro">')}</div>`,
			metadata: `<dl class="facts">${[
				['Nome file', `${x.title}.pdf`],
				['Originale', 'scansione.pdf · 412 KB'],
				['MIME', x.mime],
				['Checksum originale', '9f1c…e21a'],
				['Archivio', 'PDF/A · 388 KB'],
				['Aggiunto', U.num(x.added)],
			]
				.map(([k, v]) => `<dt>${k}</dt><dd>${U.esc(v)}</dd>`)
				.join('')}</dl>`,
			duplicates: '<p class="muted">Nessun duplicato.</p>',
		}[sec] || ''
	return `<div class="doc-top"><a class="btn sm ghost" href="#/docs">${I('back')} Documenti</a><h1>${U.esc(x.title)}</h1>
    <div class="toolbar">
      <button class="btn sm" data-act="fake" data-w="scaricherebbe il PDF" ${F('download')} title="Scarica">${I('download')}</button><button class="btn sm" data-act="fake" data-w="stamperebbe" ${F('print')} title="Stampa">${I('printer')}</button><button class="btn sm" data-act="fake" data-w="invierebbe per email" ${F('email')} title="Email">${I('send')}</button><button class="btn sm" data-act="share" data-id="${x.id}" ${F('sharelinks')} title="Condividi">${I('share')}</button>
      <div class="rel">${popBtn('dmore', `${I('more')}`, 'btn sm')}${menu('dmore', `${mi(`${I('download')} Scarica originale`)}${mi(`${I('pdf')} Editor PDF (ruota, dividi, elimina pagine)`, 'pdfeditor')}${mi(`${I('unlock')} Rimuovi password`, 'removepwd')}${mi(`${I('reprocess')} Rielabora`, 'reprocess')}${mi(`${I('play')} Esegui workflow`, 'runworkflow')}${mi(`${I('documents')} Documenti simili`, 'morelike', 'morelike', `data-id="${x.id}"`)}${mi(`${I('trash')} Elimina`, 'delete')}`, true)}</div>
      <button class="btn sm primary" data-act="saved">${I('save')} Salva</button></div></div>
  <div class="doc-grid">
    <nav class="secnav">${secs.map(([k, l, ic, f]) => `<a class="${sec === k ? 'on' : ''}" href="#/doc/${x.id}/${k}" ${F(f)}>${I(ic)} ${l}</a>`).join('')}</nav>
    <section class="secbody">${body}<div class="foot"><button class="btn sm ghost" data-act="fake" data-w="scarterebbe le modifiche">Scarta</button><button class="btn sm" data-act="fake" data-w="salverebbe e aprirebbe il successivo">Salva e prossimo</button><button class="btn sm primary" data-act="saved">Salva</button></div></section>
    <aside class="doc-paper" ${F('preview')}>${U.paper(x, true)}<p class="muted small center">Pagina 1 di ${x.pages}</p></aside>
  </div>`
}

// ---------- inbox processing ----------
App.routes.inbox = () => {
	const items = U.inbox()
	return `<div class="head"><h1>Da elaborare</h1><p class="sub">Documenti con l'etichetta Inbox. Controlla i suggerimenti e togli l'etichetta quando hai finito.</p></div>
  ${
		items
			.map(
				(x) => `<div class="inrow"><span class="thumb-m">${U.paper(x)}</span><div class="inrow-main"><a href="#/doc/${x.id}"><b>${U.esc(x.title)}</b></a><small>${U.esc(x.from)} · ${x.type} · aggiunto ${U.num(x.added)}</small>
    <div class="suggest">${I('sparkle')} Suggeriti: ${x.tags
			.filter((t) => t !== 'Inbox')
			.map(tagChip)
			.join(' ')} <span class="chip">${U.esc(x.from)}</span></div></div>
    <div class="inrow-act"><button class="btn sm primary" data-act="done" data-id="${x.id}">${I('check')} Fatto</button><a class="btn sm" href="#/doc/${x.id}">${I('edit')} Modifica</a></div></div>`
			)
			.join('') || '<p class="muted pad">Niente da elaborare. Ottimo.</p>'
	}`
}

// ---------- manage hub ----------
App.routes.manage = (r) => {
	const s = r.args[0] || 'tags'
	const titles = { tags: 'Etichette', correspondents: 'Corrispondenti', types: 'Tipi di documento', paths: 'Percorsi di archiviazione', fields: 'Campi personalizzati', views: 'Viste salvate', workflows: 'Workflow', shares: 'Link condivisi', trash: 'Cestino' }
	const attr = { tags: DEMO.tags, correspondents: DEMO.correspondents, types: DEMO.types, paths: DEMO.storagePaths, fields: DEMO.customFields }[s]
	let body
	if (attr) {
		const rows = attr.filter(U.mine.bind(U))
		body = `<div class="cards">${rows.map((o) => `<div class="acard"><div class="acard-top">${s === 'tags' ? tagChip(o.name) : `<b>${U.esc(o.name)}</b>`}<button class="mini" data-act="attr" data-n="${U.esc(o.name)}" ${F('matching')} title="Modifica">${I('edit', 14)}</button></div><small>${s === 'paths' ? `<code>${o.path}</code>` : s === 'fields' ? o.type : 'Assegnazione automatica'}</small><small>Proprietario: ${o.owner ? U.user(o.owner).name : 'nessuno'}</small></div>`).join('')}</div>`
	} else if (s === 'views')
		body = `<div class="cards">${U.views()
			.map((v) => `<div class="acard"><b>${v.name}</b><label><input type="checkbox" ${v.dashboard ? 'checked' : ''}> In home</label><label><input type="checkbox" ${v.sidebar ? 'checked' : ''}> Nel pannello</label></div>`)
			.join('')}</div>`
	else if (s === 'workflows')
		body = `${
			DEMO.workflows
				.filter(U.mine.bind(U))
				.map((w) => `<div class="rule"><span class="toggle ${w.on ? 'on' : ''}"></span><div><b>${w.name}</b><small>Quando: ${w.trigger}</small><small>Allora: ${w.actions}</small></div><button class="btn sm" data-act="fake" data-w="aprirebbe il workflow">Modifica</button></div>`)
				.join('') || '<p class="muted">Nessun workflow.</p>'
		}`
	else if (s === 'shares')
		body = `<div class="seg wide"><button class="on" ${F('sharelinks')}>Link</button><button ${F('bundles')}>Pacchetti</button></div>${
			DEMO.shareLinks
				.filter(U.mine.bind(U))
				.map((l) => `<div class="rule"><div><b>${l.bundle ? l.name : U.esc(U.doc(l.doc).title)}</b><small>/share/${l.slug} · scade ${U.num(l.expires)}</small></div><button class="btn sm" data-act="fake" data-w="copierebbe il link">Copia</button></div>`)
				.join('') || '<p class="muted">Nessun link.</p>'
		}`
	else
		body = `${DEMO.trash
			.filter(U.mine.bind(U))
			.map((t) => `<div class="rule"><div><b>${t.title}</b><small>Eliminato il ${U.num(t.deleted)} · eliminazione definitiva dopo 30 giorni</small></div><button class="btn sm" data-act="fake" data-w="ripristinerebbe">Ripristina</button></div>`)
			.join('')}<button class="btn sm" data-act="fake" data-w="svuoterebbe il cestino">Svuota cestino</button>`
	return `<div class="head row"><h1>${titles[s]}</h1><div class="tools">${attr || s === 'workflows' ? `<button class="btn primary" data-act="${s === 'workflows' ? 'fake' : 'attr'}" data-n="" data-w="aprirebbe l'editor dei workflow">${I('plus')} Nuovo</button>` : ''}</div></div>${body}`
}

App.routes.mail = () => `<div class="head row"><h1>Posta</h1><div class="tools"><button class="btn" data-act="fake" data-w="collegherebbe Gmail">Collega Gmail</button><button class="btn" data-act="fake" data-w="collegherebbe Outlook">Collega Outlook</button><button class="btn primary" data-act="fake" data-w="aggiungerebbe una casella IMAP">${I('plus')} Casella IMAP</button></div></div>
  <div class="cols three"><section class="box" ${F('mailaccounts')}><div class="box-head"><h2>${I('mail')} Caselle</h2></div>${
		DEMO.mailAccounts
			.filter(U.mine.bind(U))
			.map((a) => `<div class="line"><span><b>${a.name}</b><small>${a.server} · ${a.user}</small></span></div><button class="btn sm" data-act="fake" data-w="controllerebbe la posta">Elabora ora</button>`)
			.join('') || '<p class="muted">Nessuna casella per questo account.</p>'
	}</section>
  <section class="box" ${F('mailrules')}><div class="box-head"><h2>${I('filter')} Regole</h2><button class="link" data-act="fake" data-w="aggiungerebbe una regola">Nuova</button></div>${
		DEMO.mailRules
			.filter(U.mine.bind(U))
			.map((m) => `<div class="line"><span><b>${m.name}</b><small>${m.filter} · poi: ${m.action}</small><small>Proprietario dalla regola: ${m.assignOwner ? 'sì' : 'no'}</small></span></div>`)
			.join('') || '<p class="muted">Nessuna regola.</p>'
	}</section>
  <section class="box" ${F('processedmail')}><div class="box-head"><h2>${I('checkall')} Elaborate</h2></div>${U.mine({ owner: 'societa' }) ? DEMO.processedMail.map((p) => `<div class="line"><span><b>${p.subject}</b><small>${p.when} · ${p.status}</small></span></div>`).join('') : '<p class="muted">Nessuna.</p>'}</section></div>`

// ---------- system ----------
App.routes.system = (r) => {
	const s = r.args[0] || 'settings'
	const fr = (l, c, h = '') => `<label class="field"><span>${l}${h ? `<small>${h}</small>` : ''}</span>${c}</label>`
	const b = {
		settings: ['Interfaccia', `<div class="fgrid">${fr('Lingua', '<select><option>Italiano</option></select>')}${fr('Tema', '<select><option>Come il sistema</option><option>Chiaro</option><option>Scuro</option></select>')}${fr('Colore', '<input type="color" value="#0e6e8c">')}${fr('Formato data', '<select><option>16 nov 2026</option></select>')}${fr('Documenti per pagina', '<select><option>50</option></select>')}${fr('Suggerimenti', '<select><option>ML e AI</option></select>')}</div><label class="check" ${F('updates')}><input type="checkbox" checked> Controlla gli aggiornamenti</label><button class="btn sm" data-act="hotkeys" ${F('hotkeys')}>${I('keyboard')} Scorciatoie da tastiera</button>`],
		permissions: ['Permessi predefiniti', `<p class="muted">Applicati ai nuovi documenti e oggetti. Senza proprietario un oggetto è visibile a tutti.</p><div class="fgrid">${fr('Proprietario', `<select><option>${DEMO.me.name}</option></select>`)}${fr('Possono vedere', '<input>')}${fr('Possono modificare', '<input>')}</div>`],
		notifications: ['Notifiche', `<label class="check"><input type="checkbox" checked> Al termine dell'elaborazione</label><label class="check"><input type="checkbox" checked> In caso di errore</label>`],
		profile: ['Profilo e sicurezza', `<div class="fgrid">${fr('Email', `<input value="${DEMO.me.id}@…">`)}${fr('Password', '<button class="btn sm" data-act="fake" data-w="cambierebbe la password">Cambia</button>')}${fr('Verifica in due passaggi', '<button class="btn sm" data-act="fake" data-w="attiverebbe la 2FA">Attiva</button>')}</div><div ${F('api')}>${fr('Token API', '<code>••••••a91f</code>')}</div>`],
		config: ['Configurazione', `<div class="fgrid">${fr('Titolo dell’app', '<input placeholder="Paperless-ngx">')}${fr('Logo', '<input type="file">')}</div><h3 ${F('consumedir')}>Dal file di configurazione</h3><dl class="facts"><dt>Cartella sorvegliata</dt><dd><code>/consume</code></dd><dt>Fronte/retro</dt><dd ${F('collate')}>attivo · sottocartella double-sided</dd></dl>`],
		ocr: ['OCR', `<div class="fgrid">${fr('Lingue', '<input value="ita+eng">')}${fr('Modalità', '<select><option>skip</option></select>')}${fr('Output', '<select><option>pdfa</option></select>')}${fr('Raddrizza', '<input type="checkbox" checked>')}</div>`],
		barcodes: ['Codici a barre', `<div class="fgrid">${fr('Abilita', '<input type="checkbox" checked>')}${fr('Separatore', '<input value="PATCHT">')}${fr('Codici ASN', '<input type="checkbox" checked>')}${fr('Codici etichetta', '<input type="checkbox">')}</div>`],
		ai: ['AI', `<div class="fgrid">${fr('Abilita', '<input type="checkbox">')}${fr('Backend', '<select><option>ollama</option></select>')}</div>`],
		users: ['Utenti e gruppi', `${DEMO.users.map((u) => `<div class="rule"><span class="avatar" style="background:${u.color}">${u.initials}</span><div><b>${u.full}</b><small>${u.kind}</small></div><button class="btn sm" data-act="fake" data-w="modificherebbe l'utente">Modifica</button></div>`).join('')}<div class="rule"><div><b>Gruppi</b><small>Nessun gruppo condiviso</small></div><button class="btn sm" data-act="fake" data-w="creerebbe un gruppo">Nuovo gruppo</button></div><button class="btn primary" data-act="fake" data-w="creerebbe un utente">${I('user-plus')} Nuovo utente</button>`],
		tasks: ['Attività', `${DEMO.tasks.map((t) => `<div class="rule"><div><b>${t.name}</b><small>${t.when} · ${t.status}</small></div><button class="btn sm ghost" data-act="fake" data-w="ignorerebbe">Ignora</button></div>`).join('')}`],
		logs: ['Log', `<pre class="mono logs">${DEMO.logs.join('\n')}</pre>`],
		status: [
			'Stato del sistema',
			`<dl class="facts">${[
				['Versione', '2.20'],
				['Database', 'OK'],
				['Coda', 'OK'],
				['Indice di ricerca', 'OK'],
				['Classificatore', 'OK'],
			]
				.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`)
				.join('')}</dl><button class="btn sm" data-act="fake" data-w="aprirebbe l'amministrazione Django" ${F('django')}>Amministrazione Django</button>`,
		],
	}[s] || ['', '']
	return `<div class="head"><h1>${b[0]}</h1></div><section class="box wide">${b[1]}</section><div class="foot"><button class="btn primary" data-act="saved">Salva</button></div>`
}

// ---------- behaviour ----------
App.after = (r) => {
	const lq = document.getElementById('lq')
	lq?.addEventListener('input', () => {
		S.q = lq.value
		const p = lq.selectionStart
		App.render()
		const n = document.getElementById('lq')
		n.focus()
		n.setSelectionRange(p, p)
	})
	document.body.classList.toggle('no-panel', r.name === 'inbox')
}
App.uploaded = () => {
	const t = document.getElementById('tray')
	t.hidden = false
	t.innerHTML = `<b>${I('check')} Caricato</b> scansione_2026-11-16.pdf <a href="#/inbox">Da elaborare</a> <button class="mini" data-act="close-tray">${I('x', 14)}</button>`
	App.frame(App.route())
}
function palette() {
	App.sheet(`<div class="pal"><div class="pal-in">${I('search')}<input id="palq" placeholder="Cerca documenti, etichette, schermate…" autocomplete="off" aria-label="Cerca"></div><div id="palres"></div><div class="pal-foot"><kbd>↵</kbd> apri · <kbd>Esc</kbd> chiudi · <button class="link" data-act="hotkeys">Tutte le scorciatoie</button></div></div>`, 'top')
	const go = [
		['Documenti', '#/docs'],
		['Da elaborare', '#/inbox'],
		['Etichette', '#/manage/tags'],
		['Workflow', '#/manage/workflows'],
		['Posta', '#/mail'],
		['Cestino', '#/manage/trash'],
		['Impostazioni', '#/system/settings'],
		['Utenti e gruppi', '#/system/users'],
		['Log', '#/system/logs'],
	]
	const draw = (q) => {
		const docs = q ? U.search(q).slice(0, 6) : U.docs().slice(0, 4)
		const nav = go.filter(([l]) => !q || l.toLowerCase().includes(q.toLowerCase()))
		document.getElementById('palres').innerHTML = `<div class="pop-head">Documenti</div>${docs.map((x) => `<a class="pop-item" href="#/doc/${x.id}">${I('file')} ${U.hl(x.title, q)}<small>${U.esc(x.from)}</small></a>`).join('') || '<div class="pop-note">Nessun documento</div>'}${q ? `<button class="pop-item" data-act="fulltext" data-q="${U.esc(q)}">${I('search')} Cerca “${U.esc(q)}” nel testo completo</button>` : ''}${nav.length ? `<div class="pop-head">Vai a</div>${nav.map(([l, h]) => `<a class="pop-item" href="${h}">${I('right')} ${l}</a>`).join('')}` : ''}`
	}
	draw('')
	const pq = document.getElementById('palq')
	pq.focus()
	pq.addEventListener('input', () => draw(pq.value))
}
document.addEventListener('keydown', (e) => {
	if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
		e.preventDefault()
		palette()
	}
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
			S.view = null
			S.facet = {}
			S.sel.clear()
			return App.switchUser(t.dataset.u)
		case 'go':
			location.hash = t.dataset.href
			return
		case 'toggle-panel':
			document.body.classList.toggle('panel-open')
			return
		case 'facet':
			S.facet[t.dataset.k] = S.facet[t.dataset.k] === t.dataset.v ? '' : t.dataset.v
			if (App.route().name !== 'docs') location.hash = '#/docs'
			return App.render()
		case 'clear':
			S.facet = {}
			return App.render()
		case 'view':
			S.view = Number(t.dataset.v)
			S.facet = {}
			if (App.route().name !== 'docs') location.hash = '#/docs'
			return App.render()
		case 'mode':
			S.mode = t.dataset.m
			return App.render()
		case 'sort':
			S.sort = t.dataset.s
			return App.render()
		case 'viewmode':
			S.viewmode = t.dataset.m
			return App.render()
		case 'focus':
			S.focus = Number(t.dataset.id)
			document.body.classList.remove('panel-open')
			if (innerWidth < 900) {
				location.hash = `#/doc/${S.focus}`
				return
			}
			return App.render()
		case 'unsel':
			S.sel.clear()
			return App.render()
		case 'morelike':
			S.q = U.doc(t.dataset.id).from
			S.mode = 'morelike'
			S.view = null
			location.hash = '#/docs'
			return App.render()
		case 'fulltext':
			S.q = t.dataset.q
			S.mode = 'fulltext'
			S.view = null
			App.closeSheet()
			location.hash = '#/docs'
			return App.render()
		case 'done': {
			const x = U.doc(t.dataset.id)
			x.tags = x.tags.filter((n) => n !== 'Inbox')
			x.inbox = false
			App.toast('Etichetta Inbox rimossa')
			return App.render()
		}
		case 'palette':
			return palette()
		case 'close-tray':
			document.getElementById('tray').hidden = true
			return
		case 'saved':
			return App.toast('Salvato (demo)')
		case 'bulk':
			return App.sheet(`<h2>Modifica ${t.dataset.w}</h2><p>Su ${S.sel.size} documenti.</p><input placeholder="Scegli…" aria-label="Valore"><div class="foot"><button class="btn" data-act="close">Annulla</button><button class="btn primary" data-act="fake" data-w="applicherebbe la modifica">Applica</button></div>`)
		case 'saveview':
			return App.sheet(`<h2>Salva vista</h2><label class="field"><span>Nome</span><input value="La mia vista"></label><label class="check"><input type="checkbox"> Mostra in home</label><label class="check"><input type="checkbox" checked> Mostra nel pannello</label><div class="foot"><button class="btn" data-act="close">Annulla</button><button class="btn primary" data-act="fake" data-w="salverebbe la vista">Salva</button></div>`)
		case 'share':
			return App.sheet(`<h2>Condividi</h2><p class="muted">Link pubblico al documento.</p><label class="field"><span>Scadenza</span><select><option>7 giorni</option><option>30 giorni</option><option>Mai</option></select></label><div class="foot"><button class="btn" data-act="close">Chiudi</button><button class="btn primary" data-act="fake" data-w="creerebbe e copierebbe il link">Crea link</button></div>`)
		case 'attr':
			return App.sheet(`<h2>${t.dataset.n ? `Modifica ${U.esc(t.dataset.n)}` : 'Nuovo'}</h2><label class="field"><span>Nome</span><input value="${U.esc(t.dataset.n)}"></label><label class="field"><span>Assegnazione automatica</span><select><option>Automatica (apprendimento)</option><option>Qualsiasi parola</option><option>Tutte le parole</option><option>Esatta</option><option>Espressione regolare</option><option>Approssimata</option><option>Nessuna</option></select></label><label class="field"><span>Proprietario</span><select><option>${DEMO.me.name}</option></select></label><div class="foot"><button class="btn" data-act="close">Annulla</button><button class="btn primary" data-act="fake" data-w="salverebbe">Salva</button></div>`)
		case 'upload-drawer':
			return App.sheet(`<h2>Aggiungi documenti</h2><label class="dropbox">${I('upload', 30)}<b>Trascina qui i file</b><button class="btn primary" data-act="do-upload">Scegli dal computer</button></label><div id="drw-upl"></div><p class="muted small">Anche: cartella sorvegliata dello scanner, caselle email, API.</p>`, 'right')
		case 'do-upload':
			return App.upload('drw-upl')
		case 'hotkeys':
			return App.sheet(
				`<h2>Scorciatoie</h2><dl class="facts">${[
					['Ctrl K', 'Cerca e vai a'],
					['Ctrl S', 'Salva'],
					['← →', 'Documento precedente / successivo'],
					['Esc', 'Chiudi'],
				]
					.map(([k, v]) => `<dt><kbd>${k}</kbd></dt><dd>${v}</dd>`)
					.join('')}</dl>`
			)
		case 'tour':
			return App.sheet(`<h2>Tour guidato</h2><p>Passo 1 di 6 — La barra a sinistra porta alle sezioni; il pannello accanto cambia con la sezione.</p><div class="foot"><button class="btn" data-act="close">Chiudi</button><button class="btn primary" data-act="fake" data-w="andrebbe avanti">Avanti</button></div>`)
		case 'chat':
			return App.sheet(`<h2>${I('chat')} Chat sui documenti</h2><p class="muted small">Usa solo i documenti che puoi vedere.</p><div id="chatlog"></div><form id="chatf" class="chat-form"><input id="chatq" value="${DEMO.me.id === 'societa' ? 'Quanto IMU nel 2026?' : 'Quando scade la polizza?'}" aria-label="Domanda"><button class="btn primary">Invia</button></form>`, 'right')
		case 'close':
			return App.closeSheet()
		case 'fake':
			return App.fake(t.dataset.w)
	}
})
document.addEventListener('submit', (e) => {
	if (e.target.id === 'chatf') {
		e.preventDefault()
		const q = document.getElementById('chatq').value
		const a = App.chatAnswer(q)
		document.getElementById('chatlog').innerHTML += `<div class="chat-q">${U.esc(q)}</div><div class="chat-a">${a.text}<div>${a.src.map((id) => `<a class="chip" style="--t:#0e6e8c" href="#/doc/${id}">${U.esc(U.doc(id).title)}</a>`).join(' ')}</div></div>`
	}
})
window.CHECK_ROUTES = ['#/home', '#/doc/7', '#/doc/7/notes', '#/docs', '#/inbox', '#/manage/tags', '#/manage/correspondents', '#/manage/views', '#/manage/workflows', '#/manage/shares', '#/manage/trash', '#/mail', '#/system/settings', '#/system/permissions', '#/system/profile', '#/system/config', '#/system/ocr', '#/system/barcodes', '#/system/users', '#/system/tasks', '#/system/logs', '#/system/status']
window.CHECK_ACTIONS = [['#/home', '[data-pop=me]']]
App.start('home')
