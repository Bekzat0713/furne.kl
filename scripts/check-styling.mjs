import assert from 'node:assert/strict'
import { mkdir } from 'node:fs/promises'
import { preview } from 'vite'
import { chromium, webkit } from 'playwright'
import sharp from 'sharp'

const safari = process.argv.includes('--webkit')
const dir = 'screenshots/styling'
await mkdir(dir, {recursive:true})
await mkdir('test-results', {recursive:true})
const server = await preview({preview:{host:'127.0.0.1',port:safari?4185:4184}})
const browser = safari ? await webkit.launch() : await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']})
const errors = []
const sizes = safari ? [[390,844],[844,390]] :
  [[1440,900],[390,844],[320,568],[844,390],[768,1024],[375,667,'reduced'],[1280,720,'failed']]
try {
  for (const [width,height,mode] of sizes) {
    const page = await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900,
      reducedMotion:mode==='reduced'?'reduce':'no-preference'})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if(m.type()==='error' && mode!=='failed') errors.push(m.text()) })
    let requested = false
    page.on('request',r=>{if(r.url().endsWith('.mp4'))requested=true})
    if(mode==='failed') await page.route('**/*.mp4',r=>r.abort())
    await page.goto(server.resolvedUrls.local[0])
    const section = page.locator('#space-styling')
    await section.waitFor({state:'attached'})
    await page.evaluate(async()=>{await document.fonts.ready; await document.querySelector('img.styling-media').decode()})
    assert(!requested,'Video fetched during initial load')
    const top = await section.evaluate(el=>el.offsetTop)
    await page.evaluate(y=>scrollTo(0,y-350-innerHeight),top)
    if (!mode) {
      await page.waitForFunction(()=>document.querySelector('video.styling-media')?.readyState>=2 || document.querySelector('.styling-static'))
      console.log(width,await section.evaluate(el=>el.querySelector('video')?.duration || 'static fallback'))
    }
    if(mode || safari) await page.waitForTimeout(350)
    const still = await section.evaluate(el=>el.classList.contains('styling-static'))
    assert.equal(still,!!mode || (safari && still))
    if(mode==='reduced') assert(!requested)
    const length = await section.evaluate(el=>el.offsetHeight-innerHeight)
    assert(Math.abs(length - (still ? 0 : height * (width<=768 || height>=width ? 1.8 : 3)))<1)
    const steps = still ? [100] : [0,25,40,55,75,100,75,55,40,25,0]
    for(const [index,step] of steps.entries()){
      await page.evaluate(y=>scrollTo(0,y),top+step/100*length)
      if(!still) await page.waitForFunction(p=>{
        const v=document.querySelector('video.styling-media')
        return v && !v.seeking && v.readyState>=2 && Math.abs(v.currentTime-Math.round(191*p)/24)<.01 &&
          Math.abs(document.querySelector('.styling-progress > div').getBoundingClientRect().width/document.querySelector('.styling-progress').offsetWidth-p)<.012
      },step/100,{timeout:8500})
      await page.waitForTimeout(110)
      const state=await section.evaluate(el=>{
        const video=el.querySelector('video')
        const link=el.querySelector('a')
        const active=el.querySelector('.styling-chapter[aria-hidden="false"]')
        const r=active.getBoundingClientRect()
        const sample=document.createElement('canvas').getContext('2d')
        sample.drawImage(video || el.querySelector('img'),0,0,8,8)
        const pixels=sample.getImageData(0,0,8,8).data
        return {top:el.querySelector('.styling-stage').getBoundingClientRect().top,
          time:video?.currentTime, playing:video && (!video.paused || !video.muted || video.loop),
          visible:[...el.querySelectorAll('.styling-chapter')].filter(c=>+getComputedStyle(c).opacity>.01 &&
            (c.querySelector('p') || +getComputedStyle(c.querySelector('h2 > span')).opacity>.01)).length,
          overflow:document.documentElement.scrollWidth>innerWidth || r.bottom>innerHeight || r.top<0,
          href:link.href, canFocus:link.tabIndex===0 && !link.closest('[inert]'),
          lit:pixels.some((v,i)=>i%4!==3 && v>80),heading:active.querySelector('h2').textContent}
      })
      assert(!state.playing && state.lit && !state.overflow && Math.abs(state.top)<1 && state.visible===1,JSON.stringify(state))
      assert.equal(state.canFocus,step>=75)
      assert.equal(state.href,'https://www.instagram.com/furne_kl/')
      assert.equal(state.heading,step<30?'More thanfurniture.':step<65?'Form.Texture.Character.':'A space thatfeels like you.')
      if(step===100) {
        await section.locator('a').focus()
        assert(await section.locator('a').evaluate(el=>document.activeElement===el))
        await section.locator('a').blur()
      }
      if(index<=5 && (width===1440 || width===390 || step===100 || mode)){
        const name=(safari?'webkit-':'')+width+'-'+step
        const path=dir+'/'+name+'.png'
        await page.screenshot({path})
        await sharp(path).resize({width:Math.min(width,780)}).toFile('test-results/styling-'+name+'.jpg')
      }
    }
    console.log('OK',width,height,mode || 'scroll',steps.join(','))
    await page.close()
  }
  assert.deepEqual(errors,[])
} finally { console.log({errors});await browser.close();await server.close() }
