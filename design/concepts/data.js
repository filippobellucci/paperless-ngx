// Demo data shared by the concepts: one family (3 people) and its holding partnership "Saffi Patrimoni s.s.".
// Hand-written: no local instance with real data was available. Copied into each concept folder.
// Visibility: vis = 'me' (owner only) | 'family' (group Famiglia) | 'company' (group Società).
window.DEMO = (() => {
	const users = [
		{ id: 'marco', name: 'Marco', initials: 'MR', kind: 'Personale', family: true, company: true, admin: true, color: '#2f6f8f' },
		{ id: 'giulia', name: 'Giulia', initials: 'GB', kind: 'Personale', family: true, company: true, color: '#b5543a' },
		{ id: 'luca', name: 'Luca', initials: 'LR', kind: 'Personale', family: true, company: false, color: '#5b8a3c' },
		{ id: 'casa', name: 'Casa', initials: 'CA', kind: 'Condiviso', family: true, company: false, shared: true, color: '#8a6b4f', note: 'Per chi non ha un account suo' },
		{ id: 'contabilita', name: 'Società — contabilità', initials: 'SP', kind: 'Aziendale', family: false, company: true, color: '#3d3a8f', note: 'Solo documenti della società' },
	]
	const spaces = [
		{ id: 'me', name: 'Solo mio', short: 'Mio', icon: 'lock', color: '#7a5af5', desc: 'Lo vedi solo tu' },
		{ id: 'family', name: 'Famiglia', short: 'Famiglia', icon: 'home', color: '#17786a', desc: 'Lo vede tutta la famiglia' },
		{ id: 'company', name: 'Società', short: 'Società', icon: 'building', color: '#2c4c9c', desc: 'Lo vede chi ha accesso alla società' },
	]
	const areas = [
		{ id: 'casa', space: 'family', name: 'Casa', icon: 'home', color: '#c9813a', desc: 'Utenze, condominio, mutuo, manutenzioni' },
		{ id: 'auto', space: 'family', name: 'Auto', icon: 'car', color: '#3b6ea5', desc: 'Assicurazione, bollo, tagliandi, multe' },
		{ id: 'salute', space: 'family', name: 'Salute', icon: 'heart', color: '#c24d5c', desc: 'Referti, ricette, visite, vaccini' },
		{ id: 'soldi', space: 'family', name: 'Banca e tasse', icon: 'bank', color: '#4f8a5b', desc: 'Conti personali, 730, IMU prima casa' },
		{ id: 'lavoro', space: 'family', name: 'Lavoro', icon: 'briefcase', color: '#6b5ca5', desc: 'Buste paga, CU, contratti' },
		{ id: 'scuola', space: 'family', name: 'Scuola', icon: 'book', color: '#c79a2b', desc: 'Pagelle, iscrizioni, mensa' },
		{ id: 'acquisti', space: 'family', name: 'Acquisti e garanzie', icon: 'bag', color: '#8a6b4f', desc: 'Scontrini, garanzie, manuali' },
		{ id: 'fisco', space: 'company', name: 'Fisco', icon: 'calendar', color: '#2c4c9c', desc: 'Dichiarazioni, F24, IMU, registrazioni' },
		{ id: 'banca_soc', space: 'company', name: 'Banca della società', icon: 'bank', color: '#2f7d6d', desc: 'Estratti conto, contabili, bonifici' },
		{ id: 'immobili', space: 'company', name: 'Immobili', icon: 'building', color: '#a0522d', desc: 'Rogiti, catasto, certificati, lavori' },
		{ id: 'soci', space: 'company', name: 'Soci e atti', icon: 'users', color: '#5a4a9c', desc: 'Atto costitutivo, visure, verbali' },
		{ id: 'contratti', space: 'company', name: 'Contratti e polizze', icon: 'file', color: '#7a6a2f', desc: 'Locazioni, assicurazioni, utenze' },
		{ id: 'fornitori', space: 'company', name: 'Fornitori e spese', icon: 'bag', color: '#8c4a6a', desc: 'Fatture ricevute, preventivi' },
	]
	const properties = [
		{ id: 'mazzini', name: 'Appartamento Via Mazzini 22', short: 'Via Mazzini', desc: 'Bologna · affittato da marzo 2026', icon: 'building', color: '#a0522d' },
		{ id: 'casale', name: 'Casale di Monteveglio', short: 'Casale', desc: 'Da ristrutturare · idea agriturismo', icon: 'home', color: '#6f7d2f' },
	]
	const types = ['Bolletta', 'Fattura', 'Ricevuta', 'Contratto', 'Referto', 'Ricetta', 'Estratto conto', 'Dichiarazione', 'Busta paga', 'Polizza', 'Pagella', 'Garanzia', 'Comunicazione', 'Manuale', 'Atto', 'Visura', 'Verbale', 'Modello F24', 'Contabile bancaria', 'Certificato', 'Preventivo', 'Relazione']
	const d = (id, title, date, added, from, type, area, extra = {}) => ({
		id,
		title,
		date,
		added,
		from,
		type,
		area,
		vis: 'family',
		prop: null,
		tags: [],
		inbox: false,
		amount: null,
		due: null,
		paid: null,
		pages: 1,
		owner: 'Marco',
		file: 'PDF',
		asn: null,
		notes: [],
		content: '',
		...extra,
	})
	const documents = [
		// ---- To file (inbox): suggested values, not confirmed yet
		d(101, 'Bolletta luce settembre–ottobre 2026', '2026-11-12', '2026-11-14', 'Enel Energia', 'Bolletta', 'casa', { inbox: true, amount: 87.4, due: '2026-12-02', paid: false, pages: 4, tags: ['luce'], source: 'Email di famiglia', confidence: 'alta', content: 'Fattura n. 004512987 — Periodo 01/09/2026–31/10/2026 — Consumo 412 kWh — Totale da pagare € 87,40 entro il 02/12/2026' }),
		d(102, 'Referto analisi del sangue', '2026-11-10', '2026-11-13', 'Laboratorio Analisi San Marco', 'Referto', 'salute', { inbox: true, vis: 'me', owner: 'Giulia', pages: 3, source: 'Caricato da Giulia', confidence: 'media', content: 'Paziente: Giulia B. — Emocromo completo — Valori nella norma' }),
		d(103, 'Scontrino lavatrice Bosch', '2026-11-08', '2026-11-13', 'MediaWorld', 'Ricevuta', 'acquisti', { inbox: true, amount: 549, tags: ['garanzia'], source: 'Foto dal telefono', confidence: 'alta', content: 'MediaWorld Bologna — Lavatrice Bosch WGG244A9IT — € 549,00 — Garanzia 2 anni' }),
		d(104, 'Avviso di pagamento TARI 2026', '2026-11-05', '2026-11-12', 'Comune di Bologna', 'Comunicazione', 'casa', { inbox: true, amount: 214, due: '2026-12-16', paid: false, pages: 2, source: 'Scanner di casa', confidence: 'media', content: 'Tassa sui rifiuti anno 2026 — Utenza domestica Via Saffi 14 — Prima rata € 107,00 entro il 16/12/2026' }),
		d(201, 'Fattura commercialista — 3° trimestre 2026', '2026-11-09', '2026-11-12', 'Studio Neri Commercialisti', 'Fattura', 'fornitori', { inbox: true, vis: 'company', amount: 610, due: '2026-11-30', paid: false, source: 'Email della società', confidence: 'alta', content: 'Fattura n. 2026/418 — Tenuta contabilità 3° trimestre — Imponibile € 500,00 — IVA 22% € 110,00' }),
		d(202, 'F24 saldo IMU 2026 — Via Mazzini', '2026-11-11', '2026-11-12', 'Studio Neri Commercialisti', 'Modello F24', 'fisco', { inbox: true, vis: 'company', prop: 'mazzini', amount: 1240, due: '2026-12-16', paid: false, pages: 2, source: 'Email della società', confidence: 'alta', content: 'Saldo IMU 2026 — Immobile Via Mazzini 22, Bologna — Codice tributo 3918 — Scadenza 16/12/2026' }),
		d(203, 'Accredito canone novembre', '2026-11-05', '2026-11-11', 'Banca di Bologna', 'Contabile bancaria', 'banca_soc', { inbox: true, vis: 'company', prop: 'mazzini', amount: 950, source: 'Scanner di casa', confidence: 'bassa', content: 'Bonifico in entrata — Ordinante: Conti Elena — Causale: canone novembre Via Mazzini 22 — € 950,00' }),
		// ---- Family, filed
		d(1, 'Bolletta gas luglio–agosto 2026', '2026-09-08', '2026-09-10', 'Hera Comm', 'Bolletta', 'casa', { amount: 42.15, paid: true, pages: 4, tags: ['gas'], content: 'Consumo 38 Smc — Totale € 42,15 — Addebito SEPA' }),
		d(3, 'Fattura internet fibra ottobre 2026', '2026-10-01', '2026-10-02', 'TIM', 'Fattura', 'casa', { amount: 29.9, paid: true, pages: 2 }),
		d(4, 'Mutuo prima casa — piano di ammortamento 2026', '2026-01-15', '2026-01-20', 'Intesa Sanpaolo', 'Contratto', 'casa', { pages: 6, asn: 112, content: 'Mutuo ipotecario n. 0123/456 — rata mensile € 640,00 — tasso fisso 2,9%', notes: [{ who: 'Marco', when: '2026-01-20', text: 'Rinegoziato a gennaio: rata scesa da 690 a 640 €.' }] }),
		d(6, 'Manutenzione caldaia 2026', '2026-10-14', '2026-10-15', 'Termoidraulica Rossi', 'Fattura', 'casa', { amount: 110, paid: true, tags: ['caldaia'], content: 'Controllo fumi e pulizia caldaia — prossimo controllo ottobre 2027' }),
		d(7, 'Polizza RC auto Panda 2026–2027', '2026-03-01', '2026-03-02', 'UnipolSai', 'Polizza', 'auto', { amount: 412, due: '2027-03-01', paid: true, pages: 8, asn: 87, content: 'Targa GF 123 AB — Fiat Panda — scadenza 01/03/2027', notes: [{ who: 'Giulia', when: '2026-03-02', text: 'Chiedere preventivo anche ad Allianz prima del rinnovo.' }] }),
		d(9, 'Tagliando 60.000 km', '2026-05-22', '2026-05-23', 'Officina Bertoni', 'Fattura', 'auto', { amount: 285, paid: true, pages: 2 }),
		d(30, 'Multa divieto di sosta', '2026-10-21', '2026-10-24', 'Polizia Locale Bologna', 'Comunicazione', 'auto', { amount: 42, due: '2026-11-20', paid: false, content: 'Verbale n. 77812/V — riduzione 30% se pagato entro 5 giorni' }),
		d(11, 'Libretto vaccinazioni Luca', '2012-05-04', '2025-02-11', 'AUSL Bologna', 'Referto', 'salute', { pages: 4, owner: 'Luca', asn: 3 }),
		d(15, 'Dichiarazione 730/2026 — Marco e Giulia', '2026-06-12', '2026-06-15', 'CAF ACLI', 'Dichiarazione', 'soldi', { pages: 14, asn: 140, content: 'Modello 730/2026 congiunto — rimborso € 412,00 in busta paga di luglio' }),
		d(17, 'Estratto conto famiglia ottobre 2026', '2026-11-03', '2026-11-04', 'Intesa Sanpaolo', 'Estratto conto', 'soldi', { pages: 3 }),
		d(23, 'Pagella primo quadrimestre 2025/26', '2026-02-06', '2026-02-07', 'Liceo Righi', 'Pagella', 'scuola', { owner: 'Luca', pages: 2 }),
		d(25, 'Garanzia frigorifero Samsung', '2024-12-20', '2024-12-21', 'Unieuro', 'Garanzia', 'acquisti', { amount: 899, due: '2026-12-20', tags: ['garanzia'], content: 'Garanzia legale 24 mesi — scadenza 20/12/2026' }),
		// ---- Private ("Solo mio")
		d(12, 'Visita oculistica', '2026-02-17', '2026-02-18', 'Studio Oculistico Dr.ssa Ferri', 'Referto', 'salute', { vis: 'me', amount: 120, paid: true, content: 'Miopia OD -1,75 OS -2,00 — controllo tra 12 mesi' }),
		d(21, 'Busta paga ottobre 2026 — Marco', '2026-10-27', '2026-10-28', 'Studio Tecnico Alfa', 'Busta paga', 'lavoro', { vis: 'me', amount: 2140.55, pages: 2 }),
		d(22, 'Contratto di lavoro Marco', '2019-09-01', '2024-01-05', 'Studio Tecnico Alfa', 'Contratto', 'lavoro', { vis: 'me', pages: 9, asn: 21 }),
		d(14, 'Fattura dentista — igiene', '2026-07-08', '2026-07-09', 'Studio Dentistico Valli', 'Fattura', 'salute', { vis: 'me', owner: 'Giulia', amount: 90, paid: true }),
		d(20, 'Busta paga ottobre 2026 — Giulia', '2026-10-27', '2026-10-28', "Ospedale Sant'Orsola", 'Busta paga', 'lavoro', { vis: 'me', owner: 'Giulia', amount: 1984.3, pages: 2 }),
		d(24, 'Diario di bordo patente', '2026-09-15', '2026-09-15', 'Autoscuola Emilia', 'Ricevuta', 'auto', { vis: 'me', owner: 'Luca', amount: 350, paid: true }),
		// ---- Company ("Società")
		d(211, 'Atto costitutivo Saffi Patrimoni s.s.', '2019-04-10', '2023-11-02', 'Notaio Dott. Lanzi', 'Atto', 'soci', { vis: 'company', pages: 18, asn: 1, content: 'Società semplice — oggetto: gestione del patrimonio immobiliare dei soci — soci: Marco R. 50%, Giulia B. 50%' }),
		d(212, 'Visura camerale 2026', '2026-02-03', '2026-02-03', 'Camera di Commercio di Bologna', 'Visura', 'soci', { vis: 'company', pages: 3 }),
		d(213, 'Verbale assemblea soci — rendiconto 2025', '2026-04-28', '2026-04-29', 'Saffi Patrimoni s.s.', 'Verbale', 'soci', { vis: 'company', pages: 2, content: 'Approvato il rendiconto 2025 — utile ripartito al 50% tra i soci' }),
		d(214, 'Modello Redditi SP 2026 (anno 2025)', '2026-09-30', '2026-10-01', 'Studio Neri Commercialisti', 'Dichiarazione', 'fisco', { vis: 'company', pages: 22, asn: 9, content: 'Dichiarazione dei redditi società di persone — redditi fondiari Via Mazzini — imputazione ai soci' }),
		d(215, 'F24 acconto IMU 2026 — Via Mazzini', '2026-06-16', '2026-06-16', 'Agenzia delle Entrate', 'Modello F24', 'fisco', { vis: 'company', prop: 'mazzini', amount: 1240, paid: true }),
		d(216, 'Contratto di locazione Via Mazzini 22', '2026-03-01', '2026-03-03', 'Conti Elena', 'Contratto', 'contratti', { vis: 'company', prop: 'mazzini', pages: 12, asn: 2, due: '2030-02-28', content: 'Locazione 4+4 — canone mensile € 950,00 — deposito cauzionale € 2.850,00 — decorrenza 01/03/2026' }),
		d(217, 'Registrazione contratto di locazione', '2026-03-20', '2026-03-21', 'Agenzia delle Entrate', 'Ricevuta', 'fisco', { vis: 'company', prop: 'mazzini', amount: 228, paid: true }),
		d(218, 'Rogito acquisto Via Mazzini 22', '2021-06-15', '2023-11-02', 'Notaio Dott. Lanzi', 'Atto', 'immobili', { vis: 'company', prop: 'mazzini', pages: 32, asn: 4 }),
		d(219, 'Certificato energetico Via Mazzini (classe D)', '2021-05-20', '2023-11-02', 'Ing. Fabbri', 'Certificato', 'immobili', { vis: 'company', prop: 'mazzini', due: '2031-05-20' }),
		d(224, 'Polizza fabbricato Via Mazzini', '2026-01-31', '2026-02-01', 'Reale Mutua', 'Polizza', 'contratti', { vis: 'company', prop: 'mazzini', amount: 380, due: '2027-01-31', paid: true }),
		d(225, 'Fattura idraulico Via Mazzini', '2026-08-19', '2026-08-20', 'Termoidraulica Rossi', 'Fattura', 'fornitori', { vis: 'company', prop: 'mazzini', amount: 230, paid: true }),
		d(220, 'Visura catastale Casale di Monteveglio', '2025-10-08', '2025-10-08', 'Agenzia delle Entrate — Territorio', 'Visura', 'immobili', { vis: 'company', prop: 'casale', pages: 4 }),
		d(221, 'Preventivo ristrutturazione casale', '2026-09-12', '2026-09-14', 'Edilizia Colli Bolognesi', 'Preventivo', 'fornitori', { vis: 'company', prop: 'casale', amount: 184000, pages: 6, content: 'Rifacimento tetto e consolidamento — impianti — 6 camere con bagno' }),
		d(222, 'Studio di fattibilità agriturismo', '2026-10-02', '2026-10-05', 'Arch. Martina Sala', 'Relazione', 'immobili', { vis: 'company', prop: 'casale', pages: 15, content: 'Requisiti regionali agriturismo — connessione con attività agricola — stima costi e tempi' }),
		d(223, 'Estratto conto società ottobre 2026', '2026-11-02', '2026-11-03', 'Banca di Bologna', 'Estratto conto', 'banca_soc', { vis: 'company', pages: 2 }),
	]
	for (const x of documents) if (!x.content) x.content = `${x.type} — ${x.from} — ${x.title}`
	const correspondents = [...new Set(documents.map((x) => x.from))].sort()
	const automations = [
		{ name: 'Email della società → Società', when: 'Arriva un allegato su società@…', then: 'Visibile alla società, da archiviare', on: true },
		{ name: 'Studio Neri → Fisco', when: 'Documento da Studio Neri Commercialisti', then: 'Area Fisco, visibile alla società', on: true },
		{ name: 'Bollette Enel → Casa', when: 'Documento da Enel Energia', then: 'Area Casa, famiglia, tipo Bolletta', on: true },
		{ name: 'Contabili Banca di Bologna', when: 'Contabile bancaria con “Via Mazzini”', then: 'Immobile Via Mazzini, società', on: false },
	]
	return { users, spaces, areas, properties, types, documents, correspondents, automations, today: '2026-11-16', me: users[0] }
})()

