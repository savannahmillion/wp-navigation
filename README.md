# Navigation pattern mockup: left sidebar + center search

A clickable mockup of a navigation pattern for a data-heavy web app: a
collapsible left sidebar with a large, centered search bar in the header. It
includes a horizontal top nav for comparison. It's built on the Prototype
Wireframe Design System (`wf/`, v0.2, unchanged), a grayscale,
mid-fidelity design system, so reviewers react to the structure, not the styling.

All names, records and IDs are fictional.

## Run it

Open `index.html` in a browser. No build step and no dependencies, and all
links are relative, so the folder works from disk or from GitHub Pages as is.

## Pages

| Page | What it's for |
|---|---|
| `index.html`, `cases.html`, `case.html?id=X5F1JV`, `tools.html` | Placeholder content |
| `stub.html?s=…` | Placeholder for every other nav link |

Every page has placeholder content on purpose, so the screenshots are about the navigation, not the page.

## State switcher

The button in the bottom right, or **Ctrl+Shift+D**, opens it. It turns
feature states on and off. The choice is saved in the browser, and the button
turns dark whenever a state is on.

- **BEM nav concepts:** case pages get a **Work case** button, right-aligned in the
  page heading. Or use `?bem1=1` (`?bem1=0` turns it off). The button opens
  `work.html?id=…`, a long scrolling page split into category sections
  (Household, Income, Expenses …). The section names and done / in progress /
  not started marks are placeholders. Under it, **Work case navigation**
  picks how navigation behaves while working a case (`?worknav=swap|rail|focus|right`):
  1. **Sidebar swaps to case sections:** a "Back to case" link at the top,
     then the case's sections. The global nav is gone until you leave.
  2. **Icon rail + case sections column** (default): the global nav is forced
     to icons, even on wide screens. Its toggle opens it over the page. A
     second column lists the case's sections. On phone widths the sections
     move into the page.
  3. **Focus mode:** no sidebar. The section list sits inside the page.
  4. **Case sections column on the right:** the global nav on the left works
     as usual, and the case's sections are listed in a column on the right
     side of the screen. A panel button at the top of that column collapses
     it to an icon strip, with the same animation as the left nav. The
     choice is remembered.

  In all three, the section list follows your scrolling, and the work page
  header (Exit, Save) stays at the top.

To add a state, add it to `STATES` in `app.js`. Mark markup that should only
show in that state with `data-state="<key>"` and add a matching rule in
`app.css`.

These settings have no controls in the panel, but they still work as URL
parameters, which makes screenshots repeatable:
`?nav=side|top&rail=expanded|collapsed&shot=1`. `shot=1` hides the prototype
banner and the state switcher button, and `&q=whit` opens the search with that
text already typed in.

Shortcuts: **/** focuses search, **[** collapses the sidebar.

## Sidebar behavior

- **Tools** is a single row: the wrench icon links to the Tools page, and the
  caret shows or hides its children (Representative income, Pay frequency
  checker, Reporting). The children have no icons. When the sidebar is
  collapsed, Tools is just the wrench, whether or not its list was open.
- **Collapsing doesn't re-lay out anything.** The sidebar keeps its
  full-width layout and is clipped to the icon column. Icons stay in place,
  labels and section headings fade, and only the highlight box behind each
  link shrinks. Section headings shrink away as well, so the icons slide up
  to close the gaps, and slide back down when the sidebar expands.
- Tooltips in the collapsed sidebar are one floating element placed by
  `app.js`, because the sidebar has to clip its contents.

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
   which shows results grouped by type and matched by name or ID. Compare it
   with the squeezed search in `cases.html?nav=top&shot=1`.
3. **A familiar pattern.** Any sidebar screen. Pair it in the doc with
   screenshots of Google Workspace, Atlassian and Tailwind Catalyst.
4. **Collapse for dense screens.** Compare
   `case.html?id=X5F1JV&nav=side&rail=expanded&shot=1` with
   `case.html?id=X5F1JV&nav=side&rail=collapsed&shot=1`. The content area
   gets about 180px wider.
5. **Flexible while the hierarchy is undecided.** Reorder or add items in `NAV`
   or `TOOLS` in `app.js`. It's a one-line change, and sections can be renamed
   or regrouped without redesigning the header.

## Files

```
index.html, cases.html, case.html, tools.html, stub.html   pages (each is just a <main>)
work.html  work case page (BEM nav concepts); built by buildWorkPage() in app.js
app.js     shell: banner, header, sidebar/top nav, search, demo controls; NAV + TOOLS + data
app.css    shell styles, all from wf tokens
wf/        Prototype Wireframe Design System v0.2 (vendored, unchanged)
```

## Possible additions to the design system

`app.css` has pieces the design system doesn't include yet: side nav, ghost
icon button, tooltip, card, data table, tabs, breadcrumb, facts list and
`kbd`. Each is marked "DS candidate".
