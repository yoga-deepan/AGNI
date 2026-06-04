import { useEffect, useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ChevronRight, Star, Truck, Shield, Phone, Award, Zap,
  ArrowRight, Sparkles, Package, Users
} from 'lucide-react'
import { motion, useInView } from 'framer-motion'
import { supabase } from '@/lib/supabase'
import ProductCard from '@/components/products/ProductCard'
import { Helmet } from 'react-helmet-async'

/* ── Constants ──────────────────────────────── */
const CATEGORIES = [
  { name: 'Sparklers',       slug: 'sparklers',       emoji: '✨', bg: 'from-yellow-500/20 to-amber-500/10',  color: 'text-yellow-400' },
  { name: 'Flower Pots',     slug: 'flower-pots',     emoji: '🌸', bg: 'from-pink-500/20 to-rose-500/10',     color: 'text-pink-400'   },
  { name: 'Ground Chakkars', slug: 'ground-chakkars', emoji: '🌀', bg: 'from-blue-500/20 to-cyan-500/10',     color: 'text-blue-400'   },
  { name: 'Rockets',         slug: 'rockets',         emoji: '🚀', bg: 'from-purple-500/20 to-violet-500/10', color: 'text-purple-400' },
  { name: 'Bombs',           slug: 'bombs',           emoji: '💥', bg: 'from-red-500/20 to-orange-500/10',    color: 'text-red-400'    },
  { name: 'Kids Crackers',   slug: 'kids-crackers',   emoji: '🎠', bg: 'from-green-500/20 to-teal-500/10',    color: 'text-green-400'  },
  { name: 'Twinkling Stars', slug: 'twinkling-stars', emoji: '⭐', bg: 'from-amber-500/20 to-yellow-500/10',  color: 'text-amber-400'  },
  { name: 'Fancy Crackers',  slug: 'fancy-crackers',  emoji: '🎆', bg: 'from-fuchsia-500/20 to-pink-500/10', color: 'text-fuchsia-400'},
  { name: 'Gift Boxes',      slug: 'gift-boxes',      emoji: '🎁', bg: 'from-orange-500/20 to-red-500/10',    color: 'text-orange-400' },
  { name: 'Combo Offers',    slug: 'combo-offers',    emoji: '🎉', bg: 'from-teal-500/20 to-green-500/10',    color: 'text-teal-400'   },
]

const TESTIMONIALS = [
  { name: 'Priya Sharma',    city: 'Chennai',   rating: 5, text: 'Absolutely love the quality! Ordered 3kg combo and everything was fresh from Sivakasi. Delivery was on time before Diwali.' },
  { name: 'Rajan Kumar',     city: 'Bangalore', rating: 5, text: 'Best online crackers store I\'ve used. The rockets were fantastic! Will definitely order again next year.' },
  { name: 'Meena Devi',      city: 'Hyderabad', rating: 5, text: 'Ordered for my son\'s birthday celebration. The kids\' crackers package was perfect — all safety certified!' },
  { name: 'Arjun Nair',      city: 'Mumbai',    rating: 4, text: 'Good variety of products at reasonable prices. The combo boxes are great value for money.' },
  { name: 'Lakshmi Patel',   city: 'Pune',      rating: 5, text: 'Bulk order for our housing society went perfectly. Excellent service and very prompt delivery.' },
]

/* ── Animated Counter ───────────────────────── */
function AnimatedCounter({ target, suffix = '' }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  useEffect(() => {
    if (!inView) return
    let start = 0
    const step = target / 60
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])
  return <span ref={ref}>{count.toLocaleString()}{suffix}</span>
}

/* ── Section wrapper with scroll animation ──── */
function Section({ children, className = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.section
      ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
      className={className}
    >
      {children}
    </motion.section>
  )
}

