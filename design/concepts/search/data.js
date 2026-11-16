// Demo data shared by the three concepts: a household archive (Italian family, 3 members).
// Hand-written: no local instance with real data was available. Copied into each concept folder.
window.DEMO = (() => {
	const users = [
		{ id: 1, name: 'Marco', initials: 'MR', role: 'Amministratore', color: '#2f6f8f' },
		{ id: 2, name: 'Giulia', initials: 'GB', role: 'Membro', color: '#b5543a' },
		{ id: 3, name: 'Luca', initials: 'LR', role: 'Solo lettura', color: '#5b8a3c' },
	]
	// Areas = top-level tags in the "rooms" concept, categories elsewhere.
	const areas = [
		{ id: 'casa', name: 'Casa', icon: 'home', color: '#c9813a', desc: 'Utenze, condominio, mutuo, manutenzioni' },
		{ id: 'auto', name: 'Auto', icon: 'car', color: '#3b6ea5', desc: 'Assicurazione, bollo, tagliandi, multe' },
		{ id: 'salute', name: 'Salute', icon: 'heart', color: '#c24d5c', desc: 'Referti, ricette, visite, vaccini' },
		{ id: 'soldi', name: 'Banca e tasse', icon: 'bank', color: '#4f8a5b', desc: 'Estratti conto, 730, IMU, F24' },
		{ id: 'lavoro', name: 'Lavoro', icon: 'briefcase', color: '#6b5ca5', desc: 'Buste paga, CU, contratti' },
		{ id: 'scuola', name: 'Scuola', icon: 'book', color: '#c79a2b', desc: 'Pagelle, iscrizioni, mensa' },
		{ id: 'acquisti', name: 'Acquisti e garanzie', icon: 'bag', color: '#8a6b4f', desc: 'Scontrini, garanzie, manuali' },
	]
	const types = ['Bolletta', 'Fattura', 'Ricevuta', 'Contratto', 'Referto', 'Ricetta', 'Estratto conto', 'Dichiarazione', 'Busta paga', 'Polizza', 'Pagella', 'Garanzia', 'Comunicazione', 'Manuale']
	const d = (id, title, date, added, from, type, area, extra = {}) => ({
		id,
		title,
		date,
		added,
		from,
		type,
		area,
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
		// To file (inbox): suggestions not confirmed yet
		d(101, 'Bolletta luce settembre–ottobre 2026', '2026-11-12', '2026-11-14', 'Enel Energia', 'Bolletta', 'casa', { inbox: true, amount: 87.4, due: '2026-12-02', paid: false, pages: 4, tags: ['luce'], source: 'Email di Giulia', content: 'Fattura n. 004512987 — Periodo 01/09/2026–31/10/2026 — Consumo 412 kWh — Totale da pagare € 87,40 entro il 02/12/2026 — POD IT001E12345678', confidence: 'alta' }),
		d(102, 'Referto analisi del sangue', '2026-11-10', '2026-11-13', 'Laboratorio Analisi San Marco', 'Referto', 'salute', { inbox: true, pages: 3, owner: 'Giulia', source: 'Scanner di casa', content: 'Paziente: Giulia B. — Emocromo completo — Colesterolo totale 182 mg/dL — Glicemia 88 mg/dL — Valori nella norma', confidence: 'media' }),
		d(103, 'Scontrino lavatrice Bosch Serie 6', '2026-11-08', '2026-11-13', 'MediaWorld', 'Ricevuta', 'acquisti', { inbox: true, amount: 549, pages: 1, tags: ['garanzia'], source: 'Foto dal telefono', content: 'MediaWorld Bologna — Lavatrice Bosch WGG244A9IT — € 549,00 — Garanzia 2 anni + 3 anni estensione — 08/11/2026', confidence: 'alta' }),
		d(104, 'Avviso di pagamento TARI 2026', '2026-11-05', '2026-11-12', 'Comune di Bologna', 'Comunicazione', 'casa', { inbox: true, amount: 214, due: '2026-12-16', paid: false, pages: 2, source: 'Scanner di casa', content: 'Tassa sui rifiuti anno 2026 — Utenza domestica — 2 rate — Prima rata € 107,00 scadenza 16/12/2026 — Modello F24 allegato', confidence: 'bassa' }),
		d(105, 'Comunicazione scuola uscita didattica', '2026-11-11', '2026-11-12', 'Liceo Righi', 'Comunicazione', 'scuola', { inbox: true, amount: 35, due: '2026-11-25', paid: false, owner: 'Luca', source: 'Email di Marco', content: 'Uscita didattica al Museo della Scienza di Milano — classe 3B — quota € 35,00 da versare entro il 25/11/2026', confidence: 'media' }),
		// Archive
		d(1, 'Bolletta gas luglio–agosto 2026', '2026-09-08', '2026-09-10', 'Hera Comm', 'Bolletta', 'casa', { amount: 42.15, due: '2026-09-30', paid: true, pages: 4, tags: ['gas'], content: 'Consumo 38 Smc — Totale € 42,15 — Addebito SEPA' }),
		d(2, 'Bolletta acqua 2° trimestre 2026', '2026-08-02', '2026-08-04', 'Hera Comm', 'Bolletta', 'casa', { amount: 63.8, due: '2026-08-31', paid: true, pages: 2, tags: ['acqua'] }),
		d(3, 'Fattura internet fibra ottobre 2026', '2026-10-01', '2026-10-02', 'TIM', 'Fattura', 'casa', { amount: 29.9, paid: true, pages: 2, tags: ['internet'] }),
		d(4, 'Rata mutuo — piano di ammortamento 2026', '2026-01-15', '2026-01-20', 'Intesa Sanpaolo', 'Contratto', 'casa', { pages: 6, tags: ['mutuo'], asn: 112, content: 'Mutuo ipotecario n. 0123/456 — rata mensile € 640,00 — tasso fisso 2,9%' }),
		d(5, 'Verbale assemblea condominiale', '2026-06-20', '2026-06-25', 'Amministrazione Condominio Via Saffi 14', 'Comunicazione', 'casa', { pages: 5, content: 'Approvato rifacimento facciata — quota a carico € 1.850,00 in 4 rate' }),
		d(6, 'Manutenzione caldaia 2026', '2026-10-14', '2026-10-15', 'Termoidraulica Rossi', 'Fattura', 'casa', { amount: 110, paid: true, tags: ['caldaia'], content: 'Controllo fumi e pulizia caldaia Vaillant ecoTEC — prossimo controllo ottobre 2027' }),
		d(7, 'Polizza RC auto Panda 2026–2027', '2026-03-01', '2026-03-02', 'UnipolSai', 'Polizza', 'auto', { amount: 412, due: '2027-03-01', paid: true, pages: 8, tags: ['panda'], asn: 87, content: 'Targa GF 123 AB — Fiat Panda — scadenza 01/03/2027 — massimale € 6.450.000' }),
		d(8, 'Bollo auto Panda 2026', '2026-04-10', '2026-04-10', 'ACI', 'Ricevuta', 'auto', { amount: 168.42, paid: true, tags: ['panda'] }),
		d(9, 'Tagliando 60.000 km', '2026-05-22', '2026-05-23', 'Officina Bertoni', 'Fattura', 'auto', { amount: 285, paid: true, pages: 2, tags: ['panda'], content: 'Sostituzione olio, filtri, pastiglie anteriori — km 60.214' }),
		d(10, 'Revisione auto Panda', '2025-11-03', '2025-11-03', 'Centro Revisioni Emilia', 'Ricevuta', 'auto', { amount: 79, paid: true, due: '2027-11-03', tags: ['panda'] }),
		d(11, 'Libretto vaccinazioni Luca', '2012-05-04', '2025-02-11', 'AUSL Bologna', 'Referto', 'salute', { pages: 4, owner: 'Luca', asn: 3 }),
		d(12, 'Visita oculistica Marco', '2026-02-17', '2026-02-18', 'Studio Oculistico Dr.ssa Ferri', 'Referto', 'salute', { amount: 120, paid: true, content: 'Miopia OD -1,75 OS -2,00 — controllo tra 12 mesi' }),
		d(13, 'Ricetta occhiali', '2026-02-17', '2026-02-18', 'Studio Oculistico Dr.ssa Ferri', 'Ricetta', 'salute', {}),
		d(14, 'Fattura dentista — igiene', '2026-07-08', '2026-07-09', 'Studio Dentistico Valli', 'Fattura', 'salute', { amount: 90, paid: true, owner: 'Giulia', tags: ['detraibile'] }),
		d(15, 'Dichiarazione 730/2026 (redditi 2025)', '2026-06-12', '2026-06-15', 'CAF ACLI', 'Dichiarazione', 'soldi', { pages: 14, asn: 140, tags: ['tasse'], content: 'Modello 730/2026 — rimborso a credito € 412,00 in busta paga di luglio' }),
		d(16, 'F24 IMU acconto 2026', '2026-06-16', '2026-06-16', 'Agenzia delle Entrate', 'Ricevuta', 'soldi', { amount: 0, paid: true, tags: ['tasse'], content: 'Abitazione principale — esente — box auto € 48,00' }),
		d(17, 'Estratto conto ottobre 2026', '2026-11-03', '2026-11-04', 'Intesa Sanpaolo', 'Estratto conto', 'soldi', { pages: 3 }),
		d(18, 'Estratto conto settembre 2026', '2026-10-03', '2026-10-04', 'Intesa Sanpaolo', 'Estratto conto', 'soldi', { pages: 3 }),
		d(19, 'Certificazione Unica 2026', '2026-03-12', '2026-03-14', "Ospedale Sant'Orsola", 'Dichiarazione', 'lavoro', { owner: 'Giulia', pages: 4, tags: ['tasse'] }),
		d(20, 'Busta paga ottobre 2026 — Giulia', '2026-10-27', '2026-10-28', "Ospedale Sant'Orsola", 'Busta paga', 'lavoro', { owner: 'Giulia', amount: 1984.3, pages: 2 }),
		d(21, 'Busta paga ottobre 2026 — Marco', '2026-10-27', '2026-10-28', 'Studio Tecnico Ingegneria Alfa', 'Busta paga', 'lavoro', { amount: 2140.55, pages: 2 }),
		d(22, 'Contratto di lavoro Marco', '2019-09-01', '2024-01-05', 'Studio Tecnico Ingegneria Alfa', 'Contratto', 'lavoro', { pages: 9, asn: 21 }),
		d(23, 'Pagella primo quadrimestre 2025/26', '2026-02-06', '2026-02-07', 'Liceo Righi', 'Pagella', 'scuola', { owner: 'Luca', pages: 2 }),
		d(24, 'Iscrizione mensa e trasporto 2026/27', '2026-07-01', '2026-07-01', 'Comune di Bologna', 'Ricevuta', 'scuola', { amount: 120, paid: true, owner: 'Luca' }),
		d(25, 'Garanzia frigorifero Samsung', '2024-12-20', '2024-12-21', 'Unieuro', 'Garanzia', 'acquisti', { amount: 899, due: '2026-12-20', pages: 2, tags: ['garanzia'], content: 'Garanzia legale 24 mesi — scadenza 20/12/2026' }),
		d(26, 'Manuale caldaia Vaillant ecoTEC', '2018-03-01', '2023-11-09', 'Vaillant', 'Manuale', 'acquisti', { pages: 48, tags: ['caldaia'] }),
		d(27, 'Scontrino portatile Lenovo', '2025-09-02', '2025-09-02', 'Amazon', 'Ricevuta', 'acquisti', { amount: 749, due: '2027-09-02', tags: ['garanzia'] }),
		d(28, 'Bolletta luce luglio–agosto 2026', '2026-09-11', '2026-09-12', 'Enel Energia', 'Bolletta', 'casa', { amount: 102.6, paid: true, pages: 4, tags: ['luce'] }),
		d(29, 'Bolletta luce maggio–giugno 2026', '2026-07-10', '2026-07-12', 'Enel Energia', 'Bolletta', 'casa', { amount: 74.2, paid: true, pages: 4, tags: ['luce'] }),
		d(30, 'Multa divieto di sosta', '2026-10-21', '2026-10-24', 'Polizia Locale Bologna', 'Comunicazione', 'auto', { amount: 42, due: '2026-11-20', paid: false, tags: ['panda'], content: 'Verbale n. 77812/V — riduzione 30% se pagato entro 5 giorni' }),
	]
	documents.find((x) => x.id === 4).notes = [{ who: 'Marco', when: '2026-01-20', text: 'Rinegoziato a gennaio: rata scesa da 690 a 640 €.' }]
	documents.find((x) => x.id === 7).notes = [{ who: 'Giulia', when: '2026-03-02', text: 'Chiedere preventivo anche a Allianz prima del rinnovo.' }]
	for (const x of documents) {
		if (!x.content) x.content = `${x.type} — ${x.from} — ${x.title}`
	}
	const correspondents = [...new Set(documents.map((x) => x.from))].sort()
	const savedSearches = [
		{ name: 'Bollette da pagare', query: 'bollette non pagate' },
		{ name: 'Spese mediche detraibili 2026', query: 'detraibile 2026' },
		{ name: 'Garanzie attive', query: 'garanzia' },
	]
	const automations = [
		{ name: 'Bollette Enel → Casa, luce', when: 'Arriva un documento da Enel Energia', then: 'Area Casa, tag luce, tipo Bolletta', on: true },
		{ name: 'Email di Giulia', when: 'Nuova email con allegato PDF su giulia@…', then: 'Importa e metti in Da archiviare', on: true },
		{ name: 'Scontrini → garanzia', when: 'Tipo Ricevuta con importo oltre 100 €', then: 'Aggiungi tag garanzia, scadenza +2 anni', on: false },
	]
	return { users, areas, types, documents, correspondents, savedSearches, automations, today: '2026-11-16' }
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
	doc(id) {
		return DEMO.documents.find((x) => x.id === Number(id))
	},
	// A fake scanned page: letterhead, address block, table of lines, total. Pure HTML/CSS, no images.
	paper(doc, big) {
		const a = this.area(doc.area)
		const lines = doc.content.split(' — ')
		return `<div class="paper${big ? ' paper-big' : ''}" aria-hidden="true">
      <div class="paper-head"><span class="paper-logo" style="background:${a.color}"></span><b>${this.esc(doc.from)}</b></div>
      <div class="paper-addr">Famiglia R.<br>Via Saffi 14<br>40131 Bologna</div>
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
