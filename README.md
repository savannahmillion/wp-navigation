# Worker Portal nav pitch: left sidebar + center search

A clickable mockup for pitching a collapsible left sidebar with a large, centered
header search for the CoBEES Worker Portal. The alternative is a horizontal
row of links at the top. It's built on the Prototype Wireframe Design System
(`wf/`, a copy of `~/Sites/prototype-wireframe-ds` at v0.1.1, unchanged), so
reviewers react to the structure, not the styling.

All data is fictional and comes from `wp-prototype/content/`.

## Run it

Open `index.html` in a browser. No build step and no dependencies, and all
links are relative, so the folder works from disk or from GitHub Pages as is.

## Pages

| Page | What it's for |
|---|---|
| `index.html`, `cases.html`, `case.html?id=X5F1JV`, `tools.html` | Placeholder content |
| `stub.html?s=…` | Placeholder for every other nav link |

Every page has placeholder content on purpose, so the screenshots are about the navigation, not the page.

## Demo controls

The button is hidden for now. **Ctrl+Shift+D** opens them:

- **Navigation layout:** left sidebar + center search, or top nav for comparison.
  The top nav really does overflow: whatever doesn't fit at the current
  window width moves into **More**.
- **Sidebar:** expanded or collapsed. You can also press **[**.
- The user is always an Eligibility Technician (ET) for now. Other roles
  (Supervisor, County Administrator, State Admin) are still in `ROLES` and `NAV`
  in `app.js` but switched off.
- **Screenshot mode:** hides the prototype banner and the demo button.

Shortcuts: **/** focuses search, **[** collapses the sidebar.

Every setting can also go in the URL, which makes screenshots repeatable:
`?nav=side|top&rail=expanded|collapsed&shot=1`.
`&q=whit` opens the search with that text already typed in.

## Window sizes

The sidebar adapts the way Gmail and Atlassian do:

- **1024px and wider:** the sidebar is part of the page, and your expanded or
  collapsed choice applies.
- **640–1024px:** the sidebar drops to icons automatically. The toggle slides
  the full sidebar over the page without reflowing it. Click outside it or
  press Esc to close it.
- **Under 640px:** the sidebar is hidden, and the toggle opens it as a drawer.

Your expanded or collapsed choice is kept, so it comes back when the window
gets wide again. The breakpoints are in `app.css` (Responsive) and `app.js`
(responsive layout) and need to stay in sync.

## Screenshot recipes (one per argument)

Take these at the same window size, such as 1440×900.

1. **Room to grow.** Compare `index.html?nav=side&shot=1` (everything fits,
   with space left below) with `index.html?nav=top&shot=1` (items spill into More).
2. **Room for a big search bar.** Use `case.html?id=X5F1JV&nav=side&shot=1&q=whit`,
   which shows grouped results by name, case ID, CBMS ID and document. Compare it
   with the squeezed search in `cases.html?nav=top&shot=1`.
3. **A familiar pattern.** Any sidebar screen. Pair it in the doc with
   screenshots of Google Workspace, Atlassian and Tailwind Catalyst.
4. **Collapse for dense screens.** Compare
   `case.html?id=X5F1JV&nav=side&rail=expanded&shot=1` with
   `case.html?id=X5F1JV&nav=side&rail=collapsed&shot=1`. The content area
   gets about 180px wider.
5. **Flexible while the hierarchy is undecided.** Reorder or add items in `NAV`
   or `TOOLS` in `app.js`. It's a one-line change, and sections can be renamed
   or regrouped without redesigning the header. For contrast, wp-prototype's
   top nav is currently empty: `build.js` notes that Counties and Tools were
   taken out of the header.

## Files

```
index.html, cases.html, case.html, tools.html, stub.html   pages (each is just a <main>)
app.js     shell: banner, header, sidebar/top nav, search, demo controls; NAV + TOOLS + data
app.css    shell styles, all from wf tokens
wf/        Prototype Wireframe Design System v0.1.1 (vendored, unchanged)
```

## Possible additions to the design system

`app.css` has pieces the design system doesn't include yet: side nav, ghost
icon button, tooltip, card, data table, tabs, breadcrumb, facts list and
`kbd`. Each is marked "DS candidate".
