import snapshot from '../git-authors-snapshot.json';

export interface GitAuthor {
  name: string;
  email: string;
}

type Entry = {
  authors: GitAuthor[];
  lastModified?: string;
};

// The build already follows historical paths. MDX supplies the current project-relative path.
const entries: Record<string, Entry> = snapshot;

export function getGitAuthorsForContentPath(path: string) {
  return entries[path]?.authors ?? [];
}

export function resolveContentLastModified(path: string, current?: Date | string | number) {
  if (current && Number.isFinite(new Date(current).getTime())) return current;
  return entries[path]?.lastModified;
}
