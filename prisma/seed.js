/* Seed CareerHub with believable demo data.
 * Run with: npm run seed   (requires DATABASE_URL)
 */
const fs = require('fs');
const path = require('path');

// Minimal .env loader so 'node prisma/seed.js' works without extra packages.
function loadEnv() {
  if (process.env.DATABASE_URL) return;
  const envPath = path.join(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split('\n')) {
    const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!process.env[match[1]]) process.env[match[1]] = value;
  }
}

loadEnv();

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();
const PASSWORD = 'Demo@1234';
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'uploads');

/** Build a small, valid one-page PDF so seeded resumes actually open. */
function buildResumePdf(name, headline, email, location, skills) {
  const lines = [
    ['BT /F1 20 Tf 56 780 Td (', (name)],
    ['BT /F1 11 Tf 56 756 Td (', (headline)],
    ['BT /F1 10 Tf 56 738 Td (', (email) + '  |  ' + (location)],
    ['BT /F1 13 Tf 56 700 Td (', 'Skills'],
    ['BT /F1 10 Tf 56 682 Td (', (skills)],
    ['BT /F1 13 Tf 56 644 Td (', 'Profile'],
    ['BT /F1 10 Tf 56 626 Td (', 'Computer science graduate with hands-on project experience building web applications.'],
    ['BT /F1 10 Tf 56 610 Td (', 'Comfortable across the stack: React and Next.js on the front end, Node.js and Postgres on the back end.'],
    ['BT /F1 10 Tf 56 594 Td (', 'Looking for a product-focused engineering team where I can ship and learn quickly.'],
    ['BT /F1 13 Tf 56 556 Td (', 'Projects'],
    ['BT /F1 10 Tf 56 538 Td (', 'Campus placement portal - Next.js, Prisma, PostgreSQL. Role-based dashboards and application tracking.'],
    ['BT /F1 10 Tf 56 522 Td (', 'Analytics dashboard - React, Node.js, Chart.js. Ingests CSV exports and renders weekly reports.'],
    ['BT /F1 13 Tf 56 484 Td (', 'Education'],
    ['BT /F1 10 Tf 56 466 Td (', 'B.E. Computer Science, 2027 - CGPA 8.6'],
  ];

  const content =
    lines.map(([prefix, text]) => (prefix) + (String(text).replace(/[()\\]/g, '')) + ') Tj ET').join('\n') + '\n';

  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 5 0 R >> >> /Contents 4 0 R >>',
    '<< /Length ' + (Buffer.byteLength(content)) + ' >>\nstream\n' + (content) + 'endstream',
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, index) => {
    offsets.push(Buffer.byteLength(pdf));
    pdf += (index + 1) + ' 0 obj\n' + (body) + '\nendobj\n';
  });
  const xrefOffset = Buffer.byteLength(pdf);
  pdf += 'xref\n0 ' + (objects.length + 1) + '\n0000000000 65535 f \n';
  for (const offset of offsets) {
    pdf += (String(offset).padStart(10, '0')) + ' 00000 n \n';
  }
  pdf += 'trailer\n<< /Size ' + (objects.length + 1) + ' /Root 1 0 R >>\nstartxref\n' + (xrefOffset) + '\n%%EOF\n';
  return Buffer.from(pdf, 'latin1');
}

const companies = [
  {
    id: 'co-northwind',
    name: 'Northwind Labs',
    industry: 'B2B SaaS',
    website: 'https://northwindlabs.example.com',
    about:
      'Northwind Labs builds workflow software for operations teams at mid-market companies. Around 90 people, product-led, remote-friendly, and shipping weekly.',
  },
  {
    id: 'co-bluepeak',
    name: 'Bluepeak Systems',
    industry: 'Cloud infrastructure',
    website: 'https://bluepeaksystems.example.com',
    about:
      'Bluepeak Systems runs managed Kubernetes and observability for growing engineering teams. Engineering-led, with a strong focus on reliability and clear on-call.',
  },
  {
    id: 'co-kestrel',
    name: 'Kestrel Analytics',
    industry: 'Data and AI',
    website: 'https://kestrelanalytics.example.com',
    about:
      'Kestrel Analytics helps retailers forecast demand and price inventory. Small data team, real production models, no research theatre.',
  },
  {
    id: 'co-lumen',
    name: 'Lumen Health',
    industry: 'Healthtech',
    website: 'https://lumenhealth.example.com',
    about:
      'Lumen Health builds patient scheduling and follow-up tools for clinics across India. Design and clinical teams work together on every release.',
  },
  {
    id: 'co-stackline',
    name: 'Stackline Commerce',
    industry: 'E-commerce',
    website: 'https://stacklinecommerce.example.com',
    about:
      'Stackline Commerce powers storefronts for independent brands. Fast-moving commerce team, heavy on frontend performance and checkout conversion.',
  },
  {
    id: 'co-orbit',
    name: 'Orbit Financial',
    industry: 'Fintech',
    website: 'https://orbitfinancial.example.com',
    about:
      'Orbit Financial builds lending infrastructure for small businesses. Regulated, careful engineering, strong code review culture.',
  },
];

