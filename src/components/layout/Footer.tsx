import { Link } from 'react-router-dom'

export function Footer() {
  return (
    <footer className="border-t bg-muted/30 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="text-xl font-bold mb-4">
              <span className="text-primary">Youku</span>
              <span className="text-muted-foreground">.tv</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Your premier destination for streaming entertainment from around the world.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="font-semibold mb-4">Categories</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/category/film" className="text-muted-foreground hover:text-primary transition-colors">
                  Film
                </Link>
              </li>
              <li>
                <Link to="/category/drama" className="text-muted-foreground hover:text-primary transition-colors">
                  Drama
                </Link>
              </li>
              <li>
                <Link to="/category/variety" className="text-muted-foreground hover:text-primary transition-colors">
                  Variety
                </Link>
              </li>
              <li>
                <Link to="/category/anime" className="text-muted-foreground hover:text-primary transition-colors">
                  Anime
                </Link>
              </li>
              <li>
                <Link to="/category/documentary" className="text-muted-foreground hover:text-primary transition-colors">
                  Documentary
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="font-semibold mb-4">Account</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/watchlist" className="text-muted-foreground hover:text-primary transition-colors">
                  My Watchlist
                </Link>
              </li>
              <li>
                <Link to="/history" className="text-muted-foreground hover:text-primary transition-colors">
                  Watch History
                </Link>
              </li>
              <li>
                <Link to="/admin" className="text-muted-foreground hover:text-primary transition-colors">
                  Admin Panel
                </Link>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Terms of Service
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="#" className="text-muted-foreground hover:text-primary transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Youku.tv. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}
