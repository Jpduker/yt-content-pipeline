#!/bin/sh
# Puts Claude's two commits (BTI-3d Milestone 1 + week of 7-13 Dec) into this repo and pushes them to GitHub.
# Safe: nothing is deleted or reset; your own commits and untracked files stay. Stops on any conflict.
set -e
cd "$(dirname "$0")/.."
B="_incoming/week-dec07.bundle"
STASHED=0
if ! git diff --quiet || ! git diff --cached --quiet; then git stash push -q -m "before week-dec07"; STASHED=1; fi
git pull --rebase origin main
git fetch "$B" main:refs/bti/week-dec07
for c in $(git rev-list --reverse f77dd0d..refs/bti/week-dec07); do
  if git log --format=%s origin/main | grep -qxF "$(git log -1 --format=%s $c)"; then echo "already in: $(git log -1 --format=%s $c)"; else git cherry-pick "$c"; fi
done
git push origin main
[ "$STASHED" = 1 ] && git stash pop -q || true
git log --oneline -3
echo "DONE: the milestone and the week are on GitHub. Next: double-click channels\\stickman\\what-if\\bti3d-week1\\week-dec07.bat"
