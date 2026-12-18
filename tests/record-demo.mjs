import {chromium} from '@playwright/test';
import bundledChromium from '@sparticuz/chromium';
import {mkdir,writeFile} from 'node:fs/promises';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||await bundledChromium.executablePath(),args:bundledChromium.args,headless:true});
const page=await browser.newPage({viewport:{width:1280,height:800}});
const dir=process.env.DEMO_FRAMES||'/tmp/tokentrim-demo';
await mkdir(dir,{recursive:true});
let n=0;
async function hold(ms=1600){
 const frame=await page.screenshot();
 for(let i=0;i<Math.round(ms/125);i++)await writeFile(dir+'/'+String(n++).padStart(5,'0')+'.png',frame);
}
async function scrollTo(y){for(let i=0;i<8;i++){await page.evaluate(v=>window.scrollTo(0,v),y*(i+1)/8);await hold(125);}}
await page.goto(process.env.TEST_BASE||'http://localhost:3000');
await page.getByRole('heading',{name:'Cut your LLM bill. Keep what matters.'}).waitFor();await hold(2500);
await page.getByRole('button',{name:'Describe with AI'}).click();
await page.getByLabel('Workload description').fill('Support bot on a GPT-class model, 40k chats a month; nightly job tagging 200k tickets.');
await page.getByLabel('Workload description').scrollIntoViewIfNeeded();await hold(3000);
await page.getByRole('button',{name:'Extract workloads'}).click();await page.getByRole('alert').waitFor();await hold(2200);
await page.getByRole('button',{name:'Try an example'}).click();await page.getByText('Workload 2',{exact:true}).scrollIntoViewIfNeeded();await hold(2000);
await page.getByRole('button',{name:'Calculate savings'}).scrollIntoViewIfNeeded();await hold(1000);
await page.getByRole('button',{name:'Calculate savings'}).click();
await page.getByRole('heading',{name:'Your savings, in focus.'}).waitFor();await hold(4500);
await scrollTo(900);await hold(3700);
await page.locator('#lead-form').scrollIntoViewIfNeeded();await hold(3200);
await page.getByRole('button',{name:'Share report'}).click();await hold(2200);
await browser.close();console.log('Demo frames:',n);
