const GRAIN =
  `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180"><filter id="n"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2"/><feColorMatrix type="saturate" values="0"/></filter><rect width="100%25" height="100%25" filter="url(%23n)"/></svg>')`;

export const THEME_CSS = `
:root {
  --bg: #000000; --text: #fffaf1; --accent: #4946ff; --muted: #4c4c4c;
  --code-comment: #e6db8f; --code-string: #a3cf8e; --code-constant: #d295d4;
  --code-definition: #82b8ec; --code-error: #f8a59c;
  --code-bg: color-mix(in oklab, var(--text) 6%, var(--bg));
  --code-inline: color-mix(in oklab, var(--text) 13%, var(--bg));
  --code-punctuation: color-mix(in oklab, var(--text) 55%, var(--bg));
  color-scheme: dark; background: var(--bg); color: var(--text); font-size: 20px;
  overflow-wrap: break-word; scrollbar-width: none;
}
body { margin: 0; }
:where(p, ul, ol, dl, blockquote, table, details, .code) { margin-block: 0.5em; }
li > :where(ul, ol) { margin-block: 0; }
ul, ol { padding-left: 1.2em; }
/* An empty marker string keeps Safari announcing lists; none suppresses them. */
ul { list-style-type: ""; }
ul > li:not(.task-list-item) { position: relative; }
ul > li:not(.task-list-item)::before {
  content: ""; position: absolute; left: -0.5em; top: calc(0.5lh + 0.34em - 0.5ex); translate: 0 -50%;
  box-sizing: border-box; width: 0.3em; height: 0.3em; border-radius: 50%;
  background: var(--text);
}
:is(ul, ol) ul > li:not(.task-list-item)::before {
  background: none; border: 0.04em solid var(--text);
}
:is(ul, ol) :is(ul, ol) ul > li:not(.task-list-item)::before {
  background: var(--text); border: none; border-radius: 0; scale: 0.9;
}
p:has(+ ul, + ol) { margin-bottom: 0; }
p + :is(ul, ol) { margin-top: 0; }
:where(h1, h2, h3, h4, h5, h6) { margin-block: 0.9rem 0.3rem; line-height: 1.1; }
:where(h1, h2, h3, h4, h5, h6) + * { margin-top: 0; }
h1 { margin-bottom: 1rem; }
@property --gap { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
/* Firefox draws repeating gradients in color-mix() colors as faint ticks; use tiles. */
/* The first gradient is a solid line that hides the seams between dashes once --gap nears 0. */
a, u, ins {
  --line: var(--text); --thickness: 0.08em; --dash: 0.2em; --raise: 0.1em;
  text-decoration: none;
  text-shadow:
    0.05em 0 var(--bg), -0.05em 0 var(--bg), 0.1em 0 var(--bg), -0.1em 0 var(--bg);
  background:
    linear-gradient(var(--line) 0 0)
      0 calc(100% - var(--raise)) / max(0%, 100% - var(--gap) * 1000) var(--thickness) no-repeat,
    linear-gradient(to right, transparent var(--gap), var(--line) 0
        calc(100% - var(--gap)), transparent 0)
      0 calc(100% - var(--raise)) / calc(var(--dash) * 2) var(--thickness) round no-repeat;
}
a { --line: var(--accent); --gap: 25%; color: inherit; transition: --gap 0.2s ease-out; }
a:hover, a:focus-visible { --gap: 0%; }
a:focus-visible { outline: 0.08em solid var(--text); outline-offset: 0.08em; }
@media (prefers-reduced-motion: reduce) { a { transition: none; } }
::selection, mark { background: var(--accent); color: var(--text); }
pre { overflow-x: auto; }
:not(pre) > code {
  padding: 0.05em 0.25em; font-size: 0.85em; background: var(--code-inline);
  -webkit-box-decoration-break: clone; box-decoration-break: clone;
}
/* A fill would cover the underline, which is drawn on the link behind its text. */
:is(a, u, ins) > code { padding: 0; background: none; }
hr { border: none; border-top: 1px solid var(--muted); }
.task-list-item { list-style: none; }
.task-list-item-checkbox {
  appearance: none; box-sizing: border-box; position: relative; width: 0.75em; height: 0.75em;
  margin: 0 0.2em 0 -1.2em; font: inherit; vertical-align: -0.05em; background: none;
  border: 0.08em solid var(--text);
}
.task-list-item-checkbox:checked::before {
  content: ""; position: absolute; left: 50%; top: 42%; width: 0.17em; height: 0.36em;
  border: solid var(--text); border-width: 0 0.1em 0.1em 0; translate: -50% -50%; rotate: 45deg;
}
table { border-collapse: collapse; }
th, td { padding: 0.1em 0.5em; border-bottom: 1px solid var(--muted); }
:is(th, td):first-child { padding-left: 0; }
:is(th, td):last-child { padding-right: 0; }
blockquote { margin-inline: 0; padding-left: 1em; border-left: 0.2em solid var(--muted); }
body::after {
  content: ""; position: fixed; inset: 0; z-index: 1000; pointer-events: none;
  opacity: 0.09; background-image: ${GRAIN}; background-size: var(--grain-size, 180px);
}
`;
