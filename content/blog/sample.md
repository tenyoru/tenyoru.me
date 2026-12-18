---
title: "Sample Article"
date: 2026-12-17
description: "A placeholder that only the dev server shows."
side: https://upload.wikimedia.org/wikipedia/commons/thumb/9/9e/Paul_Klee%2C_Swiss_-_Fish_Magic_-_Google_Art_Project.jpg/960px-Paul_Klee%2C_Swiss_-_Fish_Magic_-_Google_Art_Project.jpg
draft: true
---

This article is a placeholder. The dev server shows it because of `draft: true`; the build leaves it out.

## How an article works

Each file in `content/blog/` is one article, and its file name is its address. The lines at the top set:

- **title** and **date**, which are required
- **description**, for search engines and link previews
- **side**, a picture or a `.js` animation for the right half of the window
- **draft**, which hides the article from the built site

## Some code

```ts
export function greet(name: string): string {
  return `Hello, ${name}!`;
}
```

> The text loads first. The right half follows when it is ready.
