/* Optional real browser signal/decode + lifecycle integration test. No network except loopback. */
'use strict';
const assert = require('node:assert/strict');
const { createServer } = require('node:http');
const { readFile } = require('node:fs/promises');
const { resolve } = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const web = resolve(__dirname, '../web');
const harness = `<!doctype html><meta charset="utf-8"><title>Audio acceptance</title>
<button id="activate" type="button">Activate audio test</button>
<script type="module">
import { createAudio } from '/audio.js';
window.test = { made: 0, contexts: [] };
const Base = window.AudioContext;
window.AudioContext = class extends Base {
  constructor(...a) { super(...a); test.made++; test.contexts.push(this); }
};
window.init = (resolver) => window.mixer = createAudio(resolver);
window.init();
document.querySelector('#activate').onclick = () => {
  mixer.setEnabled(true);
  test.ready = mixer.unlock();
};
</script>`;

async function main() {
  const server = createServer(async (req,res) => {
    const path = (req.url || '').split('?')[0];
    if (path === '/') return res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(harness);
    if (!/^\/(?:audio\.js|assets\/audio\/[a-z0-9]+\.wav)$/.test(path)) return res.writeHead(404).end();
    try {
      const bytes = await readFile(resolve(web,'.'+path));
      res.writeHead(200, {'content-type':path.endsWith('.wav')?'audio/wav':'text/javascript'}).end(bytes);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise((yes,no) => server.listen(0,'127.0.0.1',yes).once('error',no));
  let browser;
  try {
    browser = await chromium.launch({
      executablePath:process.env.CHROMIUM || '/usr/bin/chromium',
      args:['--no-sandbox','--disable-dev-shm-usage'],
      headless:true,
    });
    const base = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage();
    const unexpected = [];
    page.on('pageerror', err => unexpected.push(String(err)));
    await page.goto(base);
    await page.waitForFunction(() => Boolean(window.mixer));
    assert.equal(await page.evaluate(() => mixer.play('impact1')), false);
    assert.equal(await page.evaluate(() => test.made), 0);
    assert.equal(await page.evaluate(() => mixer.stats().contextState), 'uncreated');
    await page.route('**/swing1.wav', route => route.fulfill({status:404,body:''}));
    const start = performance.now();
    await page.click('#activate');
    assert.equal(await page.evaluate(() => test.ready), true);
    const initialActivationMs = Math.round(performance.now()-start);
    assert.equal(await page.evaluate(() => mixer.stats().decoded), 9);
    assert.equal(await page.evaluate(() => mixer.play('swing1')), false);
    const missedBefore = await page.evaluate(() => mixer.stats().starts);
    await page.unroute('**/swing1.wav');
    await page.click('#activate');
    assert.equal(await page.evaluate(() => test.ready), true);
    assert.equal(await page.evaluate(() => mixer.stats().decoded), 10);
    assert.equal(await page.evaluate(() => mixer.stats().starts), missedBefore, 'missed cue must not play after decode');
    const stress = await page.evaluate(() => {
      for(let i=0;i<12;i++) {
        mixer.play('charge'); mixer.play('dash'); mixer.play('swing3');
        mixer.play('impact1'); mixer.play('impact2'); mixer.play('impact3');
      }
      return mixer.stats();
    });
    assert.equal(stress.voicePeak, 4);
    assert.equal(stress.activeVoices, 4);
    assert.equal(await page.evaluate(() => mixer.play('recover')), false, 'low priority must not steal impact');
    await page.waitForFunction(() => mixer.stats().activeVoices===0);
    assert.equal(await page.evaluate(() => mixer.play('impact3')), true);
    await page.evaluate(() => mixer.stopAll());
    assert.equal(await page.evaluate(() => mixer.stats().activeVoices), 0);
    for (let i=0;i<10;i++) {
      await page.evaluate(() => {
        mixer.setEnabled(true);
        mixer.play('dash');
        mixer.setEnabled(false);
      });
      assert.equal(await page.evaluate(() => mixer.stats().activeVoices), 0);
      assert.equal(await page.evaluate(() => mixer.play('dash')), false);
    }
    assert.equal(await page.evaluate(() => test.made), 1);
    await page.evaluate(() => mixer.dispose());
    assert.equal(await page.evaluate(() => test.contexts[0].state), 'closed');
    assert.equal(await page.evaluate(() => mixer.stats().decoded), 0);
    assert.equal(await page.evaluate(() => mixer.unlock()), false);
    assert.equal(await page.evaluate(() => mixer.play('impact1')), false);
    await page.evaluate(() => mixer.dispose());
    assert.equal(await page.evaluate(() => test.made), 1);
    assert.deepEqual(unexpected, []);

    // The portable HTML path supplies a resolver; use real data-URI WAV decode.
    const backstep = await readFile(resolve(web,'assets/audio/backstep.wav'));
    await page.evaluate((uri) => init(() => uri),'data:audio/wav;base64,'+backstep.toString('base64'));
    await page.click('#activate');
    assert.equal(await page.evaluate(() => test.ready), true);
    assert.equal(await page.evaluate(() => mixer.play('backstep')), true);
    await page.evaluate(() => mixer.dispose());
    console.log(JSON.stringify({
      status:'PASS', test:'real loopback Chromium Web Audio; silent before gesture, missing-file recovery, priority, mute, no backlog, 10 cycles, seek cancellation, dispose, data URI',
      browser:browser.version(), sampleRate:await page.evaluate(() => test.contexts[0].sampleRate),
      syntheticFirstNineClipActivationMs:initialActivationMs, decodedPcmBytes:stress.pcmBytes,
      voicePeak:stress.voicePeak, physicalSpeakerOrMobile:'NOT RUN',
    }, null, 2));
  } finally {
    await browser?.close();
    server.close();
  }
}
main().catch(e=>{ console.error(e); process.exitCode=1; });
