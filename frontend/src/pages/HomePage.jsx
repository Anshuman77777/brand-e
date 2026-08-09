import { useEffect, useMemo, useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { createDocument, deleteDocument, getUserDocuments } from '../services/knowledgeService'

export default function HomePage() {
  const { session } = useAuth()
  const userId = session?.user?.id
  const [documents, setDocuments] = useState([])
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const loadDocuments = async () => {
    if (!userId) return
    setLoading(true)
    setError('')
    const { data, error: fetchError } = await getUserDocuments(userId)
    if (fetchError) {
      setError(fetchError.message)
    } else {
      setDocuments(data || [])
    }
    setLoading(false)
  }

  useEffect(() => {
    loadDocuments()
  }, [userId])

  const handleCreate = async (event) => {
    event.preventDefault()
    if (!userId) return
    setLoading(true)
    setError('')

    const { data, error: createError } = await createDocument({
      title,
      content,
      user_id: userId,
      metadata: {},
    })

    if (createError) {
      setError(createError.message)
      setLoading(false)
      return
    }

    setDocuments((current) => [data, ...current])
    setTitle('')
    setContent('')
    setLoading(false)
  }

  const handleDelete = async (documentId) => {
    if (!userId) return
    setLoading(true)
    setError('')

    const { error: deleteError } = await deleteDocument(documentId, userId)
    if (deleteError) {
      setError(deleteError.message)
      setLoading(false)
      return
    }

    setDocuments((current) => current.filter((doc) => doc.id !== documentId))
    setLoading(false)
  }

  const sortedDocuments = useMemo(
    () => [...documents].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)),
    [documents]
  )

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title">Home</h2>
          <p>Welcome back, {session?.user?.email || 'friend'}.</p>
          <p className="text-sm opacity-70">This is your protected dashboard area.</p>
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h3 className="card-title">Create Document</h3>
          <form onSubmit={handleCreate} className="space-y-3">
            <input
              className="input input-bordered w-full"
              placeholder="Title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
            <textarea
              className="textarea textarea-bordered w-full"
              placeholder="Content"
              rows={4}
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />
            <button type="submit" className="btn btn-primary" disabled={loading || !title || !content}>
              {loading ? 'Saving...' : 'Save Document'}
            </button>
          </form>
          {error && <p className="text-error mt-2">{error}</p>}
        </div>
      </div>

      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h3 className="card-title">Your Documents</h3>
          {loading && <p>Loading...</p>}
          {!loading && sortedDocuments.length === 0 && <p>No documents yet.</p>}
          <div className="space-y-3">
            {sortedDocuments.map((doc) => (
              <div key={doc.id} className="border rounded-lg p-4">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h4 className="font-semibold">{doc.title}</h4>
                    <p className="text-sm opacity-70">{new Date(doc.created_at).toLocaleString()}</p>
                  </div>
                  <button type="button" className="btn btn-sm btn-error" onClick={() => handleDelete(doc.id)}>
                    Delete
                  </button>
                </div>
                <p className="mt-3 whitespace-pre-line">{doc.content}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