/* ── Hero Banner ────────────────────────────── */
function HeroBanner() {
  const navigate = useNavigate()
  const [sparkles, setSparkles] = useState([])

  useEffect(() => {
    setSparkles(
      Array.from({ length: 20 }, (_, i) => ({
        id: i,
        x: Math.random() * 100,
        y: Math.random() * 100,
        size: Math.random() * 4 + 2,
        delay: Math.random() * 2,
        dur: Math.random() * 2 + 1,
      }))
    )
  }, [])

  return (
    <div className="relative min-h-[88vh] flex items-center overflow-hidden bg-dark-900">
      {/* Animated gradient background */}
      <div className="absolute inset-0 bg-hero-pattern" />
      <div className="absolute inset-0 bg-gradient-to-br from-orange-900/30 via-dark-900 to-dark-900" />
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-brand-500/5 to-transparent" />

      {/* Floating sparkle particles */}
      {sparkles.map(s => (
        <motion.div
          key={s.id}
          className="absolute rounded-full bg-brand-500"
          style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.size, height: s.size }}
          animate={{ opacity: [0, 1, 0], scale: [0, 1, 0] }}
          transition={{ duration: s.dur, delay: s.delay, repeat: Infinity, repeatDelay: Math.random() * 3 }}
        />
      ))}

      {/* Big firework emoji decoration */}
      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[18rem] opacity-5 select-none pointer-events-none hidden lg:block">
        🎆
      </div>

      <div className="relative max-w-7xl mx-auto px-4 py-20">
        <div className="max-w-3xl">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/30 rounded-full px-4 py-2 mb-6"
          >
            <Sparkles className="w-4 h-4 text-brand-500" />
            <span className="text-brand-400 text-sm font-medium">Diwali 2024 Sale — Up to 40% Off!</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="font-display text-5xl md:text-7xl font-black leading-tight mb-6 text-shadow"
          >
            Celebrate with
            <br />
            <span className="gradient-text">Sivakasi's Finest</span>
            <br />
            Crackers 🎆
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-gray-300 text-lg md:text-xl leading-relaxed mb-8 max-w-xl"
          >
            100% authentic Sivakasi fireworks delivered to your doorstep.
            Safety certified, bulk orders welcome, free delivery on orders above ₹500.
          </motion.p>

          {/* CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="flex flex-wrap gap-4"
          >
            <button
              onClick={() => navigate('/shop')}
              className="btn-primary text-base px-8 py-4 text-lg group"
            >
              Shop Now
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={() => navigate('/bulk-order')}
              className="btn-secondary text-base px-8 py-4 text-lg"
            >
              Bulk Order Enquiry
            </button>
          </motion.div>

          {/* Trust mini badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="flex flex-wrap gap-4 mt-8"
          >
            {[
              { icon: '🛡️', text: 'Safety Certified' },
              { icon: '🚚', text: 'Free Delivery ₹500+' },
              { icon: '📦', text: 'Bulk Orders' },
              { icon: '⚡', text: 'Fast Dispatch' },
            ].map(b => (
              <div key={b.text} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                <span className="text-base">{b.icon}</span>
                <span className="text-gray-300 text-sm">{b.text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>

      {/* Bottom wave */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-dark-900 to-transparent" />
    </div>
  )
}

/* ── Stats Bar ──────────────────────────────── */
function StatsBar() {
  return (
    <Section className="bg-dark-800 border-y border-white/5 py-8">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
        {[
          { icon: Package, label: 'Products',       target: 500,  suffix: '+' },
          { icon: Users,   label: 'Happy Customers', target: 25000, suffix: '+' },
          { icon: Star,    label: 'Reviews',         target: 10000, suffix: '+' },
          { icon: Truck,   label: 'Orders Delivered',target: 50000, suffix: '+' },
        ].map(({ icon: Icon, label, target, suffix }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <Icon className="w-6 h-6 text-brand-500 mb-1" />
            <div className="text-2xl md:text-3xl font-display font-bold gradient-text">
              <AnimatedCounter target={target} suffix={suffix} />
            </div>
            <div className="text-gray-400 text-sm">{label}</div>
          </div>
        ))}
      </div>
    </Section>
  )
}

