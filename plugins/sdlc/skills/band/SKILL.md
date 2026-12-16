---
description: Show, collapse or hide the SDLC band above the prompt, or turn its run panel on or off. Usage — /sdlc:band on|min|off|panel on|panel off.
argument-hint: "on|min|off|panel on|panel off"
disable-model-invocation: true
---

# /sdlc:band

Sets the band mod's mode in the file `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band`: `off` hides the band, `min` collapses it to one line, absent or anything else shows it in full. The band's own `[–]` and `[+]` buttons write the same file. `panel off` keeps a run's phases in the band instead of the run panel, by writing `off` to `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band-panel`; `panel on` removes that file.

## Execution

Take `$ARGUMENTS` (one word, or `panel` and one word) and run exactly one of these Bash commands, then print its stdout verbatim:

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
- `panel on`:
  ```bash
  rm -f "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band-panel" && echo "SDLC band: run panel on"
  ```
- `panel off`:
  ```bash
  mkdir -p "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" && echo off > "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band-panel" && echo "SDLC band: run panel off — phases show in the band"
  ```
- anything else, or no argument: run nothing and print `usage: /sdlc:band on|min|off|panel on|panel off`.
