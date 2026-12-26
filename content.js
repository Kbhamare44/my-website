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
      note: 'Joining Corporate Real Estate to manage digital signage and real estate technology projects, including data reporting.' },
    { company: 'FanDuel', title: 'Product Strategy and Analytics Intern', team: 'Customer Retention & Growth', start: '2026-05', end: '2026-08', months: 4, when: 'May to August 2026',
      note: 'Built a Slack AI agent that answers promotion-planning questions with cited sources. Built the weekly Databricks SQL report on promotion profitability and owned daily reporting for Ontario and Alberta.' },
    { company: 'KPMG', title: 'Technology Management Consultant Intern', team: 'Project Management Office', start: '2026-01', end: '2026-04', months: 4, when: 'January to April 2026',
      note: 'Mapped legacy finance data to Oracle Fusion, traced missing orders with SQL and automated bid reporting in Power Automate. Coordinated 4 workstreams on a Salesforce implementation.' },
    { company: 'Dayforce', title: 'Product Consultant Intern', team: 'Client Delivery', start: '2025-08', end: '2025-12', months: 5, when: 'August to December 2025',
      note: 'Produced 50+ client-facing deliverables with Product, Engineering and Sales, including PRDs, white papers and playbooks.' },
    { company: 'Dayforce', title: 'Global Innovations Intern', team: 'Change Management', start: '2025-01', end: '2025-04', months: 4, when: 'January to April 2025',
      note: 'Drove 70%+ adoption of a new AI sales tool in its first month. Replaced manual monthly KPI reporting with a Power BI dashboard, saving 20+ hours/month.' }
  ],
  projects: [
    { name: 'Trending Eats', year: 2026, ai: 1, what: 'Food discovery app that turns TikTok videos into verified restaurant listings', stack: 'React Native, Express, Next.js, PostgreSQL, Gemini, Google Places', link: 'https://github.com/Kbhamare44/trending-eats-Pipeline' },
    { name: 'FanDuel promotions agent', year: 2026, ai: 1, what: 'Slack agent that compares competitor offers and answers with cited sources', stack: 'Claude Code, Copilot Studio, Databricks SQL', link: null },
    { name: 'LineupFit', year: 2026, ai: 0, what: 'NBA lineup simulator that scores positional balance and on-court chemistry', stack: 'Python, Flask, JavaScript', link: 'https://ultimate-lineup.onrender.com/' },
    { name: 'Business Entertainment Laurier', year: 2024, ai: 0, what: 'Student club with speaker events, fashion shows and a case competition', stack: null, link: 'https://www.instagram.com/belaurier/' }
  ],
  skills: [
    ['SQL', 'Language'], ['Python', 'Language'], ['VBA', 'Language'], ['HTML/CSS', 'Language'],
    ['Databricks', 'Data'], ['PostgreSQL', 'Data'], ['Power BI', 'Data'], ['Excel', 'Data'],
    ['Claude Code', 'AI'], ['Gemini API', 'AI'], ['Copilot Studio', 'AI'],
    ['Requirements and PRDs', 'Product'], ['Roadmapping', 'Product'], ['UAT', 'Product'], ['Figma', 'Product'], ['Jira', 'Product'],
    ['Oracle Fusion', 'Enterprise'], ['Salesforce', 'Enterprise'], ['SAP', 'Enterprise'], ['Power Automate', 'Enterprise']
  ],
  queries: [
    { ask: 'Work experience', sql: "SELECT company, title, started, months\nFROM jobs\nORDER BY started DESC;" },
    { ask: 'AI projects', sql: "SELECT name, what, stack\nFROM projects\nWHERE ai = 1;" },
    { ask: 'Tools by category', sql: "SELECT kind, group_concat(name) AS tools\nFROM skills\nGROUP BY kind\nORDER BY count(*) DESC;" },
    { ask: 'Months by company', sql: "SELECT company, SUM(months) AS months,\n       COUNT(*) AS roles\nFROM jobs\nWHERE months IS NOT NULL\nGROUP BY company\nORDER BY months DESC;" }
  ]
};