/* ── Categories Grid ────────────────────────── */
function CategoriesGrid() {
  return (
    <Section className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h2 className="section-heading">Shop by Category</h2>
        <p className="section-subheading">Find exactly what you're looking for</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
        {CATEGORIES.map((cat, i) => (
          <motion.div
            key={cat.slug}
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Link
              to={`/shop/${cat.slug}`}
              className={`flex flex-col items-center gap-3 p-4 md:p-6 rounded-2xl border border-white/5
                bg-gradient-to-br ${cat.bg} hover:scale-105 hover:border-white/20
                transition-all duration-300 group text-center`}
            >
              <span className="text-4xl md:text-5xl group-hover:scale-110 transition-transform duration-300">
                {cat.emoji}
              </span>
              <span className={`text-xs md:text-sm font-semibold ${cat.color} leading-tight`}>
                {cat.name}
              </span>
            </Link>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ── Best Sellers Section ───────────────────── */
function BestSellers({ products }) {
  if (!products.length) return null
  return (
    <Section className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="section-heading flex items-center gap-3">
            <Star className="w-8 h-8 text-brand-500" /> Best Sellers
          </h2>
          <p className="section-subheading">Our most loved crackers this season</p>
        </div>
        <Link to="/shop?sort=popular" className="btn-secondary hidden md:flex">
          View All <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
      <div className="mt-6 text-center md:hidden">
        <Link to="/shop?sort=popular" className="btn-secondary">View All Best Sellers</Link>
      </div>
    </Section>
  )
}

/* ── Combo Offers Banner ────────────────────── */
function ComboOffersBanner() {
  return (
    <Section className="max-w-7xl mx-auto px-4 py-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-orange-900/50 via-dark-800 to-brand-900/30 border border-brand-500/20 p-8 md:p-12">
        <div className="absolute inset-0 bg-hero-pattern opacity-50" />
        <div className="relative flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-brand-500/10 border border-brand-500/30 rounded-full px-3 py-1 mb-3 text-sm text-brand-400">
              🎉 Limited Time Offer
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-2">
              Diwali Combo Packs
            </h2>
            <p className="text-gray-300 text-lg mb-2">
              Curated combos for the perfect celebration
            </p>
            <p className="text-brand-500 font-bold text-2xl">Starting from ₹299</p>
          </div>
          <div className="flex flex-col items-center gap-4">
            <div className="text-7xl animate-float">🎁</div>
            <Link to="/shop/combo-offers" className="btn-primary text-lg px-8 py-4 animate-glow">
              Shop Combos <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </div>
    </Section>
  )
}

/* ── Bulk Order Banner ──────────────────────── */
function BulkOrderBanner() {
  return (
    <Section className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-purple-900/40 to-dark-800 border border-purple-500/20 p-6">
          <div className="text-4xl mb-3">📦</div>
          <h3 className="font-display text-2xl font-bold text-white mb-2">Bulk Orders</h3>
          <p className="text-gray-400 mb-4">Get special wholesale prices for orders above 10kg. Perfect for dealers, event planners, and housing societies.</p>
          <Link to="/bulk-order" className="btn-secondary">Get Quote →</Link>
        </div>
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-900/40 to-dark-800 border border-green-500/20 p-6">
          <div className="text-4xl mb-3">🌿</div>
          <h3 className="font-display text-2xl font-bold text-white mb-2">Green Crackers</h3>
          <p className="text-gray-400 mb-4">Eco-friendly CSIR-certified green crackers. Celebrate responsibly with 30% less harmful emissions.</p>
          <Link to="/shop?filter=green" className="btn-secondary border-green-500 text-green-400 hover:bg-green-500 hover:text-dark-900">Shop Green →</Link>
        </div>
      </div>
    </Section>
  )
}

/* ── New Arrivals ───────────────────────────── */
function NewArrivals({ products }) {
  if (!products.length) return null
  return (
    <Section className="max-w-7xl mx-auto px-4 py-16">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="section-heading flex items-center gap-3">
            <Zap className="w-8 h-8 text-brand-500" /> New Arrivals
          </h2>
          <p className="section-subheading">Fresh from Sivakasi this season</p>
        </div>
        <Link to="/shop?sort=new" className="btn-secondary hidden md:flex">
          View All <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 md:gap-4">
        {products.map((p, i) => <ProductCard key={p.id} product={p} index={i} />)}
      </div>
    </Section>
  )
}

/* ── Trust Badges ───────────────────────────── */
function TrustBadges() {
  return (
    <Section className="bg-dark-800 border-y border-white/5 py-12">
      <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { icon: Award,  title: '100% Authentic',    desc: 'Directly sourced from Sivakasi manufacturers' },
          { icon: Shield, title: 'Safety Certified',   desc: 'All products meet government safety standards' },
          { icon: Truck,  title: 'Pan India Delivery', desc: 'Delivered safely across 500+ cities' },
          { icon: Phone,  title: '24/7 Support',       desc: 'WhatsApp & call support always available' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex flex-col items-center text-center gap-3 p-4">
            <div className="w-12 h-12 bg-brand-500/10 rounded-xl flex items-center justify-center border border-brand-500/20">
              <Icon className="w-6 h-6 text-brand-500" />
            </div>
            <h3 className="font-semibold text-white">{title}</h3>
            <p className="text-gray-400 text-sm">{desc}</p>
          </div>
        ))}
      </div>
    </Section>
  )
}

/* ── Testimonials ───────────────────────────── */
function Testimonials() {
  return (
    <Section className="max-w-7xl mx-auto px-4 py-16">
      <div className="text-center mb-10">
        <h2 className="section-heading">What Our Customers Say</h2>
        <p className="section-subheading">25,000+ happy families across India</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {TESTIMONIALS.slice(0, 3).map((t, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.1 }}
            className="card p-6"
          >
            <div className="flex items-center gap-1 mb-3">
              {[1,2,3,4,5].map(s => (
                <Star key={s} className={`w-4 h-4 ${s <= t.rating ? 'text-brand-500 fill-brand-500' : 'text-gray-600'}`} />
              ))}
            </div>
            <p className="text-gray-300 text-sm leading-relaxed mb-4">"{t.text}"</p>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-500/20 rounded-full flex items-center justify-center text-brand-500 font-bold">
                {t.name[0]}
              </div>
              <div>
                <p className="text-white font-medium text-sm">{t.name}</p>
                <p className="text-gray-500 text-xs">{t.city}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </Section>
  )
}

/* ── Newsletter CTA ─────────────────────────── */
function NewsletterCTA() {
  const WHATSAPP = import.meta.env.VITE_WHATSAPP_NUMBER || '919876543210'
  return (
    <Section className="max-w-7xl mx-auto px-4 py-8 mb-8">
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-brand-500 to-fire-500 p-8 md:p-12 text-center">
        <div className="absolute inset-0 bg-hero-pattern opacity-20" />
        <div className="relative">
          <div className="text-5xl mb-4">🎆</div>
          <h2 className="font-display text-3xl md:text-4xl font-black text-dark-900 mb-2">
            Get Early Access to Diwali Sale!
          </h2>
          <p className="text-dark-800/80 text-lg mb-6">
            Join our WhatsApp channel for exclusive deals, early booking offers and cracker guides.
          </p>
          <a
            href={`https://wa.me/${WHATSAPP}?text=Hi! I want early access to Diwali sale deals!`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-dark-900 text-white font-bold px-8 py-4 rounded-xl hover:bg-dark-800 transition-colors text-lg"
          >
            <svg className="w-6 h-6 text-green-400" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
            </svg>
            Join WhatsApp Channel
          </a>
        </div>
      </div>
    </Section>
  )
}

/* ── Main HomePage ──────────────────────────── */
export default function HomePage() {
  const [bestSellers, setBestSellers] = useState([])
  const [newArrivals, setNewArrivals] = useState([])
  const [loading, setLoading]         = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      const [bsRes, naRes] = await Promise.all([
        supabase.from('products').select('*, product_images(url)').eq('is_bestseller', true).eq('is_active', true).limit(10),
        supabase.from('products').select('*, product_images(url)').eq('is_active', true).order('created_at', { ascending: false }).limit(8),
      ])
      setBestSellers(bsRes.data || [])
      setNewArrivals(naRes.data || [])
      setLoading(false)
    }
    fetchData()
  }, [])

  return (
    <>
      <Helmet>
        <title>SivaCrackers — Sivakasi's #1 Online Fireworks Store</title>
        <meta name="description" content="Buy genuine Sivakasi crackers online. 100% authentic, safety certified fireworks. Bulk orders, Diwali combos, free delivery across India." />
      </Helmet>

      <HeroBanner />
      <StatsBar />
      <CategoriesGrid />

      {loading ? (
        <div className="max-w-7xl mx-auto px-4 py-16 grid grid-cols-2 md:grid-cols-5 gap-4">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="card overflow-hidden">
              <div className="shimmer aspect-square" />
              <div className="p-3 space-y-2">
                <div className="shimmer h-4 rounded w-3/4" />
                <div className="shimmer h-3 rounded w-1/2" />
                <div className="shimmer h-8 rounded" />
              </div>
            </div>
          ))}
        </div>
      ) : (
        <>
          <BestSellers products={bestSellers} />
          <ComboOffersBanner />
          <NewArrivals products={newArrivals} />
        </>
      )}

      <TrustBadges />
      <BulkOrderBanner />
      <Testimonials />
      <NewsletterCTA />
    </>
  )
}