window.UTIL = {
	months: ['gennaio', 'febbraio', 'marzo', 'aprile', 'maggio', 'giugno', 'luglio', 'agosto', 'settembre', 'ottobre', 'novembre', 'dicembre'],
	date(s, short) {
		if (!s) return ''
		const [y, m, dd] = s.split('-').map(Number)
		return short ? `${dd} ${this.months[m - 1].slice(0, 3)} ${y}` : `${dd} ${this.months[m - 1]} ${y}`
	},
	money(n) {
		return n == null ? '' : '€ ' + n.toLocaleString('it-IT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
	},
	daysTo(s) {
		return Math.round((new Date(s) - new Date(DEMO.today)) / 86400000)
	},
	esc(s) {
		return String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
	},
	area(id) {
		return DEMO.areas.find((a) => a.id === id)
	},
	space(id) {
		return DEMO.spaces.find((s) => s.id === id)
	},
	prop(id) {
		return DEMO.properties.find((p) => p.id === id)
	},
	// What the current account may see: the core rule of the brief.
	canSee(doc, user = DEMO.me) {
		if (doc.vis === 'me') return doc.owner === user.name
		if (doc.vis === 'family') return user.family
		return user.company
	},
	visible() {
		return DEMO.documents.filter((d) => this.canSee(d))
	},
	visBadge(doc, cls = 'vis') {
		const s = this.space(doc.vis)
		const label = doc.vis === 'me' ? (doc.owner === DEMO.me.name ? 'Solo mio' : `Solo di ${doc.owner}`) : s.name
		return `<span class="${cls}" style="--v:${s.color}">${this.icon(s.icon, 13)} ${label}</span>`
	},
	doc(id) {
		return DEMO.documents.find((x) => x.id === Number(id))
	},
	// A fake scanned page: letterhead, address block, table of lines, total. Pure HTML/CSS, no images.
	paper(doc, big) {
		const a = this.area(doc.area)
		const lines = doc.content.split(' — ')
		return `<div class="paper${big ? ' paper-big' : ''}" aria-hidden="true">
      <div class="paper-head"><span class="paper-logo" style="background:${a.color}"></span><b>${this.esc(doc.from)}</b></div>
      <div class="paper-addr">${doc.vis === 'company' ? 'Saffi Patrimoni s.s.' : 'Famiglia R.'}<br>Via Saffi 14<br>40131 Bologna</div>
      <div class="paper-title">${this.esc(doc.type)}</div>
      ${lines.map((l) => `<div class="paper-line">${this.esc(l)}</div>`).join('')}
      <div class="paper-bars"><i></i><i></i><i style="width:60%"></i><i></i><i style="width:40%"></i></div>
      ${doc.amount != null ? `<div class="paper-total">Totale ${this.money(doc.amount)}</div>` : ''}
    </div>`
	},
	paperCss: `.paper{background:#fff;color:#333;border-radius:3px;box-shadow:0 1px 3px rgba(0,0,0,.18);padding:10%;
    aspect-ratio:1/1.414;overflow:hidden;font:7px/1.4 Georgia,serif;position:relative}
    .paper-big{font-size:12px;max-width:620px;margin:0 auto}
    .paper-head{display:flex;align-items:center;gap:.6em;font:700 1.25em system-ui,sans-serif;margin-bottom:1.2em}
    .paper-logo{width:1.6em;height:1.6em;border-radius:.3em;display:inline-block}
    .paper-addr{margin-left:55%;margin-bottom:1.6em;color:#555}
    .paper-title{font:700 1.4em system-ui,sans-serif;margin-bottom:.8em;text-transform:uppercase;letter-spacing:.04em}
    .paper-line{margin-bottom:.35em}
    .paper-bars i{display:block;height:.55em;background:#e6e6e6;margin:.7em 0;border-radius:2px}
    .paper-total{position:absolute;right:10%;bottom:8%;font:700 1.3em system-ui,sans-serif;border-top:2px solid #333;padding-top:.3em;background:#fff}
    .paper:not(.paper-big) .paper-total{position:static;text-align:right;margin-top:.8em}`,
}

// Stroke icons (24x24, currentColor), drawn for these concepts.
window.UTIL.icons = {
	home: 'M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',
	car: 'M5 16h14M3 16v-4l2-5h14l2 5v4M6 16v2M18 16v2M7 12h.01M17 12h.01',
	heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
	bank: 'M3 10l9-6 9 6M5 10v8M9 10v8M15 10v8M19 10v8M3 20h18',
	briefcase: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
	book: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
	bag: 'M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2',
	search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
	inbox: 'M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z',
	archive: 'M3 5h18v4H3zM5 9v10h14V9M10 13h4',
	plus: 'M12 5v14M5 12h14',
	gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19 12l2-1-2-4-2 1-2-2V4h-4v2L9 8 7 7 5 11l2 1v0l-2 1 2 4 2-1 2 2v2h4v-2l2-2 2 1 2-4z',
	user: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
	users: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20a6 6 0 0 1 12 0M16 5a3 3 0 0 1 0 6M18 14a6 6 0 0 1 3 6',
	check: 'M5 12l5 5 9-10',
	x: 'M6 6l12 12M18 6L6 18',
	download: 'M12 4v11M7 10l5 5 5-5M5 20h14',
	share: 'M8 12l8-5M8 12l8 5M6 14a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
	printer: 'M7 9V4h10v5M7 17H4v-7h16v7h-3M7 14h10v6H7z',
	trash: 'M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3',
	calendar: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
	chevron: 'M9 6l6 6-6 6',
	back: 'M15 6l-6 6 6 6',
	upload: 'M12 20V9M7 14l5-5 5 5M5 4h14',
	sparkle: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z',
	menu: 'M4 7h16M4 12h16M4 17h16',
	file: 'M6 3h8l4 4v14H6zM14 3v4h4',
	mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
	bolt: 'M13 3L5 14h6l-1 7 8-11h-6z',
	building: 'M4 21V5l8-3v19M12 8h8v13M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2M2 21h20',
	key: 'M14 10a4 4 0 1 0-3.9 4H11v3h3v3h3v-3l-3-3.1z',
	folder: 'M3 6h6l2 2h10v11H3z',
	eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
	swap: 'M7 7h13l-3-3M17 17H4l3 3',
	layers: 'M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17l9 5 9-5',
	lock: 'M6 11h12v9H6zM8 11V8a4 4 0 0 1 8 0v3',
	clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
	list: 'M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01',
	grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
	edit: 'M4 20h4L19 9l-4-4L4 16zM14 6l4 4',
	more: 'M5 12h.01M12 12h.01M19 12h.01',
	camera: 'M4 7h4l2-2h4l2 2h4v12H4zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
	tag: 'M3 12V4h8l9 9-8 8zM7.5 7.5h.01',
	info: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 11v6M12 7h.01',
	chat: 'M4 5h16v11H9l-5 4z',
	pulse: 'M3 12h4l2-6 4 12 2-6h6',
	star: 'M12 3l2.8 5.8 6.2.9-4.5 4.4 1 6.2L12 17.4 6.5 20.3l1-6.2L3 9.7l6.2-.9z',
	sun: 'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5',
}
window.UTIL.icon = function (name, size = 20) {
	return `<svg class="ico" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${this.icons[name] || this.icons.file}"/></svg>`
}