const recruiters = [
  {
    id: 'user-rec-northwind',
    email: 'recruiter@careerhub.dev',
    name: 'Priya Raghavan',
    companyId: 'co-northwind',
    headline: 'Talent lead, Northwind Labs',
    location: 'Bengaluru, India',
  },
  {
    id: 'user-rec-bluepeak',
    email: 'arun.kumar@bluepeak.example.com',
    name: 'Arun Kumar',
    companyId: 'co-bluepeak',
    headline: 'Engineering manager, Bluepeak Systems',
    location: 'Chennai, India',
  },
  {
    id: 'user-rec-kestrel',
    email: 'meera.iyer@kestrel.example.com',
    name: 'Meera Iyer',
    companyId: 'co-kestrel',
    headline: 'Head of data, Kestrel Analytics',
    location: 'Hyderabad, India',
  },
  {
    id: 'user-rec-lumen',
    email: 'sana.q@lumenhealth.example.com',
    name: 'Sana Qureshi',
    companyId: 'co-lumen',
    headline: 'People partner, Lumen Health',
    location: 'Mumbai, India',
  },
  {
    id: 'user-rec-stackline',
    email: 'dev.lead@stackline.example.com',
    name: 'Rahul Verma',
    companyId: 'co-stackline',
    headline: 'Engineering lead, Stackline Commerce',
    location: 'Bengaluru, India',
  },
  {
    id: 'user-rec-orbit',
    email: 'hiring@orbitfinancial.example.com',
    name: 'Neha Sethi',
    companyId: 'co-orbit',
    headline: 'Talent partner, Orbit Financial',
    location: 'Pune, India',
  },
];

const candidates = [
  {
    id: 'user-cand-1',
    email: 'candidate@careerhub.dev',
    name: 'Aditya Rao',
    headline: 'Full-stack developer · React, Node.js, PostgreSQL',
    location: 'Chennai, India',
    skills: 'React, Next.js, Node.js, Express, PostgreSQL, Prisma, TypeScript, Git',
  },
  {
    id: 'user-cand-2',
    email: 'nithya.balan@example.com',
    name: 'Nithya Balan',
    headline: 'Frontend engineer · React, accessibility',
    location: 'Bengaluru, India',
    skills: 'React, Redux, TypeScript, Tailwind CSS, Jest, Accessibility',
  },
  {
    id: 'user-cand-3',
    email: 'rohan.gupta@example.com',
    name: 'Rohan Gupta',
    headline: 'Backend developer · Node.js, distributed systems',
    location: 'Pune, India',
    skills: 'Node.js, PostgreSQL, Redis, Docker, AWS, REST APIs',
  },
  {
    id: 'user-cand-4',
    email: 'fatima.sheikh@example.com',
    name: 'Fatima Sheikh',
    headline: 'Data analyst · SQL, Python, dashboards',
    location: 'Hyderabad, India',
    skills: 'SQL, Python, Pandas, Power BI, dbt, statistics',
  },
  {
    id: 'user-cand-5',
    email: 'karan.mehta@example.com',
    name: 'Karan Mehta',
    headline: 'Product designer · UX research, design systems',
    location: 'Remote, India',
    skills: 'Figma, design systems, UX research, prototyping, HTML/CSS',
  },
  {
    id: 'user-cand-6',
    email: 'divya.nair@example.com',
    name: 'Divya Nair',
    headline: 'DevOps engineer · Kubernetes, Terraform',
    location: 'Kochi, India',
    skills: 'Kubernetes, Terraform, AWS, Prometheus, GitHub Actions, Linux',
  },
];

