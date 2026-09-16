import { useEffect, useState } from 'react'
import { generateStory, loadStoryProducts } from '../../services/storyService'
import { publishStoryToInstagram, uploadImage } from '../../services/instagramService'

const DEFAULT_GOAL = 'Drive product awareness'
const DEFAULT_TONE = 'Warm and engaging'

function StorySparkleIcon({ className = 'h-5 w-5' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M12 3l1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3z" />
      <path d="M19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14z" />
    </svg>
  )
}

function StoryRefreshIcon({ className = 'h-4 w-4' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M1 4v6h6" />
      <path d="M23 20v-6h-6" />
      <path d="M20.49 9A9 9 0 005.64 5.64L1 10M23 14l-4.64 4.36A9 9 0 013.51 15" />
    </svg>
  )
}

function StoryLoadingState() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-16">
      <div className="relative">
        <div className="h-14 w-14 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
        <div className="absolute inset-0 flex items-center justify-center text-violet-400">
          <StorySparkleIcon className="h-5 w-5" />
        </div>
      </div>
      <p className="animate-pulse text-sm font-medium text-slate-500">Crafting your Story sequence...</p>
    </div>
  )
}

function StoryError({ message, onDismiss }) {
  if (!message) return null

  return (
    <div className="flex items-start gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
      <div className="mt-0.5 shrink-0 font-bold">!</div>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">Unable to generate Story</p>
        <p className="mt-0.5 text-red-600">{message}</p>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="shrink-0 text-lg leading-none text-red-400 transition-colors hover:text-red-600"
        aria-label="Dismiss error"
      >
        x
      </button>
    </div>
  )
}

function getImagePreview(file) {
  return { file, previewUrl: URL.createObjectURL(file) }
}

async function renderStoryFrame(image, frame, hashtags = []) {
  const source = new Image()
  source.src = image.previewUrl
  await new Promise((resolve, reject) => {
    source.onload = resolve
    source.onerror = () => reject(new Error('Unable to render the Story image.'))
  })

  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1920
  const context = canvas.getContext('2d')
  const scale = Math.max(canvas.width / source.naturalWidth, canvas.height / source.naturalHeight)
  const width = source.naturalWidth * scale
  const height = source.naturalHeight * scale
  context.drawImage(source, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height)
  context.fillStyle = 'rgba(15, 23, 42, 0.38)'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.fillStyle = '#ffffff'
  context.textAlign = 'center'
  context.font = '700 64px sans-serif'
  const position = frame.overlay_position === 'top' ? 260 : frame.overlay_position === 'center' ? 900 : 1500
  context.fillText(frame.headline, canvas.width / 2, position, 900)
  context.font = '400 34px sans-serif'
  const lines = context.measureText(frame.body_text).width > 850 ? [frame.body_text.slice(0, 58), frame.body_text.slice(58)] : [frame.body_text]
  lines.forEach((line, index) => context.fillText(line, canvas.width / 2, position + 90 + index * 48, 900))
  context.font = '700 38px sans-serif'
  context.fillText(frame.cta, canvas.width / 2, position + 230, 900)
  context.font = '400 26px sans-serif'
  context.fillText(hashtags.join(' '), canvas.width / 2, 1820, 900)

  const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/jpeg', 0.92))
  if (!blob) throw new Error('Unable to create the final Story image.')
  return new File([blob], `story-frame-${frame.frame_number}.jpg`, { type: 'image/jpeg' })
}

