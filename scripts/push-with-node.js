const fs = require('fs');
const path = require('path');
// no child processes; rely on existing portable node/npm setup

(async () => {
  const workspaceRoot = path.join(__dirname, '..');
  const git = require('isomorphic-git');
  const http = require('isomorphic-git/http/node');
  const dir = workspaceRoot;
  const remoteUrl = process.env.GH_REPO_URL || 'https://github.com/nj1i6t6/lohas-learning-companion.git';
  const ghUsername = process.env.GH_USERNAME;
  const ghToken = process.env.GH_TOKEN; // GitHub PAT

  const author = {
    name: process.env.GIT_AUTHOR_NAME || ghUsername || 'Your Name',
    email: process.env.GIT_AUTHOR_EMAIL || 'you@example.com',
  };

  const gitDir = path.join(dir, '.git');
  const isRepo = fs.existsSync(gitDir);
  if (!isRepo) {
    console.log('[git] init repo @ main');
    await git.init({ fs, dir, defaultBranch: 'main' });
  }

  // Stage all changes (add or remove) using statusMatrix
  console.log('[git] scan working tree');
  const statusMatrix = await git.statusMatrix({ fs, dir });
  for (const row of statusMatrix) {
    const filepath = row[0];
    const workdir = row[2];
    const stage = row[3];
    if (workdir !== stage) {
      if (workdir === 0) {
        console.log('[git] remove', filepath);
        await git.remove({ fs, dir, filepath });
      } else {
        console.log('[git] add', filepath);
        await git.add({ fs, dir, filepath });
      }
    }
  }
  try {
    console.log('[git] commit');
    await git.commit({ fs, dir, message: 'chore: initial push', author });
  } catch (e) {
    console.log('[git] commit skipped:', e.message || e);
  }

  // Set remote origin if missing
  let hasRemote = false;
  try {
    const url = await git.getConfig({ fs, dir, path: 'remote.origin.url' });
    hasRemote = !!url;
  } catch {}
  if (!hasRemote) {
    console.log('[git] add remote origin', remoteUrl);
    await git.addRemote({ fs, dir, remote: 'origin', url: remoteUrl, force: true });
  }

  // Ensure branch main
  let current = await git.currentBranch({ fs, dir, fullname: false });
  if (!current) {
    // no commits yet; ensure main exists
    try { await git.branch({ fs, dir, ref: 'main' }); } catch {}
    current = 'main';
  }
  if (current !== 'main') {
    try { await git.checkout({ fs, dir, ref: 'main' }); }
    catch {
      const headOid = await git.resolveRef({ fs, dir, ref: `refs/heads/${current}` }).catch(() => null);
      if (headOid) {
        await git.writeRef({ fs, dir, ref: 'refs/heads/main', value: headOid, force: true });
      }
      await git.checkout({ fs, dir, ref: 'main' });
    }
  }

  // Push
  const onAuth = () => {
    if (ghToken) return { username: ghUsername || 'git', password: ghToken };
    return {};
  };

  try {
    console.log('[git] push main -> origin');
    await git.push({ fs, http, dir, remote: 'origin', ref: 'main', onAuth });
    console.log('[git] push OK:', remoteUrl);
  } catch (e) {
    console.error('Push failed:', e.message);
    if (!ghToken) {
      console.error('\nMissing GH_TOKEN. Create a GitHub Personal Access Token and set it before running:');
      console.error('setx GH_TOKEN <YOUR_TOKEN>');
      console.error('Then re-run: npm run push:github');
    }
    process.exit(1);
  }
})();
