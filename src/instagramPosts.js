// The four publications shown in "06 / Follow Furne", in display order.
// Media are the publications' own covers and reels from Instagram's public
// embed, stored locally (originals in originals/instagram/). Reels are
// re-encoded without audio for silent previews; covers are WebP.
// Cards 02 and 04 are photo carousels: the cover is their first image.
// Do not add view counts, likes or captions unless taken from the post itself.
export const instagramPosts = [
  {
    id: 'DgCOuXIzqz4', type: 'reel', url: 'https://www.instagram.com/reel/DgCOuXIzqz4/',
    cover: '/images/instagram/reel-01-cover.webp', video: '/videos/instagram/reel-01.mp4',
  },
  {
    id: 'DfCFML0GZ2d', type: 'post', url: 'https://www.instagram.com/p/DfCFML0GZ2d/',
    cover: '/images/instagram/post-02.webp',
  },
  {
    id: 'DevoV7ezNxI', type: 'reel', url: 'https://www.instagram.com/reel/DevoV7ezNxI/',
    cover: '/images/instagram/reel-03-cover.webp', video: '/videos/instagram/reel-03.mp4',
  },
  {
    id: 'De6LeNgGegJ', type: 'post', url: 'https://www.instagram.com/p/De6LeNgGegJ/',
    cover: '/images/instagram/post-04.webp',
  },
]