const jobs = [
  {
    id: 'job-frontend-northwind',
    title: 'Frontend Engineer (React)',
    companyId: 'co-northwind',
    recruiterId: 'user-rec-northwind',
    location: 'Bengaluru, India',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹12–18 LPA',
    experience: '2–4 years',
    createdAt: '2026-12-22T05:30:00.000Z',
    description: 'We are looking for a frontend engineer to own large parts of the Northwind web app.\n\nWhat you will do\n- Build and ship features in React and Next.js, from design handoff to production.\n- Work with designers on interaction detail, not just pixel conversion.\n- Improve performance and accessibility on the screens customers use every day.\n- Review code and help keep the component library consistent.\n\nWhat we are looking for\n- Solid React and modern JavaScript or TypeScript.\n- Comfort with state management, data fetching and form-heavy interfaces.\n- Care for the details: loading states, empty states, error messages.\n- Two or more years building production web apps.\n\nWe work hybrid from Bengaluru: two days a week in the office, the rest wherever you are most productive.',
  },
  {
    id: 'job-backend-northwind',
    title: 'Backend Engineer (Node.js)',
    companyId: 'co-northwind',
    recruiterId: 'user-rec-northwind',
    location: 'Remote, India',
    workMode: 'Remote',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹14–22 LPA',
    experience: '3–5 years',
    createdAt: '2026-12-20T06:15:00.000Z',
    description: 'Northwind\'s API serves every workflow in the product. We need another backend engineer to help it scale.\n\nWhat you will do\n- Design and build REST and event-driven services in Node.js.\n- Own schema changes and query performance in PostgreSQL.\n- Add observability to the parts of the system that matter most.\n- Work with product on scoping: what ships this week and what waits.\n\nWhat we are looking for\n- Strong Node.js and SQL fundamentals.\n- Experience with queues, background jobs and idempotency.\n- Comfort debugging production issues with logs and metrics.\n- Clear written communication: we are a remote team.',
  },
  {
    id: 'job-fullstack-bluepeak',
    title: 'Full-Stack Developer',
    companyId: 'co-bluepeak',
    recruiterId: 'user-rec-bluepeak',
    location: 'Chennai, India',
    workMode: 'On-site',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹10–16 LPA',
    experience: '1–3 years',
    createdAt: '2026-12-19T04:00:00.000Z',
    description: 'Bluepeak is building a self-serve console on top of our managed Kubernetes platform.\n\nWhat you will do\n- Build customer-facing screens in React and APIs in Node.js.\n- Wire up cluster provisioning flows end to end with the platform team.\n- Improve the onboarding path: most customers should get to a running cluster in minutes.\n\nWhat we are looking for\n- React and Node.js in production, with SQL somewhere in the mix.\n- Curiosity about infrastructure, even if you are not a specialist.\n- Ability to work with a small team in the Chennai office four days a week.',
  },
  {
    id: 'job-data-analyst-kestrel',
    title: 'Data Analyst',
    companyId: 'co-kestrel',
    recruiterId: 'user-rec-kestrel',
    location: 'Hyderabad, India',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    category: 'Data',
    salaryRange: '₹8–14 LPA',
    experience: '1–3 years',
    createdAt: '2026-12-18T09:45:00.000Z',
    description: 'Retailers use Kestrel to decide what to stock and what to discount. Analysts are the bridge between their questions and our models.\n\nWhat you will do\n- Turn messy retail data into clean, documented datasets.\n- Build dashboards and one-off analyses for customers and the product team.\n- Validate model output against what actually happened in stores.\n- Write the queries everyone else copies.\n\nWhat we are looking for\n- Strong SQL, comfortable Python for analysis.\n- A habit of checking numbers before presenting them.\n- Clear writing: your analysis is only useful if people understand it.',
  },
  {
    id: 'job-ml-kestrel',
    title: 'Machine Learning Engineer',
    companyId: 'co-kestrel',
    recruiterId: 'user-rec-kestrel',
    location: 'Bengaluru, India',
    workMode: 'Remote',
    employmentType: 'Full-time',
    category: 'Data',
    salaryRange: '₹18–28 LPA',
    experience: '3–6 years',
    createdAt: '2026-12-16T07:20:00.000Z',
    description: 'We run demand forecasting and price recommendation models for hundreds of stores. This role owns them in production.\n\nWhat you will do\n- Improve forecasting models and measure them honestly against baselines.\n- Take models from notebook to scheduled pipeline with monitoring.\n- Work with analysts to understand where the models are wrong and why.\n\nWhat we are looking for\n- Python, pandas, scikit-learn or similar, plus real deployment experience.\n- Solid grasp of time-series validation and evaluation metrics.\n- Preference for simple models that hold up over clever ones that do not.',
  },
  {
    id: 'job-designer-lumen',
    title: 'Product Designer',
    companyId: 'co-lumen',
    recruiterId: 'user-rec-lumen',
    location: 'Remote, India',
    workMode: 'Remote',
    employmentType: 'Full-time',
    category: 'Design',
    salaryRange: '₹12–20 LPA',
    experience: '3–5 years',
    createdAt: '2026-12-17T05:10:00.000Z',
    description: 'Lumen\'s product is used by clinic staff who are busy and not patient with software. Design matters more than usual here.\n\nWhat you will do\n- Own end-to-end design for scheduling and patient follow-up.\n- Run research with clinic staff, in person when you can.\n- Maintain and extend our design system in Figma.\n- Work with engineers daily, not through a handoff document.\n\nWhat we are looking for\n- A portfolio showing shipped product work, not only concepts.\n- Comfort designing for low-end Android devices and patchy networks.\n- Clear thinking about trade-offs in a clinical setting.',
  },
  {
    id: 'job-qa-bluepeak',
    title: 'QA Engineer',
    companyId: 'co-bluepeak',
    recruiterId: 'user-rec-bluepeak',
    location: 'Chennai, India',
    workMode: 'On-site',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹7–12 LPA',
    experience: '1–3 years',
    createdAt: '2026-12-15T10:30:00.000Z',
    description: 'We need a QA engineer who thinks in scenarios, not checklists.\n\nWhat you will do\n- Test new console features before release, across browsers and screen sizes.\n- Write and maintain end-to-end tests for the critical paths.\n- Reproduce customer issues and turn them into clear bug reports.\n- Push for quality in planning, not only at the end.\n\nWhat we are looking for\n- Hands-on experience with a modern test framework (Playwright, Cypress or similar).\n- Comfort with APIs and reading logs.\n- Patience for the boring edge cases that break real users.',
  },
  {
    id: 'job-devops-orbit',
    title: 'DevOps Engineer',
    companyId: 'co-orbit',
    recruiterId: 'user-rec-orbit',
    location: 'Pune, India',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹15–24 LPA',
    experience: '3–6 years',
    createdAt: '2026-12-14T06:00:00.000Z',
    description: 'Orbit runs regulated lending infrastructure. Our deployments need to be boring, auditable and reversible.\n\nWhat you will do\n- Own the CI/CD pipeline and infrastructure as code.\n- Improve deployment safety: canaries, migrations, rollback paths.\n- Keep monitoring and alerting useful rather than noisy.\n- Partner with engineers on production readiness.\n\nWhat we are looking for\n- Kubernetes, Terraform and a cloud provider in production.\n- Experience with database migrations that cannot take downtime.\n- A security-minded approach to secrets and access.',
  },
  {
    id: 'job-intern-stackline',
    title: 'Frontend Developer Intern',
    companyId: 'co-stackline',
    recruiterId: 'user-rec-stackline',
    location: 'Remote, India',
    workMode: 'Remote',
    employmentType: 'Internship',
    category: 'Engineering',
    salaryRange: '₹25,000/month',
    experience: 'Final year students',
    createdAt: '2026-12-23T04:40:00.000Z',
    description: 'A six-month internship on the storefront team, with real features shipping to real brands.\n\nWhat you will do\n- Build storefront components in React and Next.js.\n- Fix performance issues on high-traffic product pages.\n- Pair with a senior engineer weekly and review their code.\n\nWhat we are looking for\n- Final-year students with at least one substantial web project.\n- Comfort with JavaScript, HTML and CSS fundamentals.\n- Curiosity about how e-commerce checkout actually works.\n\nThis is a paid internship with a path to a full-time offer.',
  },
  {
    id: 'job-cs-lumen',
    title: 'Customer Success Associate',
    companyId: 'co-lumen',
    recruiterId: 'user-rec-lumen',
    location: 'Mumbai, India',
    workMode: 'On-site',
    employmentType: 'Full-time',
    category: 'Support',
    salaryRange: '₹5–8 LPA',
    experience: '0–2 years',
    createdAt: '2026-12-13T08:00:00.000Z',
    description: 'Clinics go live on Lumen with our help. Customer success is the team that makes that happen.\n\nWhat you will do\n- Onboard new clinics: setup, data import, staff training.\n- Answer support requests and escalate real bugs with clear reproduction steps.\n- Track how customers use the product and flag churn risk early.\n\nWhat we are looking for\n- Clear, patient communication in English and Hindi.\n- Comfort with software: you will be the person who knows the product best.\n- Willingness to visit clinics in Mumbai a few times a month.',
  },
  {
    id: 'job-java-orbit',
    title: 'Backend Engineer (Java)',
    companyId: 'co-orbit',
    recruiterId: 'user-rec-orbit',
    location: 'Chennai, India',
    workMode: 'Hybrid',
    employmentType: 'Full-time',
    category: 'Engineering',
    salaryRange: '₹12–20 LPA',
    experience: '2–5 years',
    createdAt: '2026-12-12T05:25:00.000Z',
    description: 'Our lending core is Java and Spring Boot, and it handles money carefully.\n\nWhat you will do\n- Build and maintain services for loan origination and repayment.\n- Write tests that cover the edge cases that cost money.\n- Work with compliance on auditability and reporting requirements.\n- Improve the parts of the codebase that everyone avoids.\n\nWhat we are looking for\n- Strong Java, Spring Boot and relational database experience.\n- Understanding of transactions, idempotency and money handling.\n- Patience for detail: this domain rewards it.',
  },
  {
    id: 'job-pm-stackline',
    title: 'Product Manager',
    companyId: 'co-stackline',
    recruiterId: 'user-rec-stackline',
    location: 'Bengaluru, India',
    workMode: 'On-site',
    employmentType: 'Full-time',
    category: 'Product',
    salaryRange: '₹20–30 LPA',
    experience: '4–7 years',
    createdAt: '2026-12-11T07:35:00.000Z',
    description: 'Stackline\'s checkout is used by hundreds of independent brands. You will own it.\n\nWhat you will do\n- Set the roadmap for checkout and payments with the engineering lead.\n- Talk to merchants weekly and turn their problems into scoped work.\n- Watch conversion data and decide what to fix next.\n- Say no clearly and often.\n\nWhat we are looking for\n- Product management experience on a consumer or commerce product.\n- Comfort with data: you can pull your own numbers.\n- Bias to shipping small changes and measuring them.',
  },
];

