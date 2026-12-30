import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_MODULE??'playwright');
const browser=await chromium.launch({headless:true,
  ...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{}),
  args:['--no-sandbox','--disable-dev-shm-usage']});
const page=await browser.newPage({viewport:{width:1440,height:940}});
const errors=[],requests=[];
page.on('pageerror',e=>errors.push(String(e)));
page.on('request',r=>requests.push(r.url()));
try{
  await page.goto(new URL('../dist/Combat-Animation-Lab-1.0.html?lab=qa',import.meta.url).href);
  await page.locator('.lab-shell[data-ready=true]').waitFor();
  assert.equal(await page.evaluate(()=>typeof window.lab),'undefined');
  const notice=await page.locator('#third-party-notices').evaluate(n=>n.content.textContent);
  for(const term of ['react 19.1.0','react-dom 19.1.0','scheduler 0.26.0','vite 6.3.5','MIT License']){
    assert.ok(notice.includes(term),term);
  }
  const trigger=page.getByTestId('combo');
  await page.getByTestId('speed').selectOption('2');
  await trigger.click();
  await page.waitForFunction(()=>document.querySelector('#combat-stage').dataset.frame==='135' && document.querySelector('[data-testid=play]').getAttribute('aria-label')==='播放');
  assert.equal(await page.getByTestId('hit-count').innerText(),'3');
  assert.equal(await page.getByTestId('play').getAttribute('aria-label'),'播放');
  assert.deepEqual(errors,[]);
  assert.ok(requests.every(u=>u.startsWith('file:')||u.startsWith('data:')));
  console.log('Production single HTML: actual file:// full combo hits=3, no QA bridge, no external requests, upstream notices embedded.');
}finally{await browser.close();}
