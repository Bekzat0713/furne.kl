import React, { useRef } from 'react'
import { ArrowUpRight, MapPin } from 'lucide-react'
import { INSTAGRAM_URL } from './links'
import { useReveal } from './useReveal'
import './showroom.css'

export default function Showroom() {
  const section = useRef(null)
  useReveal(section)
  return <section className="showroom-section" id="showroom" ref={section} aria-labelledby="showroom-heading">
    <div className="showroom-lead">
      <div className="showroom-heading reveal">
        <p className="showroom-label">05 / Showroom</p>
        <h2 id="showroom-heading">Come sit<br />with us<span>.</span></h2>
      </div>
      <figure className="showroom-photo showroom-photo-wide reveal">
        <img src="/images/showroom/showroom-02.webp" width="1600" height="1067" loading="lazy" decoding="async"
          alt="The Furne showroom: an orange lounge chair and black modular sofas beneath an arc lamp, with shelves of lighting and objects" />
      </figure>
    </div>
    <div className="showroom-aside">
      <figure className="showroom-photo showroom-photo-tall reveal">
        <img src="/images/showroom/showroom-01.webp" width="1067" height="1600" loading="lazy" decoding="async"
          alt="A visitor seated on a black sofa in the Furne showroom beside a chrome-framed chair and steel table" />
      </figure>
      <div className="showroom-copy reveal">
        <p>Every piece is better in person. Sit, touch and compare the collection in our Kuala Lumpur showroom.</p>
        <ul className="showroom-details">
          <li><MapPin aria-hidden="true" /> Kuala Lumpur, Malaysia</li>
          <li>Open Tuesday through Sunday</li>
        </ul>
        <a className="showroom-link" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
          Plan your visit <ArrowUpRight aria-hidden="true" /><span className="visually-hidden"> (opens Instagram in a new tab)</span>
        </a>
      </div>
    </div>
  </section>
}
