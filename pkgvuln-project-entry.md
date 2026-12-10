# pkgvuln: project entry for the portfolio

Everything below is drawn from the project's README, CI workflow and source layout (https://github.com/An-Drew5/go_). Nothing is invented: no metrics, no deployment claims.

---

## Instruction for your agent (paste this)

Add a new project to `/content` (follow the existing project data shape and rename fields if they differ) using the entry below. Place it as the first item in the Projects list, before "Arrow: Production Self-Hosting on Hardened RHEL". Status pill: `in progress`. No screenshot is available, so use the screenshot placeholder, or better, render the example request/response in a `TerminalWindow` component (curl on top, JSON underneath). Keep all copy exactly as written. Do not add a live link: there is no deployment.

---

## Content entry

```ts
export const pkgvuln = {
  slug: "pkgvuln",
  title: "pkgvuln: Vulnerability Lookup Service in Go",
  status: "in-progress", // pill text: "in progress"
  summary:
    "A small Go HTTP service that returns known vulnerabilities for a package's ecosystem, name and version, backed by OSV.dev, with caching, bounded retries and graceful shutdown.",
  role: "Author: design, implementation, tests and CI",

  problem:
    "Checking whether a specific package version has known vulnerabilities means calling OSV.dev directly and dealing with pagination, rate limits, slow responses and upstream errors every time. pkgvuln puts that behind one stable endpoint with predictable JSON and honest error codes.",

  example: {
    request:
      'curl "http://localhost:8080/v1/vulns?ecosystem=npm&name=lodash&version=4.17.20"',
    response: `{
  "query": { "ecosystem": "npm", "name": "lodash", "version": "4.17.20" },
  "vulnerability_count": 1,
  "vulnerabilities": [
    { "id": "OSV-1", "aliases": ["CVE-2026-0001"], "severity": "CVSS_V3", "fixed_in": ["4.17.21"] }
  ],
  "source": "osv.dev",
  "cached": false
}`,
    // Note: shortened from the README example; the "summary" and "queried_at" fields are omitted for display.
  },

  decisions: [
    {
      title: "A layered request pipeline",
      body: "Requests pass through the HTTP server, a cache, a retry layer and then the OSV client. Each layer sits behind the same vuln.Source interface, so it can be tested in isolation and swapped without touching the others.",
    },
    {
      title: "Standard library first",
      body: "HTTP, JSON, logging and synchronization all use the standard library. The only external dependency is singleflight, which collapses identical concurrent cache misses into a single upstream call.",
    },
    {
      title: "Every wait has a bound",
      body: "One timeout caps each OSV request, a larger deadline caps the whole lookup including retries and pagination, and the HTTP write timeout adds a five-second margin so clients get a response rather than a dropped connection.",
    },
    {
      title: "Failure handling that tells the truth",
      body: "Timeouts, HTTP 429 and 5xx responses are retried with bounded backoff. If OSV asks for a wait longer than the retry limit, the service returns the rate-limit error immediately with the original hint instead of retrying early. Upstream failures map to 502 and upstream timeouts to 504, so callers can tell them apart from their own mistakes (400).",
    },
    {
      title: "A small, safe cache",
      body: "Successful results are cached in memory with a TTL and FIFO eviction at a fixed entry limit, guarded by a read-write mutex. Failures are never cached.",
    },
    {
      title: "Errors that do not leak",
      body: "Clients receive stable error codes and safe messages. Panic values and stack traces are logged on the server and never returned.",
    },
    {
      title: "Graceful shutdown",
      body: "On the first SIGINT or SIGTERM the service marks itself unready so a load balancer stops sending traffic, waits a drain delay, then waits for in-flight requests. A second signal forces exit.",
    },
    {
      title: "Quality gates from day one",
      body: "GitHub Actions runs gofmt, go vet, build, race-enabled tests with coverage and golangci-lint on every push. Third-party actions are pinned to commit SHAs, and Dependabot checks Go modules and Actions weekly.",
    },
  ],

  stack: [
    "Go",
    "net/http",
    "singleflight",
    "OSV.dev API",
    "GitHub Actions",
    "golangci-lint",
    "Dependabot",
  ],

  status_detail:
    "The core service is implemented and tested: input validation, the OSV client, retry and failure handling, the cache, the HTTP API with health and readiness endpoints, and CI. Hardening and release work, including containerization, is still ahead.",

  limitations: [
    "No authentication and no persistent database",
    "No rate limiting of its own callers; it only handles limits returned by OSV",
    "The cache is per instance and is lost on restart",
    "OSV.dev is the only data source, with no fallback",
  ],

  links: {
    github: "https://github.com/An-Drew5/go_",
    live: null, // no deployment yet
  },
};
```

---

## Optional: a short card blurb for the Home page "Featured projects"

> A Go service that answers "is this package version vulnerable?" through one clean endpoint, with caching, bounded retries and graceful shutdown. Built on OSV.dev.

## Optional: a one-line link to your DevOps story

If you later run pkgvuln on your RHEL lab as a systemd service behind Nginx, add that to the Arrow DevOps project as a real phase and update this entry then. Do not list it before it exists.
