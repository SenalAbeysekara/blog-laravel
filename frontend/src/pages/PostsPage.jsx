import { useCallback, useEffect, useMemo, useState } from 'react'
import { apiRequest, getErrorMessage, getBackendOrigin } from '../services/api'

export default function PostsPage({ token, currentUser, onLogout }) {
  const [posts, setPosts] = useState([])
  const [postText, setPostText] = useState('')
  const [postImage, setPostImage] = useState(null)
  const [editId, setEditId] = useState(null)
  const [editText, setEditText] = useState('')
  const [editImage, setEditImage] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  const backendOrigin = useMemo(() => getBackendOrigin(), [])

  useEffect(() => {
    loadPosts()
  }, [token])

  const loadPosts = async () => {
    try {
      const data = await apiRequest('/posts', 'GET', null, token)
      setPosts(data)
    } catch (err) {
      setError(getErrorMessage(err))
    }
  }

  const createPost = async (e) => {
    e.preventDefault()
    if (!postText.trim() || !postImage) return

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('text', postText)
      formData.append('image', postImage)
      await apiRequest('/posts', 'POST', formData, token, true)
      setPostText('')
      setPostImage(null)
      setSuccess('Post created!')
      setError('')
      loadPosts()
    } catch (err) {
      setError(getErrorMessage(err))
      setSuccess('')
    } finally {
      setLoading(false)
    }
  }

  const startEdit = (post) => {
    setEditId(post.id)
    setEditText(post.text)
    setEditImage(null)
  }

  const updatePost = async (e) => {
    e.preventDefault()
    if (!editText.trim()) return

    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('text', editText)
      if (editImage) {
        formData.append('image', editImage)
      }
      formData.append('_method', 'PUT')
      await apiRequest('/posts/' + editId, 'POST', formData, token, true)
      setEditId(null)
      setSuccess('Post updated!')
      setError('')
      loadPosts()
    } catch (err) {
      setError(getErrorMessage(err))
      setSuccess('')
    } finally {
      setLoading(false)
    }
  }

  const deletePost = async (id) => {
    setLoading(true)
    try {
      await apiRequest('/posts/' + id, 'DELETE', null, token)
      setSuccess('Post deleted!')
      setError('')
      loadPosts()
    } catch (err) {
      setError(getErrorMessage(err))
      setSuccess('')
    } finally {
      setLoading(false)
    }
  }

  const getImageUrl = (imageUrl) => {
    if (!imageUrl || imageUrl.startsWith('http')) return imageUrl
    return backendOrigin + imageUrl
  }

  return (
    <main className="app-shell">
      <header className="hero-block">
        <h1>Blog Website</h1>
      </header>

      {error && <p className="notice error">{error}</p>}
      {success && <p className="notice success">{success}</p>}

      {/* User Info */}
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

      {/* Create Post */}
      <section className="card">
        <h3>Create Post</h3>
        <form className="form-grid" onSubmit={createPost}>
          <textarea
            placeholder="Write your post text"
            value={postText}
            onChange={(e) => setPostText(e.target.value)}
            required
          />
          <input
            type="file"
            accept="image/*"
            onChange={(e) => setPostImage(e.target.files?.[0] || null)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : 'Create post'}
          </button>
        </form>
      </section>

      {/* Posts List */}
      <section className="card">
        <h3>Your Posts</h3>
        {posts.length === 0 ? (
          <p className="empty">No posts yet.</p>
        ) : (
          <div className="post-list">
            {posts.map((post) => (
              <article key={post.id} className="post-item">
                {editId === post.id ? (
                  <form className="form-grid" onSubmit={updatePost}>
                    <textarea
                      value={editText}
                      onChange={(e) => setEditText(e.target.value)}
                      required
                    />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setEditImage(e.target.files?.[0] || null)}
                    />
                    <div className="button-row">
                      <button type="submit" disabled={loading}>
                        Save
                      </button>
                      <button
                        type="button"
                        className="outline"
                        onClick={() => setEditId(null)}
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
                      src={getImageUrl(post.image_url)}
                      alt="Post"
                    />
                    <div className="button-row">
                      <button type="button" onClick={() => startEdit(post)}>
                        Edit
                      </button>
                      <button
                        type="button"
                        className="danger"
                        onClick={() => deletePost(post.id)}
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
