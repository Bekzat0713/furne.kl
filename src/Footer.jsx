import React from 'react'
import { ArrowUp, ArrowUpRight, MapPin } from 'lucide-react'
import { CAROUSELL_URL, CONTACT_URL, INSTAGRAM_URL } from './links'
import { handleAnchorClick, scrollToTarget } from './smoothScroll'
import { WORDMARK_VIEWBOX, WordmarkGlyphs } from './Wordmark'
import './footer.css'

const explore = [
  { label: 'Collections', id: 'collections' },
  { label: 'Featured Pieces', id: 'featured' },
  { label: 'Space Styling', id: 'space-styling' },
  { label: 'Showroom', id: 'showroom' },
]
const connect = [
  { label: 'Instagram', href: INSTAGRAM_URL },
  { label: 'Carousell', href: CAROUSELL_URL },
  { label: 'Get in touch', href: CONTACT_URL },
]

function FooterColumn({ id, title, children }) {
  return <div className="footer-column">
    <h2 id={id} className="footer-title">{title}</h2>
    <ul aria-labelledby={id}>{children}</ul>
  </div>
}

export default function Footer() {
  const backToTop = () => scrollToTarget(null, document.querySelector('header .logo'))
  return <footer className="site-footer" aria-label="Site footer">
    <div className="footer-top">
      <FooterColumn id="footer-explore" title="Explore">
        {explore.map(({ label, id }) => <li key={id}>
          <a href={'#' + id} onClick={handleAnchorClick}>{label}</a>
        </li>)}
      </FooterColumn>
      <FooterColumn id="footer-connect" title="Connect">
        {connect.map(({ label, href }) => <li key={label}>
          <a href={href} target="_blank" rel="noreferrer">
            {label} <ArrowUpRight aria-hidden="true" /><span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </li>)}
      </FooterColumn>
      <div className="footer-brand">
        <p className="footer-tagline">Where style sits<span>.</span></p>
        <p className="footer-blurb">Thoughtfully curated objects for spaces with personality.</p>
        <p className="footer-location"><MapPin aria-hidden="true" /> Kuala Lumpur, Malaysia</p>
      </div>
    </div>
    <svg className="footer-wordmark" viewBox={WORDMARK_VIEWBOX} role="img" aria-label="furne.">
      <WordmarkGlyphs fill="currentColor" />
    </svg>
    <div className="footer-bottom">
      <p>© 2026 Furne</p>
      <button type="button" onClick={backToTop}>Back to top <ArrowUp aria-hidden="true" /></button>
    </div>
  </footer>
}
