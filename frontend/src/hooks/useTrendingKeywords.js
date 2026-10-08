import { useEffect, useState } from 'react'
import { supabase } from '../services/supabaseClient'

export default function useTrendingKeywords(userId) {
  const [keywords, setKeywords] = useState([])
  const [shortUrls, setShortUrls] = useState([])
  const [searchId, setSearchId] = useState(null)
  const [loadingKeywords, setLoadingKeywords] = useState(false)
  const [keywordError, setKeywordError] = useState('')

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

  return { keywords, shortUrls, searchId, loadingKeywords, keywordError, saveKeywords, deleteKeywords }
}
