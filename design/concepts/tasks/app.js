// Concept A — "Casa": organised by task (Home, Da archiviare, Archivio, Aggiungi) + one Impostazioni corner.
const D = DEMO,
	U = UTIL,
	I = (n, s) => U.icon(n, s)
const st = document.createElement('style')
st.textContent = U.paperCss
document.head.appendChild(st)
const S = { sel: new Set(), q: '', area: '', from: '', year: '', mode: 'list', queueIdx: 0, settings: 'aspetto', recent: [7, 15, 25] }

const inbox = () => D.documents.filter((d) => d.inbox)
const archive = () => D.documents.filter((d) => !d.inbox)
const fake = (what) => toast(`Demo — ${what}`)
function toast(t) {
	const el = document.getElementById('toast')
	el.textContent = t
	el.classList.add('show')
	clearTimeout(toast.t)
	toast.t = setTimeout(() => el.classList.remove('show'), 2600)
}
const areaChip = (id) => {
	const a = U.area(id)
	return `<span class="chip"><span class="dot" style="background:${a.color}"></span>${a.name}</span>`
}
const due = (d) => {
	if (!d.due || d.paid !== false) return ''
	const n = U.daysTo(d.due)
	return `<span class="chip ${n <= 10 ? 'warn' : ''}">${n < 0 ? 'scaduta' : n === 0 ? 'oggi' : `tra ${n} giorni`}</span>`
}

// ---------- screens ----------
function home() {
	const n = inbox().length
	const deadlines = D.documents.filter((d) => d.due && d.paid === false).sort((a, b) => a.due.localeCompare(b.due))
	const warranties = D.documents.filter((d) => d.tags.includes('garanzia') && d.due && U.daysTo(d.due) > 0 && U.daysTo(d.due) < 60)
	return `
  <div class="page-head"><div><h1>Buongiorno, Marco</h1><div class="muted">Lunedì 16 novembre</div></div>
    <a class="btn" href="#/add">${I('plus', 18)} Aggiungi documenti</a></div>
  <div class="stack">
    ${
			n
				? `<div class="card hero" data-tour="hero"><div class="big-num">${n}</div><div><b>documenti nuovi da archiviare</b>
      <p class="muted">Paperless ha già proposto titolo, data e categoria: basta controllare.</p></div>
      <a class="btn primary big" href="#/inbox">Inizia ${I('chevron', 18)}</a></div>`
				: `<div class="card hero"><div>${I('check', 32)}</div><div><b>Tutto archiviato</b><p class="muted">Nessun documento in attesa.</p></div></div>`
		}
    <div class="grid2">
      <div class="card"><h2>Da pagare</h2>
        ${deadlines
					.map(
						(d) => `<a class="row" href="#/doc/${d.id}"><div><div class="row-title">${U.esc(d.title)}</div>
          <div class="row-sub">${U.esc(d.from)} · entro il ${U.date(d.due)}</div></div>
          <div class="row-end"><b>${U.money(d.amount)}</b><br>${due(d)}</div></a>`
					)
					.join('')}
        ${warranties
					.map(
						(d) => `<a class="row" href="#/doc/${d.id}"><div><div class="row-title">${U.esc(d.title)}</div>
          <div class="row-sub">La garanzia scade il ${U.date(d.due)}</div></div><div class="row-end"><span class="chip warn">garanzia</span></div></a>`
					)
					.join('')}
      </div>
      <div class="stack">
        <div class="card"><h2>Aperti di recente</h2>
          ${S.recent
						.map(U.doc)
						.map(
							(d) => `<a class="row" href="#/doc/${d.id}"><div class="thumb">${U.paper(d)}</div>
            <div><div class="row-title">${U.esc(d.title)}</div><div class="row-sub">${U.esc(d.from)}</div></div></a>`
						)
						.join('')}
        </div>
        <div class="card"><h2>Le mie ricerche</h2><div class="pill-list">
          ${D.savedSearches.map((s) => `<a class="chip" href="#/archive?q=${encodeURIComponent(s.query)}">${I('search', 14)} ${s.name}</a>`).join('')}
        </div></div>
      </div>
    </div>
  </div>`
}

