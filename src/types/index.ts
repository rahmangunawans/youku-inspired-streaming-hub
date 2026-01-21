export interface Video {
  id: string
  title: string
  slug: string
  description: string | null
  posterUrl: string | null
  bannerUrl: string | null
  categoryId: string | null
  type: 'movie' | 'series'
  country: string | null
  year: number | null
  rating: number
  views: number
  duration: number | null
  status: 'published' | 'draft'
  isFeatured: number
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  sortOrder: number
  createdAt: string
  updatedAt: string
}

export interface Genre {
  id: string
  name: string
  createdAt: string
}

export interface Episode {
  id: string
  videoId: string
  episodeNumber: number
  title: string | null
  description: string | null
  duration: number | null
  thumbnailUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface VideoSource {
  id: string
  episodeId: string
  quality: string
  url: string
  type: 'hls' | 'mp4'
  createdAt: string
}

export interface Subtitle {
  id: string
  episodeId: string
  language: string
  label: string
  url: string
  format: 'vtt' | 'srt'
  createdAt: string
}

export interface WatchHistory {
  id: string
  userId: string
  videoId: string
  episodeId: string | null
  progress: number
  duration: number
  lastWatched: string
  createdAt: string
  updatedAt: string
}

export interface Watchlist {
  id: string
  userId: string
  videoId: string
  createdAt: string
}

export interface VideoWithDetails extends Video {
  category?: Category
  genres?: Genre[]
  episodes?: Episode[]
}
