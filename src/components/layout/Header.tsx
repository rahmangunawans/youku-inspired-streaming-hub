import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Search, Moon, Sun, Menu, X, User, LogOut, Globe } from 'lucide-react'
import { useTheme } from '../../hooks/useTheme'
import { useAuth } from '../../hooks/useAuth'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu'
import { blink } from '../../lib/blink'

export function Header() {
  const { theme, toggleTheme } = useTheme()
  const { user, logout, login } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [lang, setLang] = useState('EN')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`)
      setSearchQuery('')
    }
  }

  const handleLogout = async () => {
    await blink.auth.signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <div className="text-2xl font-bold text-primary">
            <span className="text-primary">Youku</span>
            <span className="text-muted-foreground">.tv</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center space-x-6">
          <Link to="/" className="text-sm font-medium hover:text-primary transition-colors">
            Home
          </Link>
          <Link to="/category/film" className="text-sm font-medium hover:text-primary transition-colors">
            Film
          </Link>
          <Link to="/category/drama" className="text-sm font-medium hover:text-primary transition-colors">
            Drama
          </Link>
          <Link to="/category/variety" className="text-sm font-medium hover:text-primary transition-colors">
            Variety
          </Link>
          <Link to="/category/anime" className="text-sm font-medium hover:text-primary transition-colors">
            Anime
          </Link>
          <Link to="/category/documentary" className="text-sm font-medium hover:text-primary transition-colors">
            Documentary
          </Link>
        </nav>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="hidden md:flex items-center flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search videos..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-full border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </form>

        {/* Right Actions */}
        <div className="flex items-center space-x-4">
          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            className="p-2 rounded-full hover:bg-muted transition-colors"
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
          </button>

          {/* Language Switcher */}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button className="p-2 rounded-full hover:bg-muted transition-colors flex items-center space-x-1">
                <Globe className="h-5 w-5" />
                <span className="text-xs font-bold hidden sm:inline">{lang}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => setLang('EN')}>English (EN)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLang('CN')}>简体中文 (CN)</DropdownMenuItem>
              <DropdownMenuItem onClick={() => setLang('ID')}>Bahasa (ID)</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {/* User Menu */}
          {user ? (
            <div className="hidden md:flex items-center space-x-2">
              <Link to="/watchlist" className="text-sm font-medium hover:text-primary transition-colors">
                My List
              </Link>
              <Link to="/history" className="text-sm font-medium hover:text-primary transition-colors">
                History
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full hover:bg-muted transition-colors"
                aria-label="Logout"
              >
                <LogOut className="h-5 w-5" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => login(window.location.href)}
              className="hidden md:flex items-center space-x-2 px-4 py-2 rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
            >
              <User className="h-4 w-4" />
              <span className="text-sm font-medium">Sign In</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-full hover:bg-muted transition-colors"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-background">
          <div className="container mx-auto px-4 py-4 space-y-4">
            {/* Mobile Search */}
            <form onSubmit={handleSearch} className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search videos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-full border bg-muted/50 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </form>

            {/* Mobile Navigation */}
            <nav className="flex flex-col space-y-2">
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Home
              </Link>
              <Link
                to="/category/film"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Film
              </Link>
              <Link
                to="/category/drama"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Drama
              </Link>
              <Link
                to="/category/variety"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Variety
              </Link>
              <Link
                to="/category/anime"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Anime
              </Link>
              <Link
                to="/category/documentary"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 text-sm font-medium hover:text-primary transition-colors"
              >
                Documentary
              </Link>

              {user ? (
                <>
                  <Link
                    to="/watchlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-medium hover:text-primary transition-colors"
                  >
                    My List
                  </Link>
                  <Link
                    to="/history"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-2 text-sm font-medium hover:text-primary transition-colors"
                  >
                    History
                  </Link>
                  <button
                    onClick={() => {
                      handleLogout()
                      setMobileMenuOpen(false)
                    }}
                    className="py-2 text-sm font-medium text-left hover:text-primary transition-colors"
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    login(window.location.href)
                    setMobileMenuOpen(false)
                  }}
                  className="py-2 text-sm font-medium text-left hover:text-primary transition-colors"
                >
                  Sign In
                </button>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}