function inboxView() {
	const q = inbox()
	const total = q.length + (S.filedCount || 0)
	if (!q.length) {
		return `<div class="page-head"><h1>Da archiviare</h1></div>
    <div class="card done">${I('check', 56)}<h2>Tutto archiviato!</h2><p class="muted">I nuovi documenti arriveranno qui da scanner, email e caricamenti.</p>
      <a class="btn primary" href="#/archive">Vai all'archivio</a> <a class="btn" href="#/home">Torna alla home</a></div>`
	}
	S.queueIdx = Math.min(S.queueIdx, q.length - 1)
	const d = q[S.queueIdx]
	const conf = d.confidence === 'bassa' ? 'low' : ''
	const sg = (label) => `<span class="sugg ${conf}">${I('sparkle', 13)} ${label}</span>`
	return `
  <div class="page-head"><div><h1>Da archiviare</h1><div class="muted">${q.length} da controllare · arrivato da: ${d.source}</div></div>
    <div class="muted">${S.filedCount || 0} di ${total} fatti</div></div>
  <div class="progress"><i style="width:${((S.filedCount || 0) / total) * 100}%"></i></div>
  <div class="review">
    <div class="card queue" aria-label="Coda">${q
			.map(
				(x, i) => `<button class="${i === S.queueIdx ? 'on' : ''}" data-action="pick" data-idx="${i}">
      <b>${U.esc(x.title)}</b><small>${U.esc(x.from)}</small></button>`
			)
			.join('')}</div>
    <div class="preview-wrap">${U.paper(d, true)}</div>
    <form class="card form" data-action="file" data-tour="review-form">
      ${d.confidence === 'bassa' ? `<div class="warnbox">Paperless non è sicuro della categoria: controlla i campi in arancione.</div>` : ''}
      <div class="field"><label>Titolo ${sg('proposto')}</label><input name="title" value="${U.esc(d.title)}"></div>
      <div class="two">
        <div class="field"><label>Data</label><input type="date" name="date" value="${d.date}"></div>
        <div class="field"><label>Tipo</label><select name="type">${D.types.map((t) => `<option ${t === d.type ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label>Da chi ${sg('riconosciuto')}</label><input name="from" value="${U.esc(d.from)}" list="forms"></div>
      <div class="field"><label>Categoria ${sg(d.confidence === 'bassa' ? 'incerto' : 'proposta')}</label>
        <select name="area">${D.areas.map((a) => `<option value="${a.id}" ${a.id === d.area ? 'selected' : ''}>${a.name}</option>`).join('')}</select></div>
      ${
				d.amount != null
					? `<div class="two"><div class="field"><label>Importo</label><input name="amount" value="${U.money(d.amount)}"></div>
        <div class="field"><label>Scadenza</label><input type="date" name="due" value="${d.due || ''}"></div></div>`
					: ''
			}
      <div class="field"><label>Di chi è</label><select name="owner">${D.users.map((u) => `<option ${u.name === d.owner ? 'selected' : ''}>${u.name}</option>`).join('')}<option>Tutta la famiglia</option></select></div>
      <div class="form-actions">
        <button class="btn primary big" type="submit" data-tour="confirm">${I('check', 18)} Conferma e avanti</button>
        <button class="btn ghost" type="button" data-action="skip">Salta</button>
        <button class="btn ghost danger" type="button" data-action="del-inbox">${I('trash', 16)} Elimina</button>
      </div>
    </form>
  </div>
  <datalist id="forms">${D.correspondents.map((c) => `<option>${U.esc(c)}</option>`).join('')}</datalist>`
}

function filtered() {
	const q = S.q.toLowerCase()
	return archive()
		.filter((d) => {
			if (S.area && d.area !== S.area) return false
			if (S.from && d.from !== S.from) return false
			if (S.year && !d.date.startsWith(S.year)) return false
			if (!q) return true
			if (q === 'bollette non pagate') return d.type === 'Bolletta' || d.paid === false
			const hay = `${d.title} ${d.from} ${d.type} ${d.content} ${d.tags.join(' ')} ${U.area(d.area).name}`.toLowerCase()
			return q.split(/\s+/).every((w) => hay.includes(w))
		})
		.sort((a, b) => b.date.localeCompare(a.date))
}
function archiveView() {
	const list = filtered()
	const years = [...new Set(archive().map((d) => d.date.slice(0, 4)))].sort().reverse()
	const opt = (v, cur, label) => `<option value="${U.esc(v)}" ${v === cur ? 'selected' : ''}>${U.esc(label)}</option>`
	return `
  <div class="page-head"><div><h1>Archivio</h1><div class="muted">${archive().length} documenti</div></div>
    <div class="actions"><button class="btn ghost" data-action="saved">${I('star', 16)} Le mie ricerche</button>
    <a class="btn ghost" href="#/trash">${I('trash', 16)} Cestino</a></div></div>
  <div style="display:flex;gap:10px;flex-wrap:wrap">
    <label class="search">${I('search')}<input id="q" type="search" placeholder="Cerca: “caldaia”, “Enel 2026”, “730”…" value="${U.esc(S.q)}" aria-label="Cerca"></label>
    <div class="actions"><button class="btn ${S.mode === 'list' ? 'primary' : ''}" data-action="mode" data-m="list" aria-label="Elenco">${I('list', 18)}</button>
    <button class="btn ${S.mode === 'grid' ? 'primary' : ''}" data-action="mode" data-m="grid" aria-label="Anteprime">${I('grid', 18)}</button></div>
  </div>
  <div class="filters">
    <select data-filter="area" aria-label="Categoria">${opt('', S.area, 'Tutte le categorie')}${D.areas.map((a) => opt(a.id, S.area, a.name)).join('')}</select>
    <select data-filter="from" aria-label="Da chi">${opt('', S.from, 'Chiunque')}${D.correspondents.map((c) => opt(c, S.from, c)).join('')}</select>
    <select data-filter="year" aria-label="Anno">${opt('', S.year, 'Qualsiasi anno')}${years.map((y) => opt(y, S.year, y)).join('')}</select>
    <button class="btn ghost" data-action="more-filters">${I('plus', 16)} Altri filtri</button>
    ${S.q || S.area || S.from || S.year ? `<button class="btn ghost" data-action="clear">Azzera</button>` : ''}
    <span class="muted" style="margin-left:auto">${list.length} risultati</span>
  </div>
  ${
		!list.length
			? `<div class="card done"><h2>Nessun documento trovato</h2><p class="muted">Prova con meno parole o togli un filtro.</p></div>`
			: S.mode === 'grid'
				? `<div class="cards">${list.map((d) => `<a class="dcard" href="#/doc/${d.id}">${U.paper(d)}<b>${U.esc(d.title)}</b><span class="muted" style="font-size:13px">${U.date(d.date, 1)}</span></a>`).join('')}</div>`
				: `<div class="card" style="padding:4px 8px"><table class="table"><thead><tr><th style="width:32px"><input type="checkbox" data-action="selall" aria-label="Seleziona tutti"></th><th>Documento</th><th class="hide-sm">Categoria</th><th>Data</th><th class="hide-sm" style="text-align:right">Importo</th></tr></thead><tbody>
    ${list
			.map(
				(d) => `<tr><td><input type="checkbox" data-action="sel" data-id="${d.id}" ${S.sel.has(d.id) ? 'checked' : ''} aria-label="Seleziona"></td>
      <td><a href="#/doc/${d.id}">${U.esc(d.title)}</a><div class="row-sub">${U.esc(d.from)}</div></td>
      <td class="hide-sm">${areaChip(d.area)}</td><td style="white-space:nowrap">${U.date(d.date, 1)}</td>
      <td class="hide-sm" style="text-align:right">${U.money(d.amount)}</td></tr>`
			)
			.join('')}</tbody></table></div>`
	}
  ${
		S.sel.size
			? `<div class="selbar"><b>${S.sel.size} selezionati</b>
    <button class="btn" data-action="bulk" data-what="cambierebbe la categoria">Categoria</button>
    <button class="btn" data-action="bulk" data-what="scaricherebbe uno ZIP">${I('download', 16)} Scarica</button>
    <button class="btn" data-action="bulk" data-what="invierebbe i documenti per email">${I('mail', 16)} Email</button>
    <button class="btn" data-action="bulk-more">Altro…</button>
    <button class="btn" data-action="unsel" style="margin-left:auto">${I('x', 16)}</button></div>`
			: ''
	}`
}

function detail(id) {
	const d = U.doc(id)
	if (!d) return `<h1>Documento non trovato</h1>`
	if (!S.recent.includes(d.id)) S.recent = [d.id, ...S.recent].slice(0, 4)
	const similar = D.documents.filter((x) => x.id !== d.id && (x.from === d.from || x.type === d.type) && !x.inbox).slice(0, 3)
	return `
  <div class="page-head"><div><a href="#/archive" class="btn ghost" style="padding-left:0">${I('back', 16)} Archivio</a>
    <h1 data-tour="doc-title">${U.esc(d.title)}</h1><div class="pill-list">${areaChip(d.area)}<span class="chip">${d.type}</span>${d.tags.map((t) => `<span class="chip">#${t}</span>`).join('')}${due(d)}</div></div>
    <div class="actions"><button class="btn" data-action="fake" data-what="scaricherebbe il PDF">${I('download', 16)} Scarica</button>
    <button class="btn" data-action="share">${I('share', 16)} Condividi</button>
    <button class="btn" data-action="doc-more" data-id="${d.id}" aria-label="Altre azioni">${I('more', 16)}</button></div></div>
  <div class="detail">
    <div class="preview-wrap">${U.paper(d, true)}<p class="muted" style="text-align:center">Pagina 1 di ${d.pages}</p></div>
    <div class="stack">
      <div class="card"><div style="display:flex;justify-content:space-between"><h2>Informazioni</h2><button class="btn ghost" data-action="fake" data-what="renderebbe i campi modificabili">${I('edit', 16)} Modifica</button></div>
        <dl class="facts"><dt>Da chi</dt><dd>${U.esc(d.from)}</dd><dt>Data</dt><dd>${U.date(d.date)}</dd>
        ${d.amount != null ? `<dt>Importo</dt><dd>${U.money(d.amount)}</dd>` : ''}
        ${d.due ? `<dt>${d.tags.includes('garanzia') ? 'Garanzia fino al' : 'Scadenza'}</dt><dd>${U.date(d.due)} ${d.paid ? '<span class="chip ok">pagata</span>' : ''}</dd>` : ''}
        <dt>Di chi è</dt><dd>${d.owner}</dd>${d.asn ? `<dt>N. archivio</dt><dd>${d.asn}</dd>` : ''}</dl>
        ${d.paid === false ? `<div class="form-actions"><button class="btn primary" data-action="paid" data-id="${d.id}">${I('check', 16)} Segna come pagata</button></div>` : ''}
      </div>
      <div class="card"><h2>Note</h2>${d.notes.map((n) => `<div class="note">${U.esc(n.text)}<div class="row-sub">${n.who}, ${U.date(n.when, 1)}</div></div>`).join('') || '<p class="muted">Nessuna nota.</p>'}
        <form data-action="note" data-id="${d.id}" style="display:flex;gap:8px"><input class="field" style="flex:1;border:1px solid var(--line);border-radius:10px;padding:8px 10px;background:var(--surface);color:var(--text)" name="t" placeholder="Aggiungi una nota…" aria-label="Nota"><button class="btn">Aggiungi</button></form></div>
      <div class="card"><h2>Documenti simili</h2>${similar.map((x) => `<a class="row" href="#/doc/${x.id}"><div><div class="row-title">${U.esc(x.title)}</div><div class="row-sub">${U.date(x.date, 1)}</div></div></a>`).join('')}</div>
      <div class="card"><details class="tech"><summary>Dettagli tecnici</summary>
        <dl class="facts"><dt>Testo riconosciuto</dt><dd>${U.esc(d.content)}</dd><dt>File</dt><dd>${d.file}, ${d.pages} pagine</dd>
        <dt>Aggiunto</dt><dd>${U.date(d.added)}</dd><dt>Visibile a</dt><dd>${d.owner}, Giulia (modifica)</dd>
        <dt>Cronologia</dt><dd>Creato da Marco, categoria cambiata da Giulia</dd><dt>Duplicati</dt><dd>Nessuno</dd></dl></details></div>
    </div>
  </div>`
}

function addView() {
	return `<div class="page-head"><div><h1>Aggiungi documenti</h1><div class="muted">Finiranno in “Da archiviare”, con titolo e categoria già proposti.</div></div></div>
  <label class="drop" id="drop" data-tour="drop">${I('upload', 48)}<h2>Trascina qui i file</h2><p class="muted">PDF, foto, documenti Word — anche più file insieme</p>
    <span class="btn primary" data-action="upload">Scegli dal computer</span></label>
  <div id="uploads"></div>
  <div class="ways">
    <div class="card">${I('camera', 28)}<h3>Dal telefono</h3><p class="muted">Apri questa pagina sul telefono e scatta una foto: viene raddrizzata e letta.</p><button class="btn" data-action="upload">Scatta una foto</button></div>
    <div class="card">${I('mail', 28)}<h3>Per email</h3><p class="muted">Inoltra gli allegati a <b>documenti@casa.local</b>. Account e regole in Impostazioni → Automazioni.</p></div>
    <div class="card">${I('printer', 28)}<h3>Dallo scanner</h3><p class="muted">Lo scanner salva nella cartella condivisa <b>Scansioni</b>: i file vengono presi da soli.</p></div>
  </div>`
}

function trashView() {
	return `<div class="page-head"><div><a href="#/archive" class="btn ghost" style="padding-left:0">${I('back', 16)} Archivio</a><h1>Cestino</h1>
    <div class="muted">I documenti eliminati restano qui 30 giorni.</div></div><button class="btn danger" data-action="fake" data-what="svuoterebbe il cestino">Svuota cestino</button></div>
  <div class="card"><div class="row"><div><div class="row-title">Volantino supermercato</div><div class="row-sub">Eliminato da Giulia il 12 nov 2026</div></div>
  <div class="row-end"><button class="btn" data-action="fake" data-what="ripristinerebbe il documento">Ripristina</button></div></div></div>`
}

const SETTINGS = {
	aspetto: [
		'Aspetto',
		() => `<div class="card form"><div class="field"><label>Lingua</label><select><option>Italiano</option><option>English</option></select></div>
    <div class="field"><label>Tema</label><select><option>Automatico (come il sistema)</option><option>Chiaro</option><option>Scuro</option></select></div>
    <div class="field"><label>Formato date</label><select><option>16 novembre 2026</option><option>16/11/2026</option></select></div>
    <div class="field"><label>Documenti per pagina</label><select><option>25</option><option>50</option><option>100</option></select></div>
    ${tog("Mostra i suggerimenti dell'intelligenza artificiale", true)}${tog('Avvisami quando arriva un documento nuovo', true)}</div>`,
	],
	famiglia: [
		'Famiglia',
		() => `<div class="card">${D.users
			.map(
				(u) => `<div class="row"><span class="avatar" style="background:${u.color}">${u.initials}</span><div><div class="row-title">${u.name}</div><div class="row-sub">${u.role}</div></div>
    <div class="row-end"><button class="btn" data-action="fake" data-what="aprirebbe i permessi di ${u.name}">Permessi</button></div></div>`
			)
			.join('')}
    <div class="form-actions"><button class="btn primary" data-action="fake" data-what="inviterebbe un nuovo membro">${I('plus', 16)} Aggiungi persona</button></div>
    <p class="muted">Nuovi documenti visibili a: <b>tutta la famiglia</b> (modificabile per ogni documento).</p></div>`,
	],
	categorie: [
		'Categorie e mittenti',
		() => `<div class="card"><h2>Categorie</h2>${D.areas
			.map(
				(a) => `<div class="row"><span class="dot" style="background:${a.color}"></span><div><div class="row-title">${a.name}</div><div class="row-sub">${a.desc}</div></div>
    <div class="row-end muted">${D.documents.filter((d) => d.area === a.id).length} doc.</div></div>`
			)
			.join('')}</div>
    <div class="card" style="margin-top:20px"><h2>Mittenti</h2><p class="muted">${D.correspondents.length} mittenti riconosciuti automaticamente. Anche tipi di documento, etichette, campi (importo, scadenza) e cartelle sul disco.</p>
    <div class="pill-list">${D.correspondents
			.slice(0, 10)
			.map((c) => `<span class="chip">${U.esc(c)}</span>`)
			.join('')}<span class="chip">+${D.correspondents.length - 10}</span></div></div>`,
	],
	automazioni: [
		'Automazioni',
		() => `<div class="card"><h2>Regole</h2>${D.automations.map((a) => `<div class="row"><div><div class="row-title">${a.name}</div><div class="row-sub">Quando: ${a.when} → ${a.then}</div></div><div class="row-end"><button class="switch ${a.on ? 'on' : ''}" data-action="toggle" aria-label="Attiva"></button></div></div>`).join('')}
    <div class="form-actions"><button class="btn primary" data-action="fake" data-what="aprirebbe l'editor dei workflow">${I('plus', 16)} Nuova regola</button></div></div>
    <div class="card" style="margin-top:20px"><h2>Caselle email</h2><div class="row"><div><div class="row-title">giulia@…</div><div class="row-sub">IMAP · controllata ogni 10 minuti · 2 regole</div></div><div class="row-end"><span class="chip ok">attiva</span></div></div></div>`,
	],
	avanzate: [
		'Avanzate',
		() => `<div class="warnbox">Queste impostazioni servono di rado. Cambiale solo se sai cosa fanno.</div>
    <div class="card"><h2>Lettura dei documenti (OCR)</h2><div class="form two"><div class="field"><label>Lingue</label><input value="ita+eng"></div><div class="field"><label>Modalità</label><select><option>Salta pagine già con testo</option><option>Rifai sempre</option></select></div></div></div>
    <div class="card" style="margin-top:20px"><h2>Altro</h2>
      <a class="row" href="#/settings/stato"><div class="row-title">Stato del sistema, attività e log</div></a>
      <a class="row" href="#/settings/condivisioni"><div class="row-title">Link di condivisione</div></a>
      <a class="row" data-action="fake" data-what="aprirebbe codici a barre e intelligenza artificiale" href="javascript:void 0"><div class="row-title">Codici a barre, intelligenza artificiale</div></a>
      <a class="row" href="#/trash"><div class="row-title">Cestino</div></a>
      <a class="row" data-action="fake" data-what="aprirebbe l'amministrazione Django" href="javascript:void 0"><div class="row-title">Amministrazione tecnica (Django)</div></a></div>`,
	],
	stato: [
		'Stato e log',
		() => `<div class="card"><h2>Stato del sistema</h2><div class="pill-list"><span class="chip ok">Database ok</span><span class="chip ok">Ricerca ok</span><span class="chip ok">Code ok</span><span class="chip">Versione 2.20</span></div></div>
    <div class="card" style="margin-top:20px"><h2>Attività recenti</h2>${['Bolletta luce — letta e archiviata', 'Referto analisi — letto', 'Controllo email giulia@… — 1 allegato'].map((t) => `<div class="row"><div class="row-title">${t}</div><div class="row-end"><span class="chip ok">ok</span></div></div>`).join('')}</div>
    <div class="card" style="margin-top:20px"><h2>Log</h2><pre style="font-size:12px;white-space:pre-wrap;margin:0">[2026-11-14 08:12] INFO consumer: Document 101 consumed\n[2026-11-14 08:12] INFO mail: 1 attachment from giulia@…</pre></div>`,
	],
	condivisioni: ['Link di condivisione', () => `<div class="card"><div class="row"><div><div class="row-title">Polizza RC auto Panda</div><div class="row-sub">Scade il 30 nov 2026 · aperto 2 volte</div></div><div class="row-end"><button class="btn" data-action="fake" data-what="revocherebbe il link">Revoca</button></div></div></div>`],
}
const tog = (label, on) => `<div class="row" style="border:0"><span>${label}</span><span class="row-end"><button type="button" class="switch ${on ? 'on' : ''}" data-action="toggle" aria-label="${label}"></button></span></div>`
function settingsView(sec) {
	S.settings = SETTINGS[sec] ? sec : 'aspetto'
	const link = (k) => `<a href="#/settings/${k}" class="${k === S.settings ? 'on' : ''}">${SETTINGS[k][0]}</a>`
	return `<div class="page-head"><h1>Impostazioni</h1></div>
  <div class="settings"><nav class="subnav" aria-label="Sezioni">
    <div class="sep">Per tutti</div>${link('aspetto')}${link('famiglia')}
    <div class="sep">Organizzazione</div>${link('categorie')}${link('automazioni')}
    <div class="sep">Tecnico</div>${link('avanzate')}${link('stato')}${link('condivisioni')}</nav>
  <div data-tour="settings-body"><h2>${SETTINGS[S.settings][0]}</h2>${SETTINGS[S.settings][1]()}</div></div>`
}

// ---------- router ----------
function render() {
	const [path, qs] = location.hash.slice(1).split('?')
	const parts = (path || '/home').split('/').filter(Boolean)
	if (qs) {
		const p = new URLSearchParams(qs)
		if (p.has('q')) {
			S.q = p.get('q')
			S.area = S.from = S.year = ''
		}
	}
	const views = { home, inbox: inboxView, archive: archiveView, doc: () => detail(parts[1]), add: addView, settings: () => settingsView(parts[1]), trash: trashView }
	const v = views[parts[0]] || home
	document.getElementById('view').innerHTML = v()
	document.querySelectorAll('[data-nav]').forEach((a) => a.classList.toggle('on', a.dataset.nav === parts[0] || (parts[0] === 'doc' && a.dataset.nav === 'archive') || (parts[0] === 'trash' && a.dataset.nav === 'archive')))
	document.getElementById('inbox-count').textContent = inbox().length || ''
	document.querySelectorAll('[data-i]').forEach((el) => {
		if (!el.firstChild) el.innerHTML = I(el.dataset.i)
	})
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
	const drop = document.getElementById('drop')
	if (drop) {
		drop.addEventListener('dragover', (e) => {
			e.preventDefault()
			drop.classList.add('over')
		})
		drop.addEventListener('dragleave', () => drop.classList.remove('over'))
		drop.addEventListener('drop', (e) => {
			e.preventDefault()
			drop.classList.remove('over')
			simulateUpload()
		})
	}
}
function simulateUpload() {
	const box = document.getElementById('uploads')
	const name = 'scansione_2026-11-16.pdf'
	box.innerHTML = `<div class="card" style="margin-top:16px"><div class="upl">${I('file', 24)}<div style="flex:1"><b>${name}</b><div class="progress" style="margin:6px 0 0"><i id="up" style="width:5%"></i></div><div class="row-sub" id="up-t">Caricamento…</div></div></div></div>`
	let p = 5
	const t = setInterval(() => {
		p += 19
		const bar = document.getElementById('up')
		if (!bar) return clearInterval(t)
		bar.style.width = Math.min(p, 100) + '%'
		document.getElementById('up-t').textContent = p < 60 ? 'Caricamento…' : p < 100 ? 'Lettura del testo…' : 'Fatto: è in “Da archiviare”'
		if (p >= 100) {
			clearInterval(t)
			if (!D.documents.some((d) => d.id === 106)) D.documents.push({ ...U.doc(26), id: 106, title: 'Garanzia aspirapolvere Dyson', from: 'Dyson', type: 'Garanzia', area: 'acquisti', inbox: true, source: 'Caricato da Marco', confidence: 'alta', date: '2026-11-16', content: 'Dyson V15 — garanzia 2 anni — registrazione prodotto', amount: 599, due: '2028-11-16', pages: 1, notes: [], tags: ['garanzia'] })
			document.getElementById('inbox-count').textContent = inbox().length
			document.getElementById('up-t').innerHTML = 'Fatto: è in <a href="#/inbox">Da archiviare</a>'
		}
	}, 350)
}

document.addEventListener('click', (e) => {
	const t = e.target.closest('[data-action]')
	if (!t) return
	const a = t.dataset.action
	if (t.tagName === 'FORM') return
	if (a === 'sel' || a === 'selall') {
		if (a === 'sel') {
			const id = Number(t.dataset.id)
			t.checked ? S.sel.add(id) : S.sel.delete(id)
		} else {
			filtered().forEach((d) => (t.checked ? S.sel.add(d.id) : S.sel.delete(d.id)))
		}
		return render()
	}
	e.preventDefault()
	const sheet = (html) => {
		const s = document.getElementById('sheet')
		s.innerHTML = `<div>${html}</div>`
		s.hidden = false
	}
	switch (a) {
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
		case 'mode':
			S.mode = t.dataset.m
			return render()
		case 'clear':
			S.q = S.area = S.from = S.year = ''
			history.replaceState(null, '', '#/archive')
			return render()
		case 'unsel':
			S.sel.clear()
			return render()
		case 'bulk':
			return fake(t.dataset.what)
		case 'bulk-more':
			return sheet(`<h2>Altre azioni</h2>${['Cambia proprietario e permessi', 'Unisci in un solo PDF', 'Ruota pagine', 'Rileggi il testo (OCR)', 'Esegui una regola', 'Crea link di condivisione', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-what="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'more-filters':
			return sheet(`<h2>Altri filtri</h2><p class="muted">Tipo di documento, etichette, importo, scadenza, data di aggiunta, proprietario, tipo di file, numero d'archivio, duplicati, ricerca nel testo completo.</p><button class="btn primary" data-action="close">Ok</button>`)
		case 'saved':
			return sheet(`<h2>Le mie ricerche</h2>${D.savedSearches.map((s) => `<a href="#/archive?q=${encodeURIComponent(s.query)}" data-action="go">${I('search', 16)} ${s.name}</a>`).join('')}<p class="muted">Per salvarne una nuova: cerca, poi “Salva questa ricerca”.</p>`)
		case 'go':
			document.getElementById('sheet').hidden = true
			location.hash = t.getAttribute('href').slice(1)
			return
		case 'share':
			return sheet(`<h2>Condividi</h2><p class="muted">Crea un link che si apre senza account.</p><div class="field"><label>Valido per</label><select><option>7 giorni</option><option>30 giorni</option><option>Sempre</option></select></div><div class="form-actions"><button class="btn primary" data-action="fake" data-what="copierebbe il link negli appunti">Crea e copia link</button><button class="btn" data-action="fake" data-what="aprirebbe l'invio per email">${I('mail', 16)} Invia per email</button></div>`)
		case 'doc-more':
			return sheet(`<h2>Altre azioni</h2>${['Stampa', "Scarica l'originale", 'Modifica PDF (ruota, dividi, unisci)', 'Versioni del documento', "Chiedi all'assistente su questo documento", 'Rileggi il testo (OCR)', 'Esegui una regola', 'Permessi', 'Elimina'].map((x) => `<button class="item" data-action="fake" data-what="${x.toLowerCase()}">${x}</button>`).join('')}`)
		case 'menu':
			return sheet(`<h2>Marco</h2><a href="#/settings/aspetto" data-action="go">${I('user', 16)} Il mio profilo</a><button class="item" data-action="fake" data-what="aprirebbe la documentazione">${I('info', 16)} Guida</button><button class="item" data-action="fake" data-what="farebbe il logout">${I('back', 16)} Esci</button>`)
		case 'paid': {
			const d = U.doc(t.dataset.id)
			d.paid = true
			toast('Segnata come pagata')
			return render()
		}
		case 'toggle':
			t.classList.toggle('on')
			return toast('Impostazione aggiornata (demo)')
		case 'upload':
			return simulateUpload()
		case 'close':
			document.getElementById('sheet').hidden = true
			return
		case 'fake':
			document.getElementById('sheet').hidden = true
			return fake(t.dataset.what)
	}
})
document.addEventListener('submit', (e) => {
	e.preventDefault()
	const f = e.target
	if (f.dataset.action === 'file') {
		const d = inbox()[S.queueIdx]
		const v = Object.fromEntries(new FormData(f))
		Object.assign(d, { title: v.title, from: v.from, area: v.area, type: v.type, date: v.date, inbox: false })
		S.filedCount = (S.filedCount || 0) + 1
		toast(`Archiviato in ${U.area(d.area).name}`)
		render()
	}
	if (f.dataset.action === 'note') {
		const text = new FormData(f).get('t')
		if (!text) return
		U.doc(f.dataset.id).notes.push({ who: 'Marco', when: D.today, text })
		render()
	}
})
document.addEventListener('change', (e) => {
	const f = e.target.dataset.filter
	if (f) {
		S[f] = e.target.value
		render()
	}
})
document.getElementById('sheet').addEventListener('click', (e) => {
	if (e.target.id === 'sheet') e.currentTarget.hidden = true
})
addEventListener('hashchange', () => {
	scrollTo(0, 0)
	render()
})
render()
