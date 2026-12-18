set shell := ["bash", "-cu"]
set quiet := true

# Recipes enter the pinned shell themselves. A devenv flake shell needs --no-pure-eval; the
# dirty-tree warning is noise while working.
nix := "nix develop --no-pure-eval --option warn-dirty false --command"

default:
    just --list

# Enters the pinned development shell.
shell:
    nix develop --no-pure-eval

# Starts devenv's processes (devenv.nix): the dev server on http://localhost:8000.
up:
    {{ nix }} devenv up

# Writes every route of src/app.tsx as static files into dist/.
build:
    {{ nix }} deno run --allow-read --allow-write=dist --allow-env=VSCODE_TEXTMATE_DEBUG src/build.ts

# Builds, then uploads dist/ as the Worker in cloudflare.config.ts; `cf auth login` comes first.
deploy: build
    {{ nix }} npx --yes cf@1.1.0 deploy dist

[positional-arguments]
test *args:
    {{ nix }} deno test --allow-read --allow-env=VSCODE_TEXTMATE_DEBUG "$@"

fmt:
    {{ nix }} deno fmt --permit-no-files
    {{ nix }} nixfmt flake.nix devenv.nix

fmt-check:
    {{ nix }} deno fmt --check --permit-no-files
    {{ nix }} nixfmt --check flake.nix devenv.nix

lint:
    {{ nix }} deno lint --permit-no-files

typecheck:
    {{ nix }} deno check

flake-check:
    nix flake check --no-pure-eval --option warn-dirty false

# The gate: formatting, lints, types, tests, and the flake.
check: fmt-check lint typecheck test flake-check
