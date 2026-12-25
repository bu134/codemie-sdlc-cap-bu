# 📋 Phase 5 — Master Code Review Report
**Project:** Todo List Web Application (EPMCDMETST)
**Reviewer:** CodeMie AI Code Review Assistant
**Phase:** 5 — Code Review
**PRs Reviewed:** #5 (Backend API), #6 (Frontend UI)

---

## 🔢 Overall Findings Summary

| PR | Title | Verdict | 🔴 Blockers | 🟠 Majors | 🟡 Minors | Total |
|----|-------|---------|------------|----------|----------|-------|
| #5 | Backend REST API (EPMCDMETST-83876) | ⛔ CHANGES REQUESTED | 2 | 6 | 4 | 12 |
| #6 | Frontend CRUD UI (EPMCDMETST-83882) | ⛔ CHANGES REQUESTED | 2 | 3 | 7 | 12 |
| **TOTAL** | | | **4** | **9** | **11** | **24** |

---

## 🔴 Critical / Blocking Issues (Must Fix Before Merge)

### PR #5 — Backend

| # | File | Issue | Fix |
|---|------|-------|-----|
| B1 | `server.js` | CORS wildcard `*` allows all origins — CSRF/data exfiltration risk | Restrict via `ALLOWED_ORIGIN` env var |
| B2 | `routes/todos.js` | No server-side input validation on POST/PUT title field | Add type + length checks, return 400 |

### PR #6 — Frontend

| # | File | Issue | Fix |
|---|------|-------|-----|
| B3 | `public/app.js` | XSS via `innerHTML` with user-supplied todo titles | Use `textContent` / `createElement` |
| B4 | `public/app.js` | No client-side validation — empty/whitespace titles submitted | Trim + length check before fetch |

---

## 🟠 Major Issues Summary

| PR | File | Issue |
|----|------|-------|
| #5 | `server.js` | No request body size limit (DoS risk) |
| #5 | `server.js` | No global Express error-handler middleware |
| #5 | `db/database.js` | Hardcoded DB file path — not configurable for test/prod |
| #5 | `routes/todos.js` | DELETE returns 200 instead of 204 No Content |
| #5 | `routes/todos.js` | POST missing `Location` header on 201 response |
| #5 | `server.js` | No `.env.example` documenting required env vars |
| #6 | `public/app.js` | Network errors not surfaced to user (silent failures) |
| #6 | `public/app.js` | No delete confirmation — accidental data loss risk |
| #6 | `public/app.js` | Full DOM re-render after every mutation (flicker + bandwidth waste) |

---

## 🟡 Minor Issues Summary

| PR | File | Issue |
|----|------|-------|
| #5 | `db/database.js` | SQLite WAL mode not enabled |
| #5 | `db/database.js` | No index on `completed` column |
| #5 | `package.json` | No `engines` field specifying Node.js version |
| #5 | — | No `.env.example` file |
| #6 | `public/index.html` | Input missing `<label>` / `aria-label` (WCAG fail) |
| #6 | `public/index.html` | Button missing `type="submit"` |
| #6 | `public/index.html` | Todo list `<ul>` missing `aria-live="polite"` |
| #6 | `public/index.html` | Missing `<meta name="viewport">` |
| #6 | `public/index.html` | `<script>` missing `defer` attribute |
| #6 | `public/style.css` | No responsive `@media` breakpoints |
| #6 | `public/style.css` | Focus styles may be suppressed (keyboard a11y) |

---

## 📁 Inline Comment Locations

### PR #5 — `feature/EPMCDMETST-83876-backend-api`
- `server.js` — 4 inline review comments
- `db/database.js` — 3 inline review comments
- `routes/todos.js` — 7 inline review comments
- Full summary: `reviews/PR5-review-summary.md`

### PR #6 — `feature/EPMCDMETST-83882-crud-frontend`
- `public/app.js` — 7 inline review comments
- `public/index.html` — 5 inline review comments
- `public/style.css` — 3 inline review comments
- Full summary: `reviews/PR6-review-summary.md`

**Total inline comments posted: 29**

---

## ✅ Next Steps

1. Developer addresses all 4 BLOCKERs (minimum required to proceed)
2. Developer addresses MAJOR issues (strongly recommended before Phase 6)
3. Re-review triggered after fixes are pushed
4. Phase 6 (Testing) begins only after APPROVED verdict on both PRs
