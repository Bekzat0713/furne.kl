import React, { useRef } from 'react'
import { ArrowUpRight, GalleryVerticalEnd, Play, SquarePlay } from 'lucide-react'
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from './links'
import { instagramPosts } from './instagramPosts'
import { useInViewVideo } from './useInViewVideo'
import { useReveal } from './useReveal'
import './instagram.css'

const NEW_TAB = ' (opens Instagram in a new tab)'

function InstagramCard({ post, index }) {
  const isReel = post.type === 'reel'
  const label = (isReel ? 'Watch reel ' : 'View post ') + (index + 1) + ' by ' + INSTAGRAM_HANDLE + NEW_TAB
  const TypeIcon = isReel ? SquarePlay : GalleryVerticalEnd
  const video = useRef(null)
  const preview = useInViewVideo(video, isReel ? post.video : null)
  return <li className="ig-item reveal" style={{ '--ig-index': index }}>
    <a className="ig-card" href={post.url} target="_blank" rel="noreferrer" aria-label={label}
      data-playing={preview.playing}>
      <img className="ig-media" src={post.cover} alt="" loading="lazy" decoding="async" draggable={false} />
      {preview.enabled && <video ref={video} className="ig-media ig-video" poster={post.cover}
        muted loop playsInline preload="none" disablePictureInPicture disableRemotePlayback
        aria-hidden="true" tabIndex={-1} />}
      <TypeIcon className="ig-type" aria-hidden="true" />
      <span className="ig-meta" aria-hidden="true">
        {isReel ? <Play className="ig-play" /> : null}
        {isReel ? 'Reel' : 'Post'}
      </span>
    </a>
  </li>
}

export default function InstagramSection() {
  const section = useRef(null)
  useReveal(section)
  return <section className="ig-section" id="instagram" ref={section} aria-labelledby="ig-heading">
    <div className="ig-top">
      <div className="ig-intro reveal">
        <p className="ig-label">06 / Follow Furne</p>
        <h2 id="ig-heading">A little more<br />Furne<span>.</span></h2>
        <p className="ig-description">Objects, spaces and everyday inspiration.</p>
      </div>
      <a className="ig-handle reveal" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
        {INSTAGRAM_HANDLE} <ArrowUpRight aria-hidden="true" /><span className="visually-hidden">{NEW_TAB}</span>
      </a>
    </div>
    <ul className="ig-grid">
      {instagramPosts.map((post, index) => <InstagramCard key={post.id} post={post} index={index} />)}
    </ul>
    <div className="ig-cta reveal">
      <a className="ig-follow" href={INSTAGRAM_URL} target="_blank" rel="noreferrer">
        Follow us on Instagram <ArrowUpRight aria-hidden="true" /><span className="visually-hidden">{NEW_TAB}</span>
      </a>
    </div>
  </section>
}
