## Colors {#colors}

Every token on `:root` in `src/app.tsx`, read live from the CSS variables.

<table>
  <thead><tr><th>Swatch</th><th>Token</th><th>Sample text</th></tr></thead>
  <tbody>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--bg)"></span></td><td><code>--bg</code></td><td style="padding-inline:0.5em;color:var(--bg);background:var(--text)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--text)"></span></td><td><code>--text</code></td><td style="padding-inline:0.5em;color:var(--text)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--accent)"></span></td><td><code>--accent</code></td><td style="padding-inline:0.5em;color:var(--text);background:var(--accent)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--muted)"></span></td><td><code>--muted</code></td><td style="padding-inline:0.5em;color:var(--muted)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--code-comment)"></span></td><td><code>--code-comment</code></td><td style="padding-inline:0.5em;color:var(--code-comment);background:var(--code-bg)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--code-string)"></span></td><td><code>--code-string</code></td><td style="padding-inline:0.5em;color:var(--code-string);background:var(--code-bg)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--code-constant)"></span></td><td><code>--code-constant</code></td><td style="padding-inline:0.5em;color:var(--code-constant);background:var(--code-bg)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--code-definition)"></span></td><td><code>--code-definition</code></td><td style="padding-inline:0.5em;color:var(--code-definition);background:var(--code-bg)">The quick brown fox</td></tr>
    <tr><td><span style="display:inline-block;width:3rem;height:1.25rem;outline:1px solid var(--text);background:var(--code-error)"></span></td><td><code>--code-error</code></td><td style="padding-inline:0.5em;color:var(--code-error);background:var(--code-bg)">The quick brown fox</td></tr>
  </tbody>
</table>

## Text {#text}

A plain paragraph with enough words to wrap across several lines, so line height, measure and
paragraph spacing are all visible at once. The quick brown fox jumps over the lazy dog; pack my
box with five dozen liquor jugs.

**Bold**, *italic*, ***bold italic***, ~~strikethrough~~, `inline code`, <u>underline</u>,
<mark>highlighted</mark>, <ins>inserted</ins>, <del>deleted</del>, <small>small print</small>,
H<sub>2</sub>O, E = mc<sup>2</sup>, <abbr title="HyperText Markup Language">HTML</abbr>,
<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>P</kbd>.

Smart punctuation: "double quotes", 'single quotes', en -- dash, em --- dash, ellipsis...

Mixed: **bold with `code` inside**, *italic with a [link](/) inside*, ~~struck **bold**~~.

Кириллица: съешь же ещё этих мягких французских булок, да выпей чаю. **Жирный**, *курсив*,
`код`.

Français : « guillemets », l'apostrophe, œuvre, à côté.

A very long unbroken token to test overflow:
`averyveryveryveryveryveryveryveryveryveryveryveryverylongidentifier_without_any_spaces_at_all`.

## Headings {#headings}

### Heading level 3

#### Heading level 4

##### Heading level 5

###### Heading level 6

### A much longer level-3 heading that should wrap onto a second line on narrow screens

## Links {#links}

