import React, { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight, X } from 'lucide-react'
import products from '../furne-assets/products.json'
import './featured.css'

const ids = ['bubble-pedro', 'etcetera-lounge-chair', 'velo-chrome-table-lamp', 'slope-bookend', 'tulip-chair']
const pieces = ids.map(id => {
  const product = products.find(item => item.id === id)
  return { ...product, image: '/featured/' + id + '.jpeg' }
})

function Detail({ piece, close }) {
  const ref = useRef(null)
  useEffect(() => {
    const dialog = ref.current
    dialog.showModal()
    return () => dialog.close()
  }, [])
  return <dialog className="featured-dialog" ref={ref} onCancel={close}
    onClick={event => { if (event.target === ref.current) close() }}
    aria-label={piece.name}>
    <button className="featured-dialog-close" aria-label="Close details" onClick={close}><X /></button>
    <div className="featured-dialog-art"><img src={piece.image} alt={piece.name} /></div>
    <div className="featured-dialog-copy">
      <span className="featured-label">Furne · {piece.category}</span>
      <h3>{piece.name}</h3>
      <p>Inquire for price</p>
      <a href="https://www.instagram.com/furne_kl/" target="_blank" rel="noreferrer">Enquire with Furne <ArrowUpRight /></a>
    </div>
  </dialog>
}

export default function Featured() {
  const section = useRef(null)
  const scroller = useRef(null)
  const [active, setActive] = useState(0)
  const [detail, setDetail] = useState(null)
  const drag = useRef(null)
  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        section.current.classList.add('featured-visible')
        observer.disconnect()
      }
    }, { threshold: .13 })
    observer.observe(section.current)
    return () => observer.disconnect()
  }, [])
  useEffect(() => {
    const list = scroller.current
    const card = list.children[active]
    const left = card.offsetLeft - list.children[0].offsetLeft
    list.scrollTo({ left, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
  }, [active])
  const change = value => setActive(Math.max(0, Math.min(pieces.length - 1, value)))
  function start(event) {
    if (event.target.closest('.featured-details')) return
    drag.current = { x: event.clientX, y: event.clientY }
  }
  function end(event) {
    if (!drag.current) return
    const dx = event.clientX - drag.current.x
    const dy = event.clientY - drag.current.y
    drag.current = null
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) change(active + (dx < 0 ? 1 : -1))
  }
  return <section className="featured-section" id="featured" ref={section} aria-labelledby="featured-heading">
    <div className="featured-top">
      <div className="featured-heading">
        <p className="featured-label">02 / Featured Pieces</p>
        <h2 id="featured-heading">Objects worth<br />living with<span>.</span></h2>
      </div>
      <p className="featured-intro">A curated selection of distinctive pieces,<br />timeless forms and everyday icons.</p>
      <div className="featured-controls">
        <button aria-label="Previous piece" disabled={active === 0} onClick={() => change(active - 1)}><ArrowLeft /></button>
        <button aria-label="Next piece" disabled={active === pieces.length - 1} onClick={() => change(active + 1)}><ArrowRight /></button>
      </div>
    </div>
    <div className="featured-window">
      <div className="featured-track" ref={scroller}
        onPointerDown={start} onPointerUp={end} onPointerCancel={() => { drag.current = null }}>
        {pieces.map((piece, index) =>
          <article className={'featured-card' + (active === index ? ' is-active' : '')}
            key={piece.id} style={{ '--piece-index': index }}>
            <img src={piece.image} alt={piece.name} loading="lazy" decoding="async" draggable="false" />
            <div className="featured-card-info">
              <span className="featured-category">{piece.category}</span>
              <h3>{piece.name}</h3>
              <p>Inquire for price</p>
            </div>
            <button className="featured-details" aria-label={'View details for ' + piece.name}
              onClick={() => setDetail(piece)}><ArrowUpRight /></button>
          </article>)}
      </div>
    </div>
    <div className="featured-progress" role="group" aria-label="Featured pieces">
      {pieces.map((piece, index) =>
        <button key={piece.id} aria-label={'Show ' + piece.name}
          aria-pressed={active === index} onClick={() => change(index)} />)}
    </div>
    {detail && <Detail key={detail.id} piece={detail} close={() => setDetail(null)} />}
  </section>
}
