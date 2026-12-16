import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, X } from 'lucide-react'
import collectionData from '../furne-assets/collections.json'
import products from '../furne-assets/products.json'
import './collections.css'

const titles = {
  sofas: 'Sofas',
  chairs: 'Chairs',
  tables: 'Tables',
  lighting: 'Lighting',
  homeware: 'Homeware',
}
const categories = collectionData.map(({ category, image }) => ({
  category,
  title: titles[category],
  image: '/collections/' + category + '.webp',
  count: products.filter(item => item.category === category).length,
}))

function CollectionDetail({ item, close }) {
  const dialog = useRef(null)
  useEffect(() => {
    const element = dialog.current
    element.showModal()
    return () => element.close()
  }, [])
  return <dialog className="collection-dialog" ref={dialog} onCancel={close}
    onClick={event => { if (event.target === dialog.current) close() }}
    aria-label={item.title + ' collection'}>
    <button className="collection-close" onClick={close} aria-label="Close collection"><X /></button>
    <div className="collection-detail-image"><img src={item.image} alt={item.title + ' at the Furne showroom'} /></div>
    <div className="collection-detail-copy">
      <span className="collection-kicker">Furne collection · Kuala Lumpur</span>
      <h3>{item.title}</h3>
      <p>Explore {item.count} pieces in the Furne catalogue.</p>
      <a href="https://www.instagram.com/furne_kl/" target="_blank" rel="noreferrer">
        Enquire with Furne <ArrowUpRight aria-hidden="true" />
      </a>
    </div>
  </dialog>
}

export default function Collections() {
  const section = useRef(null)
  const [selected, setSelected] = useState(null)
  useEffect(() => {
    const node = section.current
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      }
    }, { rootMargin: '0px 0px -6% 0px', threshold: .08 })
    node.querySelectorAll('.collection-reveal').forEach(element => observer.observe(element))
    return () => observer.disconnect()
  }, [])
  return <section className="collections-section" id="collections" ref={section} aria-labelledby="collections-heading">
    <div className="collections-top collection-reveal">
      <div className="collections-intro">
        <p className="collection-kicker"><span>01 /</span> The collections</p>
        <h2 id="collections-heading">Find your kind<br />of style<span>.</span></h2>
        <p className="collections-description">Thoughtfully curated pieces for spaces<br className="collections-desktop-break" /> with personality.</p>
      </div>
      <button className="collections-explore" onClick={() => section.current.querySelector('.collection-card')?.focus()}>
        Explore all <ArrowUpRight aria-hidden="true" />
      </button>
    </div>
    <div className="collections-grid">
      {categories.map((item, index) => <button className={'collection-card collection-' + item.category + ' collection-reveal'}
        key={item.category} onClick={() => setSelected(item)}
        aria-label={'Explore ' + item.title + ' collection'}
        style={{ '--card-index': index }}>
        <span className="collection-card-art"><img src={item.image} alt="" loading="lazy" decoding="async" /></span>
        <span className="collection-card-caption"><span>{item.title}</span><ArrowUpRight aria-hidden="true" /></span>
      </button>)}
    </div>
    {selected && <CollectionDetail key={selected.category} item={selected} close={() => setSelected(null)} />}
  </section>
}