const applications = [
  {
    id: 'app-1',
    jobId: 'job-frontend-northwind',
    candidateId: 'user-cand-1',
    stage: 'SHORTLISTED',
    note: 'I have shipped two React apps end to end and I care about the loading and empty states as much as the happy path.',
    createdAt: '2026-12-22T09:10:00.000Z',
  },
  {
    id: 'app-2',
    jobId: 'job-frontend-northwind',
    candidateId: 'user-cand-2',
    stage: 'APPLIED',
    note: 'Frontend engineer with a strong accessibility focus. Happy to walk through my component library work.',
    createdAt: '2026-12-23T06:30:00.000Z',
  },
  {
    id: 'app-3',
    jobId: 'job-backend-northwind',
    candidateId: 'user-cand-3',
    stage: 'HIRED',
    note: 'Three years of Node.js and Postgres, mostly on billing and background jobs.',
    createdAt: '2026-12-20T11:05:00.000Z',
  },
  {
    id: 'app-4',
    jobId: 'job-fullstack-bluepeak',
    candidateId: 'user-cand-1',
    stage: 'APPLIED',
    note: 'Full-stack work across React and Node, and I have run a small Kubernetes cluster for a side project.',
    createdAt: '2026-12-19T08:20:00.000Z',
  },
  {
    id: 'app-5',
    jobId: 'job-data-analyst-kestrel',
    candidateId: 'user-cand-4',
    stage: 'SHORTLISTED',
    note: 'Analyst with retail data experience: demand planning and weekly category reporting.',
    createdAt: '2026-12-18T12:40:00.000Z',
  },
  {
    id: 'app-6',
    jobId: 'job-ml-kestrel',
    candidateId: 'user-cand-4',
    stage: 'REJECTED',
    note: 'More analyst than ML engineer today, but keen to move in that direction.',
    createdAt: '2026-12-17T07:15:00.000Z',
  },
  {
    id: 'app-7',
    jobId: 'job-designer-lumen',
    candidateId: 'user-cand-5',
    stage: 'SHORTLISTED',
    note: 'Design systems and research-heavy product work. Portfolio includes a clinic scheduling flow.',
    createdAt: '2026-12-17T09:50:00.000Z',
  },
  {
    id: 'app-8',
    jobId: 'job-devops-orbit',
    candidateId: 'user-cand-6',
    stage: 'APPLIED',
    note: 'Kubernetes and Terraform day to day, including zero-downtime Postgres migrations.',
    createdAt: '2026-12-15T06:35:00.000Z',
  },
  {
    id: 'app-9',
    jobId: 'job-qa-bluepeak',
    candidateId: 'user-cand-2',
    stage: 'APPLIED',
    note: 'I write Playwright suites for my current team and would like to specialise in quality.',
    createdAt: '2026-12-16T10:10:00.000Z',
  },
  {
    id: 'app-10',
    jobId: 'job-intern-stackline',
    candidateId: 'user-cand-1',
    stage: 'APPLIED',
    note: 'Final-year student, shipping a Next.js project in production for my college.',
    createdAt: '2026-12-23T09:25:00.000Z',
  },
  {
    id: 'app-11',
    jobId: 'job-java-orbit',
    candidateId: 'user-cand-3',
    stage: 'SHORTLISTED',
    note: 'Java and Spring Boot in my previous role, including payment reconciliation services.',
    createdAt: '2026-12-13T05:45:00.000Z',
  },
  {
    id: 'app-12',
    jobId: 'job-pm-stackline',
    candidateId: 'user-cand-5',
    stage: 'APPLIED',
    note: 'Design background moving toward product; I have owned a checkout redesign end to end.',
    createdAt: '2026-12-12T08:05:00.000Z',
  },
];

