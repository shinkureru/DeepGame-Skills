import {createRequire} from 'node:module';
const require=createRequire(import.meta.url);
export async function launch(){
 const {chromium}=require(process.env.PLAYWRIGHT_CORE_PATH??'playwright-core');
 const args=['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--no-sandbox'];
 return chromium.launch({executablePath:process.env.CHROME_BIN||undefined,headless:true,args});
}
export async function waitReady(page){
 await page.locator('.sequence').waitFor({state:'attached'});
 await page.waitForFunction(()=>document.querySelector('.stage canvas.render-canvas')||document.querySelector('.loading.error'),null,{timeout:25000});
 const err=await page.locator('.loading.error').textContent({timeout:800}).catch(()=>null);
 if(err)throw Error(err);
}
