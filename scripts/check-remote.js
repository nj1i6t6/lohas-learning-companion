const git = require('isomorphic-git');
const http = require('isomorphic-git/http/node');

(async () => {
  const url = process.env.GH_REPO_URL || 'https://github.com/nj1i6t6/lohas-learning-companion.git';
  const username = process.env.GH_USERNAME || 'git';
  const token = process.env.GH_TOKEN;
  try {
    const refs = await git.listServerRefs({ http, url, onAuth: () => token ? ({ username, password: token }) : ({}) });
    const heads = refs.filter(r => r.ref && r.ref.startsWith('refs/heads/'));
    const hasMain = heads.some(h => h.ref === 'refs/heads/main');
    console.log('Remote heads:', heads.map(h => h.ref));
    console.log('Has main:', hasMain);
  } catch (e) {
    console.error('Check failed:', e.message || e);
    process.exit(1);
  }
})();
