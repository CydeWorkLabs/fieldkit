'use strict';
// Runs in a fresh, isolated test profile. No connection to the user's browser.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const evidence=process.env.FIELDKIT_EVIDENCE;
const url=pathToFileURL(path.resolve(__dirname,'../index.html')).href;
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.FIELDKIT_BROWSER?{channel:process.env.FIELDKIT_BROWSER}:{}),args:['--disable-gpu','--disable-background-networking']});
  try{
    const page=await browser.newPage({viewport:{width:1280,height:850},reducedMotion:'reduce'});
    page.setDefaultTimeout(15000);
    const errors=[],network=[];
    page.on('pageerror',e=>errors.push(e.message));
    page.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url());});
    await page.route(/^https?:/,route=>route.abort());
    await page.goto(url);
    await page.evaluate(()=>document.fonts.ready);
    const item=s=>page.locator(s),fit=async()=>assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    const snap=async name=>{if(evidence){fs.mkdirSync(evidence,{recursive:true});await page.screenshot({path:path.join(evidence,name+'.png')});}};
    await fit(); await snap('wide');
    assert.equal(await item('#list button').count(),20);
    for(let i=0;i<20;i++){
      await item('#list button').nth(i).click();
      assert.ok(await item('#results').isVisible(),await item('#name').textContent());
      assert.ok(await item('#table tbody tr').count());
      assert.ok(!(await item('#error').isVisible()));
    }
    await item('#filter').fill('no-match!');
    assert.equal(await item('#list button').count(),0);
    await item('#clear').click();
    await item('[data-cat="Developers"]').click();
    assert.equal(await item('#list button').count(),10);
    await item('#filter').fill('patch evidence');
    await item('#list button').first().press('Enter');
    assert.match(await item('#headline').textContent(),/2 criteria/);
    await item('#source').fill('bad,input\n1');
    assert.equal(await item('#results').isVisible(),false);
    await item('#go').click();
    assert.ok(await item('#error').isVisible());
    page.on('dialog',d=>d.accept());
    await item('#sample').click();
    assert.ok(await item('#results').isVisible());
    await item('#clear').click();
    await item('#list button').first().click();
    const sample=await item('#source').inputValue();
    await item('#file').setInputFiles({name:'example.csv',mimeType:'text/csv',buffer:Buffer.from(sample.replace('Bluebird','<img onerror=bad>').replace('Cedar','=A1'))});
    await page.waitForFunction(()=>document.getElementById('source').value.includes('=A1'));
    await item('#date').fill('2026-12-29');
    await item('#go').click();
    assert.equal(await item('table img').count(),0);
    assert.match(await item('table').textContent(),/<img onerror/);
    const download=page.waitForEvent('download');
    await item('#download').click();
    assert.match(fs.readFileSync(await (await download).path(),'utf8'),/'=A1/);
    for(const width of [390,320]){
      await page.setViewportSize({width,height:844});
      await item('#mobile').selectOption('evidence');
      await item('#mobile').selectOption('cash');
      await fit();await page.evaluate(()=>scrollTo(0,0));await snap('phone-'+width);
      await item('#mobile').selectOption('invoices');
      assert.match(await item('#source').inputValue(),/=A1/);
    }
    await item('#reset').click();
    await item('#sample').click();
    await item('#brief').click();
    assert.match(await item('#headline').textContent(),/700/);
    assert.match(await item('#solo').getAttribute('href'),/fieldkit-invoices[.]zip$/);
    await page.goto(url+'#evidence');
    await page.waitForFunction(()=>document.getElementById('name').textContent==='Patch evidence');
    assert.match(await item('#single').getAttribute('href'),/fieldkit[/]evidence[/]$/);
    await fit();
    assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
    console.log(browser.version(),'20 demos • empty search • keyboard • bad input and retry • local import • safe CSV • draft restore • 1280/390/320 • deep links • 0 web requests');
  }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
