/* Site content data. Edit here to add projects; no build step needed.
 *
 * Project status values (shown honestly on each card):
 *   "working"   – fully functional, tested solution
 *   "demo"      – working local / browser-based demonstration
 *   "prototype" – architectural prototype or design
 *   "building"  – in development: listed by name only, no links, no card
 * featured: true makes a project span the full grid as the flagship card.
 * Only add links that exist and have been verified.
 */
window.SITE_DATA = {
  architecture: [
    {
      id: "apps",
      title: "Apps & workflows",
      icon: "layout-grid",
      question: "How do people submit, review and approve work without email chains and spreadsheets?",
      body: "Canvas and model-driven Power Apps give each role a focused interface, while Power Automate handles routing, approvals, reminders and notifications with a full audit trail.",
      tech: ["Power Apps", "Power Automate", "Power Fx", "SharePoint Online", "Dataverse"]
    },
    {
      id: "integration",
      title: "Integration",
      icon: "plug",
      question: "How does data move reliably between business systems?",
      body: "Custom connectors and REST APIs connect applications to line-of-business systems, so data is captured once and reused rather than re-keyed.",
      tech: ["Custom connectors", "REST APIs", "Power Automate", "Python"]
    },
    {
      id: "data",
      title: "Data platform",
      icon: "database",
      question: "Where does trusted, analysis-ready data come from?",
      body: "SQL and Python transformations shape raw data into well-documented models on platforms such as Snowflake and Databricks, guided by source-to-target mappings and data dictionaries.",
      tech: ["SQL", "Python", "Snowflake", "Azure Databricks", "Source-to-target mapping"]
    },
    {
      id: "quality",
      title: "Data quality",
      icon: "file-check-2",
      question: "Can we prove the numbers in the report match the source?",
      body: "Automated validation and reconciliation check counts, completeness, duplicates and business rules, flagging exceptions before they reach a decision-maker.",
      tech: ["Reconciliation", "Validation rules", "Exception reporting", "Data lineage"]
    },
    {
      id: "analytics",
      title: "Analytics & BI",
      icon: "chart-column",
      question: "What do leaders need to see to make a decision this week?",
      body: "Star-schema semantic models and DAX measures power executive dashboards with clear KPIs, drill-through and consistent definitions.",
      tech: ["Power BI", "DAX", "Power Query", "Semantic models", "Dimensional modelling"]
    },
    {
      id: "ai",
      title: "AI & automation",
      icon: "sparkles",
      question: "Where can AI safely assist people, and where must a human decide?",
      body: "AI assists with routine work such as drafting, triage and guidance, while human-review steps keep people accountable for decisions. This layer is an active area of portfolio development.",
      tech: ["Workflow automation", "Prompt engineering", "Copilot (learning)", "AI agents (learning)"]
    },
    {
      id: "delivery",
      title: "Delivery & governance",
      icon: "shield-check",
      question: "How do we release changes safely and keep the solution secure?",
      body: "Environment strategy, source control and CI/CD pipelines make releases repeatable, with role-based access and no secrets in code.",
      tech: ["Azure DevOps", "Git", "CI/CD", "PowerShell", "Role-based access"]
    }
  ],

  projects: [
    {
      id: "automated-data-quality-framework",
      title: "Automated Data Quality & Reconciliation Framework",
      category: "Data Engineering",
      status: "working",
      featured: true,
      summary: "Configuration-driven Python and SQL framework that reconciles a data migration record by record, scores data quality and shows exactly which records failed and why.",
      problem: "Migrations fail quietly: records go missing, values are converted wrongly and duplicates creep in, and manual spot checks leave no audit trail.",
      solution: "Validation rules in version-controlled YAML are turned into SQL, run in DuckDB against source and target data, scored by severity and published as an interactive dashboard, with a CI quality gate.",
      results: ["All 10 injected defect types detected with exact counts", "Quality score 56.4 → 93.8 after remediation", "32 tests, 95% coverage, CI on every push"],
      limitations: "Runs on DuckDB; Snowflake and Databricks SQL is generated but not run on live platforms.",
      tech: ["Python", "SQL", "DuckDB", "GitHub Actions"],
      image: "assets/img/projects/dqf/dashboard-overview.webp",
      imageAlt: "Data quality dashboard showing a score of 93.8, check results and dimension scores",
      caseStudy: "projects/automated-data-quality-framework/",
      demo: "https://sunithapatna.github.io/automated-data-quality-framework/demo/",
      repo: "https://github.com/Sunithapatna/automated-data-quality-framework"
    }
  ]
};
