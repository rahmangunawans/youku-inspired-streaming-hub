import { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Video as VideoIcon, List } from 'lucide-react'
import { blink } from '../lib/blink'
import type { Video, Category, Episode } from '../types'

export function AdminPage() {
  const [videos, setVideos] = useState<Video[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [showForm, setShowForm] = useState(false)
  const [editingVideo, setEditingVideo] = useState<Video | null>(null)
  const [selectedVideoForEpisodes, setSelectedVideoForEpisodes] = useState<Video | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [showEpisodeForm, setShowEpisodeForm] = useState(false)
  const [episodeFormData, setEpisodeFormData] = useState({
    title: '',
    episodeNumber: 1,
    sourceUrl: '',
    duration: 0,
  })
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
      if (state.user) {
        loadData()
      } else {
        setLoading(false)
      }
    })
    return unsubscribe
  }, [])

  const loadData = async () => {
    try {
      const cats = await blink.db.table<Category>('categories').list({
        orderBy: { sortOrder: 'asc' },
      })
      setCategories(cats)

      const vids = await blink.db.table<Video>('videos').list({
        orderBy: { createdAt: 'desc' },
      })
      setVideos(vids)

      if (selectedVideoForEpisodes) {
        loadEpisodes(selectedVideoForEpisodes.id)
      }
    } catch (error) {
      console.error('Failed to load data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadEpisodes = async (videoId: string) => {
    const eps = await blink.db.table<Episode>('episodes').list({
      where: { videoId },
      orderBy: { episodeNumber: 'asc' },
    })
    setEpisodes(eps)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    try {
      if (editingVideo) {
        await blink.db.table('videos').update(editingVideo.id, {
          ...formData,
          updatedAt: new Date().toISOString(),
        })
      } else {
        await blink.db.table('videos').create({
          ...formData,
          status: 'published',
        })
      }

      await loadData()
      setShowForm(false)
      setEditingVideo(null)
      resetForm()
    } catch (error) {
      console.error('Failed to save video:', error)
    }
  }

  const handleEdit = (video: Video) => {
    setEditingVideo(video)
    setFormData({
      title: video.title,
      slug: video.slug,
      description: video.description || '',
      posterUrl: video.posterUrl || '',
      bannerUrl: video.bannerUrl || '',
      categoryId: video.categoryId || '',
      type: video.type,
      country: video.country || '',
      year: video.year || new Date().getFullYear(),
      duration: video.duration || 0,
      isFeatured: video.isFeatured,
    })
    setShowForm(true)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this video?')) return

    try {
      await blink.db.table('videos').delete(id)
      await loadData()
    } catch (error) {
      console.error('Failed to delete video:', error)
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      slug: '',
      description: '',
      posterUrl: '',
      bannerUrl: '',
      categoryId: '',
      type: 'movie',
      country: '',
      year: new Date().getFullYear(),
      duration: 0,
      isFeatured: 0,
    })
  }

  const handleEpisodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedVideoForEpisodes) return

    try {
      await blink.db.table('episodes').create({
        ...episodeFormData,
        videoId: selectedVideoForEpisodes.id,
      })
      await loadEpisodes(selectedVideoForEpisodes.id)
      setShowEpisodeForm(false)
      setEpisodeFormData({ title: '', episodeNumber: episodes.length + 2, sourceUrl: '', duration: 0 })
    } catch (error) {
      console.error('Failed to save episode:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Please sign in to access the admin panel</p>
          <button
            onClick={() => blink.auth.login(window.location.href)}
            className="px-6 py-3 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
          >
            Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">Admin Panel</h1>
          <button
            onClick={() => {
              setShowForm(true)
              setEditingVideo(null)
              resetForm()
            }}
            className="flex items-center space-x-2 px-4 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
          >
            <Plus className="h-5 w-5" />
            <span>Add Video</span>
          </button>
        </div>

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-bold mb-6">
                {editingVideo ? 'Edit Video' : 'Add New Video'}
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData({ ...formData, title: e.target.value })
                      if (!editingVideo) {
                        const slug = e.target.value
                          .toLowerCase()
                          .replace(/[^a-z0-9]+/g, '-')
                          .replace(/^-|-$/g, '')
                        setFormData((prev) => ({ ...prev, slug }))
                      }
                    }}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Poster URL</label>
                    <input
                      type="url"
                      value={formData.posterUrl}
                      onChange={(e) => setFormData({ ...formData, posterUrl: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Banner URL</label>
                    <input
                      type="url"
                      value={formData.bannerUrl}
                      onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Category</label>
                    <select
                      value={formData.categoryId}
                      onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    >
                      <option value="">Select category</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Type</label>
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    >
                      <option value="movie">Movie</option>
                      <option value="series">Series</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Country</label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Year</label>
                    <input
                      type="number"
                      value={formData.year}
                      onChange={(e) => setFormData({ ...formData, year: Number(e.target.value) })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Duration (min)</label>
                    <input
                      type="number"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: Number(e.target.value) * 60 })}
                      className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    />
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    id="featured"
                    checked={formData.isFeatured === 1}
                    onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked ? 1 : 0 })}
                    className="rounded"
                  />
                  <label htmlFor="featured" className="text-sm font-medium">
                    Featured
                  </label>
                </div>

                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false)
                      setEditingVideo(null)
                      resetForm()
                    }}
                    className="px-6 py-2 rounded-full border hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
                  >
                    {editingVideo ? 'Update' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Videos List and Episodes Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 bg-card rounded-lg border overflow-hidden">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">
                    Year
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {videos.map((video) => (
                  <tr key={video.id} className="hover:bg-muted/30">
                    <td className="px-6 py-4">
                      <div className="flex items-center space-x-3">
                        {video.posterUrl && (
                          <img
                            src={video.posterUrl}
                            alt={video.title}
                            className="w-12 h-16 object-cover rounded"
                          />
                        )}
                        <div>
                          <div className="font-medium">{video.title}</div>
                          <div className="text-sm text-muted-foreground">{video.slug}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">{video.type}</td>
                    <td className="px-6 py-4 text-sm">
                      {categories.find((c) => c.id === video.categoryId)?.name || '-'}
                    </td>
                    <td className="px-6 py-4 text-sm">{video.year || '-'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end space-x-2">
                        <button
                          onClick={() => {
                            setSelectedVideoForEpisodes(video)
                            loadEpisodes(video.id)
                          }}
                          className={`p-2 hover:bg-muted rounded-full transition-colors ${
                            selectedVideoForEpisodes?.id === video.id ? 'bg-primary/10 text-primary' : ''
                          }`}
                          title="Manage Episodes"
                        >
                          <List className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleEdit(video)}
                          className="p-2 hover:bg-muted rounded-full transition-colors"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(video.id)}
                          className="p-2 hover:bg-destructive/10 text-destructive rounded-full transition-colors"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {videos.length === 0 && (
              <div className="text-center py-16">
                <p className="text-muted-foreground">No videos yet. Add your first video to get started.</p>
              </div>
            )}
          </div>

          {/* Episodes Sidebar */}
          <div className="bg-card rounded-lg border p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold">
                {selectedVideoForEpisodes ? `Episodes: ${selectedVideoForEpisodes.title}` : 'Select a video'}
              </h2>
              {selectedVideoForEpisodes && (
                <button
                  onClick={() => setShowEpisodeForm(true)}
                  className="p-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              )}
            </div>

            {selectedVideoForEpisodes ? (
              <div className="space-y-4">
                {episodes.map((ep) => (
                  <div key={ep.id} className="p-4 rounded-lg border bg-muted/30">
                    <div className="flex items-center justify-between">
                      <div className="font-medium">EP {ep.episodeNumber}: {ep.title}</div>
                      <button
                        onClick={async () => {
                          await blink.db.table('episodes').delete(ep.id)
                          loadEpisodes(selectedVideoForEpisodes.id)
                        }}
                        className="text-destructive hover:opacity-80"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    <div className="text-xs text-muted-foreground mt-1 truncate">{ep.sourceUrl}</div>
                  </div>
                ))}
                {episodes.length === 0 && (
                  <p className="text-center text-muted-foreground py-8">No episodes yet.</p>
                )}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-8">Click the list icon on a video to manage episodes.</p>
            )}
          </div>
        </div>

        {/* Episode Form Modal */}
        {showEpisodeForm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-background rounded-lg p-6 max-w-md w-full">
              <h2 className="text-2xl font-bold mb-6">Add Episode</h2>
              <form onSubmit={handleEpisodeSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Episode Number</label>
                  <input
                    type="number"
                    value={episodeFormData.episodeNumber}
                    onChange={(e) => setEpisodeFormData({ ...episodeFormData, episodeNumber: Number(e.target.value) })}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Title</label>
                  <input
                    type="text"
                    value={episodeFormData.title}
                    onChange={(e) => setEpisodeFormData({ ...episodeFormData, title: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Source URL (HLS/MP4)</label>
                  <input
                    type="url"
                    value={episodeFormData.sourceUrl}
                    onChange={(e) => setEpisodeFormData({ ...episodeFormData, sourceUrl: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border bg-muted/50"
                    required
                  />
                </div>
                <div className="flex justify-end space-x-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowEpisodeForm(false)}
                    className="px-6 py-2 rounded-full border hover:bg-muted transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 bg-primary text-primary-foreground rounded-full hover:opacity-90 transition-opacity"
                  >
                    Add
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
