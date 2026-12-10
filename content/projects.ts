export interface ProjectPhase {
  number: number;
  title: string;
  description: string;
  status: 'in-progress' | 'planned';
}

export interface Project {
  slug: string;
  title: string;
  shortDescription: string;
  category: string;
  status: 'in-progress' | 'active (running)' | 'planned';
  featured: boolean;
  role: string;
  teamSize?: string;
  problem: string;
  keyDecisions: string[];
  stack: string[];
  resultStatus: string;
  liveUrl?: string;
  githubUrl?: string;
  repoPlaceholder?: string;
  archDiagramPlaceholder?: string;
  example?: {
    request: string;
    ecosystem: string;
    packageName: string;
    version: string;
    vulnerabilityCount: number;
    vulnerabilities: {
      id: string;
      aliases: string[];
      severity: string;
      fixedIn: string[];
    }[];
    source: string;
    cached: boolean;
  };
  limitations?: string[];
  phases?: ProjectPhase[];
  highlights: string[];
}

export const projects: Project[] = [
  {
    slug: 'pkgvuln',
    title: 'pkgvuln: Vulnerability Lookup Service in Go',
    shortDescription:
      "A small Go HTTP service that returns known vulnerabilities for a package's ecosystem, name and version, backed by OSV.dev, with caching, bounded retries and graceful shutdown.",
    category: 'Backend & Go Engineering',
    status: 'in-progress',
    featured: false,
    role: 'Author: design, implementation, tests and CI',
    problem:
      'Checking whether a specific package version has known vulnerabilities means calling OSV.dev directly and dealing with pagination, rate limits, slow responses and upstream errors every time. pkgvuln puts that behind one stable endpoint with predictable JSON and honest error codes.',
    keyDecisions: [
      'A layered request pipeline: Requests pass through the HTTP server, a cache, a retry layer and then the OSV client. Each layer sits behind the same vuln.Source interface, so it can be tested in isolation and swapped without touching the others.',
      'Standard library first: HTTP, JSON, logging and synchronization all use the standard library. The only external dependency is singleflight, which collapses identical concurrent cache misses into a single upstream call.',
      'Every wait has a bound: One timeout caps each OSV request, a larger deadline caps the whole lookup including retries and pagination, and the HTTP write timeout adds a five-second margin so clients get a response rather than a dropped connection.',
      'Failure handling that tells the truth: Timeouts, HTTP 429 and 5xx responses are retried with bounded backoff. If OSV asks for a wait longer than the retry limit, the service returns the rate-limit error immediately with the original hint instead of retrying early. Upstream failures map to 502 and upstream timeouts to 504, so callers can tell them apart from their own mistakes (400).',
      'A small, safe cache: Successful results are cached in memory with a TTL and FIFO eviction at a fixed entry limit, guarded by a read-write mutex. Failures are never cached.',
      'Errors that do not leak: Clients receive stable error codes and safe messages. Panic values and stack traces are logged on the server and never returned.',
      'Graceful shutdown: On the first SIGINT or SIGTERM the service marks itself unready so a load balancer stops sending traffic, waits a drain delay, then waits for in-flight requests. A second signal forces exit.',
      'Quality gates from day one: GitHub Actions runs gofmt, go vet, build, race-enabled tests with coverage and golangci-lint on every push. Third-party actions are pinned to commit SHAs, and Dependabot checks Go modules and Actions weekly.',
    ],
    stack: [
      'Go',
      'net/http',
      'singleflight',
      'OSV.dev API',
      'GitHub Actions',
      'golangci-lint',
      'Dependabot',
    ],
    resultStatus:
      'The core service is implemented and tested: input validation, the OSV client, retry and failure handling, the cache, the HTTP API with health and readiness endpoints, and CI. Hardening and release work, including containerization, is still ahead.',
    githubUrl: 'https://github.com/An-Drew5/go_',
    archDiagramPlaceholder:
      'HTTP server -> cache -> retry layer -> OSV client',
    example: {
      request:
        'curl "http://localhost:8080/v1/vulns?ecosystem=npm&name=lodash&version=4.17.20"',
      ecosystem: 'npm',
      packageName: 'lodash',
      version: '4.17.20',
      vulnerabilityCount: 1,
      vulnerabilities: [
        {
          id: 'OSV-1',
          aliases: ['CVE-2026-0001'],
          severity: 'CVSS_V3',
          fixedIn: ['4.17.21'],
        },
      ],
      source: 'osv.dev',
      cached: false,
    },
    limitations: [
      'No authentication and no persistent database',
      'No rate limiting of its own callers; it only handles limits returned by OSV',
      'The cache is per instance and is lost on restart',
      'OSV.dev is the only data source, with no fallback',
    ],
    highlights: [
      'A layered request pipeline',
      'Timeouts, HTTP 429 and 5xx responses are retried with bounded backoff.',
      'Successful results are cached in memory with a TTL and FIFO eviction at a fixed entry limit',
      'race-enabled tests with coverage',
    ],
  },
  {
    slug: 'arrow-devops',
    title: 'Arrow: Production Self-Hosting on Hardened RHEL',
    shortDescription:
      'Running Arrow multi-tenant SaaS on enterprise Red Hat Enterprise Linux (RHEL) with SELinux, systemd isolation, automated backups, and CI/CD.',
    category: 'DevOps & Linux Sysadmin',
    status: 'in-progress',
    featured: true,
    role: 'Infrastructure & Systems Engineer (Solo, studying for RHCSA)',
    problem:
      'Taking Arrow (a multi-tenant school management SaaS) from PaaS hosting to an enterprise self-hosted environment, configured the way a real infrastructure team operates on an enterprise RHEL server.',
    keyDecisions: [
      'Standardized on RHEL 9 for enterprise stability, FIPS compliance readiness, and alignment with RHCSA practical competencies.',
      'Enforced strict SELinux targeted policies and minimal firewalld service exposure rather than disabling security controls.',
      'Structured PostgreSQL and Node.js runtimes under unprivileged system accounts managed as discrete systemd service units.',
      'Designed automated backup pipelines with cryptographic verification before committing to offsite synchronization.',
      'Planned zero-downtime SSH deployments via automated GitHub Actions with pre-flight smoke tests.',
    ],
    stack: [
      'Red Hat Enterprise Linux (RHEL 9)',
      'SELinux',
      'firewalld',
      'systemd',
      'LVM',
      'Nginx',
      'PostgreSQL',
      'Node.js',
      'GitHub Actions',
      'Ansible',
      'Prometheus',
      'Grafana',
    ],
    resultStatus:
      'Active development environment in progress. Currently validating Phase 1 hardening and systemd service profiles. RHCSA exam preparation ongoing.',
    githubUrl: 'https://github.com/An-Drew5/arrow-ops',
    repoPlaceholder: 'GitHub repository: arrow-ops (private while hardening, will be public upon baseline release)',
    archDiagramPlaceholder:
      'Architecture: Client TLS -> Nginx Reverse Proxy -> Node.js systemd Service -> PostgreSQL on LVM Volume (with SELinux contexts enforced)',
    highlights: [
      'Enterprise RHEL 9 baseline configuration with SELinux in enforcing mode',
      'LVM storage allocation for independent DB and app log growth',
      'Fully automated GitHub Actions deployment over hardened SSH',
      'Ansible playbooks for idempotent provisioning from bare OS',
    ],
    phases: [
      {
        number: 1,
        title: 'RHEL 9 VM, Hardening & Perimeter Defense',
        description: 'Provisioned RHEL 9 VM, dedicated non-root ops users, key-only SSH, firewalld zone rules, and enforcing SELinux.',
        status: 'in-progress',
      },
      {
        number: 2,
        title: 'LVM Storage & systemd Service Isolation',
        description: 'LVM-backed dynamic volume allocation; isolated PostgreSQL and Node.js application daemonized as systemd units with resource limits.',
        status: 'planned',
      },
      {
        number: 3,
        title: 'Nginx Reverse Proxy & Automated TLS',
        description: "Hardened Nginx edge with modern TLS 1.3 ciphers, Let's Encrypt automated certbot renewal, and HTTP/2 proxying.",
        status: 'planned',
      },
      {
        number: 4,
        title: 'Automated & Tested Backup Pipeline',
        description: 'Scheduled, checksummed database snapshots, retention lifecycle management, and disaster recovery restore verification scripts.',
        status: 'planned',
      },
      {
        number: 5,
        title: 'GitHub Actions SSH Deployment Pipeline',
        description: 'CI/CD runner triggering zero-downtime blue/green deployment over SSH with rollbacks upon failed health checks.',
        status: 'planned',
      },
      {
        number: 6,
        title: 'Prometheus & Grafana Observability',
        description: 'Node exporter telemetry, PostgreSQL metrics collector, and real-time Grafana system dashboards with alert triggers.',
        status: 'planned',
      },
      {
        number: 7,
        title: 'Idempotent Ansible Provisioning',
        description: 'Infrastructure as Code playbook recreating the complete hardened RHEL production environment from scratch in minutes.',
        status: 'planned',
      },
    ],
  },
  {
    slug: 'smart-study',
    title: 'Smart Study: AI-Powered BECE Exam Prep Platform',
    shortDescription:
      'Next.js 14 frontend, resilient flashcard engine with spaced repetition, and 5 path-filtered GitHub Actions CI/CD pipelines across polyglot microservices.',
    category: 'Frontend & CI/CD Engineering',
    status: 'active (running)',
    featured: true,
    role: 'Frontend Engineer & CI/CD Owner',
    teamSize: '5-person cross-functional capstone team',
    problem:
      'Junior high students in Ghana preparing for the BECE needed an adaptive, accessible digital platform with instant AI explanations and timed exam simulations across mobile and desktop.',
    keyDecisions: [
      'Built a high-performance Next.js App Router frontend with custom design system and responsive navigation.',
      'Developed an interactive flashcard engine featuring automatic requeueing of missed questions in both timed and untimed modes.',
      'Engineered secure JWT authentication via httpOnly cookies with automatic token refresh to prevent XSS credential leakage.',
      'Shipped an AI study assistant with dual surfaces: a dedicated deep-dive page and a persistent global collapsible widget.',
      'Architected 5 path-filtered GitHub Actions workflows across a polyglot backend (TypeScript, PHP, Python x2), eliminating cross-language build failures.',
    ],
    stack: [
      'Next.js 14',
      'TypeScript',
      'Tailwind CSS',
      'GitHub Actions',
      'JWT Auth',
      'AI Assistant API',
      'Vercel',
      'Polyglot Microservices',
    ],
    resultStatus:
      'Successfully deployed to production on Vercel. Handled simulated student exam sessions with zero auth desync and streamlined 5-engineer team velocity.',
    liveUrl: 'https://smart-study-woad.vercel.app',
    githubUrl: 'https://github.com/An-Drew5/smart-study',
    highlights: [
      'Engineered 5 path-filtered GitHub Actions CI/CD pipelines across polyglot microservices',
      'Dynamic MCQ flashcard engine with automatic missed-question requeueing',
      'Secure httpOnly cookie JWT authentication architecture',
      'Dual-surface AI assistant (collapsible widget + dedicated page)',
    ],
  },
  {
    slug: 'arrow-saas',
    title: 'Arrow: Multi-Tenant School Management SaaS',
    shortDescription:
      'Solo-built multi-tenant school ERP with tenant-isolated data, granular RBAC scoping, and transactional rollback-safe student enrollment.',
    category: 'Full-Stack SaaS Engineering',
    status: 'active (running)',
    featured: true,
    role: 'Solo Full-Stack Developer',
    problem:
      'Schools required an intuitive administrative ERP that prevents cross-tenant data leaks, strictly bounds teacher visibility by subject/class, and handles atomic student record creation without orphaned data.',
    keyDecisions: [
      'Implemented database tenant isolation with tenant-scoped JWT claims enforced at both API gateway and data access layers.',
      'Designed granular RBAC scoping teacher permissions specifically by assigned class and subject, rather than broad role-wide grants.',
      'Enforced atomic PostgreSQL transactions across student records, class enrollments, and guardian links to ensure zero orphaned data on failure.',
      'Implemented concurrency-safe, human-readable student ID generation avoiding counter race conditions.',
      'Created a flexible, non-hardcoded grading engine adaptable to varying national and institutional assessment rubrics.',
    ],
    stack: [
      'React',
      'Vite',
      'Node.js',
      'Express',
      'PostgreSQL',
      'JWT Auth',
      'RBAC',
      'Tailwind CSS',
    ],
    resultStatus:
      'Deployed on Vercel and cloud database. Successfully tested across multiple concurrent test school tenants with zero data contamination.',
    liveUrl: 'https://arrow-management-system.vercel.app',
    githubUrl: 'https://github.com/An-Drew5/arrow-management-system',
    highlights: [
      'Complete multi-tenant isolation across independent school domains',
      'Granular subject-and-class-level RBAC for teachers and staff',
      'ACID transactional student enrollment ensuring zero orphaned records',
      'Concurrency-safe human-readable student ID generation engine',
    ],
  },
  {
    slug: 'quick-curtains',
    title: 'Quick Curtains & Deco: E-Commerce Platform',
    shortDescription:
      'Modern home decor storefront with dynamic catalog filtering, Paystack payment gateway integration, and responsive checkout.',
    category: 'E-Commerce & Payments',
    status: 'active (running)',
    featured: false,
    role: 'Frontend & Integrations Developer',
    problem:
      'A bespoke interior decor business needed a responsive catalog storefront that allows customers to filter fabrics and seamlessly pay via Ghanaian mobile money and cards.',
    keyDecisions: [
      'Engineered a fast React + TypeScript storefront with optimized client-side filtering and search across large product catalogs.',
      'Integrated Paystack API for real-time local currency transactions with verified webhook confirmations.',
      'Designed a modular UI component system ensuring seamless mobile-first browsing on low-bandwidth connections.',
    ],
    stack: [
      'React',
      'TypeScript',
      'Paystack API',
      'Tailwind CSS',
      'Vite',
      'Vercel',
    ],
    resultStatus:
      'Live in production. Successfully processes secure mobile money and card transactions with automated order logging.',
    liveUrl: 'https://quick-curtains-and-deco.vercel.app',
    githubUrl: 'https://github.com/An-Drew5/quick-curtains-and-deco',
    highlights: [
      'Seamless Paystack payment gateway integration with webhook confirmation',
      'High-performance client-side catalog filtering and state management',
      'Mobile-optimized commerce checkout tailored for Ghanaian market',
    ],
  },
];
