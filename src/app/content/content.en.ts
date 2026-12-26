import type { SiteContent } from './content.model';

export const CONTENT_EN: SiteContent = {
  person: {
    name: 'Emanuele Del Monte',
    role: 'Frontend Engineer',
    employer: 'IPS S.p.A.',
    location: 'Latina, Italy',
    email: 'info@emanueledelmonte.it',
    linkedin: 'https://www.linkedin.com/in/emanueledelmonte/',
    github: 'https://github.com/xdelmo',
    knowsAbout: ['Angular', 'Angular Signals', 'RxJS', 'TypeScript', 'NgRx', 'PrimeNG', 'Spring Boot', 'Model Context Protocol', 'AI-assisted development'],
    summary:
      'Emanuele Del Monte is a Frontend Engineer in Latina, Italy, who builds enterprise Angular frontends with Signals, RxJS and NgRx.',
  },
  seo: {
    title: 'Emanuele Del Monte — Angular Frontend Engineer',
    description:
      'I build Angular interfaces that stay fast when the data gets big. Frontend Engineer at IPS S.p.A. in Aprilia, Italy.',
  },
  hero: {
    headline: 'Engineer by method, curious by nature',
    voice: 'curious by nature',
    lede: "I’m Emanuele, Frontend Engineer at IPS S.p.A., building web frontends since\u00a02022. My Angular interfaces stay fast when the data gets big, and I\u00a0leave an easter egg for whoever looks closely.",
    peek: 'closely',
  },
  aboutStatement: 'A table with thousands of rows should feel like one with ten.',
  aboutVoice: 'like one with ten.',
  about: [
    'I started building web frontends in 2022 at a web agency: CRMs, e-commerce sites and the B2B configurator for Flexie, a packaging company. In 2026 I joined IPS S.p.A. as an intern, wrote my thesis there and stayed on the product team of an intelligence platform. The thesis, ApexFlow, is a full-stack CRM dashboard in Angular and Spring Boot.',
    "Claude Code is part of my day: I use it to write and review code, draft tests, keep documentation up to date and find my way around new APIs. I also studied the Model Context Protocol and built an MCP server to try it.",
  ],
  figures: [
    { value: '€1M', label: 'in orders a year placed through the Flexie configurator whose frontend I built' },
    { value: '20', label: 'legacy components moved to Signals' },
    { value: '450', label: 'pages in six languages, in the in-app help I built' },
    { value: '40', label: 'countries using the IPS platform I work on' },
  ],
  glance: [
    { label: 'Role', value: 'Frontend Engineer, Angular specialist' },
    { label: 'Based in', value: 'Latina, Italy (remote-friendly)' },
    { label: 'Experience', value: 'Building web frontends since 2022' },
    { label: 'Main stack', value: 'Angular, Signals, RxJS, NgRx, TypeScript' },
    { label: 'Education', value: 'BSc in Computer Engineering, Università Mercatorum, 2026' },
    { label: 'Languages', value: 'Italian (native), English (professional)' },
  ],
  projects: [
    {
      slug: 'apexflow',
      title: 'ApexFlow',
      featured: true,
      year: '2026',
      role: 'My Computer Engineering thesis, built during my internship at IPS S.p.A. in 2026.',
      result: 'One API call per filter change, on every table.',
      summary:
        'A CRM and analytics dashboard for subscription orders, customers, and monthly revenue, with server-side tables.',
      stack: ['Angular', 'Signals', 'RxJS', 'PrimeNG', 'Tailwind CSS', 'Spring Boot', 'PostgreSQL'],
      repos: [
        { label: 'Frontend code', url: 'https://github.com/xdelmo/dashboard-tesi' },
      ],
      demoUrl: 'https://dashboard-tesi.vercel.app/welcome',
      image: {
        src: 'images/work/apexflow.webp',
        alt: 'The ApexFlow dashboard home: four KPI cards for revenue, pending orders, active and total customers, a monthly revenue chart for 2026, and lists of the latest orders, top customers by revenue and expiring subscriptions, beside the navigation sidebar',
        width: 1536,
        height: 1024,
      },
      caseStudy: {
        context: [
          {
            label: 'The problem',
            text: 'A company that sells subscriptions spends the day in long tables of customers, products and orders. If every table downloads all of its rows to the browser, the dashboard gets slower as the business grows.',
          },
          {
            label: 'What I built',
            text: 'For my thesis at IPS S.p.A. I built both halves of ApexFlow: the dashboard in Angular and the server in Spring Boot. It handles customers, products and subscription orders, shows revenue month by month, and has two roles, admin and regular user.',
          },
          {
            label: 'The hard choice',
            text: 'The tables sort, filter and page on the server, which sends only the rows on screen. It is more work, because every filter needs a matching query on the server, but the browser gets one page at a time however much the data grows.',
          },
        ],
        architecture: [
          'Angular 19 single-page app with standalone components and Signals for state.',
          'PrimeNG for data-heavy components: tables, forms, dialogs and toasts.',
          'Role-based access with route guards (admin-only settings, profile pages limited to the owner or an admin).',
          'HTTP interceptors that attach the bearer token and turn API errors into toast notifications in one place.',
          'Spring Boot 4 REST API on Java 21 with Spring Data JPA, PostgreSQL and a Docker image for Render; the public demo on Vercel runs on a json-server mock with the same query contract.',
        ],
        decisions: [
          {
            title: 'Signals for state, RxJS where time matters',
            body: 'Authentication state lives in signals, so the components never subscribe or unsubscribe by hand. RxJS stays where it is the right tool: switchMap cancels a request that a newer one has made stale.',
          },
          {
            title: 'Server-side tables with one reusable state class',
            body: 'A TablePaginationState class keeps page, sort and filters in signals, and each table turns them into requests with toObservable and back into data with toSignal. Changing a filter or a page triggers exactly one API call, and every table in the app reuses the same logic.',
          },
          {
            title: 'Spring Boot instead of a JavaScript backend',
            body: 'NestJS would have kept everything in TypeScript, but Spring Boot is what most of the job posts I read asked for next to Angular. With two languages, the contract between client and server has to be explicit.',
          },
        ],
        outcome:
          'I graduated in April 2026 with ApexFlow as my thesis. The live demo has one-click demo accounts for an admin and a regular user.',
        shots: [
          {
            placement: 'context',
            caption: 'The Orders table paginator shows only the first 10 of 57 items: the browser never downloads the full list.',
            images: [
              {
                src: 'images/work/apexflow-pagination.webp',
                alt: 'PrimeNG paginator bar reading “Mostrando da 1 a 10 di 57 elementi” with page buttons 1 to 5 and a rows-per-page selector set to 10',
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
            caption: 'The same Orders table at phone width, with horizontal scroll kept inside the table container.',
            images: [
              {
                src: 'images/work/apexflow-table-phone.webp',
                alt: 'ApexFlow Orders table on a 390px phone screen with header controls, search field, and the first order rows visible',
                width: 390,
                height: 844,
              },
            ],
          },
          {
            placement: 'decision:1',
            caption: 'Sorting by Total and opening the Customer filter (“Chiara”) both run through TablePaginationState with one API call.',
            images: [
              {
                src: 'images/work/apexflow-orders.webp',
                alt: 'ApexFlow Orders table sorted by the Totale column with the Cliente column filter popover open and “Chiara” typed into the input',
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
      slug: 'pokeverba',
      title: 'PokèVerba',
      featured: true,
      year: '2026',
      role: 'A side project with a friend who wrote the content; I built and ran the site. 2026, now paused.',
      result: 'A daily crossword whose answers never reach the browser.',
      summary: 'A daily Pokémon crossword with a collection of the Pokémon you catch and a blog, in Italian and English.',
      stack: ['WordPress', 'PHP', 'React', 'Vite'],
      repos: [{ label: 'Code on GitHub', url: 'https://github.com/xdelmo/pokeverba-site' }],
      image: {
        src: 'images/work/pokeverba.webp',
        alt: "PokèVerba’s daily Pokémon crossword with two words filled in: the grid, the across and down clues, the region tabs and the catch streak, caught and token counters",
        width: 1536,
        height: 1024,
      },
      caseStudy: {
        context:
          'A crossword about Pokémon that changes every day, played in the browser. The site was going to carry ads and affiliate links, so the use was commercial: no official text or image could appear anywhere, and every clue had to be our own.',
        architecture: [
          'A classic WordPress theme for the whole site (home, blog, pages) and a plugin with its own tables, a REST API and WP-CLI commands.',
          'A React app built with Vite, embedded through a shortcode: the grid, the Collection of caught Pokémon, achievements and coins.',
          'A server-side generator lays out 10 to 15 words in a grid of up to 15 × 15, seeded by the date, with no Pokémon repeated within 30 days.',
          'Italian and English without a multilingual plugin; progress lives in the browser, in local storage.',
        ],
        decisions: [
          {
            title: 'The answers never reach the browser',
            body: 'The app only knows how long each word is. Checking goes through the API, which judges whole words only, so the Check button never gives letters away one at a time.',
          },
          {
            title: 'Original clues composed from facts',
            body: 'The generator composes each clue from facts such as type, generation, height and weight, imported from PokéAPI, and rejects any clue that names the answer. No official text is ever copied.',
          },
          {
            title: 'One puzzle a day, cached until midnight',
            body: "Today’s puzzle is cached until midnight in Rome, when the next one is generated, so the server does the work once a day.",
          },
        ],
        outcome: 'The project is paused and the site is offline. It reached version 1.25 in November 2026, with a regional crossword, coins and achievements.',
        shots: [
          {
            placement: 'architecture',
            caption: 'The React crossword embedded inside the WordPress site on a phone screen.',
            images: [
              {
                src: 'images/work/pokeverba-phone.webp',
                alt: 'PokèVerba daily crossword on a phone screen showing the grid, region tabs, and score counters stacked vertically',
                width: 412,
                height: 824,
              },
            ],
          },
          {
            placement: 'decision:0',
            caption: 'The grid only knows word lengths until the API checks a whole word such as “CARKOL”.',
            images: [
              {
                src: 'images/work/pokeverba-check.webp',
                alt: 'Close-up of the PokèVerba crossword grid with the word CARKOL filled in and numbered clue cells around it',
                width: 840,
                height: 560,
              },
            ],
          },
          {
            placement: 'decision:1',
            caption: 'Every across and down clue is generated from facts like type, generation, height, and weight, with no official text.',
            images: [
              {
                src: 'images/work/pokeverba-clues.webp',
                alt: 'Close-up of the PokèVerba across and down clue lists describing Pokémon using generation, type, weight, and height facts',
                width: 840,
                height: 560,
              },
            ],
          },
        ],
      },
    },
    {
      slug: 'wedding-3d-invite',
      title: 'Wedding 3D Invite',
      featured: true,
      year: '2026',
      role: 'Designed and built on my own in 2026, for the wedding of two friends.',
      result: 'A wedding invitation that opens like a real envelope, then stops using the GPU.',
      summary:
        'A mobile-first digital wedding invitation: a lace envelope in Three.js that opens at a tap, then the day told in eleven content slides, with RSVP and offline support.',
      stack: ['React', 'TypeScript', 'Three.js', 'Tailwind CSS', 'Vite'],
      repos: [{ label: 'Code on GitHub', url: 'https://github.com/xdelmo/wedding-3d-invite' }],
      demoUrl: 'https://wedding-3d-invite-demo-five.vercel.app/',
      image: {
        src: 'images/work/wedding-invite.webp',
        alt: 'The digital wedding invitation: a lace envelope scattered with pearls, sealed with a burgundy wax seal engraved G&L',
        width: 1536,
        height: 1024,
        mobileSrc: 'images/work/wedding-invite-mobile.webp',
        mobileWidth: 1170,
        mobileHeight: 780,
      },
      caseStudy: {
        context:
          'Two friends of mine wanted a wedding invitation for the phone their guests already hold. It has to feel like opening a real envelope, then give guests the date, the place, directions and dress code, and take their RSVP.',
        architecture: [
          'A React and TypeScript single-page app built with Vite and styled with Tailwind CSS, mobile first; on a desktop the invitation sits in a phone-sized frame.',
          'The envelope is a Three.js scene: lace flaps that open, a wax seal that lifts away and pearls with physically based materials.',
          'Eleven full-screen content slides with CSS scroll snap, with a countdown, maps and an export to the calendar.',
          'RSVP answers go to a Google Sheet through Google Apps Script, so there is no server to run; a service worker keeps the invitation working offline as a PWA.',
        ],
        decisions: [
          {
            title: 'Every word of the invitation in one config file',
            body: 'Names, date, places, programme and RSVP live in a typed config, so the demo runs on sample names while the real invitation keeps its own. Title, Open Graph tags, event JSON-LD, manifest and service worker are generated from the same config.',
          },
          {
            title: 'The 3D scene stops once the envelope is open',
            body: 'After the opening animation the render loop freezes, so reading the invitation costs no GPU time and no battery. A button in the footer plays the opening again.',
          },
          {
            title: 'One palette, with contrast under test',
            body: 'The burgundy and ivory palette is defined once and flows into Tailwind, Three.js, the manifest and the icons. A unit test fails the build on any combination below WCAG AA contrast.',
          },
        ],
        outcome:
          'The real invitation belongs to my friends and stays private; the public demo on Vercel shows the same invitation with sample names.',
        shots: [
          {
            placement: 'architecture',
            layout: 'strip',
            caption: 'Three of the eleven vertical scroll-snap slides on a phone: Programme, Location, and RSVP.',
            images: [
              {
                src: 'images/work/wedding-slide-1.webp',
                alt: 'Wedding 3D Invite phone slide showing the day’s Programme timeline on an ivory background with burgundy accents',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-slide-2.webp',
                alt: 'Wedding 3D Invite phone slide showing the Location details and venue directions',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-slide-3.webp',
                alt: 'Wedding 3D Invite phone slide showing the RSVP confirmation form',
                width: 390,
                height: 844,
              },
            ],
          },
          {
            placement: 'decision:1',
            layout: 'strip',
            caption: 'From the closed 3D lace envelope to the opened invitation card, where the Three.js render loop stops.',
            images: [
              {
                src: 'images/work/wedding-seq-1.webp',
                alt: 'Wedding 3D Invite on a phone showing the closed lace envelope with pearls and burgundy wax seal',
                width: 390,
                height: 844,
              },
              {
                src: 'images/work/wedding-seq-2.webp',
                alt: 'Wedding 3D Invite on a phone showing the opened invitation card after the 3D envelope animation finishes',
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
      summary: 'About two years building CRMs, single-page apps and e-commerce sites for clients.',
      highlights: [
        'Built the frontend of the B2B configurator for Flexie, a flexible-packaging company: more than 100 combinations of materials, formats and accessories, priced in real time.',
        'Wrote custom WordPress plugins for e-commerce sites and wired third-party REST APIs into them.',
      ],
      tags: ['Angular', 'Next.js', 'WordPress', 'PHP'],
    },
    {
      period: '2026',
      short: 'Intern',
      title: 'Software engineering intern',
      org: 'IPS S.p.A.',
      summary: 'Joined the frontend team while finishing my degree.',
      highlights: [
        'Built ApexFlow, a CRM dashboard with server-side tables, in Angular 19 with Signals.',
        'Added server-side filtering, pagination, role-based permissions and unit tests.',
      ],
      tags: ['Angular', 'Signals', 'RxJS', 'PrimeNG', 'Tailwind CSS'],
      caseStudy: { slug: 'apexflow', label: 'ApexFlow case study' },
    },
    {
      period: '2026 – present',
      short: 'Frontend Specialist',
      title: 'Software Engineer, Frontend Specialist',
      org: 'IPS S.p.A.',
      summary: 'On the product team of an enterprise intelligence platform.',
      highlights: [
        'Moved over 20 legacy components to Signals during the upgrade to Angular 22.',
        'Built in-app help: over 450 pages in six languages, linked from 100+ fields.',
      ],
      tags: ['Angular', 'Signals', 'RxJS', 'NgRx', 'Kendo UI'],
    },
  ],
  studies: [
    {
      sprite: 'cap',
      period: '2026',
      title: 'BSc in Computer Engineering',
      org: 'Università Mercatorum',
      summary: 'Graduated in April 2026 with ApexFlow, a full-stack CRM dashboard in Angular and Spring Boot.',
      caseStudy: { slug: 'apexflow', label: 'ApexFlow case study' },
    },
    {
      sprite: 'trophy',
      period: '2025',
      title: 'Agile Masterclass',
      org: 'Joinrs',
      summary: 'Two sessions, the Agile mindset and then Scrum and Kanban, closed by a quiz I won.',
    },
    {
      sprite: 'terminal',
      period: '2026',
      title: 'Claude Code and MCP courses',
      org: 'Anthropic Academy',
      summary: 'Claude Code 101, Claude Code in Action, Introduction to Model Context Protocol, its advanced topics, and AI Fluency.',
    },
  ],
  privacy: {
    updated: 'Last updated: 25 December 2026',
    intro:
      'This site is my personal portfolio. It loads only its own scripts, without analytics or ads, and keeps in your browser only what it needs to remember your choices.',
    sections: [
      {
        heading: 'Who is responsible',
        paragraphs: ['Emanuele Del Monte is the data controller. For anything about your data, write to info@emanueledelmonte.it.'],
      },
      {
        heading: 'What the site keeps in your browser',
        paragraphs: [
          'The nf_lang cookie remembers the language you chose with the language switch, so the home page opens in it next time. It lasts one year and is sent to the server only to pick the language.',
          'Three entries in local storage: theme remembers whether you chose the light or the dark theme, explored which case studies you have read, for an achievement in the site’s hidden game, moai-waved that the moai already waved hello to you.',
          'Four entries in session storage last until you close the tab: intro remembers whether the opening intro was already shown, motion-paused whether you paused the animations, lang-swap which language you are switching to, moai-hello that the moai should say hello on the page the language switch opens.',
          'These are technical preferences: they identify nobody, are never shared and need no consent. You can delete them at any time from your browser settings.',
        ],
      },
      {
        heading: 'Hosting',
        paragraphs: [
          'The site is hosted by Netlify, Inc. Like every web server, it processes the technical data of each request (IP address, browser, page and time) to deliver the pages and keep the service secure. I rely on my legitimate interest in running the site. Netlify keeps the access logs online for 30 days and archives them for up to 13 months. It is based in the United States and takes part in the EU-U.S. Data Privacy Framework, which covers the transfer.',
        ],
      },
      {
        heading: 'If you write to me',
        paragraphs: [
          'If you email me, I use your address and your message only to reply, and keep them as long as the conversation needs. I rely on my legitimate interest in answering the people who write to me. I never sell your data or use it for advertising.',
          'Your email goes through two providers: ImprovMX, which forwards it to me, and the service that hosts my mailbox. ImprovMX deletes the message once delivered and its delivery logs (sender, subject, time) after 7 days. It is based in the United States and takes part in the EU-U.S. Data Privacy Framework.',
        ],
      },
      {
        heading: 'Links to other sites',
        paragraphs: ['Links to GitHub, LinkedIn and the project demos take you to sites with their own privacy policies.'],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'You can ask to access, correct or delete your data, to restrict or object to its processing, and to receive it in a portable format (GDPR, articles 15 to 21): write to info@emanueledelmonte.it. You can also lodge a complaint with the Italian data protection authority, the Garante per la protezione dei dati personali (garanteprivacy.it).',
        ],
      },
    ],
  },
  sideQuests: [
    {
      title: 'Risacca mod',
      summary: 'A mod for The Binding of Isaac: Repentance dedicated to the YouTuber Risacca, with sixteen new items, a transformation and his catchphrases on screen.',
      tags: ['Lua', 'Modding'],
      repo: 'https://github.com/xdelmo/risacca-mod',
      sprite: 'turkey',
    },
    {
      title: 'busywork',
      summary: 'Claude Code skills for the chores I used to do by hand in every repo, like tagging a release or fixing a README that drifted from the code. Each one follows the repo’s own rules and stops to ask when it cannot know.',
      tags: ['Claude Code', 'Agent skills', 'Python'],
      repo: 'https://github.com/xdelmo/busywork',
      sprite: 'robot',
    },
    {
      title: 'Volkswagen Up storage tray',
      summary: 'A parametric insert for the door armrest of my car, from code to a ready-to-print file in one command.',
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
      // what the rest of the site does not say: the old About, the GitHub profile, a LinkedIn post
      { title: 'Drummer', detail: 'More than ten years behind the kit', sprite: 'drum' },
      { title: 'Hardcore raider', detail: 'World of Warcraft, as part of a team', sprite: 'sword' },
      { title: 'Team pizza', detail: 'If I could eat one thing forever', sprite: 'pizza' },
    ],
    cheat: { title: 'Konami code', detail: '↑ ↑ ↓ ↓ ← → ← → B A', sprite: 'trophy' },
  },
  stack: [
    { name: 'Every day', items: ['Angular', 'TypeScript', 'Signals', 'RxJS', 'NgRx', 'SCSS', 'Kendo UI', 'Jest', 'ESLint', 'Git', 'Claude Code'] },
    { name: 'In other work', items: ['Java', 'Spring Boot', 'PostgreSQL', 'PrimeNG', 'Next.js', 'WordPress', 'PHP'] },
    { name: 'In side projects', items: ['Python', 'React', 'Three.js', 'Tailwind CSS', 'Vitest', 'Playwright', 'Docker'] },
  ],
  proof: {
    title: 'How this site is built',
    lede: 'It is an Angular app published as static pages. Every change to its code has to pass these checks first.',
    checks: [
      { label: 'Speed', value: 'Lighthouse gives the home at least 90 out of 100 for performance, on a simulated phone.' },
      { label: 'Accessibility', value: 'axe finds no WCAG 2.2 AA errors, in the light and the dark theme.' },
      { label: 'Browsers', value: 'The same tests run in Chromium, Firefox and WebKit, at desktop and phone sizes.' },
    ],
    post: { slug: 'inside-angular-portfolio', label: 'Read how I built it' },
  },
};
