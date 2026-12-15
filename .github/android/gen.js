const {TwaManifest, TwaGenerator, ConsoleLog} = require('@bubblewrap/core');
const fs = require('fs');
(async () => {
  const base = process.argv[2] || 'https://proteinfit.github.io/';
  const wm = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
  const m = TwaManifest.fromWebManifestJson(new URL('manifest.webmanifest', base), wm);
  Object.assign(m, {
    packageId: 'io.github.proteinfit.twa', host: 'proteinfit.github.io',
    name: '헬과장 - 프로틴 보충제 비교', launcherName: '헬과장',
    appVersionCode: Number(process.env.VC || 1), appVersionName: process.env.VN || '1.0.0',
    enableNotifications: true, fallbackType: 'customtabs',
    signingKey: {path: './upload.jks', alias: 'upload'},
  });
  await new TwaGenerator().createTwaProject('out', m, new ConsoleLog('gen'));
  fs.writeFileSync('out/twa-manifest.json', JSON.stringify(m.toJson(), null, 2));
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
