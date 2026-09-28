import { useEffect, useRef, useState } from 'react'
import { trendingInstagramPosts } from '../data/trendingInstagramPosts'
import { supabase } from '../services/supabaseClient'
import ChipsInput from './ChipsInput'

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
      <a href={post.youtubeUrl} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
        Visit on YouTube
      </a>
    </article>
  )
}

export default function TrendingInstagramPosts({ topics, area, userId, posts = trendingInstagramPosts }) {
  const [keywords, setKeywords] = useState([])
  const [shortUrls, setShortUrls] = useState([])
  const [searchId, setSearchId] = useState(null)
  const [loadingKeywords, setLoadingKeywords] = useState(false)
  const [keywordError, setKeywordError] = useState('')
  const matchingPosts = posts.filter((post) => topics.includes(post.topic) && post.area === area)
  const youtubePosts = shortUrls.map((url, index) => ({
    ...(matchingPosts[index] || { username: `YouTube Short ${index + 1}` }),
    id: `youtube-search-${index}-${url}`,
    youtubeUrl: url,
  }))

  useEffect(() => {
    let active = true

    async function loadKeywords() {
      if (!userId) {
        setKeywords([])
        setShortUrls([])
        setSearchId(null)
        return
      }

      setLoadingKeywords(true)
      setKeywordError('')
      const { data, error } = await supabase
        .from('youtube_searches')
        .select('id, keywords, short_urls')
        .eq('user_id', userId)
        .maybeSingle()

      if (!active) return
      if (error) {
        setKeywordError(error.message)
      } else {
        setSearchId(data?.id || null)
        setKeywords(data?.keywords || [])
        setShortUrls(Array.isArray(data?.short_urls) ? data.short_urls.filter(Boolean) : [])
      }
      setLoadingKeywords(false)
    }

    loadKeywords()
    return () => { active = false }
  }, [userId])

  async function saveKeywords(nextKeywords) {
    if (!userId) return

    setLoadingKeywords(true)
    setKeywordError('')
    const payload = { user_id: userId, keywords: nextKeywords }
    const response = searchId
      ? await supabase.from('youtube_searches').update({ keywords: nextKeywords }).eq('id', searchId).eq('user_id', userId).select('id, keywords').single()
      : await supabase.from('youtube_searches').insert(payload).select('id, keywords').single()

    if (response.error) {
      setKeywordError(response.error.message)
    } else {
      setSearchId(response.data.id)
      setKeywords(response.data.keywords || [])
    }
    setLoadingKeywords(false)
  }

  function addKeyword(keyword) {
    if (keywords.some((current) => current.toLowerCase() === keyword.toLowerCase())) return
    saveKeywords([...keywords, keyword])
  }

  function removeKeyword(keyword) {
    const nextKeywords = keywords.filter((current) => current !== keyword)
    if (!nextKeywords.length && searchId) {
      deleteKeywords()
      return
    }
    saveKeywords(nextKeywords)
  }

  async function deleteKeywords() {
    setLoadingKeywords(true)
    setKeywordError('')
    const { error } = await supabase
      .from('youtube_searches')
      .delete()
      .eq('id', searchId)
      .eq('user_id', userId)

    if (error) {
      setKeywordError(error.message)
    } else {
      setSearchId(null)
      setKeywords([])
      setShortUrls([])
    }
    setLoadingKeywords(false)
  }

  return (
    <section className="overflow-hidden glass-panel rounded-[28px]">
      <div className="relative border-b border-white/60 bg-gradient-to-r from-violet-50/70 via-white/60 to-amber-50/50 backdrop-blur px-6 py-5 sm:px-7">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.12em] text-violet-600">Discovery</p>
            <h2 className="mt-1 text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">Trending in {area}</h2>
          </div>
          <span className="hidden sm:inline-flex rounded-full bg-white/70 border border-white/60 px-3 py-1 text-xs font-semibold text-slate-600">YouTube Shorts</span>
        </div>
      </div>
      <div className="relative p-6 sm:p-7">
        <div className="mb-6 glass-panel-subtle rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3 className="font-semibold text-slate-900">YouTube search keywords</h3>
              <p className="mt-1 text-sm text-slate-500">Save the topics you want to use for future YouTube searches.</p>
            </div>
            {searchId && keywords.length > 0 && (
              <button type="button" onClick={deleteKeywords} disabled={loadingKeywords} className="text-xs font-semibold text-red-600 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50">Clear all</button>
            )}
          </div>
          <div className="mt-3">
            <ChipsInput chips={keywords} onAdd={addKeyword} onRemove={removeKeyword} disabled={!userId || loadingKeywords} />
          </div>
          {loadingKeywords && <p className="mt-2 text-xs text-slate-500">Saving keywords...</p>}
          {keywordError && <p className="mt-2 text-xs text-red-600">{keywordError}</p>}
        </div>
        {youtubePosts.length > 0 ? (
          <div className="flex gap-5 overflow-x-auto pb-2">
            {youtubePosts.map((post, index) => <InstagramPostCard key={post.id} post={post} autoplay={index === 0} />)}
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-glass/40 bg-white/25 backdrop-blur-md px-5 py-8 text-center text-sm text-slate-500">No YouTube Shorts are available yet.</p>
        )}
      </div>
    </section>
  )
}