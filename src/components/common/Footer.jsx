import { Link } from 'react-router-dom'
import { Sparkles, Phone, Mail, MapPin, Facebook, Instagram, Youtube } from 'lucide-react'

const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210'

export default function Footer() {
  return (
    <footer className="bg-dark-800 border-t border-white/5 mt-16">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Brand */}
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 bg-festival-gradient rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-dark-900" />
            </div>
            <span className="font-display text-xl font-bold gradient-text">SivaCrackers</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed mb-4">
            Sivakasi's most trusted online fireworks store. Genuine crackers, safety certified,
            delivered across India.
          </p>
          <div className="flex gap-3">
            <a href="#" className="w-9 h-9 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors">
              <Facebook className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors">
              <Instagram className="w-4 h-4" />
            </a>
            <a href="#" className="w-9 h-9 bg-dark-700 rounded-lg flex items-center justify-center text-gray-400 hover:text-brand-500 hover:bg-brand-500/10 transition-colors">
              <Youtube className="w-4 h-4" />
            </a>
            <a
              href={`https://wa.me/${WHATSAPP}`}
              className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center text-green-500 hover:bg-green-500/20 transition-colors"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2">
            {[
              { label: 'All Products', to: '/shop' },
              { label: 'Combo Offers', to: '/shop/combo-offers' },
              { label: 'Gift Boxes', to: '/shop/gift-boxes' },
              { label: 'Bulk Orders', to: '/bulk-order' },
              { label: 'Track Order', to: '/dashboard' },
              { label: 'About Us', to: '/about' },
              { label: 'Contact', to: '/contact' },
            ].map(l => (
              <li key={l.to}>
                <Link to={l.to} className="text-gray-400 hover:text-brand-500 text-sm transition-colors">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Categories */}
        <div>
          <h3 className="font-semibold text-white mb-4">Categories</h3>
          <ul className="space-y-2">
            {[
              ['✨', 'Sparklers', '/shop/sparklers'],
              ['🌸', 'Flower Pots', '/shop/flower-pots'],
              ['🚀', 'Rockets', '/shop/rockets'],
              ['💥', 'Bombs', '/shop/bombs'],
              ['🎠', 'Kids Crackers', '/shop/kids-crackers'],
              ['🎆', 'Fancy Crackers', '/shop/fancy-crackers'],
              ['🎁', 'Gift Boxes', '/shop/gift-boxes'],
            ].map(([icon, name, to]) => (
              <li key={to}>
                <Link to={to} className="flex items-center gap-2 text-gray-400 hover:text-brand-500 text-sm transition-colors">
                  <span>{icon}</span>{name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="font-semibold text-white mb-4">Contact Us</h3>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-gray-400 text-sm">
              <MapPin className="w-4 h-4 text-brand-500 shrink-0 mt-0.5" />
              <span>123, Cracker Street, Sivakasi, Tamil Nadu – 626 123</span>
            </li>
            <li>
              <a href="tel:+919876543210" className="flex items-center gap-3 text-gray-400 hover:text-brand-500 text-sm transition-colors">
                <Phone className="w-4 h-4 text-brand-500 shrink-0" />
                +91 98765 43210
              </a>
            </li>
            <li>
              <a href="mailto:support@sivacrackers.com" className="flex items-center gap-3 text-gray-400 hover:text-brand-500 text-sm transition-colors">
                <Mail className="w-4 h-4 text-brand-500 shrink-0" />
                support@sivacrackers.com
              </a>
            </li>
          </ul>
          <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-xl">
            <p className="text-green-400 text-xs font-medium mb-1">WhatsApp Support</p>
            <a
              href={`https://wa.me/${WHATSAPP}?text=Hi, I need help with my order`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-green-300 text-sm hover:text-green-200 transition-colors"
            >
              Chat with us →
            </a>
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-wrap justify-center gap-6">
          {[
            { icon: '🏆', text: '100% Sivakasi Crackers' },
            { icon: '🛡️', text: 'Safety Certified' },
            { icon: '🚚', text: 'Free Delivery ₹500+' },
            { icon: '📦', text: 'Bulk Orders Accepted' },
            { icon: '💳', text: 'Secure Payment' },
            { icon: '↩️', text: 'Easy Returns' },
          ].map(b => (
            <div key={b.text} className="flex items-center gap-2 text-gray-400 text-sm">
              <span className="text-lg">{b.icon}</span>
              <span>{b.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-white/5">
        <div className="max-w-7xl mx-auto px-4 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-gray-500 text-xs">
          <span>© {new Date().getFullYear()} SivaCrackers. All rights reserved.</span>
          <div className="flex gap-4">
            <Link to="/privacy-policy" className="hover:text-gray-300 transition-colors">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-gray-300 transition-colors">Terms of Service</Link>
            <Link to="/shipping-policy" className="hover:text-gray-300 transition-colors">Shipping Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
