#!/bin/bash
# Vercel "ignoreCommand", run from an app's folder: exit 0 skips the build, exit 1 builds.
# Skips when nothing this app uses changed since its last successful deployment.
# Always builds when that commit is unknown, or on a redeploy of the same commit (new env variables).
prev="$VERCEL_GIT_PREVIOUS_SHA"
[ -z "$prev" ] && exit 1
[ "$prev" = "$(git rev-parse HEAD)" ] && exit 1
if ! git cat-file -e "$prev^{commit}" 2>/dev/null; then
  git fetch -q --depth=1 origin "$prev" 2>/dev/null || exit 1
fi
git diff --quiet "$prev" HEAD -- . ../types ../backend ../package-lock.json && exit 0
exit 1
