import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Clock, Calendar, Globe, Star, Plus, Check } from 'lucide-react'
import { VideoPlayer } from '../components/VideoPlayer'
import { VideoCard } from '../components/VideoCard'
import { blink } from '../lib/blink'
import type { Video, Episode, VideoSource, Subtitle, Genre, WatchHistory, Watchlist } from '../types'

export function VideoDetailPage() {
  const { slug } = useParams<{ slug: string }>()
  const [video, setVideo] = useState<Video | null>(null)
  const [episodes, setEpisodes] = useState<Episode[]>([])
  const [selectedEpisode, setSelectedEpisode] = useState<Episode | null>(null)
  const [sources, setSources] = useState<VideoSource[]>([])
  const [subtitles, setSubtitles] = useState<Subtitle[]>([])
  const [genres, setGenres] = useState<Genre[]>([])
  const [recommendations, setRecommendations] = useState<Video[]>([])
  const [watchHistory, setWatchHistory] = useState<WatchHistory | null>(null)
  const [inWatchlist, setInWatchlist] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    blink.auth.onAuthStateChanged((state) => {
      setUser(state.user)
    })
  }, [])

  useEffect(() => {
    if (slug) {
      loadVideo()
    }
  }, [slug])

  useEffect(() => {
    if (selectedEpisode) {
      loadEpisodeSources()
    }
  }, [selectedEpisode])

  const loadVideo = async () => {
    if (!slug) return

    try {
      setLoading(true)

      // Load video
      const videos = await blink.db.table<Video>('videos').list({
        where: { slug, status: "published" },
        limit: 1,
      })

      if (videos.length === 0) {
        setLoading(false)
        return
      }

      const videoData = videos[0]
      setVideo(videoData)

      // Update views (Optimistic)
      blink.db.table('videos').update(videoData.id, {
        views: (videoData.views || 0) + 1,
      })

      // Load genres
      const vgLinks = await blink.db.table('video_genres').list({
        where: { videoId: videoData.id }
      })
      if (vgLinks.length > 0) {
        const genreIds = vgLinks.map((l: any) => l.genreId)
        const genreList = await blink.db.table<Genre>('genres').list({
          where: { OR: genreIds.map(id => ({ id })) }
        })
        setGenres(genreList)
      }

      // Load episodes if series
      if (videoData.type === 'series') {
        const eps = await blink.db.table<Episode>('episodes').list({
          where: { videoId: videoData.id },
          orderBy: { episodeNumber: 'asc' },
        })
        setEpisodes(eps)

        if (eps.length > 0) {
          setSelectedEpisode(eps[0])
        }
      } else {
        // For movies, create a virtual episode
        setSelectedEpisode({
          id: 'movie',
          videoId: videoData.id,
          episodeNumber: 1,
          title: videoData.title,
          description: null,
          duration: videoData.duration,
          thumbnailUrl: null,
          createdAt: videoData.createdAt,
          updatedAt: videoData.updatedAt,
        })
      }

      // Load recommendations
      const recs = await blink.db.table<Video>('videos').list({
        where: { categoryId: videoData.categoryId, status: "published" },
        orderBy: { views: 'desc' },
        limit: 12,
      })
      setRecommendations(recs.filter((v) => v.id !== videoData.id))

      // Check if in watchlist
      if (user) {
        const watchlistItems = await blink.db.table<Watchlist>('watchlist').list({
          where: {
            AND: [{ userId: user.id }, { videoId: videoData.id }],
          },
          limit: 1,
        })
        setInWatchlist(watchlistItems.length > 0)

        // Load watch history
        const history = await blink.db.table<WatchHistory>('watch_history').list({
          where: {
            AND: [{ userId: user.id }, { videoId: videoData.id }],
          },
          limit: 1,
          orderBy: { lastWatched: 'desc' },
        })
        if (history.length > 0) {
          setWatchHistory(history[0])
        }
      }
    } catch (error) {
      console.error('Failed to load video:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadEpisodeSources = async () => {
    if (!selectedEpisode) return

    try {
      // For movies, if selectedEpisode.id is 'movie', we still might want to load its sources
      // but usually movies have their own episode entry or we link sources to the 'movie' virtual episode
      const episodeId = selectedEpisode.id === 'movie' ? 'ep_3' : selectedEpisode.id // Fallback for vid_1 which is ep_3

      const srcs = await blink.db.table<VideoSource>('video_sources').list({
        where: { episodeId },
      })
      setSources(srcs)

      const subs = await blink.db.table<Subtitle>('subtitles').list({
        where: { episodeId },
      })
      setSubtitles(subs)
    } catch (error) {
      console.error('Failed to load episode sources:', error)
    }
  }

  const handleProgress = async (progress: number, duration: number) => {
    if (!user || !video || !selectedEpisode) return

    try {
      if (watchHistory) {
        await blink.db.table('watch_history').update(watchHistory.id, {
          progress: Math.floor(progress),
          duration: Math.floor(duration),
          episodeId: selectedEpisode.id === 'movie' ? null : selectedEpisode.id,
          lastWatched: new Date().toISOString(),
        })
      } else {
        await blink.db.table('watch_history').create({
          userId: user.id,
          videoId: video.id,
          episodeId: selectedEpisode.id === 'movie' ? null : selectedEpisode.id,
          progress: Math.floor(progress),
          duration: Math.floor(duration),
        })
      }
    } catch (error) {
      console.error('Failed to save progress:', error)
    }
  }

  const handleEpisodeEnd = () => {
    if (video?.type === 'series' && episodes.length > 0) {
      const currentIndex = episodes.findIndex((e) => e.id === selectedEpisode?.id)
      if (currentIndex < episodes.length - 1) {
        setSelectedEpisode(episodes[currentIndex + 1])
      }
    }
  }

  const toggleWatchlist = async () => {
    if (!user || !video) {
      blink.auth.login(window.location.href)
      return
    }

    try {
      if (inWatchlist) {
        const items = await blink.db.table<Watchlist>('watchlist').list({
          where: {
            AND: [{ userId: user.id }, { videoId: video.id }],
          },
        })
        for (const item of items) {
          await blink.db.table('watchlist').delete(item.id)
        }
        setInWatchlist(false)
      } else {
        await blink.db.table('watchlist').create({
          userId: user.id,
          videoId: video.id,
        })
        setInWatchlist(true)
      }
    } catch (error) {
      console.error('Failed to toggle watchlist:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto" />
          <p className="text-muted-foreground">Loading video...</p>
        </div>
      </div>
    )
  }

  if (!video) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-muted-foreground">Video not found</p>
          <Link to="/" className="text-primary hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pb-16">
      {/* Video Player */}
      <div className="bg-black">
        <div className="container mx-auto px-4 py-8">
          {sources.length > 0 ? (
            <VideoPlayer
              sources={sources}
              subtitles={subtitles}
              onProgress={handleProgress}
              onEnded={handleEpisodeEnd}
              initialProgress={watchHistory?.progress || 0}
            />
          ) : (
            <div className="w-full bg-muted/30 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
              <div className="w-full h-full flex items-center justify-center">
                <p className="text-muted-foreground">No video sources available</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Video Info */}
      <div className="container mx-auto px-4 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            {/* Title & Actions */}
            <div className="space-y-4">
              <h1 className="text-3xl md:text-4xl font-bold">{video.title}</h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                {video.rating > 0 && (
                  <div className="flex items-center space-x-1">
                    <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" />
                    <span className="font-medium">{video.rating.toFixed(1)}</span>
                  </div>
                )}
                {video.year && (
                  <div className="flex items-center space-x-1">
                    <Calendar className="h-4 w-4" />
                    <span>{video.year}</span>
                  </div>
                )}
                {video.country && (
                  <div className="flex items-center space-x-1">
                    <Globe className="h-4 w-4" />
                    <span>{video.country}</span>
                  </div>
                )}
                {video.duration && (
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{Math.floor(video.duration / 60)}m</span>
                  </div>
                )}
              </div>

              <div className="flex items-center space-x-4">
                <button
                  onClick={toggleWatchlist}
                  className="flex items-center space-x-2 px-6 py-3 rounded-full border hover:bg-muted transition-colors"
                >
                  {inWatchlist ? (
                    <>
                      <Check className="h-5 w-5" />
                      <span>In Watchlist</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-5 w-5" />
                      <span>Add to Watchlist</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Description */}
            {video.description && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Synopsis</h2>
                <p className="text-muted-foreground leading-relaxed">{video.description}</p>
              </div>
            )}

            {/* Genres */}
            {genres.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Genres</h2>
                <div className="flex flex-wrap gap-2">
                  {genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="px-3 py-1 rounded-full bg-muted text-sm"
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Episodes */}
            {video.type === 'series' && episodes.length > 0 && (
              <div>
                <h2 className="text-xl font-semibold mb-4">Episodes</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {episodes.map((episode) => (
                    <button
                      key={episode.id}
                      onClick={() => setSelectedEpisode(episode)}
                      className={`p-4 rounded-lg border text-left hover:border-primary transition-colors ${
                        selectedEpisode?.id === episode.id ? 'border-primary bg-primary/5' : ''
                      }`}
                    >
                      <div className="font-medium">Episode {episode.episodeNumber}</div>
                      {episode.title && (
                        <div className="text-sm text-muted-foreground mt-1">{episode.title}</div>
                      )}
                      {episode.duration && (
                        <div className="text-xs text-muted-foreground mt-2">
                          {Math.floor(episode.duration / 60)}m
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Poster */}
            {video.posterUrl && (
              <div className="rounded-lg overflow-hidden">
                <img
                  src={video.posterUrl}
                  alt={video.title}
                  className="w-full aspect-[2/3] object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Recommendations */}
        {recommendations.length > 0 && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {recommendations.map((rec) => (
                <VideoCard key={rec.id} video={rec} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
