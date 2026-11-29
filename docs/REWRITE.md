# The rewrite

The first version of Sword was written fast, in large commits. It works and
showed the idea holds up, but most of its code was never reviewed line by
line.

The `rewrite` branch rebuilds Sword in small, reviewed steps (see
[AGENTS.md](AGENTS.md)). It's mostly a rework of what's already on `main`:
the same ideas, rebuilt piece by piece. It isn't a straight copy. Each piece
is decided by the maintainer during review, so things may be kept, changed or
dropped along the way.

## Branches

- **`main`** is the original proof of concept. It still works and serves as a
  playground: a place to try things and look up how the first version did
  something.
- **`rewrite`** is where the new code goes. It started empty, and it's merged
  into `main` once it's close enough to what the maintainer wants.
