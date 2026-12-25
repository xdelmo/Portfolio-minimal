import { CONTENT_EN } from './content.en';
import type { Project, SiteContent } from './content.model';

const en = (slug: string): Project => {
  const project = CONTENT_EN.projects.find((p) => p.slug === slug);
  if (!project) throw new Error(`Unknown project ${slug}`);
  return project;
};

export const CONTENT_IT: SiteContent = {
  person: {
    ...CONTENT_EN.person,
    location: 'Latina, Italia',
    summary:
      'Emanuele Del Monte è un Frontend Engineer di Latina che sviluppa frontend enterprise in Angular con Signals, RxJS e NgRx.',
  },
  seo: {
    title: 'Emanuele Del Monte — Frontend Engineer Angular',
    description:
      'Sviluppo interfacce Angular che restano veloci anche con molti dati. Frontend Engineer in IPS S.p.A. ad Aprilia.',
  },
  hero: {
    headline: 'Ingegnere per metodo, curioso per natura',
    voice: 'curioso per natura',
    lede: 'Sono Emanuele, Frontend Engineer in IPS S.p.A., sviluppo frontend web dal\u00a02022. Le mie interfacce Angular restano veloci quando i dati diventano tanti, e lascio un easter egg a chi guarda bene.',
    peek: 'bene',
  },
  aboutStatement: 'Una tabella con migliaia di righe deve sembrare una con dieci.',
  aboutVoice: 'una con dieci.',
  about: [
    'Ho iniziato a costruire frontend nel 2022 in una web agency: CRM, e-commerce e il configuratore B2B di Flexie, un’azienda di imballaggi. Nel 2026 sono entrato in IPS S.p.A. come tirocinante, lì ho scritto la tesi e sono rimasto nel team di prodotto di una piattaforma di intelligence. La tesi, ApexFlow, è una dashboard CRM full-stack in Angular e Spring Boot.',
    "Claude Code fa parte della mia giornata: lo uso per scrivere e rivedere codice, impostare i test, tenere aggiornata la documentazione e orientarmi in API nuove. Ho anche studiato il Model Context Protocol e ho costruito un server MCP per provarlo.",
  ],
  figures: [
    { value: '€1M', label: 'di ordini l’anno dal configuratore Flexie di cui ho curato il frontend' },
    { value: '20', label: 'componenti legacy portati su Signals' },
    { value: '450', label: 'pagine in sei lingue, nella guida in-app che ho costruito' },
    { value: '40', label: 'paesi in cui si usa la piattaforma IPS su cui lavoro' },
  ],
  glance: [
    { label: 'Ruolo', value: 'Frontend Engineer, specializzato in Angular' },
    { label: 'Dove', value: 'Latina, Italia (anche da remoto)' },
    { label: 'Esperienza', value: 'Sviluppo frontend dal 2022' },
    { label: 'Stack principale', value: 'Angular, Signals, RxJS, NgRx, TypeScript' },
    { label: 'Formazione', value: 'Laurea in Ingegneria Informatica, Università Mercatorum, 2026' },
    { label: 'Lingue', value: 'Italiano madrelingua, inglese professionale' },
  ],
  projects: [
    {
      ...en('apexflow'),
      role: 'La mia tesi in Ingegneria Informatica, costruita durante il tirocinio in IPS S.p.A. nel 2026.',
      result: 'Una sola chiamata API per ogni cambio di filtro, su ogni tabella.',
      summary:
        'Una dashboard CRM e di analisi per ordini in abbonamento, clienti e fatturato mensile, con tabelle gestite sul server.',
      repos: [
        { label: 'Codice del frontend', url: 'https://github.com/xdelmo/dashboard-tesi' },
      ],
      image: {
        src: 'images/work/apexflow.webp',
        alt: 'La home della dashboard di ApexFlow: quattro schede KPI per fatturato, ordini in attesa, clienti attivi e totali, il grafico del fatturato mensile 2026 e gli elenchi degli ultimi ordini, dei clienti con più fatturato e degli abbonamenti in scadenza, accanto alla barra di navigazione',
        width: 1536,
        height: 1024,
      },
      caseStudy: {
        context: [
          {
            label: 'Il problema',
            text: 'Un’azienda che vende abbonamenti passa la giornata su tabelle lunghe di clienti, prodotti e ordini. Se ogni tabella scarica nel browser tutte le sue righe, la dashboard rallenta man mano che l’azienda cresce.',
          },
          {
            label: 'Cosa ho costruito',
            text: 'Per la tesi in IPS S.p.A. ho costruito entrambe le metà di ApexFlow: la dashboard in Angular e il server in Spring Boot. Gestisce clienti, prodotti e ordini in abbonamento, mostra il fatturato mese per mese e ha due ruoli, amministratore e utente normale.',
          },
          {
            label: 'La scelta difficile',
            text: 'Le tabelle ordinano, filtrano e cambiano pagina sul server, che manda solo le righe sullo schermo. È più lavoro, perché ogni filtro richiede una query corrispondente sul server, ma il browser riceve una pagina alla volta, per quanto crescano i dati.',
          },
        ],
        architecture: [
          'Single-page app in Angular 19 con componenti standalone e Signals per lo stato.',
          'PrimeNG per i componenti che mostrano molti dati: tabelle, form, dialog e notifiche.',
          'Accesso basato sui ruoli con route guard (impostazioni solo per gli admin, pagine profilo visibili al proprietario o a un admin).',
          'Interceptor HTTP che aggiungono il token e trasformano gli errori delle API in notifiche, in un unico punto.',
          'API REST in Spring Boot 4 su Java 21 con Spring Data JPA, PostgreSQL e un’immagine Docker per Render; la demo pubblica su Vercel gira su un mock json-server con lo stesso contratto di query.',
        ],
        decisions: [
          {
            title: 'Signals per lo stato, RxJS dove conta il tempo',
            body: "Lo stato dell’autenticazione vive nei signal, così i componenti non si iscrivono né si disiscrivono a mano. RxJS resta dove è lo strumento giusto: switchMap annulla la richiesta resa superata da una più recente.",
          },
          {
            title: 'Tabelle lato server con una sola classe di stato riutilizzabile',
            body: "Una classe TablePaginationState tiene pagina, ordinamento e filtri nei signal, e ogni tabella li trasforma in richieste con toObservable e di nuovo in dati con toSignal. Cambiare un filtro o una pagina fa partire una sola chiamata, e ogni tabella dell’app riusa la stessa logica.",
          },
          {
            title: 'Spring Boot invece di un backend JavaScript',
            body: 'Con NestJS avrei scritto tutto in TypeScript, ma Spring Boot era lo stack che la maggior parte degli annunci che leggevo chiedeva accanto ad Angular. Con due linguaggi il contratto tra client e server deve essere esplicito.',
          },
        ],
        outcome:
          'Mi sono laureato ad aprile 2026 con ApexFlow come tesi. La demo online ha account di prova con un clic, per un admin e per un utente normale.',
        shots: [
          {
            placement: 'context',
            caption: 'La paginazione della tabella Ordini mostra solo i primi 10 di 57 elementi: il browser non scarica mai l’intero elenco.',
            images: [
              {
                src: 'images/work/apexflow-pagination.webp',
                alt: 'Barra di paginazione PrimeNG con scritto “Mostrando da 1 a 10 di 57 elementi”, pulsanti pagina da 1 a 5 e selettore righe per pagina impostato a 10',
                width: 1242,
                height: 90,
                mobileSrc: 'images/work/apexflow-pagination-mobile.webp',
                mobileWidth: 712,
                mobileHeight: 312,
              },
            ],
          },
          {
            placement: 'architecture',
            caption: 'La stessa tabella Ordini a larghezza telefono, con lo scorrimento orizzontale chiuso dentro la tabella.',
            images: [
              {
                src: 'images/work/apexflow-table-phone.webp',
                alt: 'Tabella Ordini di ApexFlow su uno schermo telefono da 390px con comandi di testata, ricerca e prime righe visibili',
                width: 390,
                height: 844,
              },
            ],
          },
          {
            placement: 'decision:1',
            caption: 'L’ordinamento su Totale e il filtro aperto su Cliente (“Chiara”) passano entrambi da TablePaginationState con una sola chiamata API.',
            images: [
              {
                src: 'images/work/apexflow-orders.webp',
                alt: 'Tabella Ordini di ApexFlow ordinata per la colonna Totale con il filtro sulla colonna Cliente aperto e “Chiara” scritto nel campo di ricerca',
                width: 1536,
                height: 1024,
                mobileSrc: 'images/work/apexflow-orders-mobile.webp',
                mobileWidth: 760,
                mobileHeight: 506,
              },
            ],
          },
        ],
      },
    },
    {
      ...en('pokeverba'),
      role: 'Un progetto con un amico che scriveva i contenuti; io ho costruito e gestito il sito. 2026, ora in pausa.',
      result: 'Un cruciverba quotidiano le cui risposte non arrivano mai al browser.',
      summary: 'Un cruciverba quotidiano sui Pokémon, con la collezione dei Pokémon catturati e un blog, in italiano e in inglese.',
      repos: [{ label: 'Codice su GitHub', url: 'https://github.com/xdelmo/pokeverba-site' }],
      image: {
        src: 'images/work/pokeverba.webp',
        alt: 'Il cruciverba Pokémon del giorno di PokèVerba con due parole inserite: la griglia, le definizioni orizzontali e verticali, le schede delle regioni e i contatori di serie, catture e gettoni',
        width: 1536,
        height: 1024,
      },
      caseStudy: {
        context:
          'Un cruciverba sui Pokémon che cambia ogni giorno e si gioca nel browser. Il sito avrebbe avuto pubblicità e link di affiliazione, quindi l’uso era commerciale: nessun testo o immagine ufficiale poteva comparire, e ogni indizio doveva essere nostro.',
        architecture: [
          'Un tema WordPress classico per tutto il sito (home, blog, pagine) e un plugin con le sue tabelle, un’API REST e comandi WP-CLI.',
          "Un’app React compilata con Vite, inserita con uno shortcode: la griglia, la Collezione dei Pokémon catturati, traguardi e gettoni.",
          'Un generatore lato server dispone da 10 a 15 parole in una griglia fino a 15 × 15, con il seme dato dalla data e nessun Pokémon ripetuto entro 30 giorni.',
          'Italiano e inglese senza plugin multilingua; i progressi restano nel browser, nel local storage.',
        ],
        decisions: [
          {
            title: 'Le risposte non arrivano mai al browser',
            body: "L’app conosce solo la lunghezza di ogni parola. La verifica passa dall’API, che giudica solo parole intere, così il pulsante Verifica non svela le lettere una alla volta.",
          },
          {
            title: 'Indizi originali composti da fatti',
            body: "Il generatore compone ogni indizio da fatti come tipo, generazione, altezza e peso, importati da PokéAPI, e scarta quelli che nominano la risposta. Nessun testo ufficiale viene copiato.",
          },
          {
            title: 'Un cruciverba al giorno, in cache fino a mezzanotte',
            body: 'Il cruciverba di oggi resta in cache fino alla mezzanotte di Roma, quando si genera il successivo, così il server lavora una volta al giorno.',
          },
        ],
        outcome: 'Il progetto è in pausa e il sito è offline. A novembre 2026 era arrivato alla versione 1.25, con un cruciverba regionale, gettoni e traguardi.',
        shots: [
          {
            placement: 'architecture',
            caption: 'Il cruciverba React integrato dentro il sito WordPress su uno schermo telefono.',
            images: [
              {
                src: 'images/work/pokeverba-phone.webp',
                alt: 'Cruciverba quotidiano di PokèVerba su uno schermo telefono con griglia, schede delle regioni e contatori in colonna',
                width: 412,
                height: 824,
              },
            ],
          },
          {
            placement: 'decision:0',
            caption: 'La griglia conosce solo la lunghezza di ogni parola finché l’API non verifica la parola intera, come “CARKOL”.',
            images: [
              {
                src: 'images/work/pokeverba-check.webp',
                alt: 'Dettaglio della griglia del cruciverba PokèVerba con la parola CARKOL inserita e le celle numerate vicine',
                width: 840,
                height: 560,
              },
            ],
          },
          {
            placement: 'decision:1',
            caption: 'Ogni definizione orizzontale e verticale nasce da fatti come tipo, generazione, altezza e peso, senza testi ufficiali.',
            images: [
              {
                src: 'images/work/pokeverba-clues.webp',
                alt: 'Dettaglio dell’elenco di definizioni orizzontali e verticali di PokèVerba con indizi basati su generazione, tipo, peso e altezza',
                width: 840,
                height: 560,
              },
            ],
          },
        ],
      },
    },
    {
      ...en('wedding-3d-invite'),
      title: 'Invito di nozze 3D',
      role: 'Progettato e costruito da solo nel 2026, per il matrimonio di due amici.',
      result: 'Un invito di nozze che si apre come una busta vera, poi smette di usare la GPU.',
      summary:
        'Un invito di nozze digitale pensato per il telefono: una busta di pizzo in Three.js che si apre al tocco, poi la giornata raccontata in undici slide di contenuto, con RSVP e funzionamento offline.',
      repos: [{ label: 'Codice su GitHub', url: 'https://github.com/xdelmo/wedding-3d-invite' }],
      image: {
        src: 'images/work/wedding-invite.webp',
        alt: "L’invito di nozze digitale: una busta di pizzo cosparsa di perle, chiusa da un sigillo di ceralacca bordeaux con le iniziali G&L",
        width: 1536,
        height: 1024,
        mobileSrc: 'images/work/wedding-invite-mobile.webp',
        mobileWidth: 1170,
        mobileHeight: 780,
      },
      caseStudy: {
        context:
          "Due miei amici volevano il loro invito di nozze di carta, in pizzo e perle, ricostruito per il telefono che gli ospiti hanno già in mano. Deve dare la sensazione di aprire una busta vera, poi dare agli ospiti data, luogo, indicazioni e dress code, e raccogliere l’RSVP.",
        architecture: [
          "Single-page app in React e TypeScript, compilata con Vite e con lo stile in Tailwind CSS, pensata prima per il telefono; su desktop l’invito sta in una cornice grande come uno smartphone.",
          'La busta è una scena Three.js: lembi di pizzo che si aprono, un sigillo di ceralacca che si solleva e perle con materiali fisicamente realistici.',
          'Undici slide di contenuto a schermo intero con lo scroll snap di CSS, con il conto alla rovescia, le mappe e il salvataggio nel calendario.',
          "Le risposte all’RSVP finiscono in un foglio Google tramite Google Apps Script, così non c’è un server da gestire; un service worker fa funzionare l’invito anche offline, come PWA.",
        ],
        decisions: [
          {
            title: "Ogni parola dell’invito in un solo file di configurazione",
            body: "Nomi, data, luoghi, programma e RSVP stanno in una configurazione tipizzata, così la demo gira con nomi di esempio mentre l’invito vero tiene i suoi. Titolo, tag Open Graph, JSON-LD dell’evento, manifest e service worker nascono dalla stessa configurazione.",
          },
          {
            title: 'La scena 3D si ferma quando la busta è aperta',
            body: "Finita l’animazione di apertura il ciclo di rendering si congela, così leggere l’invito non costa GPU né batteria. Un pulsante nel footer fa rivedere l’apertura.",
          },
          {
            title: 'Una sola palette, con il contrasto sotto test',
            body: 'La palette bordeaux e avorio è definita una volta sola e arriva a Tailwind, Three.js, manifest e icone. Un test unitario blocca la build su ogni combinazione sotto il contrasto WCAG AA.',
          },
        ],
        outcome:
          "L’invito vero è dei miei amici e resta privato; la demo pubblica su Vercel mostra lo stesso invito con nomi di esempio.",
        shots: [
          {
            placement: 'architecture',
            layout: 'strip',
            caption: 'Tre delle undici slide verticali con scroll snap su telefono: Il Programma, Location e RSVP.',
            images: [
              {
                src: 'images/work/wedding-slide-1.webp',
                alt: 'Slide su telefono di Invito di nozze 3D con la scaletta di Il Programma su sfondo avorio e dettagli bordeaux',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-slide-2.webp',
                alt: 'Slide su telefono di Invito di nozze 3D con i dettagli della Location e le indicazioni',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-slide-3.webp',
                alt: 'Slide su telefono di Invito di nozze 3D con il modulo di conferma RSVP',
                width: 390,
                height: 844,
              },
            ],
          },
          {
            placement: 'decision:1',
            layout: 'strip',
            caption: 'Dalla busta di pizzo 3D chiusa alla carta aperta, dove il ciclo di rendering Three.js si ferma.',
            images: [
              {
                src: 'images/work/wedding-seq-1.webp',
                alt: 'Invito di nozze 3D su telefono con la busta di pizzo chiusa, perle e sigillo di ceralacca bordeaux',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-seq-2.webp',
                alt: 'Invito di nozze 3D su telefono con la carta aperta al termine dell’animazione della busta 3D',
                width: 390,
                height: 844,
              },
            ],
          },
        ],
      },
    },
  ],
  experience: [
    {
      period: '2022 – 2024',
      short: 'Frontend Developer',
      title: 'Frontend Developer',
      org: 'Web agency',
      summary: 'Circa due anni a costruire CRM, single-page app ed e-commerce per i clienti.',
      highlights: [
        'Ho sviluppato il frontend del configuratore B2B di Flexie, un’azienda di packaging flessibile: più di 100 combinazioni di materiali, formati e accessori, con il prezzo calcolato in tempo reale.',
        'Ho scritto plugin WordPress su misura per gli e-commerce e li ho collegati ad API REST di terze parti.',
      ],
      tags: ['Angular', 'Next.js', 'WordPress', 'PHP'],
    },
    {
      period: '2026',
      short: 'Tirocinio',
      title: 'Tirocinio in ingegneria del software',
      org: 'IPS S.p.A.',
      summary: 'Sono entrato nel team frontend mentre finivo la laurea.',
      highlights: [
        'Ho costruito ApexFlow, una dashboard CRM con tabelle lato server, in Angular 19 con Signals.',
        'Ho aggiunto filtri e paginazione lato server su grandi dataset, permessi per ruolo e unit test.',
      ],
      tags: ['Angular', 'Signals', 'RxJS', 'PrimeNG', 'Tailwind CSS'],
      caseStudy: { slug: 'apexflow', label: 'Case study di ApexFlow' },
    },
    {
      period: '2026 – oggi',
      short: 'Frontend Specialist',
      title: 'Software Engineer, Frontend Specialist',
      org: 'IPS S.p.A.',
      summary: 'Nel team di una piattaforma enterprise di intelligence.',
      highlights: [
        'Ho portato oltre 20 componenti legacy su Signals, nel passaggio ad Angular 22.',
        'Ho creato una guida in-app: oltre 450 pagine in sei lingue, da più di 100 campi.',
      ],
      tags: ['Angular', 'Signals', 'RxJS', 'NgRx', 'Kendo UI'],
    },
  ],
  studies: [
    {
      sprite: 'cap',
      period: '2026',
      title: 'Laurea in Ingegneria Informatica',
      org: 'Università Mercatorum',
      summary: 'Laureato ad aprile 2026 con ApexFlow, una dashboard CRM full-stack in Angular e Spring Boot.',
      caseStudy: { slug: 'apexflow', label: 'Case study di ApexFlow' },
    },
    {
      sprite: 'trophy',
      period: '2025',
      title: 'Agile Masterclass',
      org: 'Joinrs',
      summary: 'Due incontri, il mindset Agile e poi Scrum e Kanban, chiusi da un quiz che ho vinto.',
    },
    {
      sprite: 'terminal',
      period: '2026',
      title: 'Corsi su Claude Code e MCP',
      org: 'Anthropic Academy',
      summary: 'Claude Code 101, Claude Code in Action, Introduction to Model Context Protocol, i suoi temi avanzati e AI Fluency.',
    },
  ],
  privacy: {
    updated: 'Ultimo aggiornamento: 25 dicembre 2026',
    intro:
      'Questo sito è il mio portfolio personale. Carica solo i propri script, senza statistiche né pubblicità, e tiene nel tuo browser solo quello che serve a ricordare le tue scelte.',
    sections: [
      {
        heading: 'Chi è il titolare',
        paragraphs: ['Il titolare del trattamento è Emanuele Del Monte. Per qualsiasi domanda sui tuoi dati scrivi a info@emanueledelmonte.it.'],
      },
      {
        heading: 'Cosa tiene il sito nel tuo browser',
        paragraphs: [
          'Il cookie nf_lang ricorda la lingua che hai scelto con il selettore, così la home si apre in quella lingua la volta successiva. Dura un anno e arriva al server solo per scegliere la lingua.',
          "Tre voci nel local storage: theme ricorda se hai scelto il tema chiaro o quello scuro, explored quali case study hai letto, per un traguardo nel gioco nascosto del sito, moai-waved che il moai ti ha già salutato.",
          "Quattro voci nel session storage durano finché non chiudi la scheda: intro ricorda se l’intro iniziale è già stata mostrata, motion-paused se hai messo in pausa le animazioni, lang-swap verso quale lingua stai passando, moai-hello che il moai deve salutarti nella pagina aperta dal selettore di lingua.",
          'Sono preferenze tecniche: non identificano nessuno, non vengono condivise e non richiedono consenso. Puoi cancellarle quando vuoi dalle impostazioni del browser.',
        ],
      },
      {
        heading: 'Hosting',
        paragraphs: [
          "Il sito è ospitato da Netlify, Inc. Come ogni server web, tratta i dati tecnici di ogni richiesta (indirizzo IP, browser, pagina e orario) per consegnare le pagine e tenere il servizio sicuro. La base giuridica è il mio legittimo interesse a far funzionare il sito. Netlify tiene i log di accesso online per 30 giorni e in archivio fino a 13 mesi. Ha sede negli Stati Uniti e aderisce al Data Privacy Framework UE-USA, che copre il trasferimento.",
        ],
      },
      {
        heading: 'Se mi scrivi',
        paragraphs: [
          'Se mi mandi un’email, uso il tuo indirizzo e il tuo messaggio solo per risponderti, e li conservo per il tempo che serve alla conversazione. La base giuridica è il mio legittimo interesse a rispondere a chi mi scrive. Non vendo i tuoi dati e non li uso per fare pubblicità.',
          'La tua email passa da due fornitori: ImprovMX, che me la inoltra, e il servizio che ospita la mia casella. ImprovMX cancella il messaggio dopo la consegna e i log di consegna (mittente, oggetto, orario) dopo 7 giorni. Ha sede negli Stati Uniti e aderisce al Data Privacy Framework UE-USA.',
        ],
      },
      {
        heading: 'Link ad altri siti',
        paragraphs: ['I link a GitHub, LinkedIn e alle demo dei progetti portano a siti con le loro informative sulla privacy.'],
      },
      {
        heading: 'I tuoi diritti',
        paragraphs: [
          'Puoi chiedere di accedere ai tuoi dati, correggerli o cancellarli, limitarne il trattamento o opporti, e riceverli in un formato portabile (GDPR, articoli da 15 a 21): scrivi a info@emanueledelmonte.it. Puoi anche presentare reclamo al Garante per la protezione dei dati personali (garanteprivacy.it).',
        ],
      },
    ],
  },
  sideQuests: [
    {
      title: 'Mod di Risacca',
      summary: 'Una mod per The Binding of Isaac: Repentance dedicata allo youtuber Risacca, con sedici oggetti nuovi, una trasformazione e i suoi tormentoni a schermo.',
      tags: ['Lua', 'Modding'],
      repo: 'https://github.com/xdelmo/risacca-mod',
      sprite: 'turkey',
    },
    {
      title: 'busywork',
      summary: 'Skill per Claude Code per le faccende che facevo a mano in ogni repository, come taggare una release o rimettere in pari un README rimasto indietro rispetto al codice. Ognuna segue le regole del repository e si ferma a chiedere quando non può saperlo.',
      tags: ['Claude Code', 'Agent skills', 'Python'],
      repo: 'https://github.com/xdelmo/busywork',
      sprite: 'robot',
    },
    {
      title: 'Vano portaoggetti per la Volkswagen Up',
      summary: 'Un inserto parametrico per il bracciolo della portiera della mia auto, dal codice al file pronto per la stampa con un solo comando.',
      tags: ['Python', 'build123d', 'Bambu Studio'],
      repo: 'https://github.com/xdelmo/volkswagen-up-door-storage-box',
      sprite: 'car',
    },
  ],
  game: {
    player: 'Delmo',
    level: 3,
    next: 'Senior Frontend Engineer',
    xp: 0.6,
    achievements: [
      { title: 'Batterista', detail: 'Più di dieci anni dietro la batteria', sprite: 'drum' },
      { title: 'Raider hardcore', detail: 'World of Warcraft, in squadra', sprite: 'sword' },
      { title: 'Team pizza', detail: 'Se potessi mangiare una cosa sola per sempre', sprite: 'pizza' },
    ],
    cheat: { title: 'Codice Konami', detail: '↑ ↑ ↓ ↓ ← → ← → B A', sprite: 'trophy' },
  },
  stack: [
    { name: 'Ogni giorno', items: ['Angular', 'TypeScript', 'Signals', 'RxJS', 'NgRx', 'SCSS', 'Kendo UI', 'Jest', 'ESLint', 'Git', 'Claude Code'] },
    { name: 'In altri lavori', items: ['Java', 'Spring Boot', 'PostgreSQL', 'PrimeNG', 'Next.js', 'WordPress', 'PHP'] },
    { name: 'Nei progetti personali', items: ['Python', 'React', 'Three.js', 'Tailwind CSS', 'Vitest', 'Playwright', 'Docker'] },
  ],
  proof: {
    title: 'Come è fatto questo sito',
    lede: 'È un’app Angular pubblicata come pagine statiche. Ogni modifica al codice deve prima superare questi controlli.',
    checks: [
      { label: 'Velocità', value: 'Lighthouse dà alla home almeno 90 su 100 per le prestazioni, su un telefono simulato.' },
      { label: 'Accessibilità', value: 'axe non trova errori WCAG 2.2 AA, nel tema chiaro e in quello scuro.' },
      { label: 'Browser', value: 'Gli stessi test girano in Chromium, Firefox e WebKit, a misura di desktop e di telefono.' },
    ],
    post: { slug: 'inside-angular-portfolio', label: 'Leggi come l’ho costruito' },
  },
};
