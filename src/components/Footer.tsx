import { Link } from 'react-router-dom'
import { useTheme } from '../hooks/useTheme'
import { Sun, Moon } from 'lucide-react'

export default function Footer() {
  const { theme, toggleTheme } = useTheme()

  return (
    <footer className="relative z-10 py-8 px-4 text-center">
      <div className="max-w-2xl mx-auto">
        {/* Heartlightia Logo → heartlightia.com */}
        <div className="mb-4">
          <a
            href="https://heartlightia.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Heartlightia"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo-heartlightia.png`}
              alt="Heartlightia"
              className="w-16 h-16 mx-auto object-contain opacity-60 hover:opacity-100 transition-opacity"
            />
          </a>
        </div>

        {/* Page Links */}
        <div className="flex justify-center gap-4 text-xs text-lavender/30 mb-6">
          <a href="https://heartlightia.com" className="hover:text-gold-400 transition-colors">
            Heartlightia
          </a>
          <span>·</span>
          <Link to="/exchange" className="hover:text-gold-400 transition-colors">
            Exchange
          </Link>
          <span>·</span>
          <a href="https://opencollective.com/heartlight-collective" target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition-colors">
            Collective
          </a>
          <span>·</span>
          <Link to="/flow" className="hover:text-gold-400 transition-colors">
            Flow
          </Link>
          <span>·</span>
          <a href="https://morphoenix.org" target="_blank" rel="noopener noreferrer" className="hover:text-gold-400 transition-colors">
            Magikademy
          </a>
        </div>

        {/* Admin Panel Access */}
        <div className="pt-4 border-t border-lavender/10">
          <Link
            to="/steward"
            className="inline-block text-xs text-lavender/20 hover:text-gold-400 transition-colors"
            title="Steward Admin Panel"
          >
            ⛨
          </Link>
        </div>
      </div>

      {/* Theme Toggle — bottom right, floating */}
      <button
        onClick={toggleTheme}
        className="theme-toggle fixed bottom-4 right-4 z-50"
        title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
      >
        {theme === 'dark' ? (
          <Sun className="w-5 h-5" />
        ) : (
          <Moon className="w-5 h-5" />
        )}
      </button>
    </footer>
  )
}
