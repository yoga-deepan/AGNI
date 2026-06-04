import { Sparkles } from 'lucide-react'

export default function PageLoader() {
  return (
    <div className="fixed inset-0 bg-dark-900 z-[9999] flex flex-col items-center justify-center gap-4">
      <div className="relative">
        <div className="w-16 h-16 bg-festival-gradient rounded-2xl flex items-center justify-center animate-glow">
          <Sparkles className="w-8 h-8 text-dark-900" />
        </div>
        <div className="absolute inset-0 rounded-2xl border-2 border-brand-500/40 animate-ping" />
      </div>
      <div className="flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            className="w-2 h-2 rounded-full bg-brand-500"
            style={{ animation: `bounce 0.8s ease-in-out ${i * 0.15}s infinite` }}
          />
        ))}
      </div>
    </div>
  )
}
