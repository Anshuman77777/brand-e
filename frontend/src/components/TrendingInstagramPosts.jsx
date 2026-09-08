import { useRef, useState } from 'react'
import { trendingInstagramPosts } from '../data/trendingInstagramPosts'

function getYouTubeEmbedUrl(url, autoplay) {
  const videoId = new URL(url).pathname.split('/').filter(Boolean).pop()
  return `https://www.youtube.com/embed/${videoId}?autoplay=${autoplay ? 1 : 0}&mute=1&controls=0&disablekb=1&fs=0&iv_load_policy=3&modestbranding=1&enablejsapi=1&playsinline=1&loop=1&playlist=${videoId}&rel=0&origin=${encodeURIComponent(window.location.origin)}`
}

function sendYouTubeCommand(player, func) {
  if (!player) return

  player.postMessage(JSON.stringify({ event: 'command', func, args: [] }), 'https://www.youtube.com')
}

function startYouTubeShort(event) {
  const player = event.currentTarget.contentWindow
  if (!player) return

  sendYouTubeCommand(player, 'mute')
  sendYouTubeCommand(player, 'playVideo')
  window.setTimeout(() => {
    sendYouTubeCommand(player, 'mute')
    sendYouTubeCommand(player, 'playVideo')
  }, 900)
}

export function InstagramPostCard({ post, autoplay = false }) {
  const iframeRef = useRef(null)
  const [isPlaying, setIsPlaying] = useState(autoplay)

  function togglePlayback() {
    sendYouTubeCommand(iframeRef.current?.contentWindow, isPlaying ? 'pauseVideo' : 'playVideo')
    setIsPlaying((playing) => !playing)
  }

  return (
    <article className="group w-[min(68vw,260px)] shrink-0 overflow-hidden rounded-2xl bg-slate-950 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-lg sm:w-[260px]">
      <div className="relative aspect-9/16 overflow-hidden">
        <iframe ref={iframeRef} src={getYouTubeEmbedUrl(post.youtubeUrl, autoplay)} onLoad={autoplay ? startYouTubeShort : undefined} title={`${post.username} YouTube Short`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen scrolling="no" className="absolute inset-0 h-full w-full border-0" />
        <button type="button" onClick={togglePlayback} aria-label={isPlaying ? `Pause ${post.username} YouTube Short` : `Play ${post.username} YouTube Short`} className="absolute inset-0 z-10 cursor-pointer bg-transparent" />
      </div>
    </article>
  )
}

export default function TrendingInstagramPosts({ topics, area, posts = trendingInstagramPosts }) {
  const matchingPosts = posts.filter((post) => topics.includes(post.topic) && post.area === area)

  return (
    <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
      <div className="border-b border-slate-100 bg-linear-to-r from-violet-50 via-white to-amber-50 px-6 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Trending in {area}</h2>
          </div>
        </div>
      </div>
      <div className="p-6 sm:p-7">
        <div className="flex gap-5 overflow-x-auto pb-2">
          {matchingPosts.map((post, index) => <InstagramPostCard key={post.id} post={post} autoplay={index === 0} />)}
        </div>
      </div>
    </section>
  )
}