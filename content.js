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
      points: [
        '**Digital signage** initiatives, corporate real estate technology, data reporting and analytics, process improvement and stakeholder coordination'
      ] },
    { company: 'FanDuel', title: 'Product Strategy and Analytics Intern', team: 'Customer Retention & Growth', start: '2026-05', end: '2026-08', months: 4, when: 'May to August 2026',
      points: [
        'Built an **AI research intelligence agent** using Claude Code and Copilot Studio to synthesize Slack discussions and verified sources into request-specific insights and marketing recommendations for upcoming sporting events',
        'Owned daily commercial performance reporting across Ontario and Alberta **(2 live markets)** spanning the FIFA World Cup, Wimbledon, MLB, and F1, delivering stakeholder briefings on handle, GGR, and retention KPIs from **Databricks SQL** and Excel phasing models to a **100+ member Slack channel**',
        'Stood up Alberta daily performance reporting from go-live and diagnosed that its margin was driven by **8x higher bonus-bet mix** vs. Ontario, redirecting leadership toward true NGR as the market-health metric'
      ] },
    { company: 'KPMG', title: 'Technology Management Consultant Intern', team: 'Project Management Office', start: '2026-01', end: '2026-04', months: 4, when: 'January to April 2026',
      points: [
        'Oversaw **4 cross-functional work-streams** supporting a **Salesforce implementation**, revamped delivery processes and defined implementation road-map and execution plan; worked day-to-day with consulting teams and client stakeholders to manage and prioritize requirements backlog',
        'Designed and executed a **Delivery Effectiveness Program**, used project metrics and KPIs to identify process improvements leading to a **20% reduction in overdue deliverables** across 4 implementation work-streams',
        'Launched **3 client training programs** on Salesforce workflows and Agile delivery principles for Finance, Technology and Leadership to promote an iterative and user-focused approach to enterprise transformation'
      ] },
    { company: 'Dayforce', title: 'Product Consultant Intern', team: 'Client Delivery', start: '2025-08', end: '2025-12', months: 5, when: 'August to December 2025',
      points: [
        'Partnered with Product, Engineering, and Sales to translate customer needs and operational data into value-driven solutions',
        'Produced **50+ customer-facing deliverables** including PRDs, white papers, strategic playbooks, and conference outputs, translating complex data into actionable insights that communicated product value to non-technical stakeholders'
      ] },
    { company: 'Dayforce', title: 'Global Innovations Intern', team: 'Change Management', start: '2025-01', end: '2025-04', months: 4, when: 'January to April 2025',
      points: [
        'Drove **70%+ adoption** of a new AI sales tool in month one across **5+ teams** by running interviews with **10+ advisors**, standardizing terminology into an SOP, and building leadership dashboards to track adoption',
        'Replaced manual monthly KPI reporting across **4+ regions** with an automated **Power BI dashboard** fed from a **Salesforce data warehouse**, cutting **20+ hours/month** of manual work'
      ] }
  ],
  projects: [
    { name: 'Trending Eats', year: 2026, ai: 1, what: 'Mobile food-discovery app that turns scattered TikTok recommendations into verified restaurant listings and nearby plans', stack: 'React Native, Express, Next.js, PostgreSQL, Gemini, Google Places', link: 'https://github.com/Kbhamare44/trending-eats-Pipeline' },
    { name: 'AI research intelligence agent', year: 2026, ai: 1, what: 'Synthesizes Slack discussions and verified sources into insights and marketing recommendations for FanDuel', stack: 'Claude Code, Copilot Studio', link: null },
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
