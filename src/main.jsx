import React, { Component, Suspense, lazy, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowUpRight, Menu, MoveRight, RotateCcw, Search, ShoppingBag, UserRound, X } from 'lucide-react'
import { gsap } from 'gsap'
import { Wordmark } from './Wordmark'
import './style.css'
import Collections from './Collections'
import Featured from './Featured'
import LampSwitchFeature from './LampSwitchFeature'
import SpaceStylingExperience from './SpaceStylingExperience'
import Showroom from './Showroom'
import InstagramSection from './InstagramSection'
import Footer from './Footer'
import { INSTAGRAM_URL as instagram } from './links'

const Viewer = lazy(() => import('./Viewer'))
const product = { name: 'Barcelona Chair', price: 'RM 1,599' }
const sections = ['Shop', 'Collections', 'Space Styling', 'About']
const views = ['Three-quarter', 'Front', 'Side']

class ViewerBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFail() }
  render() { return this.state.failed ? null : this.props.children }
}

function Header({ open, reset }) {
  return <header>
    <button className="logo" onClick={reset} aria-label="Furne home">furne<span className="period">.</span></button>
    <nav aria-label="Main">{sections.map(label =>
      <button key={label} onClick={() => open(label)}>{label}</button>)}</nav>
    <div className="icons">
      <button aria-label="Search" onClick={() => open('Search')}><Search /></button>
      <button disabled aria-label="Account unavailable in demo"><UserRound /></button>
      <button disabled aria-label="Shopping bag unavailable in demo" className="bag"><ShoppingBag /></button>
      <button className="hamburger" aria-label="Menu" onClick={() => open('Menu')}><Menu /></button>
    </div>
  </header>
}

function Panel({ page, open, close, focusModel, failed }) {
  const dialog = useRef(null)
  const [query, setQuery] = useState('')
  useEffect(() => {
    const d = dialog.current
    d.showModal()
    d.querySelector('input')?.focus()
    return () => d.close()
  }, [])
  const match = product.name.toLowerCase().includes(query.trim().toLowerCase())
  return <dialog ref={dialog} onCancel={close} aria-labelledby="panel-title"
    onClick={e => { if (e.target === dialog.current) close() }}>
    <div className="panel">
      <button className="close" aria-label="Close" onClick={close}><X /></button>
      <span className="eyebrow">furne. · Kuala Lumpur</span>
      <h2 id="panel-title">{page}</h2>
      {page === 'Menu' && sections.map(label => <button key={label} className="row" onClick={() => open(label)}>{label}<MoveRight /></button>)}
      {page === 'Search' && <input type="search" aria-label="Search furniture" placeholder="Search furniture" value={query} onChange={e => setQuery(e.target.value)} />}
      {['Shop', 'Collections', 'Search'].includes(page) && (match ?
        <button className="row" onClick={() => open(product.name)}>{product.name}<span>{product.price}</span><MoveRight /></button>
        : <p>No pieces found.</p>)}
      {page === product.name && <>
        <p>{product.price} · Black leather and aluminium</p>
        {!failed && <button className="row" onClick={focusModel}>Explore in 360° <RotateCcw /></button>}
        <p className="credits">3D model <a href="https://sketchfab.com/3d-models/barcelona-chair-9f49ff762420442eadca08f143a0fb50">Barcelona Chair</a> by DavideFon, <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Geometry and textures optimized for the web. Materials and lighting adjusted.</p>
      </>}
      {page === 'About' && <p>Where style sits. Discover curated furniture and space styling in Kuala Lumpur. Our showroom is open Tuesday through Sunday.</p>}
      {page === 'Space Styling' && <p>Planning a room? Share a photo, your measurements and the pieces you love with Furne on Instagram.</p>}
      {['About', 'Space Styling', product.name].includes(page) &&
        <a className="row" href={instagram} target="_blank" rel="noreferrer">@furne_kl <ArrowUpRight /></a>}
    </div>
  </dialog>
}

function App() {
  const [page, open] = useState(null)
  const [status, setStatus] = useState('loading')
  const [selection, select] = useState({ index: 0, initial: true })
  const stage = useRef(null)
  const choose = index => select({ index })
  const close = () => open(null)
  const failed = status === 'fallback'
  const focusModel = () => {
    close()
    choose(0)
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }))
  }
  useLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.timeline({ defaults: { duration: .75, ease: 'power3.out' } })
        .from('header', { opacity: 0, y: -9 })
        .from('.wordmark', { clipPath: 'inset(100% 0 0 0)', duration: 1, ease: 'power4.inOut' }, .05)
        .from('.copy > :not(.actions), .product, .rail, .bottom', { opacity: 0, y: 15, stagger: .08 }, .45)
        .from('.actions button', { opacity: 0, y: 12, stagger: .08 }, .95)
    })
    return () => mm.revert()
  }, [])
  return <><main>
    <div className="studio" />
    <Header open={open} reset={() => choose(0)} />
    <Wordmark />
    <div className="copy">
      <div className="eyebrow">Curated furniture <span>·</span> Kuala Lumpur</div>
      <h1>Objects<br />with character<span className="period">.</span></h1>
      <p>A curated selection of iconic furniture<br className="desktop-break" /> for modern living spaces.</p>
      <div className="actions">
        <button className="primary" onClick={() => open('Collections')}>Explore Collection <ArrowUpRight /></button>
        <button onClick={() => open('Space Styling')}>Space Styling</button>
      </div>
    </div>
    <div className="stage" ref={stage} data-status={status} tabIndex={failed ? -1 : 0}
      role={failed ? 'img' : 'group'} aria-label={failed ? product.name : 'Barcelona Chair in 3D. Drag or use the arrow keys to rotate. Home resets the view.'}>
      {status === 'loading' && <span className="loading" role="status">Loading 3D</span>}
      {failed ? <img className="fallback" src="/chair.webp" alt="" /> :
        <ViewerBoundary onFail={() => setStatus('fallback')}>
          <Suspense fallback={null}>
            <Viewer stage={stage} selection={selection} onStatus={setStatus} paused={Boolean(page)} />
          </Suspense>
        </ViewerBoundary>}
    </div>
    <button className="product" onClick={() => open(product.name)}>
      {product.name}<span>{product.price}<MoveRight /></span>
    </button>
    {!failed && <button className="rail" aria-label="Next chair view" onClick={() => choose((selection.index + 1) % views.length)}>
      0{selection.index + 1}<span style={{ '--step': selection.index }} />03
    </button>}
    {!failed && <div className="bottom">
      <div className="views" role="group" aria-label="Chair views">
        {views.map((name, i) => <button key={name} aria-label={name + ' view'} aria-pressed={selection.index === i} onClick={() => choose(i)} />)}
      </div>
      <button className="hint" onClick={focusModel} title="Reset view">
        Drag to explore 360° <RotateCcw />
      </button>
    </div>}
    {page && <Panel key={page} page={page} open={open} close={close} focusModel={focusModel} failed={failed} />}
  </main><Collections /><Featured /><LampSwitchFeature />
    <SpaceStylingExperience enquiryHref={instagram} />
    <Showroom />
    <InstagramSection />
    <Footer />
  </>
}
createRoot(document.getElementById('root')).render(<App />)
