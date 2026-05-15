import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest, getErrorMessage, getBackendOrigin } from '../services/api'

const initialPostForm = {
  text: '',
  image: null,
}

export default function PostsPage({ token, currentUser, onLogout }) {
  const [postForm, setPostForm] = useState(initialPostForm)
  const [editingPostId, setEditingPostId] = useState(null)
  const [editingData, setEditingData] = useState({ text: '', image: null })
  const [posts, setPosts] = useState([])
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const backendOrigin = useMemo(() => getBackendOrigin(), [])

  const fetchPosts = useCallback(() => {
    return apiRequest('/posts', 'GET', null, token)
  }, [token])

  const refreshPosts = useCallback(async () => {
    const postList = await fetchPosts()
    setPosts(postList)
  }, [fetchPosts])

  useEffect(() => {
    const loadPosts = async () => {
      try {
        const postList = await fetchPosts()
        setPosts(postList)
      } catch (requestError) {
        setError(getErrorMessage(requestError))
      }
    }

    loadPosts()
  }, [fetchPosts])

  const handleCreatePost = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const formData = new FormData()
      formData.append('text', postForm.text)
      formData.append('image', postForm.image)

      await apiRequest('/posts', 'POST', formData, token, true)
      setPostForm(initialPostForm)
      await refreshPosts()
      setSuccessMessage('Post created.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const startEditing = (post) => {
    setEditingPostId(post.id)
    setEditingData({ text: post.text, image: null })
    setError('')
    setSuccessMessage('')
  }

  const cancelEditing = () => {
    setEditingPostId(null)
    setEditingData({ text: '', image: null })
  }

  const handleUpdatePost = async (event, postId) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const formData = new FormData()
      formData.append('text', editingData.text)
      if (editingData.image) {
        formData.append('image', editingData.image)
      }
      formData.append('_method', 'PUT')

      await apiRequest(`/posts/${postId}`, 'POST', formData, token, true)
      await refreshPosts()
      cancelEditing()
      setSuccessMessage('Post updated.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const handleDeletePost = async (postId) => {
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      await apiRequest(`/posts/${postId}`, 'DELETE', null, token)
      await refreshPosts()
      setSuccessMessage('Post deleted.')
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  const resolveImageUrl = (imageUrl) => {
    if (!imageUrl) {
      return ''
    }

    if (imageUrl.startsWith('http://') || imageUrl.startsWith('https://')) {
      return imageUrl
    }

    return `${backendOrigin}${imageUrl}`
  }

  return (
    <main className="app-shell">
      <header className="hero-block">
        <h1>Blog Website</h1>
      </header>

      {error ? <p className="notice error">{error}</p> : null}
      {successMessage ? <p className="notice success">{successMessage}</p> : null}

      <section className="card session-card">
        <div>
          <p className="label">Signed in as</p>
          <h2>{currentUser?.name}</h2>
          <p>{currentUser?.email}</p>
        </div>
        <button type="button" className="outline" onClick={onLogout}>
          Logout
        </button>
      </section>

      <section className="card">
        <h3>Create Post</h3>
        <form className="form-grid" onSubmit={handleCreatePost}>
          <textarea
            placeholder="Write your post text"
            value={postForm.text}
            onChange={(event) => setPostForm({ ...postForm, text: event.target.value })}
            required
          />
          <input
            type="file"
            accept="image/*"
            onChange={(event) =>
              setPostForm({ ...postForm, image: event.target.files?.[0] || null })
            }
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Create post'}
          </button>
        </form>
      </section>

      <section className="card">
        <h3>Your Posts</h3>
        {posts.length === 0 ? (
          <p className="empty">No posts yet.</p>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <article key={post.id} className="post-item">
                {editingPostId === post.id ? (
                  <form
                    className="form-grid"
                    onSubmit={(event) => handleUpdatePost(event, post.id)}
                  >
                    <textarea
                      value={editingData.text}
                      onChange={(event) =>
                        setEditingData({ ...editingData, text: event.target.value })
                      }
                      required
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(event) =>
                        setEditingData({
                          ...editingData,
                          image: event.target.files?.[0] || null,
                        })
                      }
                    />
                    <div className="button-row">
                      <button type="submit" disabled={loading}>
                        Save
                      </button>
                      <button
                        type="button"
                        className="outline"
                        onClick={cancelEditing}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                ) : (
                  <>
                    <p className="post-text">{post.text}</p>
                    <img
                      className="post-image"
                      src={resolveImageUrl(post.image_url)}
                      alt="Post visual"
                    />
                    <div className="button-row">
                      <button type="button" onClick={() => startEditing(post)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  )
}
