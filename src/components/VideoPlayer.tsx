import { useEffect, useRef, useState } from 'react'
import Hls from 'hls.js'
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Settings,
  SkipForward,
  Subtitles,
} from 'lucide-react'
import type { VideoSource, Subtitle } from '../types'

interface VideoPlayerProps {
  sources: VideoSource[]
  subtitles?: Subtitle[]
  onProgress?: (progress: number, duration: number) => void
  onEnded?: () => void
  initialProgress?: number
}

export function VideoPlayer({
  sources,
  subtitles = [],
  onProgress,
  onEnded,
  initialProgress = 0,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  const [isPlaying, setIsPlaying] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(1)
  const [isMuted, setIsMuted] = useState(false)
  const [showControls, setShowControls] = useState(true)
  const [selectedQuality, setSelectedQuality] = useState<string>('')
  const [selectedSubtitle, setSelectedSubtitle] = useState<string>('')
  const [showSettings, setShowSettings] = useState(false)
  const [showSubtitlesMenu, setShowSubtitlesMenu] = useState(false)

  const controlsTimeoutRef = useRef<NodeJS.Timeout>()

  // Sort sources by quality
  const sortedSources = [...sources].sort((a, b) => {
    const qualityOrder = ['360p', '480p', '720p', '1080p', '1440p', '4k']
    return qualityOrder.indexOf(b.quality) - qualityOrder.indexOf(a.quality)
  })

  // Initialize player
  useEffect(() => {
    if (!videoRef.current || sortedSources.length === 0) return

    const defaultSource = sortedSources[0]
    setSelectedQuality(defaultSource.quality)

    if (defaultSource.type === 'hls') {
      if (Hls.isSupported()) {
        const hls = new Hls({
          enableWorker: true,
          lowLatencyMode: true,
        })
        hlsRef.current = hls

        hls.loadSource(defaultSource.url)
        hls.attachMedia(videoRef.current)

        hls.on(Hls.Events.MANIFEST_PARSED, () => {
          console.log('HLS manifest loaded')
        })

        hls.on(Hls.Events.ERROR, (event, data) => {
          console.error('HLS error:', data)
        })
      } else if (videoRef.current.canPlayType('application/vnd.apple.mpegurl')) {
        videoRef.current.src = defaultSource.url
      }
    } else {
      videoRef.current.src = defaultSource.url
    }

    // Set initial progress
    if (initialProgress > 0) {
      videoRef.current.currentTime = initialProgress
    }

    return () => {
      if (hlsRef.current) {
        hlsRef.current.destroy()
        hlsRef.current = null
      }
    }
  }, [sortedSources])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (!videoRef.current) return

      switch (e.key) {
        case ' ':
          e.preventDefault()
          togglePlay()
          break
        case 'ArrowLeft':
          e.preventDefault()
          videoRef.current.currentTime -= 10
          break
        case 'ArrowRight':
          e.preventDefault()
          videoRef.current.currentTime += 10
          break
        case 'ArrowUp':
          e.preventDefault()
          setVolume((v) => Math.min(v + 0.1, 1))
          break
        case 'ArrowDown':
          e.preventDefault()
          setVolume((v) => Math.max(v - 0.1, 0))
          break
        case 'f':
          e.preventDefault()
          toggleFullscreen()
          break
        case 'm':
          e.preventDefault()
          toggleMute()
          break
      }
    }

    document.addEventListener('keydown', handleKeyPress)
    return () => document.removeEventListener('keydown', handleKeyPress)
  }, [])

  // Auto-hide controls
  useEffect(() => {
    const handleMouseMove = () => {
      setShowControls(true)
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
      controlsTimeoutRef.current = setTimeout(() => {
        if (isPlaying) {
          setShowControls(false)
        }
      }, 3000)
    }

    containerRef.current?.addEventListener('mousemove', handleMouseMove)
    return () => {
      if (controlsTimeoutRef.current) {
        clearTimeout(controlsTimeoutRef.current)
      }
    }
  }, [isPlaying])

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen()
    } else {
      document.exitFullscreen()
    }
  }

  const changeQuality = (quality: string) => {
    const source = sortedSources.find((s) => s.quality === quality)
    if (!source || !videoRef.current) return

    const currentTime = videoRef.current.currentTime
    const wasPlaying = isPlaying

    if (source.type === 'hls') {
      if (hlsRef.current) {
        hlsRef.current.destroy()
      }

      const hls = new Hls()
      hlsRef.current = hls
      hls.loadSource(source.url)
      hls.attachMedia(videoRef.current)

      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        videoRef.current!.currentTime = currentTime
        if (wasPlaying) {
          videoRef.current!.play()
        }
      })
    } else {
      videoRef.current.src = source.url
      videoRef.current.currentTime = currentTime
      if (wasPlaying) {
        videoRef.current.play()
      }
    }

    setSelectedQuality(quality)
    setShowSettings(false)
  }

  const changeSubtitle = (subtitleId: string) => {
    if (!videoRef.current) return

    // Remove existing subtitles
    const tracks = videoRef.current.textTracks
    for (let i = 0; i < tracks.length; i++) {
      tracks[i].mode = 'disabled'
    }

    if (subtitleId) {
      const subtitle = subtitles.find((s) => s.id === subtitleId)
      if (subtitle) {
        const track = Array.from(tracks).find((t) => t.label === subtitle.label)
        if (track) {
          track.mode = 'showing'
        }
      }
    }

    setSelectedSubtitle(subtitleId)
    setShowSubtitlesMenu(false)
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const current = videoRef.current.currentTime
      const total = videoRef.current.duration
      setCurrentTime(current)
      setDuration(total)

      if (onProgress) {
        onProgress(current, total)
      }
    }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (videoRef.current) {
      const time = Number(e.target.value)
      videoRef.current.currentTime = time
      setCurrentTime(time)
    }
  }

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = Number(e.target.value)
    setVolume(vol)
    if (videoRef.current) {
      videoRef.current.volume = vol
      setIsMuted(vol === 0)
    }
  }

  const skipForward = () => {
    if (videoRef.current) {
      videoRef.current.currentTime += 10
    }
  }

  const formatTime = (seconds: number) => {
    if (isNaN(seconds)) return '0:00'
    const hrs = Math.floor(seconds / 3600)
    const mins = Math.floor((seconds % 3600) / 60)
    const secs = Math.floor(seconds % 60)
    if (hrs > 0) {
      return `${hrs}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
    }
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  return (
    <div
      ref={containerRef}
      className="relative bg-black rounded-lg overflow-hidden group"
      style={{ aspectRatio: '16/9' }}
    >
      <video
        ref={videoRef}
        className="w-full h-full"
        onClick={togglePlay}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleTimeUpdate}
        onEnded={onEnded}
        crossOrigin="anonymous"
      >
        {subtitles.map((subtitle) => (
          <track
            key={subtitle.id}
            kind="subtitles"
            src={subtitle.url}
            srcLang={subtitle.language}
            label={subtitle.label}
          />
        ))}
      </video>

      {/* Controls */}
      <div
        className={`absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent transition-opacity duration-300 ${
          showControls ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="absolute bottom-0 left-0 right-0 p-4 space-y-2">
          {/* Progress Bar */}
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-3 [&::-webkit-slider-thumb]:h-3 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-primary"
          />

          {/* Control Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <button
                onClick={togglePlay}
                className="text-white hover:text-primary transition-colors"
              >
                {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6 fill-current" />}
              </button>

              <button
                onClick={skipForward}
                className="text-white hover:text-primary transition-colors"
              >
                <SkipForward className="h-5 w-5" />
              </button>

              <div className="flex items-center space-x-2">
                <button
                  onClick={toggleMute}
                  className="text-white hover:text-primary transition-colors"
                >
                  {isMuted ? <VolumeX className="h-5 w-5" /> : <Volume2 className="h-5 w-5" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="w-20 h-1 bg-white/30 rounded-lg appearance-none cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-2 [&::-webkit-slider-thumb]:h-2 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-white"
                />
              </div>

              <span className="text-white text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center space-x-2">
              {/* Subtitles */}
              {subtitles.length > 0 && (
                <div className="relative">
                  <button
                    onClick={() => setShowSubtitlesMenu(!showSubtitlesMenu)}
                    className="text-white hover:text-primary transition-colors p-2"
                  >
                    <Subtitles className="h-5 w-5" />
                  </button>
                  {showSubtitlesMenu && (
                    <div className="absolute bottom-full right-0 mb-2 bg-black/90 rounded-lg py-2 min-w-[150px]">
                      <button
                        onClick={() => changeSubtitle('')}
                        className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 ${
                          !selectedSubtitle ? 'text-primary' : 'text-white'
                        }`}
                      >
                        Off
                      </button>
                      {subtitles.map((subtitle) => (
                        <button
                          key={subtitle.id}
                          onClick={() => changeSubtitle(subtitle.id)}
                          className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 ${
                            selectedSubtitle === subtitle.id ? 'text-primary' : 'text-white'
                          }`}
                        >
                          {subtitle.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Quality Settings */}
              {sortedSources.length > 1 && (
                <div className="relative">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="text-white hover:text-primary transition-colors p-2"
                  >
                    <Settings className="h-5 w-5" />
                  </button>
                  {showSettings && (
                    <div className="absolute bottom-full right-0 mb-2 bg-black/90 rounded-lg py-2 min-w-[120px]">
                      {sortedSources.map((source) => (
                        <button
                          key={source.id}
                          onClick={() => changeQuality(source.quality)}
                          className={`w-full px-4 py-2 text-left text-sm hover:bg-white/10 ${
                            selectedQuality === source.quality ? 'text-primary' : 'text-white'
                          }`}
                        >
                          {source.quality}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                onClick={toggleFullscreen}
                className="text-white hover:text-primary transition-colors p-2"
              >
                <Maximize className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
