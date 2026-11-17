#!/usr/bin/env node
// .husky/pre-commit is a committed link to this file. Each step reads the
// staged commit: the npm steps refuse a commit that npm ci would not install.
import {
  DockerfileInstallsFromLockfile,
  LockfileSync,
  NoNumericPins,
  NpmrcPolicy,
  preCommit,
} from '@zukhruf/git-hooks';

await preCommit([
  new NoNumericPins(),
  new NpmrcPolicy(),
  new LockfileSync(),
  new DockerfileInstallsFromLockfile(),
]);