function StoryFrameCard({
  frame,
  image,
  imageError,
  onUploadImage,
  onRemoveImage,
  onUpdate,
  publishing,
  publishSuccess,
  publishError,
  onPublish,
}) {
  return (
    <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 bg-violet-50/60 px-5 py-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-xs font-bold text-white">
          {frame.frame_number}
        </span>
        <h4 className="font-bold text-slate-900">Frame {frame.frame_number}</h4>
      </div>
      <div className="grid gap-4 p-5 lg:grid-cols-2">
        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">Headline</label>
            <input value={frame.headline} onChange={event => onUpdate('headline', event.target.value)} className="mb-3 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-800" />
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-slate-400">Body Text</label>
            <textarea value={frame.body_text} onChange={event => onUpdate('body_text', event.target.value)} rows={3} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm leading-6 text-slate-700" />
          </div>
          <div className="rounded-xl bg-amber-50 p-3">
            <label className="mb-1 block text-xs font-bold uppercase tracking-wide text-amber-600">CTA</label>
            <input value={frame.cta} onChange={event => onUpdate('cta', event.target.value)} className="w-full rounded-lg border border-amber-200 bg-white px-3 py-2 text-sm font-semibold text-amber-800" />
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 p-3">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-emerald-700">Visual Direction</p>
            <p className="text-sm leading-6 text-emerald-900">{frame.visual_direction}</p>
          </div>
          <div className="rounded-xl bg-slate-50 p-3">
            <p className="mb-1 text-xs font-bold uppercase tracking-wide text-slate-500">Image Prompt</p>
            <p className="text-sm leading-6 text-slate-700">{frame.image_prompt}</p>
            <label className="mt-3 mb-1 block text-xs font-bold uppercase tracking-wide text-slate-500">Text Layout</label>
            <select value={frame.overlay_position || 'bottom'} onChange={event => onUpdate('overlay_position', event.target.value)} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700">
              <option value="top">Top</option>
              <option value="center">Center</option>
              <option value="bottom">Bottom</option>
            </select>
          </div>
          <div className="space-y-2">
            <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700">
              <StorySparkleIcon className="h-4 w-4" />
              {image ? 'Replace Image' : 'Upload Image'}
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                onChange={event => onUploadImage(event.target.files?.[0])}
              />
            </label>
            {imageError && <p className="text-xs font-medium text-red-600">{imageError}</p>}
            {image && (
              <button
                type="button"
                onClick={onRemoveImage}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
              >
                Remove Image
              </button>
            )}
            <button
              type="button"
              onClick={onPublish}
              disabled={!image || publishing}
              className="flex items-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-4 py-2 text-sm font-semibold text-pink-700 transition hover:bg-pink-100 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {publishing ? 'Publishing...' : publishSuccess ? 'Published to Story' : 'Publish to Instagram Story'}
            </button>
            {publishSuccess && <p className="text-xs font-medium text-emerald-600">{publishSuccess.message || 'Story published successfully.'}</p>}
            {publishError && <p className="text-xs font-medium text-red-600">{publishError}</p>}
          </div>
        </div>
        {image && (
          <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 lg:col-span-2 lg:max-w-sm">
            <img src={image.previewUrl} alt={`Uploaded image for frame ${frame.frame_number}`} className="absolute inset-0 h-full w-full object-cover" />
            <div className={`absolute inset-0 flex flex-col items-center px-5 text-center text-white ${frame.overlay_position === 'top' ? 'justify-start pt-12' : frame.overlay_position === 'center' ? 'justify-center' : 'justify-end pb-12'} bg-slate-950/30`}>
              <h5 className="text-xl font-bold drop-shadow-md">{frame.headline}</h5>
              <p className="mt-2 text-sm drop-shadow-md">{frame.body_text}</p>
              <span className="mt-4 rounded-full bg-white/90 px-3 py-1 text-xs font-bold text-slate-900">{frame.cta}</span>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export default function StoryGeneratorTab() {
  const [products, setProducts] = useState([])
  const [selectedProductId, setSelectedProductId] = useState('')
  const [goal, setGoal] = useState(DEFAULT_GOAL)
  const [tone, setTone] = useState(DEFAULT_TONE)
  const [story, setStory] = useState(null)
  const [loadingProducts, setLoadingProducts] = useState(true)
  const [generating, setGenerating] = useState(false)
  const [error, setError] = useState('')
  const [sourceImage, setSourceImage] = useState(null)
  const [sourceError, setSourceError] = useState('')
  const [sourceUploading, setSourceUploading] = useState(false)
  const [uploadedImages, setUploadedImages] = useState({})
  const [imageErrors, setImageErrors] = useState({})
  const [publishing, setPublishing] = useState({})
  const [publishSuccesses, setPublishSuccesses] = useState({})
  const [publishErrors, setPublishErrors] = useState({})

  useEffect(() => {
    let active = true

    async function loadProducts() {
      setLoadingProducts(true)
      const { data, error: loadError } = await loadStoryProducts()
      if (!active) return

      setLoadingProducts(false)
      if (loadError) {
        setError(loadError.message)
        return
      }

      const availableProducts = data?.products || []
      setProducts(availableProducts)
      setSelectedProductId(current => current || availableProducts[0]?.id || '')
    }

    loadProducts()
    return () => { active = false }
  }, [])

  const selectedProduct = products.find(product => product.id === selectedProductId)

  async function handleGenerate() {
    if (!selectedProductId) {
      setError('Select a product before generating a Story.')
      return
    }
    if (!goal.trim() || !tone.trim()) {
      setError('Enter a goal and tone before generating a Story.')
      return
    }
    if (!sourceImage) {
      setError('Upload a product image before generating a Story.')
      return
    }

    setGenerating(true)
    setError('')
    setStory(null)
    Object.values(uploadedImages).forEach(image => URL.revokeObjectURL(image.previewUrl))
    setUploadedImages({})
    setImageErrors({})
    setPublishing({})
    setPublishSuccesses({})
    setPublishErrors({})

    setSourceUploading(true)
    const { data: uploadedSource, error: sourceUploadError } = await uploadImage(sourceImage.file)
    setSourceUploading(false)
    if (sourceUploadError) {
      setGenerating(false)
      setError(sourceUploadError.message)
      return
    }

    const { data, error: generationError } = await generateStory(
      selectedProductId,
      goal.trim(),
      tone.trim(),
      uploadedSource.public_url,
    )

    setGenerating(false)
    if (generationError) {
      setError(generationError.message)
      return
    }
    setStory({
      ...data,
      frames: data.frames.map(frame => ({ ...frame, overlay_position: 'bottom' })),
    })
    setUploadedImages(Object.fromEntries(data.frames.map(frame => [frame.frame_number, getImagePreview(sourceImage.file)])))
  }

  function handleSourceImage(file) {
    if (!file) return
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setSourceError('Please select a JPEG or PNG image.')
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setSourceError('Image must be 8 MB or smaller.')
      return
    }
    if (sourceImage) URL.revokeObjectURL(sourceImage.previewUrl)
    setSourceImage(getImagePreview(file))
    setSourceError('')
  }

  function handleUploadImage(frame, file) {
    if (!file) return
    const frameNumber = frame.frame_number
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      setImageErrors(current => ({ ...current, [frameNumber]: 'Please select a JPEG or PNG image.' }))
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setImageErrors(current => ({ ...current, [frameNumber]: 'Image must be 8 MB or smaller.' }))
      return
    }
    const previousImage = uploadedImages[frameNumber]
    if (previousImage) URL.revokeObjectURL(previousImage.previewUrl)
    setUploadedImages(current => ({
      ...current,
      [frameNumber]: { file, previewUrl: URL.createObjectURL(file) },
    }))
    setImageErrors(current => ({ ...current, [frameNumber]: '' }))
    setPublishSuccesses(current => ({ ...current, [frameNumber]: null }))
    setPublishErrors(current => ({ ...current, [frameNumber]: '' }))

  }

  function handleRemoveImage(frame) {
    const frameNumber = frame.frame_number
    const image = uploadedImages[frameNumber]
    if (image) URL.revokeObjectURL(image.previewUrl)
    setUploadedImages(current => {
      const next = { ...current }
      delete next[frameNumber]
      return next
    })
    setImageErrors(current => ({ ...current, [frameNumber]: '' }))
  }

  function updateFrame(frameNumber, field, value) {
    setStory(current => ({
      ...current,
      frames: current.frames.map(frame => frame.frame_number === frameNumber ? { ...frame, [field]: value } : frame),
    }))
  }

  async function handlePublish(frame) {
    const frameNumber = frame.frame_number
    const image = uploadedImages[frameNumber]
    if (!image) {
      setPublishErrors(current => ({ ...current, [frameNumber]: 'Upload an image before publishing this frame.' }))
      return
    }

    setPublishing(current => ({ ...current, [frameNumber]: true }))
    setPublishErrors(current => ({ ...current, [frameNumber]: '' }))
    setPublishSuccesses(current => ({ ...current, [frameNumber]: null }))

    let finalImage
    try {
      finalImage = await renderStoryFrame(image, frame, story?.trending_hashtags || story?.hashtags || [])
    } catch (renderError) {
      setPublishing(current => ({ ...current, [frameNumber]: false }))
      setPublishErrors(current => ({ ...current, [frameNumber]: renderError.message }))
      return
    }

    const { data, error: publishError } = await publishStoryToInstagram(finalImage)

    setPublishing(current => ({ ...current, [frameNumber]: false }))
    if (publishError) {
      setPublishErrors(current => ({ ...current, [frameNumber]: publishError.message }))
      return
    }
    setPublishSuccesses(current => ({ ...current, [frameNumber]: data }))
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="font-bold text-slate-900">AI Story Generator</h3>
          <p className="mt-0.5 text-sm text-slate-500">
            Turn a catalogue product into a concise Instagram Story sequence.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerate}
          disabled={generating || loadingProducts || !products.length}
          className="flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
        >
          <StorySparkleIcon className="h-4 w-4" />
          {generating ? 'Generating...' : story ? 'Regenerate Story' : 'Generate Story'}
        </button>
      </div>

      <StoryError message={error} onDismiss={() => setError('')} />

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-slate-800">Product Image</p>
            <p className="text-xs text-slate-500">Upload a product image for AI analysis and the initial Story preview.</p>
          </div>
          <label className="flex w-fit cursor-pointer items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700">
            {sourceImage ? 'Replace Source Image' : 'Choose Product Image'}
            <input type="file" accept="image/jpeg,image/png" className="hidden" onChange={event => handleSourceImage(event.target.files?.[0])} />
          </label>
        </div>
        {sourceError && <p className="mt-2 text-xs font-medium text-red-600">{sourceError}</p>}
        {sourceUploading && <p className="mt-2 text-xs font-medium text-slate-500">Uploading product image for analysis...</p>}
        {sourceImage && <img src={sourceImage.previewUrl} alt="Uploaded product" className="mt-4 aspect-[9/16] w-40 rounded-xl object-cover" />}
      </div>

      {loadingProducts && <StoryLoadingState />}

      {!loadingProducts && !products.length && (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-violet-500 shadow-sm">
            <StorySparkleIcon className="h-7 w-7" />
          </div>
          <h4 className="font-semibold text-slate-800">No active products available</h4>
          <p className="mt-1 text-sm text-slate-500">Add an active product to your catalogue before generating a Story.</p>
        </div>
      )}

      {!loadingProducts && products.length > 0 && (
        <>
          <div className="grid gap-4 rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:grid-cols-3">
            <div className="sm:col-span-3">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="story-product">
                Product
              </label>
              <select
                id="story-product"
                value={selectedProductId}
                onChange={event => { setSelectedProductId(event.target.value); setStory(null) }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              >
                {products.map(product => (
                  <option key={product.id} value={product.id}>{product.name}</option>
                ))}
              </select>
              {selectedProduct && (
                <p className="mt-1.5 text-xs text-slate-500">
                  {selectedProduct.category || 'Product'}{selectedProduct.price !== undefined ? ` · ${selectedProduct.currency} ${selectedProduct.price}` : ''}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="story-goal">Story Goal</label>
              <input
                id="story-goal"
                value={goal}
                onChange={event => setGoal(event.target.value)}
                placeholder="e.g. Drive product awareness"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-slate-700" htmlFor="story-tone">Tone</label>
              <input
                id="story-tone"
                value={tone}
                onChange={event => setTone(event.target.value)}
                placeholder="e.g. Warm and engaging"
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
              />
            </div>
          </div>

          {generating && <StoryLoadingState />}

          {!generating && story && (
            <div className="space-y-5">
              <div className="rounded-2xl border border-violet-200 bg-violet-50 p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wide text-violet-600">Generated Story</p>
                    <h4 className="mt-1 text-lg font-bold text-slate-900">{story.story_title}</h4>
                  </div>
                  <span className="rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-violet-700">{story.frames.length} frames</span>
                </div>
                {story.caption && <p className="mt-4 text-sm leading-6 text-slate-700">{story.caption}</p>}
                <label className="mt-4 block text-xs font-bold uppercase tracking-wide text-violet-600">Hashtags</label>
                <input
                  value={(story.trending_hashtags || story.hashtags || []).join(' ')}
                  onChange={event => setStory(current => ({ ...current, trending_hashtags: event.target.value.split(/\s+/).filter(Boolean), hashtags: event.target.value.split(/\s+/).filter(Boolean) }))}
                  className="mt-1 w-full rounded-lg border border-violet-200 bg-white px-3 py-2 text-sm text-blue-600"
                />
                <p className="mt-2 text-xs text-slate-500">Trend research: {story.trend_research_status} · {story.trend_research_source}</p>
              </div>

              <div className="space-y-3">
                {story.frames.map(frame => (
                  <StoryFrameCard
                    key={frame.frame_number}
                    frame={frame}
                    image={uploadedImages[frame.frame_number]}
                    onUpdate={(field, value) => updateFrame(frame.frame_number, field, value)}
                    imageError={imageErrors[frame.frame_number]}
                    onUploadImage={file => handleUploadImage(frame, file)}
                    onRemoveImage={() => handleRemoveImage(frame)}
                    publishing={Boolean(publishing[frame.frame_number])}
                    publishSuccess={publishSuccesses[frame.frame_number]}
                    publishError={publishErrors[frame.frame_number]}
                    onPublish={() => handlePublish(frame)}
                  />
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  <StoryRefreshIcon />
                  Regenerate
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
