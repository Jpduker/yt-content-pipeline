#!/bin/sh
# v2: cancels the stuck cherry-pick from v1, adds the week commit (rebased on your BTI v4 + explainer commits), pushes.
# Nothing of yours is deleted: untracked files stay, your 5 local commits + the milestone commit stay and get pushed too.
set -e
cd "$(dirname "$0")/.."
[ -f .git/CHERRY_PICK_HEAD ] && git cherry-pick --abort
if git log -1 --format=%s | grep -q "^BTI 3D week Mon 7"; then echo "week commit already there"; else
  if ! git log -1 --format=%s | grep -q "^BTI-3d Milestone 1"; then echo "STOP: expected the Milestone 1 commit on top. Send Claude: git log --oneline -5"; exit 1; fi
  git am --keep-cr --committer-date-is-author-date _incoming/week-dec07-v2.patch
fi
git pull --rebase origin main
git push origin main
git log --oneline -3
printf "%s\n" "DONE. Now double-click channels\\stickman\\what-if\\bti3d-week1\\week-dec07.bat"
