import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'
const server = await preview({preview:{host:'127.0.0.1',port:4183}})
const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const dir = 'screenshots/lighting'
await mkdir(dir,{recursive:true})
const errors = []
try {
  for (const [width,height,reduce] of [[1672,941],[390,844],[768,1024],[375,667,true]]) {
    const page = await browser.newPage({viewport:{width,height},hasTouch:width<800,isMobile:width<800,reducedMotion:reduce?'reduce':'no-preference'})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
    await page.goto(server.resolvedUrls.local[0])
    await page.evaluate(async()=>{await document.fonts.ready; await Promise.all([...document.querySelectorAll('.light-photo')].map(i=>i.decode()))})
    for (const step of reduce?[100]:[0,25,50,75,100,50,0]) {
      await page.evaluate(t=>{
        const el=document.querySelector('#light-experience')
        window.scrollTo(0,el.offsetTop+(el.offsetHeight-innerHeight)*t/100)
      },step)
      const t=Math.max(0,Math.min(1,(step/100-.1)/.72))
      const expected=t*t*(3-2*t)
      await page.waitForFunction(v=>Math.abs(parseFloat(getComputedStyle(document.querySelectorAll('.light-photo')[1]).opacity)-v)<.002,expected,{timeout:7000})
      const metrics=await page.evaluate(()=>{
        const [a,b]=[...document.querySelectorAll('.light-photo')].map(i=>i.getBoundingClientRect())
        return {top:a.top,aligned:JSON.stringify(a)===JSON.stringify(b),width:document.documentElement.scrollWidth,height:document.querySelector('#light-experience').offsetHeight,opacity:getComputedStyle(document.querySelectorAll('.light-photo')[1]).opacity}
      })
      assert(metrics.aligned && Math.abs(metrics.top)<1 && metrics.width===width)
      if(reduce)assert.equal(metrics.height,height)
      console.log(width,step,metrics.opacity)
      const file=dir+'/'+width+'-'+step+'.png'
      await page.screenshot({path:file})
      await sharp(file).resize({width:Math.min(width,900)}).toFile('test-results/light-'+width+'-'+step+'.jpg')
    }
    await page.locator('.light-product a').focus()
    assert(await page.locator('.light-product a').evaluate(a=>a===document.activeElement))
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally { console.log({errors});await browser.close();await server.close() }