async function seed() {
  const passwordHash = await bcrypt.hash(PASSWORD, 10);

  for (const company of companies) {
    await prisma.company.upsert({
      where: { id: company.id },
      update: { industry: company.industry, website: company.website, about: company.about },
      create: company,
    });
  }

  for (const recruiter of recruiters) {
    await prisma.user.upsert({
      where: { email: recruiter.email },
      update: { name: recruiter.name, role: 'RECRUITER', companyId: recruiter.companyId },
      create: { ...recruiter, role: 'RECRUITER', passwordHash },
    });
  }

  for (const candidate of candidates) {
    await prisma.user.upsert({
      where: { email: candidate.email },
      update: { name: candidate.name, headline: candidate.headline, location: candidate.location },
      create: {
        id: candidate.id,
        email: candidate.email,
        name: candidate.name,
        headline: candidate.headline,
        location: candidate.location,
        role: 'CANDIDATE',
        passwordHash,
      },
    });
  }

  for (const job of jobs) {
    const { id, ...rest } = job;
    await prisma.job.upsert({
      where: { id },
      update: { ...rest, createdAt: new Date(rest.createdAt) },
      create: { id, ...rest, createdAt: new Date(rest.createdAt) },
    });
  }

  fs.mkdirSync(UPLOAD_DIR, { recursive: true });

  for (const application of applications) {
    const candidate = candidates.find((item) => item.id === application.candidateId);
    const resumeName = (candidate.name.replace(/\s+/g, '_')) + '_Resume.pdf';
    const resumePath = (application.id) + '-resume.pdf';

    fs.writeFileSync(
      path.join(UPLOAD_DIR, resumePath),
      buildResumePdf(candidate.name, candidate.headline, candidate.email, candidate.location, candidate.skills),
    );

    await prisma.application.upsert({
      where: { jobId_candidateId: { jobId: application.jobId, candidateId: application.candidateId } },
      update: { stage: application.stage },
      create: {
        id: application.id,
        jobId: application.jobId,
        candidateId: application.candidateId,
        stage: application.stage,
        note: application.note,
        resumeName,
        resumePath,
        createdAt: new Date(application.createdAt),
      },
    });
  }

  const [companyCount, jobCount, candidateCount, applicationCount] = await Promise.all([
    prisma.company.count(),
    prisma.job.count(),
    prisma.user.count({ where: { role: 'CANDIDATE' } }),
    prisma.application.count(),
  ]);

  console.log(
    'Seeded: ' + (companyCount) + ' companies, ' + (jobCount) + ' jobs, ' + (candidateCount) + ' candidates, ' + (applicationCount) + ' applications.',
  );
  console.log('Demo logins: candidate@careerhub.dev / recruiter@careerhub.dev — password ' + (PASSWORD));
}

if (require.main === module) {
  seed()
    .catch((error) => {
      console.error(error);
      process.exit(1);
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}

module.exports = { seed };