- Internal: [the home page](/)
- External: [Hono](https://hono.dev/)
- With a title: [hover me](https://hono.dev/ "Link title tooltip")
- In-page anchor: [jump to Code](#code)
- Autolink: <https://example.com>
- Email: <hello@example.com>
- Link wrapping code: [`deno serve`](https://docs.deno.com/runtime/reference/cli/serve/)

A link in the middle of a paragraph, [like this one](/), followed by more text so you can see
how it sits in running prose.

## Lists {#lists}

Unordered:

- First item
- Second item with **bold** and `code`
  - Nested item
  - Another nested item
    - Third level
- Third item that is long enough to wrap onto the next line, so you can check the hanging
  indent of list items.

Ordered:

1. First
2. Second
   1. Nested first
   2. Nested second
3. Third

Task list:

- [x] Scaffold the Deno site
- [x] Markdown through markdown-it
- [ ] Redesign everything else

## Blockquotes {#blockquotes}

> A single-paragraph blockquote. The quick brown fox jumps over the lazy dog.

> A multi-paragraph blockquote.
>
> Second paragraph with **bold**, `code` and a [link](/).
>
> > A nested blockquote.
>
> — Someone, *Somewhere*

## Table {#table}

| Left aligned                  |  Centered  | Right aligned |
| :---------------------------- | :--------: | ------------: |
| Cell                          |   `code`   |          1.00 |
| **Bold**                      |  *Italic*  |      1,234.56 |
| A much longer cell that wraps | ~~struck~~ |            99 |

## Rule {#rule}

Text above the rule.

---

Text below the rule.

## Footnotes {#footnotes}

A sentence with a footnote.[^first] Another one.[^second]

[^first]: The first footnote.

[^second]: The second footnote, with a [link](/).

## Details {#details}

<details>
<summary>Click to expand</summary>

Hidden content with **Markdown** inside.

</details>

## Code {#code}

Inline: run `just up` and open `http://localhost:8000/styleguide`.

### Plain block (no language)

```
No language: no highlighting.
    Indentation is preserved.
```

### Shell and output

```bash
# format, lint, typecheck, test
just check
echo "done: $(date +%F)"
```

```console
$ deno --version
deno 2.9.8
```

### TypeScript

Named with `{#example}` after the language, so its lines are `#example-1` and so on; the other numbered blocks count from `#code-1`. Click a line number, shift-click or drag for a range: [lines 3 to 5](#example-3-example-5).

```typescript {#example}
type User = { id: number; name: string; admin?: boolean };

const greet = (user: User): string => `Hello, ${user.name}!`;

export async function load(ids: number[]): Promise<User[]> {
  const res = await fetch(`/api/users?ids=${ids.join(",")}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as User[];
}
```

### Python

```python
from dataclasses import dataclass

@dataclass
class Point:
    x: float = 0.0
    y: float = 0.0

    def norm(self) -> float:
        """Euclidean length."""
        return (self.x ** 2 + self.y ** 2) ** 0.5  # comment

print(Point(3, 4).norm(), 0x1F, 1e-3, True, None)
```

### Go

```go
package main

import "fmt"

func main() {
	nums := []int{1, 2, 3}
	for i, n := range nums {
		fmt.Printf("%d: %d\n", i, n*2)
	}
}
```

### Rust

```rust
#[derive(Debug)]
enum Shape { Circle(f64), Square(f64) }

fn area(s: &Shape) -> f64 {
    match s {
        Shape::Circle(r) => std::f64::consts::PI * r * r,
        Shape::Square(a) => a * a,
    }
}
```

### HTML, CSS, SQL, Nix

```html
<article class="post" data-id="42">
  <h1>Title</h1>
  <!-- comment -->
  <a href="/">Back</a>
</article>
```

```css
:root { --bg: #000000; }

.card {
  background: var(--bg);
  &:hover { outline: 1px solid currentColor; }
}
```

```sql
SELECT id, title, COUNT(*) AS views
FROM posts
WHERE published_at > '2026-01-01'
GROUP BY id
ORDER BY views DESC
LIMIT 10;
```

```nix
{ pkgs, ... }: {
  packages = with pkgs; [ just nixfmt ];
  enterShell = ''echo "ready"'';
}
```

### Data formats

```json
{ "name": "tenyoru", "version": 1, "draft": false, "tags": ["a", "b"] }
```

```yaml
title: Style guide
draft: true
tags: [a, b]
```

```toml
[package]
name = "md"
```

```diff
- const theme = "light";
+ const theme = "dark";
```

### Long lines

```typescript
const veryLongLine = "This line is deliberately long enough to overflow the code block horizontally, so you can check scrolling and the right-hand edge.";
```
