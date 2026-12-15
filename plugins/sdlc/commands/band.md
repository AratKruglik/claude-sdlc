---
description: Show, collapse or hide the SDLC band above the prompt. Usage — /sdlc:band on|min|off.
argument-hint: "on|min|off"
disable-model-invocation: true
---

# /sdlc:band

Sets the band mod's mode in the file `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band`: `off` hides the band, `min` collapses it to one line, absent or anything else shows it in full. The band's own `[–]` and `[+]` buttons write the same file.

## Execution

Take `$ARGUMENTS` (one word) and run exactly one of these Bash commands, then print its stdout verbatim:

- `on`:
  ```bash
  rm -f "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band" && echo "SDLC band: on"
  ```
- `off`:
  ```bash
  mkdir -p "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" && echo off > "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band" && echo "SDLC band: off — /sdlc:band on to show it again"
  ```
- `min`:
  ```bash
  mkdir -p "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" && echo min > "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band" && echo "SDLC band: collapsed"
  ```
- anything else, or no argument: run nothing and print `usage: /sdlc:band on|min|off`.
