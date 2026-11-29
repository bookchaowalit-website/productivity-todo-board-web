# 01 — Business process (As-Is / To-Be)

Todo Board คือบอร์ดงานคนเดียวที่ทำงานในเบราว์เซอร์ (Next.js, Tailwind) เพิ่มงานพร้อม priority และ category กรอง all/active/completed และตามพื้นที่ ติ๊กเสร็จ ลบพร้อม Undo และสำรอง/กู้คืนเป็นไฟล์ JSON โดยเก็บใน localStorage (ข้อมูลไม่ถูกส่งออก ยกเว้นรายงานข้อผิดพลาดไป Sentry เมื่อมี DSN) `/api/mcp` คืนข้อมูลสาธารณะของแอปเท่านั้น และ `/api/health` ใช้กับ smoke test หลัง deploy

Last reviewed: 2026-11-28 · commit `d4f6fa4`

## As-Is (จากโค้ดวันนี้)

```mermaid
flowchart TD
  V["Visitor opens page"] --> LOAD["useStoredState reads localStorage after hydration"]
  LOAD --> OK{"parseTodos valid?"}
  OK -->|"no"| SAMPLE["sample todos"]
  OK -->|"yes (duplicate ids dropped, bad entries dropped)"| TODOS["stored todos"]
  SAMPLE --> BOARD["board: status tabs + area select; open work sorted high to low, completed sink"]
  TODOS --> BOARD
  BOARD --> ADD["add todo: text (max 140), priority, category"]
  BOARD --> TOG["toggle complete"]
  BOARD --> DEL["delete or clear completed, Undo toast 6 s"]
  ADD --> WRITE["write to localStorage"]
  TOG --> WRITE
  DEL --> WRITE
  WRITE -->|"storage refused"| WARN["visible notice: changes lost on reload; kept in memory"]
  BOARD --> EXP["Export backup: JSON Blob download"]
  BOARD --> IMP["Import backup: file.text() then readBackup validates"]
  IMP -->|"not a Todo Board backup"| REJ["rejected, board untouched"]
  IMP -->|valid| REST["restoreBackup: backup replaces untouched samples, same-id tasks kept, new ids appended"]
  REST --> WRITE
  AGENT["MCP client POST /api/mcp"] --> INFO["get_app_info returns public app descriptor"]
  PUSH["push / PR"] --> CI["ci.yml (separate from deploy)"]
  PUSH -.->|"push to main"| VERCEL["Vercel Git link builds main, production updates when the build succeeds (verified 2026-11-28), not gated by CI"]
  VERCEL -->|"deployment_status success"| SMOKE["deploy-smoke.yml checks home, /api/health commit, /more-projects 308"]
  BOARD -.->|"runtime error"| SENTRY["Sentry: errors only; scrub drops request, user, breadcrumbs, extra, strips URL queries; off when DSN unset"]
```

Sources: `app/page.tsx`, `lib/todos.ts`, `lib/use-stored-state.ts`, `lib/mcp.ts`, `app/api/mcp/route.ts`, `app/api/health/route.ts`, `scripts/deploy-smoke.sh`, `.github/workflows/deploy-smoke.yml`, `lib/sentry.ts`, `PRODUCT.md`, `docs/UPGRADE-PLAN.md`

ข้อเท็จจริงสำคัญจากโค้ด:

- `README.md` และ §What Does Not Work ของ `PRODUCT.md` ยังเขียนว่าไม่มี export/import แต่โค้ดมีสำรอง/กู้คืนไฟล์ JSON (และ §Known limits ของ `PRODUCT.md` อธิบายไว้): เอกสารไม่ตรงกัน
- ข้อจำกัดของ import (ลำดับ, ไฟล์ซ้อน, Undo) ที่ยอมรับแล้วอยู่ใน `PRODUCT.md` §Known limits
- การ deploy: Vercel Git link ของโปรเจกต์ `bookchaowalit-todo-board-frontend` ชี้ repo นี้ branch production `main` (ตรวจผ่าน Vercel API 2026-11-28) push ไป `main` จึง deploy และ `deploy-smoke.yml` ทำงานเมื่อ Vercel รายงาน Production success; production = `d4f6fa4` ส่วน main HEAD `47583bc` ล้ำหน้าเฉพาะ commit ใน `docs/`

## To-Be (`docs/UPGRADE-PLAN.md` §Backlog เท่านั้น)

ไม่มี To-Be ที่เขียนไว้ สำหรับกระบวนการทั้งระบบ มีเพียง backlog ที่ไม่ใช่แผนภาพ: `docs/UPGRADE-PLAN.md` backlog: P1 inline edit ของข้อความและ priority, P2 Playwright smoke test (add / complete / clear) ยังไม่ทำ

## Gap

| ID | As-Is → To-Be | Status | Owner | Evidence |
|---|---|---|---|---|
| G1 | Vercel Git ผูกกับ repo เก่า ผลิตจริงถูก deploy ด้วย CLI เท่านั้น (push main ไม่ deploy) → Vercel Git ผูกกับ repo นี้ เพื่อให้ push main = deploy | done | owner | `PRODUCT.md` §Live URL and deploy state (owner action D9); Vercel API 2026-11-28: project `bookchaowalit-todo-board-frontend` Git link → `bookchaowalit-website/productivity-todo-board-web`, production branch `main` |
| G2 | `README.md` / `PRODUCT.md` §What Does Not Work บอกว่าไม่มี export/import แต่โค้ดมี → เอกสารตรงกับโค้ด | todo | claude | `app/page.tsx` (`exportTodos`, `readBackup`); `README.md` |
| G3 | ไม่มี To-Be ของกระบวนการเขียนไว้ → owner กำหนดเป้าหมาย (ฟีเจอร์/ขอบเขตถัดไป) หรือยืนยันว่า As-Is คือเป้าหมายสุดท้าย | decide | owner | ไม่มีใน `PRODUCT.md` / `README.md` / `specs/` |
| G4 | P1 inline edit และ P2 Playwright smoke test ยังไม่มี → ทำตาม backlog | todo | claude | `docs/UPGRADE-PLAN.md` §Backlog |
