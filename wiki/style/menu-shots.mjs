import { createRequire } from 'node:module'; const q=createRequire(import.meta.url);
const puppeteer=(await import('file:///'+q.resolve('puppeteer-core').replaceAll('\\','/'))).default;
const [tag,...names]=process.argv.slice(2);const R=process.cwd().replaceAll('\\','/')+'/';
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true,args:['--allow-file-access-from-files']});
const p=await b.newPage();p.on('pageerror',e=>console.log('ERR',e.message));p.on('requestfailed',r=>console.log('404',r.url()));
await p.setViewport({width:1366,height:768,deviceScaleFactor:1.5});
for(const n of names){await p.goto('about:blank');await p.goto('file:///'+R+'wiki/style/menu-mock.html#'+n);await p.evaluate(()=>document.fonts.ready);await new Promise(r=>setTimeout(r,500));await p.screenshot({path:R+`shots/menu/${n}-${tag}.png`});}
await b.close();
