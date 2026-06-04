import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Phone, ArrowLeft, Sparkles, Shield, RefreshCw } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import { useAuthStore } from '@/store/authStore'

export default function LoginPage() {
  const navigate             = useNavigate()
  const [searchParams]       = useSearchParams()
  const redirect             = searchParams.get('redirect') || '/'

  const [step, setStep]      = useState('phone') // 'phone' | 'otp'
  const [phone, setPhone]    = useState('')
  const [formattedPhone, setFormattedPhone] = useState('')
  const [otp, setOtp]        = useState(['', '', '', '', '', ''])
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  const { sendOTP, verifyOTP, isLoggedIn } = useAuthStore()
  const otpRefs = useRef([])

  useEffect(() => {
    if (isLoggedIn()) navigate(redirect, { replace: true })
  }, [])

  useEffect(() => {
    if (countdown <= 0) return
    const t = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(t)
  }, [countdown])

  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (phone.length < 10) { toast.error('Enter a valid 10-digit mobile number'); return }
    setLoading(true)
    try {
      const fp = await sendOTP(phone)
      setFormattedPhone(fp)
      setStep('otp')
      setCountdown(30)
      toast.success('OTP sent to your mobile!')
      setTimeout(() => otpRefs.current[0]?.focus(), 300)
    } catch (err) {
      toast.error(err.message || 'Failed to send OTP')
    } finally {
      setLoading(false)
    }
  }

  const handleOTPChange = (idx, val) => {
    if (!/^\d?$/.test(val)) return
    const next = [...otp]
    next[idx] = val
    setOtp(next)
    if (val && idx < 5) otpRefs.current[idx + 1]?.focus()
    if (!val && idx > 0) otpRefs.current[idx - 1]?.focus()
    // Auto-submit when all 6 digits entered
    if (next.every(d => d) && val) {
      handleVerifyOTP(next.join(''))
    }
  }

  const handleOTPKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs.current[idx - 1]?.focus()
    }
    if (e.key === 'ArrowLeft' && idx > 0) otpRefs.current[idx - 1]?.focus()
    if (e.key === 'ArrowRight' && idx < 5) otpRefs.current[idx + 1]?.focus()
  }

  const handleOTPPaste = (e) => {
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      handleVerifyOTP(pasted)
    }
  }

  const handleVerifyOTP = async (code) => {
    if (loading) return
    setLoading(true)
    try {
      await verifyOTP(formattedPhone, code)
      toast.success('Login successful! 🎉')
      navigate(redirect, { replace: true })
    } catch (err) {
      toast.error('Invalid OTP. Please try again.')
      setOtp(['','','','','',''])
      otpRefs.current[0]?.focus()
    } finally {
      setLoading(false)
    }
  }

  const handleResendOTP = async () => {
    if (countdown > 0) return
    try {
      await sendOTP(phone)
      setCountdown(30)
      toast.success('OTP resent!')
    } catch {
      toast.error('Failed to resend OTP')
    }
  }

  return (
    <div className="min-h-screen bg-dark-900 flex">
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-gradient-to-br from-orange-900/40 via-dark-900 to-dark-900 items-center justify-center p-12">
        <div className="absolute inset-0 bg-hero-pattern opacity-50" />
        <div className="relative text-center">
          <div className="text-9xl mb-6 animate-float">🎆</div>
          <h1 className="font-display text-5xl font-black gradient-text mb-4">SivaCrackers</h1>
          <p className="text-gray-300 text-xl leading-relaxed max-w-md">
            India's most trusted online store for authentic Sivakasi fireworks.
            Light up your celebrations!
          </p>
          <div className="mt-8 flex flex-col gap-3 text-left">
            {[
              { icon: '🛡️', text: 'Safety certified products' },
              { icon: '🚚', text: 'Free delivery on ₹500+' },
              { icon: '📦', text: 'Bulk orders with wholesale pricing' },
              { icon: '⚡', text: 'Fast dispatch within 24 hours' },
            ].map(b => (
              <div key={b.text} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3">
                <span className="text-2xl">{b.icon}</span>
                <span className="text-gray-300">{b.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Panel — Login Form */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Logo (mobile) */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="w-10 h-10 bg-festival-gradient rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-dark-900" />
            </div>
            <span className="font-display text-2xl font-bold gradient-text">SivaCrackers</span>
          </div>

          <AnimatePresence mode="wait">
            {step === 'phone' ? (
              <motion.div
                key="phone"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <h2 className="font-display text-3xl font-bold text-white mb-2">Welcome back!</h2>
                <p className="text-gray-400 mb-8">Login with your mobile number to continue</p>

                <form onSubmit={handleSendOTP} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-1.5">
                      Mobile Number
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-gray-400">
                        <span>🇮🇳</span>
                        <span className="text-sm">+91</span>
                        <div className="w-px h-5 bg-white/20" />
                      </div>
                      <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                        placeholder="98765 43210"
                        className="input pl-20 text-lg tracking-widest"
                        maxLength={10}
                        inputMode="numeric"
                        autoFocus
                        required
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={phone.length < 10 || loading}
                    className="btn-primary w-full py-4 text-base disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <RefreshCw className="w-4 h-4 animate-spin" /> Sending OTP...
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <Phone className="w-5 h-5" /> Send OTP
                      </div>
                    )}
                  </button>
                </form>

                <div className="flex items-center gap-3 my-6">
                  <div className="h-px flex-1 bg-white/10" />
                  <span className="text-gray-500 text-sm">By continuing</span>
                  <div className="h-px flex-1 bg-white/10" />
                </div>

                <p className="text-gray-500 text-sm text-center leading-relaxed">
                  You agree to our{' '}
                  <Link to="/terms" className="text-brand-400 hover:text-brand-300">Terms of Service</Link>
                  {' '}and{' '}
                  <Link to="/privacy-policy" className="text-brand-400 hover:text-brand-300">Privacy Policy</Link>
                </p>
              </motion.div>
            ) : (
              <motion.div
                key="otp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <button
                  onClick={() => { setStep('phone'); setOtp(['','','','','','']) }}
                  className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors mb-6"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>

                <div className="flex items-center gap-3 bg-green-500/10 border border-green-500/20 rounded-xl px-4 py-3 mb-6">
                  <Shield className="w-5 h-5 text-green-400 shrink-0" />
                  <div>
                    <p className="text-green-400 text-sm font-medium">OTP Sent!</p>
                    <p className="text-gray-400 text-xs">
                      6-digit code sent to +91 {phone}
                    </p>
                  </div>
                </div>

                <h2 className="font-display text-3xl font-bold text-white mb-2">Enter OTP</h2>
                <p className="text-gray-400 mb-8">Check your SMS for the verification code</p>

                {/* OTP Input */}
                <div className="flex gap-2 sm:gap-3 mb-6" onPaste={handleOTPPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={el => otpRefs.current[i] = el}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={e => handleOTPChange(i, e.target.value)}
                      onKeyDown={e => handleOTPKeyDown(i, e)}
                      className={`w-full aspect-square text-center text-2xl font-bold rounded-xl border-2 bg-dark-700 text-white transition-all outline-none
                        ${digit ? 'border-brand-500 bg-brand-500/10' : 'border-white/10'}
                        focus:border-brand-500 focus:ring-2 focus:ring-brand-500/20`}
                    />
                  ))}
                </div>

                <button
                  onClick={() => handleVerifyOTP(otp.join(''))}
                  disabled={otp.some(d => !d) || loading}
                  className="btn-primary w-full py-4 text-base mb-4 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <div className="flex items-center gap-2">
                      <RefreshCw className="w-4 h-4 animate-spin" /> Verifying...
                    </div>
                  ) : 'Verify & Login'}
                </button>

                <div className="text-center">
                  {countdown > 0 ? (
                    <p className="text-gray-500 text-sm">
                      Resend OTP in <span className="text-brand-400 font-bold">{countdown}s</span>
                    </p>
                  ) : (
                    <button
                      onClick={handleResendOTP}
                      className="text-brand-400 hover:text-brand-300 text-sm font-medium transition-colors"
                    >
                      Didn't receive? Resend OTP
                    </button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  )
}
