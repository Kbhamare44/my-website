/* Everything the site says about Krish lives here. The page, the SQL console,
   search and desktop mode all read from this file, so edit it once. */
window.KRISH = {
  email: 'bham2783@mylaurier.ca',
  resume: 'assets/Krish-Bhamare-Resume.pdf',
  links: {
    github: 'https://github.com/Kbhamare44',
    linkedin: 'https://www.linkedin.com/in/kb009/',
    club: 'https://www.instagram.com/belaurier/',
    insider: 'https://www.instagram.com/belaurier/p/DfAIn4Rpnnq/', junos: 'https://www.instagram.com/belaurier/p/Dfp-RcYoJn6/', fashion: 'https://www.instagram.com/belaurier/p/DVZZxbgAelH/',
    pipeline: 'https://github.com/Kbhamare44/trending-eats-Pipeline',
    lineup: 'https://ultimate-lineup.onrender.com/',
    appStore: '' // paste the App Store link here and a button appears by itself
  },
  // One line per job on the page. `more` is the full version, merged from every resume.
  work: [
    { company: 'Sun Life', when: 'From January 2027', tags: ["Digital signage", "Governance", "Data reporting"], role: 'Digital Project Manager', next: true, demo: 'sign',
      line: 'Joining to run digital signage and real estate technology projects.',
      more: [
        ['The role', ['Corporate Real Estate, Value Realization Office, in Toronto', 'Covers digital signage, corporate real estate technology, data reporting, governance and process improvement, with stakeholders across the business']]
      ] },
    { company: 'FanDuel', when: 'Summer 2026', tags: ["Databricks SQL", "Claude Code", "Copilot Studio", "Excel"], role: 'Product Strategy and Analytics Intern', demo: 'agent',
      line: 'Built an AI agent in Slack that answers promotion questions and cites a source for every number.',
      more: [
        ['AI agent', ['Built with **Claude Code** and **Copilot Studio** to support promotion planning, with **4 tools**: vision-model search of competitor screenshots, a third-party market data API, read-only queries on internal results and chart generation', 'Wrote reusable agent skills that compare competitor offers, score each promotion on **net revenue after cost** and hold the metric definitions', 'Added an **orchestration layer** that picks the right tools for each question, cites a source and date for every number and labels estimates separately']],
        ['Promotion profitability', ['Defined promotional cost and GGR metrics with Finance, then built the weekly **Databricks SQL** report that joins wager and bonus transactions', 'Commercial used it to adjust offers and Finance used it to track spend against budget', 'Fixed a join that **double-counted GGR** by aggregating both tables to promotion level first, and added validation checks to catch errors']],
        ['Daily reporting', ['Owned daily reporting for **Ontario and Alberta** to a **100+ member** Slack channel, covering handle, GGR and retention through the World Cup, Wimbledon, MLB and F1', 'Stood up Alberta reporting from go-live and found its margin was driven by an **8x higher bonus-bet mix** than Ontario, which moved leadership to net gaming revenue (NGR) as the main measure of market health']]
      ] },
    { company: 'KPMG', when: 'Winter 2026', tags: ["Oracle Fusion", "Salesforce", "SQL", "Power Automate", "UAT"], role: 'Technology Management Consultant Intern', demo: 'cutoff',
      line: 'Found out why supply orders kept going missing, and cut overdue project deliverables by 20%.',
      more: [
        ['Oracle Fusion', ['Traced the missing orders to a processing cutoff in the Supply Chain module using **SQL**, set up a daily **BI Publisher** exception report that emails late orders to the supply chain team, and walked them through the cutoff rules in a short deck', 'Completed source-to-target mapping for the **Oracle Fusion Financials** implementation at a large hospital network, moving legacy finance data and validating records in UAT, with **15+ data discrepancies** flagged before go-live']],
        ['Salesforce', ['Coordinated **4 workstreams** on a Salesforce implementation, managing the roadmap, execution plan and requirements backlog with consultants and client stakeholders', 'Designed and ran a **Delivery Effectiveness Program** that used project KPIs to find process gaps and cut overdue deliverables by **20%**', 'Launched **3 client training programs** on Salesforce workflows and Agile delivery for Finance, Technology and Leadership']],
        ['Automation', ['Automated bid reporting in **Power Automate**, combining separate project plan files into one tracker of weekly submissions by deal type and industry', 'Added automatic alerts for the team and documentation so others could maintain it after handover']]
      ] },
    { company: 'Dayforce', when: '2025', tags: ["Power BI", "Salesforce", "Change management"], role: 'Product Consultant Intern, Global Innovations Intern', demo: 'hours',
      line: 'Got a new AI sales tool to 70%+ adoption in its first month, and replaced 20+ hours a month of manual reporting.',
      more: [
        ['Product Consultant Intern, August to December', ['Partnered with Product, Engineering and Sales to turn customer needs and operational data into product solutions', 'Produced **50+ customer-facing deliverables**, including PRDs, white papers, strategic playbooks and conference material']],
        ['Global Innovations Intern, January to April', ['Drove **70%+ adoption** of the AI sales tool across **5+ teams** by interviewing 10+ advisors, standardizing terminology into one shared SOP and building dashboards for leadership to track adoption', 'Replaced manual monthly KPI reporting across **4+ regions** with a **Power BI dashboard** fed from a Salesforce data warehouse, saving **20+ hours a month**']]
      ] }
  ],
  // Rows for the SQL console
  jobs: [
    { company: 'Sun Life', title: 'Digital Project Manager', team: 'Corporate Real Estate', start: '2027-01', end: null, months: null, note: 'Digital signage and corporate real estate technology projects' },
    { company: 'FanDuel', title: 'Product Strategy and Analytics Intern', team: 'Customer Retention & Growth', start: '2026-05', end: '2026-08', months: 4, note: 'AI agent in Slack, promotion profitability report in Databricks SQL, daily reporting for Ontario and Alberta' },
    { company: 'KPMG', title: 'Technology Management Consultant Intern', team: 'Project Management Office', start: '2026-01', end: '2026-04', months: 4, note: 'Oracle Fusion and Salesforce implementations, 20% fewer overdue deliverables, bid reporting in Power Automate' },
    { company: 'Dayforce', title: 'Product Consultant Intern', team: 'Client Delivery', start: '2025-08', end: '2025-12', months: 5, note: '50+ customer-facing deliverables with Product, Engineering and Sales' },
    { company: 'Dayforce', title: 'Global Innovations Intern', team: 'Change Management', start: '2025-01', end: '2025-04', months: 4, note: '70%+ adoption of a new AI sales tool, Power BI dashboard saving 20+ hours a month' }
  ],
  projects: [
    { name: 'Trending Eats', year: 2026, ai: 1, what: 'Mobile food-discovery app that turns scattered TikTok recommendations into verified restaurant listings and nearby plans', stack: 'React Native, Express, Next.js, PostgreSQL, Gemini, Google Places', link: 'https://github.com/Kbhamare44/trending-eats-Pipeline' },
    { name: 'AI research intelligence agent', year: 2026, ai: 1, what: 'Synthesizes Slack discussions and verified sources into insights and marketing recommendations for FanDuel', stack: 'Claude Code, Copilot Studio', link: null },
    { name: 'LineupFit', year: 2026, ai: 0, what: 'NBA lineup simulator that scores positional balance and on-court chemistry', stack: 'Python, Flask, JavaScript', link: 'https://ultimate-lineup.onrender.com/' },
    { name: 'Gross Profitability Stock Strategy', year: 2026, ai: 0, what: 'Group project testing a stock strategy with CTEs and window functions, with returns and risk in Power BI', stack: 'SQL, Deepnote, Power BI', link: null },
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
    { ask: 'Best years for the stock strategy', sql: "SELECT h.year, h.pct AS high, l.pct AS low,\n       round(h.pct - l.pct, 1) AS gap\nFROM returns h\nJOIN returns l ON l.year = h.year\n  AND l.portfolio = 'low'\nWHERE h.portfolio = 'high'\nORDER BY gap DESC\nLIMIT 5;" }
  ]
};
