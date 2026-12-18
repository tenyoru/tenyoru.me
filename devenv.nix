{ pkgs, ... }:

{
  languages.deno.enable = true;

  packages = with pkgs; [
    just
    nixfmt
    nodejs # runs `cf`, Cloudflare's CLI, for `just deploy`
  ];

  # `just up` (devenv up): the live app, restarting when a file it imports changes.
  processes.site.exec = "deno serve --watch=src/,content/,static/ --allow-read=src,content,static --allow-env=VSCODE_TEXTMATE_DEBUG --port 8000 src/dev.ts";
}
