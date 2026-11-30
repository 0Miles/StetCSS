import { existsSync } from 'node:fs'
import { join } from 'node:path'

/**
 * A directory holding `.git` (a directory in a repository, a file in a worktree or submodule) is
 * a git checkout of its own. Below the project root, source, entry and workspace discovery treat
 * it as another project's boundary and never walk into it (#276); the root's own `.git` does not
 * stop anything.
 */
const CHECKOUT_MARKER = '.git'

/** Whether a directory, given the names it holds, is a git checkout of its own. */
export function isCheckoutListing(dirents: readonly { name: string }[]) {
  return dirents.some((dirent) => dirent.name === CHECKOUT_MARKER)
}

/** Whether the directory at `directory` is a git checkout of its own. */
export function isCheckoutDirectory(directory: string) {
  return existsSync(join(directory, CHECKOUT_MARKER))
}
