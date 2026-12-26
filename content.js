/* Everything the site says about Krish lives here. The page, the SQL console,
   search and desktop mode all read from this file, so edit it once. */
window.KRISH = {
  email: 'bham2783@mylaurier.ca',
  resume: 'assets/Krish-Bhamare-Resume.pdf',
  links: {
    github: 'https://github.com/Kbhamare44',
    linkedin: 'https://www.linkedin.com/in/kb009/',
    club: 'https://www.instagram.com/belaurier/',
    pipeline: 'https://github.com/Kbhamare44/trending-eats-Pipeline',
    lineup: 'https://ultimate-lineup.onrender.com/',
    appStore: '' // paste the App Store link here and a button appears by itself
  },
  jobs: [
    { company: 'Sun Life', title: 'Digital Project Manager', team: 'Corporate Real Estate', start: '2027-01', end: null, months: null, when: 'Starts January 2027', next: true,
      note: 'Digital signage, corporate real estate technology, and the data reporting behind both.' },
    { company: 'FanDuel', title: 'Product Strategy and Analytics Intern', team: 'Customer Retention & Growth', start: '2026-05', end: '2026-08', months: 4, when: 'May to August 2026',
      note: 'Built a Slack AI agent that answers promotion questions and cites its sources. Wrote the weekly Databricks SQL report on what promotions cost, and ran daily reporting through the World Cup and the Alberta launch.' },
    { company: 'KPMG', title: 'Technology Management Consultant Intern', team: 'Project Management Office', start: '2026-01', end: '2026-04', months: 4, when: 'January to April 2026',
      note: 'Mapped finance data into Oracle Fusion, tracked down missing orders with SQL, and automated bid reporting in Power Automate. Coordinated four workstreams on a Salesforce rollout.' },
    { company: 'Dayforce', title: 'Product Consultant Intern', team: 'Client Delivery', start: '2025-08', end: '2025-12', months: 5, when: 'August to December 2025',
      note: 'Turned customer needs into 50+ client-facing deliverables: PRDs, white papers and playbooks.' },
    { company: 'Dayforce', title: 'Global Innovations Intern', team: 'Change Management', start: '2025-01', end: '2025-04', months: 4, when: 'January to April 2025',
      note: 'Took a new AI sales tool past 70% adoption in its first month. Replaced hand-built monthly reports with a Power BI dashboard that saves 20+ hours a month.' }
  ],
  projects: [
    { name: 'Trending Eats', year: 2026, what: 'Finds restaurants taking off on TikTok, checks they are real, and maps them', stack: 'React Native, Express, Next.js, PostgreSQL, Gemini, Google Places', link: 'https://github.com/Kbhamare44/trending-eats-Pipeline' },
    { name: 'LineupFit', year: 2026, what: 'Spin for NBA teams, pick five players, and see how well they fit', stack: 'Python, Flask, JavaScript', link: 'https://ultimate-lineup.onrender.com/' },
    { name: 'FanDuel promotions agent', year: 2026, what: 'Slack agent that reads competitor offers and answers with sources', stack: 'Claude Code, Copilot Studio, Databricks SQL', link: null },
    { name: 'Business Entertainment Laurier', year: 2024, what: 'Student club: industry nights, fashion shows, a 100+ person case competition', stack: 'People', link: 'https://www.instagram.com/belaurier/' }
  ],
  skills: [
    ['SQL', 'Language'], ['Python', 'Language'], ['VBA', 'Language'], ['HTML/CSS', 'Language'],
    ['Databricks', 'Data'], ['PostgreSQL', 'Data'], ['Power BI', 'Data'], ['Excel', 'Data'],
    ['Claude Code', 'AI'], ['Gemini API', 'AI'], ['Copilot Studio', 'AI'],
    ['Requirements and PRDs', 'Product'], ['Roadmapping', 'Product'], ['UAT', 'Product'], ['Figma', 'Product'], ['Jira', 'Product'],
    ['Oracle Fusion', 'Enterprise'], ['Salesforce', 'Enterprise'], ['SAP', 'Enterprise'], ['Power Automate', 'Enterprise']
  ],
  queries: [
    { ask: 'Where has he worked?', sql: "SELECT company, title, started, months\nFROM jobs\nORDER BY started DESC;" },
    { ask: 'What has he built with AI?', sql: "SELECT name, what, stack\nFROM projects\nWHERE stack LIKE '%Gemini%'\n   OR stack LIKE '%Claude%';" },
    { ask: 'What tools does he use?', sql: "SELECT kind, group_concat(name, ', ') AS tools\nFROM skills\nGROUP BY kind\nORDER BY count(*) DESC;" },
    { ask: 'Who kept him longest?', sql: "SELECT company, SUM(months) AS months,\n       COUNT(*) AS roles\nFROM jobs\nWHERE months IS NOT NULL\nGROUP BY company\nORDER BY months DESC;" }
  ]
};
