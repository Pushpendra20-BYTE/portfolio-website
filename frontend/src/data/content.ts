// Every fact on the site lives here, taken from the resume (v4) and the old portfolio.

/** A file in public/, wherever the site is hosted (at the root, or under /portfolio-website/ on GitHub Pages). */
const at = (path: string) => import.meta.env.BASE_URL + path.replace(/^\//, '')

export const profile = {
  name: 'Pushpendra Singh Rathore',
  first: 'Pushpendra',
  last: 'Rathore',
  role: 'Java Full Stack Engineer',
  location: 'Indore, India',
  timezone: 'Asia/Kolkata',
  email: 'pushpendrasinghr810@gmail.com',
  resume: at('/docs/Pushpendra_Singh_Rathore_Resume.pdf'),
  photo: at('/media/profile.webp'),
  /** WhatsApp number with country code, digits only (e.g. 919800000000). Leave empty to hide the WhatsApp buttons. */
  whatsapp: '917489078668',
  intro:
    'Java and Spring Boot developer: I build enterprise apps on microservices — REST APIs, PostgreSQL, Docker — with typed React front ends on top, a strong focus on clean code, automated testing and stable releases — and Claude Code as my everyday AI pair programmer.',
}

export const socials = [
  { label: 'GitHub', href: 'https://github.com/Pushpendra20-BYTE', handle: 'Pushpendra20-BYTE' },
  { label: 'LinkedIn', href: 'https://www.linkedin.com/in/pushpendra-singh-rathore-567992305', handle: 'pushpendra-singh-rathore' },
  { label: 'LeetCode', href: 'https://leetcode.com/u/Pushpendra-18/', handle: 'Pushpendra-18' },
  { label: 'GeeksforGeeks', href: 'https://www.geeksforgeeks.org/profile/pushpendrapkmf', handle: 'pushpendrapkmf' },
] as const

export const stats = [
  { value: 11, suffix: '', label: 'microservices integrated, 9 on Spring Boot' },
  { value: 7, suffix: '', label: 'backend releases merged in under a month' },
  { value: 390, suffix: '+', label: 'React + TypeScript pages and components shipped' },
  { value: 130, suffix: 'K+', label: 'lines of front-end code' },
  { value: 465, suffix: '', label: 'contextual help tooltips written' },
  { value: 16, suffix: '', label: 'containers in the local Docker stack' },
]

export const statement =
  'I turn complex business workflows into fast, keyboard-first interfaces — and I make sure every release ships typed, tested and stable.'

export type Job = {
  role: string
  company: string
  period: string
  place: string
  summary: string
  points: string[]
  stack: string[]
  current?: boolean
}

export const experience: Job[] = [
  {
    role: 'Software Developer Intern',
    company: 'InvenLogic',
    period: 'Oct 2026 — Dec 2026',
    place: 'Indore · Enterprise Cloud ERP',
    summary: 'Built the front end of an enterprise inventory-management cloud ERP.',
    points: [
      'Built the new React 19 + TypeScript front end: 390+ pages and components (130K+ LOC), wired to 11 microservices (9 Java 21 / Spring Boot 4) through typed REST API layers.',
      'Created a reusable UI kit and design system — dialogs, data tables, filters, product pickers, Excel import/export wizards — used across every module, with MUI theming, light/dark modes, phone layouts and ARIA accessibility.',
      'Made data entry keyboard-first with Alt-key module shortcuts, Ctrl+K smart search and page hotkeys, plus 465 contextual help tooltips for business terms.',
      'Integrated 7 backend releases in under a month, including a 246-conflict merge of a major release, Flyway migration renumbering and Maven + Vite build checks — no feature lost.',
      'Set up Docker Compose and Jenkins CI/CD for the new UI and ran the full 16-container stack locally.',
      'Ran parity tests of sales and master-data flows against the legacy app; every change passed type checks, linting, Vitest, Playwright E2E and a production build.',
    ],
    stack: ['Java 21', 'Spring Boot 4', 'Microservices', 'PostgreSQL', 'Flyway', 'Maven', 'React 19', 'TypeScript', 'Vite', 'Material UI', 'Docker', 'Jenkins', 'Vitest', 'Playwright', 'Claude Code'],
  },
  {
    role: 'Full Stack Web Developer Intern',
    company: 'ParaApara Technology Solutions',
    period: 'Jan 2026 — May 2026',
    place: 'Indore',
    summary: 'Shipped features for the EduERP and VikasPath web applications.',
    points: [
      'Developed features across the stack with HTML, CSS, JavaScript, JSP/Servlets, PHP and MySQL.',
      'Built responsive pages and SQL queries; handled data validation, testing and bug fixing.',
      'Worked in a Git/GitHub team workflow with branching and code review.',
    ],
    stack: ['JavaScript', 'JSP / Servlets', 'PHP', 'MySQL', 'Git'],
  },
  {
    role: 'C / Java Programming Intern',
    company: 'Programming Internship',
    period: 'Jul 2025 — Aug 2025',
    place: 'Indore',
    summary: 'Core programming training.',
    points: ['Java and C, data structures and algorithms, problem-solving and SQL.'],
    stack: ['Java', 'C', 'DSA', 'SQL'],
  },
  {
    role: 'Cybersecurity Virtual Internship',
    company: 'TCS · Forage',
    period: 'Jan 2025',
    place: 'Remote',
    summary: 'Virtual job simulation in cybersecurity.',
    points: ['Threat analysis, vulnerability assessment, risk management and industry best practice through real business scenarios.'],
    stack: ['Security', 'IAM', 'Risk'],
  },
]

export const erp = {
  title: 'StokSetu',
  subtitle: 'Enterprise Inventory Management — Cloud ERP',
  blurb:
    'A cloud ERP for growing businesses: multi-warehouse inventory, sales, purchase, accounting, GST compliance and TallyPrime sync — 11 microservices (9 on Spring Boot) behind one fast, typed React app.',
  modules: ['Inventory', 'Sales', 'Purchase', 'Accounting', 'GSTR-1', 'GSTR-3B', 'Tally Connector', 'Admin'],
  services: ['auth', 'master-data', 'inventory', 'sales', 'purchase', 'accounting', 'communication', 'admin-portal', 'assistant', 'print', 'audit-sync'],
  features: [
    { title: 'Home dashboard', text: 'Key business figures and alerts the moment you sign in.' },
    { title: 'Bulk Excel import', text: 'Upload, review, fix errors in place, then commit — no bad rows reach the ledger.' },
    { title: 'Document layouts', text: 'Modern and classic invoice and voucher layouts, print-ready.' },
    { title: 'Tally Connector', text: 'Screens to sync masters and vouchers with TallyPrime.' },
    { title: 'Keyboard-first', text: 'Alt-key module jumps, Ctrl+K search and page hotkeys everywhere.' },
    { title: 'Admin portal', text: 'Redesigned tenant, user and role administration.' },
  ],
  stack: ['Java 21', 'Spring Boot 4', 'Spring Security', 'PostgreSQL', 'Flyway', 'Docker', 'Jenkins', 'React 19', 'TypeScript', 'Vite', 'MUI'],
}

export type Project = {
  slug: string
  title: string
  kind: string
  year: string
  text: string
  stack: string[]
  image?: string
  href?: string
  /** A live, working version */
  live?: string
  liveLabel?: string
  /** For a client reading the page: the everyday problem, and what works differently with the software */
  client?: { problem: string; change: string }
  /** What I did, shown in the case-study overlay */
  details: string[]
  /** How it is built: architecture and tools */
  how: string[]
}

export const projects: Project[] = [
  {
    slug: 'stoksetu',
    title: 'StokSetu',
    kind: 'Enterprise cloud ERP',
    year: '2026',
    text: 'Inventory, sales, purchase, accounting and GST for Indian businesses: eleven microservices — nine in Java 21 and Spring Boot 4, each with its own PostgreSQL database — behind one fast, typed React app.',
    stack: ['Java 21', 'Spring Boot 4', 'Microservices', 'Spring Security', 'Spring Data JPA', 'PostgreSQL', 'Flyway', 'Testcontainers', 'Claude API', 'Docker', 'Jenkins', 'React 19', 'TypeScript', 'Material UI', 'Playwright'],
    client: {
      problem: 'Stock is in one register, bills in another, and accounts in Tally. Nobody is sure which number is right.',
      change: 'Stock, sales, purchase, accounts and GST sit in one system, with screens to sync with TallyPrime and Excel import for the data you already have.',
    },
    details: [
      'Built the React 19 + TypeScript front end: 390+ pages and components, wired to 11 microservices through typed API layers.',
      'Made a shared UI kit (dialogs, data tables, filters, product pickers, Excel import wizards) with light and dark themes, phone layouts and ARIA accessibility.',
      'Keyboard-first data entry: Alt-key module jumps, Ctrl+K search, page hotkeys and 465 help tooltips.',
      'Merged 7 backend releases in under a month, including a 246-conflict merge, with no feature lost.',
    ],
    how: [
      'Microservices: 9 Java 21 / Spring Boot 4 services built with Maven (auth, master data, inventory, sales, purchase, accounting, communication, admin portal, assistant) plus 2 Node.js services (PDF printing and an audit-sync worker).',
      'Spring Security as an OAuth2 resource server checks JWTs in every service; Spring Data JPA for data access, OpenAPI docs, and Testcontainers integration tests against real PostgreSQL.',
      'The in-app assistant service calls Claude through the Anthropic Java SDK, with Spring AI for other model providers.',
      'Each service owns its own PostgreSQL database and talks to the others only through their APIs; Flyway versions every schema change.',
      'Three React 19 + TypeScript + Material UI front ends (main app, admin portal, partner portal) served by nginx.',
      'The whole stack runs in Docker Compose (16 containers); Jenkins builds it, and every change passes type checks, linting, Vitest and Playwright end-to-end tests.',
    ],
  },
  {
    slug: 'portfolio-platform',
    title: 'Portfolio Platform',
    kind: 'Full stack · Spring Boot',
    year: '2026',
    text: 'This site: a Java Spring Boot REST backend (Spring Data JPA, MySQL, email alerts) and a React + TypeScript front end for both freelance clients and hiring teams.',
    stack: ['Java 21', 'Spring Boot 4', 'Spring Data JPA', 'MySQL', 'Spring Mail', 'Docker', 'React 19', 'TypeScript', 'Vite', 'Three.js', 'GLSL', 'WebGL', 'Web Audio'],
    image: at('/media/project-portfolio.webp'),
    href: 'https://github.com/Pushpendra20-BYTE/portfolio-website',
    details: [
      'The whole site is one real-time 3D film: scrolling flies the camera from a galaxy to a solar system, through clouds, under the sea and into a dust storm.',
      'Every planet is a project, and dust gathers into words at the end; ambient sound is generated live and off by default.',
      'A project planner that turns a few choices into a written brief, ready to send or copy.',
      'Command palette (Ctrl+K), a live clock and my latest GitHub repositories.',
      'Works from 320 px phones to 2560 px ultrawide screens, and respects reduced-motion settings.',
    ],
    how: [
      'Front end: Vite, React 19 and TypeScript, with hand-written CSS and no UI library.',
      'Three.js with hand-written GLSL shaders for the nebula, planets, sky, sea and desert; the page’s own sections are the stations of the camera path.',
      'The scene lowers its resolution on slower devices, and stands still for visitors who prefer reduced motion.',
      'Every route is built as its own HTML file, so each page has its own link, title and description on static hosting.',
      'Back end: Java 21 + Spring Boot 4 REST API with Spring Data JPA, MySQL, Gmail SMTP alerts, secrets from environment variables and a Dockerfile.',
      'Contact messages can be saved to a cloud MySQL database with an email alert when the front end is built with the API address.',
    ],
  },
  {
    slug: 'hrms',
    title: 'HRMS',
    kind: 'HR & payroll system',
    year: '2026',
    text: 'Attendance with face recognition and a rotating QR, leave, automatic salary and payslips, PF/ESI/PT/TDS compliance and exits — in Hindi and English, on the web and as an Android app.',
    stack: ['Python', 'FastAPI', 'SQLAlchemy 2', 'Alembic', 'PostgreSQL', 'JWT', 'OpenCV', 'React 18', 'TypeScript', 'React Query', 'Tailwind', 'Capacitor', 'Docker', 'pytest'],
    image: at('/media/project-hrms.webp'),
    live: 'https://hrms-demo-rv8l.onrender.com',
    liveLabel: 'Live demo',
    client: {
      problem: 'Attendance is in a register, leave requests are on WhatsApp, and salaries are worked out by hand at the end of the month.',
      change: 'People check in by face or QR, leave is approved in the app, and salary is worked out every day from attendance, then locked into payslips.',
    },
    details: [
      'Check-in by face (live selfie with a liveness check) or by a QR code that changes every 5 seconds, accepted only on the office network.',
      'Owner, HR and employee roles: the Owner creates HR accounts, HR creates everyone else, and each person sees only their own part.',
      'Leave, work-from-home and field-job requests with approvals; salary worked out daily from attendance, late marks and leave, then locked into payslips.',
      'Payroll compliance: PF, ESI, professional tax and new-regime TDS on every payslip, salary advances and loans, a statutory register in Excel and a yearly Form 16 summary.',
      'Employee files with documents and onboarding checklists; resignations with full & final settlement (pending salary, leave encashment, gratuity, notice recovery).',
      'Hindi and English, light and dark themes, installable on phones; the Android app downloads straight from the site.',
    ],
    how: [
      'FastAPI with SQLAlchemy 2 and Alembic migrations on PostgreSQL, organised as models → schemas → services → endpoints, with one access-policy module deciding who may see or change what.',
      'React 18 + TypeScript + Vite front end with React Query, Tailwind CSS v4 and Framer Motion; one codebase for desktop and phone layouts.',
      'Face recognition with OpenCV (YuNet detection and SFace matching) on the server; JWT login with token versioning so a password change signs out other devices.',
      'In the office it runs as one HTTPS server on a PC with its own certificate authority; a Capacitor Android shell trusts that CA, and a Cloudflare tunnel opens it to other networks.',
      'A single Docker image (PostgreSQL + API + built app) runs the public demo on Render, starting with fresh demo data and one-click demo logins (the free server sleeps when idle, so the first load can take a minute); pytest covers the business rules and APIs.',
    ],
  },
  {
    slug: 'ai-image-identifier',
    title: 'AI Image Identifier',
    kind: 'Machine learning · live',
    year: '2026',
    text: 'Describes any photo and answers questions about it. The vision-language model runs entirely in the browser, so images never leave the device.',
    stack: ['SmolVLM', 'Transformers.js', 'WebGPU', 'WebAssembly', 'Web Workers', 'JavaScript', 'Hugging Face'],
    image: at('/media/project-ai.webp'),
    live: 'https://pushpendra18-ai-image-identifier.static.hf.space',
    liveLabel: 'Try it live',
    client: {
      problem: 'You want AI on photos, but you cannot send private pictures to someone else’s server.',
      change: 'The AI model runs inside the browser. Photos never leave the device, and there is no server to pay for.',
    },
    details: [
      'Upload, paste, drag in or take a photo; the app describes it in one line, then in more detail, streamed word by word.',
      'Ask free-form questions about the image: colours, counts, what people are doing, indoors or outdoors.',
      'Hinglish questions such as “kya hai is image mai” are recognised and answered from the description.',
      'You can drop an image while the model is still downloading; it is described as soon as the model is ready.',
    ],
    how: [
      'Model: SmolVLM-256M-Instruct, a small vision-language model, run with Hugging Face Transformers.js (ONNX Runtime Web).',
      'It runs on the GPU through WebGPU, and falls back to the CPU through WebAssembly; both use the same 4-bit and 8-bit quantised weights, so the 182 MB model downloads only once.',
      'Inference lives in a Web Worker so the page never freezes; tokens are streamed back to the UI as they are generated.',
      'Images are resized in the browser and processed as a single 512 px view, which is several times faster on the CPU.',
      'First built as a Python FastAPI service with Salesforce BLIP models; moved to the browser so it can be hosted for free as a static Hugging Face Space, with no server at all.',
    ],
  },
  {
    slug: 'snake',
    title: 'Snake',
    kind: 'Browser game · playable',
    year: '2026',
    text: 'A smooth, modern Snake: gliding movement, particles, golden bonus food, walls and wrap modes, and a saved best score. Plays with keys or swipes.',
    stack: ['JavaScript', 'Canvas 2D', 'Web Audio', 'HTML5', 'CSS3', 'Java', 'Swing'],
    image: at('/media/project-snake.webp'),
    live: at('/snake/index.html'),
    liveLabel: 'Play now',
    href: 'https://github.com/Pushpendra20-BYTE/Snakegame',
    details: [
      'Arrow keys or WASD on a computer; swipes or on-screen buttons on a phone.',
      'Gets faster with every bite; every fifth bite drops a golden bonus worth 5 points for 6 seconds.',
      'Walls and wrap-around modes, each with its own best score saved in the browser.',
      'On the start screen a bot plays by itself until you press a key.',
    ],
    how: [
      'Plain JavaScript and the Canvas 2D API: no libraries, one HTML file.',
      'The game logic ticks on a fixed timer, while drawing runs every frame and eases each segment between ticks, so the snake glides instead of jumping cell to cell.',
      'An input queue keeps fast double turns from reversing the snake into itself.',
      'The attract-mode bot finds the shortest safe path to the food with a breadth-first search.',
      'Sound effects are generated with the Web Audio API; the canvas is sharp on high-DPI screens.',
      'First written as a Java Swing desktop game to practise object-oriented design.',
    ],
  },
  {
    slug: 'vikaspath',
    title: 'VikasPath NGO',
    kind: 'Web application',
    year: '2026',
    text: 'Dynamic NGO website with MySQL-backed CRUD modules for content and programmes.',
    stack: ['PHP', 'MySQL', 'JavaScript', 'HTML', 'CSS'],
    image: at('/media/project-vikaspath.webp'),
    live: 'https://vikaspathngo.in/index.php#home',
    liveLabel: 'Visit live site',
    client: {
      problem: 'Every small change to the website means calling a developer.',
      change: 'Content and programmes are edited from the site’s own admin modules, and the public pages follow.',
    },
    details: [
      'Built during my internship at ParaApara Technology Solutions.',
      'Dynamic pages driven by MySQL, with create, read, update and delete modules.',
      'Responsive layouts and server-side data validation.',
    ],
    how: [
      'Server-rendered PHP pages on a MySQL database.',
      'SQL queries for each CRUD module, with validation on the server before anything is saved.',
      'Responsive layouts in HTML, CSS and JavaScript; team workflow on Git and GitHub with code review.',
    ],
  },
  {
    slug: 'stoksetu-website',
    title: 'StokSetu Website',
    kind: 'Product website',
    year: '2026',
    text: 'Fast multi-page website with GSAP and Lenis motion, in Hindi and English, backed by Firebase.',
    stack: ['Vite', 'JavaScript', 'GSAP', 'Lenis', 'Firebase', 'HTML5', 'CSS3'],
    href: 'https://github.com/Pushpendra20-BYTE/invenlogic-website-redesign',
    client: {
      problem: 'The product is good, but its website is slow and speaks only one language.',
      change: 'A fast site with every page in both Hindi and English.',
    },
    details: [
      'Redesigned the website as a fast multi-page site.',
      'Every page is available in both Hindi and English.',
      'Smooth scrolling and scroll-driven animations on every page.',
    ],
    how: [
      'Vite multi-page build with plain JavaScript, HTML5 and CSS3.',
      'Lenis for smooth scrolling and GSAP for the scroll animations.',
      'Firebase as the backend.',
    ],
  },
]

export const skills = [
  { group: 'Backend', items: ['Java 21', 'Spring Boot', 'Microservices', 'REST APIs', 'Spring Data JPA', 'Spring Security', 'Maven', 'FastAPI', 'JSP / Servlets'] },
  { group: 'Languages', items: ['Java', 'TypeScript', 'JavaScript', 'SQL', 'C', 'PHP', 'Python'] },
  { group: 'Data', items: ['PostgreSQL', 'MySQL', 'Flyway', 'SQLAlchemy', 'Alembic'] },
  { group: 'DevOps', items: ['Docker', 'Docker Compose', 'Jenkins', 'CI/CD', 'Git', 'GitHub'] },
  { group: 'Frontend', items: ['React 19', 'TypeScript', 'React Router', 'React Query', 'Vite', 'Material UI', 'Tailwind', 'GSAP', 'WebGL', 'HTML5', 'CSS3'] },
  { group: 'Quality', items: ['JUnit', 'Testcontainers', 'Vitest', 'Playwright', 'pytest', 'Linting', 'Code review'] },
  { group: 'AI tools', items: ['Claude Code', 'Claude API', 'Transformers.js', 'Hugging Face'] },
  { group: 'Foundations', items: ['DSA', 'OOP', 'DBMS', 'Operating Systems', 'Networks', 'Agile'] },
]

export const education = [
  { title: 'Master of Computer Applications', place: 'Shri Vaishnav Vidyapeeth Vishwavidyalaya, Indore', period: '2024 — 2026', note: 'CGPA 7.9' },
  { title: 'Bachelor of Science', place: 'P.M.B. Gujarati Science College, Indore (DAVV)', period: '2021 — 2024', note: '' },
  { title: 'NCC Air Wing — "C" Certificate', place: '1 MP Air Sqn NCC, Indore', period: '2021 — 2024', note: '3rd in relay race, NCC camp 2022' },
  { title: 'Higher Secondary (12th)', place: 'MP Board', period: '2019 — 2021', note: '' },
]

export const certificates = [
  { title: 'Artificial Intelligence & Machine Learning', issuer: 'NPTEL', href: at('/docs/nptel-ai-ml.pdf') },
  { title: 'Soft Skills', issuer: 'NPTEL', href: at('/docs/nptel-soft-skills.pdf') },
  { title: 'Cybersecurity Job Simulation', issuer: 'TCS · Forage', href: at('/docs/tcs-forage.pdf') },
  { title: 'Full Stack Internship', issuer: 'ParaApara Technology', href: at('/media/cert-internship.webp') },
  { title: 'NCC "C" Certificate', issuer: 'National Cadet Corps', href: at('/media/cert-ncc.webp') },
  { title: 'Web Development Workshop', issuer: 'Google Developer Groups' },
]


/* ---------- Freelance page ---------- */

export type Service = { id: string; title: string; text: string; includes: string[]; /** Shown when filled in, e.g. 'Usually ₹15,000 to ₹40,000' */ price?: string; proof: { slug: string; note: string }[] }

export const services: Service[] = [
  {
    id: 'business-system',
    title: 'Business systems',
    text: 'Software that replaces the registers, spreadsheets and WhatsApp messages your team runs on today.',
    includes: ['Inventory, sales and purchase', 'Attendance, leave and payroll', 'Roles and approvals', 'Excel import and export', 'Reports and PDF documents'],
    proof: [
      { slug: 'hrms', note: 'An HR and payroll system you can try live' },
      { slug: 'stoksetu', note: 'A cloud ERP whose front end I built at InvenLogic' },
    ],
  },
  {
    id: 'website',
    title: 'Websites',
    text: 'A fast, clear site for your company, shop or organisation that works on every phone.',
    includes: ['Design and build', 'Content you can update', 'Hindi and English', 'Contact and enquiry forms', 'Search-friendly pages'],
    proof: [
      { slug: 'vikaspath', note: 'A live NGO site with editable content' },
      { slug: 'stoksetu-website', note: 'A two-language product site' },
    ],
  },
  {
    id: 'web-app',
    title: 'Web apps and APIs',
    text: 'Custom products with a solid backend: Java and Spring Boot or Python, PostgreSQL or MySQL, React on top.',
    includes: ['REST APIs', 'Secure login', 'Database design', 'Phone and desktop layouts', 'Docker deployment'],
    proof: [
      { slug: 'hrms', note: 'FastAPI, PostgreSQL, React and an Android app' },
      { slug: 'portfolio-platform', note: 'Spring Boot, MySQL and React' },
    ],
  },
  {
    id: 'ai',
    title: 'AI features',
    text: 'Practical AI inside your product: assistants, image understanding and smart search, with your data treated carefully.',
    includes: ['Claude API integration', 'In-browser models', 'Image description', 'Questions and answers'],
    proof: [{ slug: 'ai-image-identifier', note: 'Runs in the browser, so photos never leave the device' }],
  },
  {
    id: 'improve',
    title: 'Fix or upgrade an app',
    text: 'You already have something, but it is slow, breaks on phones or nobody dares to change it.',
    includes: ['Bug fixing', 'New screens and features', 'Phone layouts', 'Automated tests', 'CI/CD setup'],
    proof: [{ slug: 'stoksetu', note: 'Merged 7 backend releases with no feature lost' }],
  },
]

/** Short versions of the promises in `process` and `faqs`, shown beside the first button. Keep them in step. */
export const assurances = ['A written price before any work starts', 'Working screens to see early', 'The source code is yours', 'In Hindi or English']

/** Real words from real clients, with their permission. The section stays hidden while this is empty. */
export const reviews: { text: string; name: string; business: string }[] = []

/** How a freelance project runs. These are promises to clients: change them if you work differently. */
export const process = [
  { title: 'We talk', text: 'You describe the problem in your own words, in Hindi or English. I ask questions until I understand how your work runs today.' },
  { title: 'You get a written scope', text: 'A plain list of what will be built, what it costs and when it will be ready. Nothing starts until you agree to it.' },
  { title: 'You watch it being built', text: 'You get a private link early and see working screens as they are finished, so changes happen while they are still easy.' },
  { title: 'I hand it over', text: 'It goes live, you get the source code and the logins, and I show your team how to use it.' },
]

export const faqs = [
  { q: 'How much will it cost?', a: 'It depends on what you need, so I don’t publish one price. Send a short brief and you will get a written quote before any work starts. If your budget is fixed, tell me, and I will say what fits inside it.' },
  { q: 'How long does it take?', a: 'A small website is quicker than a business system with logins, roles and reports. The written scope includes dates for each part, not only the last one.' },
  { q: 'I am not technical. Is that a problem?', a: 'No. Explain how your work runs today, even if it is all on paper. Turning that into software is my job.' },
  { q: 'Who owns the code?', a: 'You do. At handover you get the source code and access to every account the project uses.' },
  { q: 'Do you work with clients outside Indore?', a: 'Yes. Everything can be done online, over calls, email and a shared preview link. I am in India (IST, UTC+5:30).' },
  { q: 'Can you work in Hindi?', a: 'Yes, both our conversations and the software itself. My HRMS and the StokSetu website are both in Hindi and English.' },
]

export const planner = {
  needs: ['Login and user roles', 'Admin panel', 'Payments', 'Hindi and English', 'Excel import or export', 'Reports and PDFs', 'Android app', 'AI feature', 'Not sure yet'],
  when: ['As soon as possible', 'In 1 to 3 months', 'No fixed date'],
}
