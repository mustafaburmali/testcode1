# Copilot / AI agent instructions for this repository

Overview
- Small Node.js repo with two main concerns: an in-memory Address Book library and a School Help Desk frontend.
- Address-book logic lives in addressBook.js (Map-based indexes). CLI and demo are [index.js](index.js) and [test.js](test.js).
- Help desk frontend logic lives in helpdesk.js and helpdesk-app.js and is used by helpdesk.html.

Big picture / architecture
- `addressBook.js`: single in-memory datastore (array `contacts`) plus three Map indexes: `nameIndex`, `surnameIndex`, `fullNameIndex`. See add/update/delete/index rebuild patterns in [addressBook.js](addressBook.js#L1-L40) and [_rebuildIndexes](addressBook.js#L90-L120).
- `index.js`: interactive CLI that composes `AddressBook` and uses Node's `readline` for prompts (run via `npm start`). See [index.js](index.js#L1-L20).
- `helpdesk.js` + `helpdesk-app.js`: a separate app modeling teachers/tickets stored in Maps and persisted to browser `localStorage`. UI code manipulates a global `HelpDeskSystem` instance.

Data flows & integration points
- Address book is in-memory only — no DB. Methods return objects or throw errors for invalid input. Tests/demo call public methods directly (`addContact`, `searchByName`, `updateContact`). See [test.js](test.js#L1-L30).
- Frontend persists helpdesk state to `localStorage` (see `saveToLocalStorage` / `loadFromLocalStorage` in [helpdesk.js](helpdesk.js#L300-L360)). The UI expects a global `HelpDeskSystem` created in `helpdesk-app.js`.
- Modules use CommonJS (`require` / `module.exports`) — modify imports/exports accordingly.

Conventions & patterns (project-specific)
- Case-insensitive searches: normalize inputs with `.trim().toLowerCase()` before index lookup (addressBook.js uses this pattern throughout).
- Index maintenance: update indexes on add, and call `_rebuildIndexes()` when name/surname change or on delete — prefer rebuilding to incremental fixes when fields change.
- Methods throw `Error` on invalid input instead of returning null; callers often wrap calls in try/catch and show user-facing messages.
- Bilingual UI/console strings (Turkish + English). Preserve both when changing user-facing text.

Developer workflows & commands
- Run interactive CLI: `npm start` (runs `node index.js`).
- Run demo/tests: `npm test` (runs `node test.js`).
- Open the helpdesk UI: open `helpdesk.html` in a browser (or run a simple static server, e.g. `npx http-server .` from repo root) to let `localStorage` persist.
- Debug Node processes: `node --inspect-brk index.js` or `node --inspect-brk test.js`.

When editing code — targeted guidance
- To add a new AddressBook API: implement the method in `addressBook.js`, update indexes with `_updateIndexes()` or call `_rebuildIndexes()` if names change, and add a demo snippet in `test.js`.
  Example: adding `findByEmail(email)` should normalize the input and search `this.contacts` (partial search behavior in `searchPartial` is a model).
- To change persistence in the helpdesk app: update `saveToLocalStorage()` / `loadFromLocalStorage()` in `helpdesk.js` and adjust object reconstruction there.
- UI changes in `helpdesk-app.js`: DOM ids are referenced directly (e.g., `ticketForm`, `ticketAssignee`). Keep IDs stable or update both HTML and JS.

Common pitfalls
- Do not assume async persistence — AddressBook operations are synchronous and mutate in-memory arrays. Any async or DB changes require adapting callers (CLI and tests expect sync behavior).
- Keep CommonJS style unless also migrating the whole repo to ES modules.
- When rebuilding indexes, ensure contact IDs remain stable (`nextId` tracked in `addressBook.js`).

Files to reference when coding
- Core library: [addressBook.js](addressBook.js)
- CLI: [index.js](index.js)
- Demo/tests: [test.js](test.js)
- Helpdesk model: [helpdesk.js](helpdesk.js)
- Helpdesk UI: [helpdesk-app.js](helpdesk-app.js) and `helpdesk.html`

If you need more context
- Ask for which component to modify (CLI, library, or frontend). I can run tests (`node test.js`) or start the CLI to validate changes.

Please review and tell me which section you want expanded or if I should merge any existing instructions you prefer preserved.
