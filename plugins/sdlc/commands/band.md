---
description: Show or hide the SDLC band above the prompt. Usage — /sdlc:band on|off.
argument-hint: "on|off"
disable-model-invocation: true
---

# /sdlc:band

Toggles the band mod's hide flag, the file `${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band`. The band is hidden only while that file contains `off`; absent or anything else means shown.

## Execution

Take `$ARGUMENTS` (one word) and run exactly one of these Bash commands, then print its stdout verbatim:

- `on`:
  ```bash
  rm -f "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band" && echo "SDLC band: on"
  ```
- `off`:
  ```bash
  mkdir -p "${CLAUDE_CONFIG_DIR:-$HOME/.claude}" && echo off > "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/.sdlc-band" && echo "SDLC band: off"
  ```
- anything else, or no argument: run nothing and print `usage: /sdlc:band on|off`.
