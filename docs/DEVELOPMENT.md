# Development

Sword is developed inside a Nix shell, so everyone gets the same tools
without installing them globally.

## Setup

1. Install [Nix](https://nixos.org/download/) and enable flakes.
2. In the repo, run:

   ```sh
   nix develop
   ```

That opens a shell with Node 26 and pnpm 12. Exit the shell and they're gone
from your PATH again. The versions are pinned in `flake.lock`; update them
with `nix flake update`.
