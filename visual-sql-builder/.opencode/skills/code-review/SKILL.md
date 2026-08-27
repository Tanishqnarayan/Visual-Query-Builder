---
name: code-review
description: Comprehensive code review for security, quality, architecture, and best practices
---

# Code Review Skill

Perform a structured code review covering security, architecture, code quality, and best practices.

## When to Use

- After completing a feature or major change
- Before merging to main
- When explicitly asked to review code
- When onboarding to a new codebase

## Review Checklist

### Security (Critical — Check First)

- [ ] No hardcoded secrets, keys, or credentials in source code
- [ ] Environment variables used for all sensitive config
- [ ] Input validation on all user-facing endpoints
- [ ] SQL/NoSQL injection prevention (parameterized queries, ORM)
- [ ] Authentication middleware on all protected routes
- [ ] Authorization checks (user can only access their own data)
- [ ] Tokens stored securely (httpOnly cookies preferred over localStorage)
- [ ] No sensitive data in logs or error responses sent to client
- [ ] Rate limiting on auth and expensive endpoints
- [ ] CORS properly configured (whitelist, not wildcard)
- [ ] Password hashing with bcrypt (cost factor >= 10)
- [ ] No prototype pollution or object injection

### Architecture

- [ ] No code duplication across directories or files
- [ ] Components under 300 lines (split if larger)
- [ ] Separation of concerns (UI, business logic, data access)
- [ ] Consistent naming conventions (camelCase, PascalCase, etc.)
- [ ] No circular dependencies
- [ ] Shared utilities extracted to dedicated modules
- [ ] Configuration externalized (not hardcoded)

### Code Quality

- [ ] Error handling in all async operations (try/catch or .catch())
- [ ] No bare catch blocks that swallow errors silently
- [ ] Proper cleanup (event listeners, subscriptions, timers)
- [ ] No memory leaks (unbounded state, missing cleanup in useEffect)
- [ ] Consistent code style across files
- [ ] No unused imports or variables
- [ ] Meaningful variable and function names

### React Specific

- [ ] Memoization for expensive computations (useMemo)
- [ ] Callback stability (useCallback for event handlers passed to children)
- [ ] Proper key props on lists (no index as key for dynamic lists)
- [ ] Error boundaries for critical UI sections
- [ ] No inline object/function definitions in JSX render (causes re-renders)
- [ ] Accessibility (ARIA labels, keyboard navigation, focus management)
- [ ] Loading and error states handled in async data fetching

### Backend / API Specific

- [ ] Input sanitization before processing
- [ ] Proper HTTP status codes (200, 201, 400, 401, 403, 404, 500)
- [ ] Timeout on external connections (DB, third-party APIs)
- [ ] Graceful error messages (no stack traces to client in production)
- [ ] Database indexes on frequently queried fields
- [ ] Pagination for list endpoints
- [ ] Request body size limits

### Testing

- [ ] Unit tests for business logic
- [ ] Integration tests for API endpoints
- [ ] Critical paths covered by tests
- [ ] Edge cases tested (empty inputs, null values, boundary conditions)

## How to Run

1. Read all source files in the target directory (or project root)
2. Check for security issues first — these are always CRITICAL
3. Check architecture and duplication
4. Check code quality and best practices
5. Check React or backend specifics as applicable
6. Present findings as a structured report with severity levels

## Output Format

Present findings in a table grouped by severity:

### CRITICAL (Security vulnerabilities, data loss risks)
| # | File:Line | Issue | Suggested Fix |
|---|-----------|-------|---------------|

### Important (Bugs, architecture issues, missing best practices)
| # | File:Line | Issue | Suggested Fix |
|---|-----------|-------|---------------|

### Minor (Style, optimization, documentation gaps)
| # | File:Line | Issue | Suggested Fix |
|---|-----------|-------|---------------|

## Severity Definitions

- **CRITICAL** — Security vulnerability, data loss risk, or production outage risk. Fix immediately.
- **Important** — Bug, architecture problem, or missing best practice that will cause issues. Fix before merge.
- **Minor** — Style, optimization, or documentation gap. Fix when convenient.

## Tips

- Always read the actual source code, don't guess
- Check .env files and config for secrets
- Look for patterns — if one route has no validation, others probably don't either
- Check both client and server if it is a full-stack project
- Note what is done WELL, not just what is wrong
- Prioritize actionable findings over theoretical concerns
