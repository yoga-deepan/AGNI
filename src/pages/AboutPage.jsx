import { Award, Shield, Truck, Users } from 'lucide-react'
export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="font-display text-5xl font-black gradient-text mb-4">About SivaCrackers</h1>
        <p className="text-gray-300 text-xl max-w-2xl mx-auto">Sivakasi's most trusted online fireworks store, bringing authentic crackers to your doorstep since 2015.</p>
      </div>
      <div className="grid md:grid-cols-2 gap-6 mb-12">
        {[
          {icon:Award, title:'Our Story', desc:'Founded in the heart of Sivakasi, Tamil Nadu — the fireworks capital of India. We source directly from verified manufacturers to ensure 100% authenticity and quality.'},
          {icon:Shield, title:'Safety First', desc:'Every product on our platform is safety-certified and meets government standards. We\'re committed to making celebrations safe and joyful.'},
          {icon:Truck, title:'Pan-India Delivery', desc:'We deliver to 500+ cities across India with special packaging to ensure your crackers arrive safely and on time.'},
          {icon:Users, title:'Our Customers', desc:'25,000+ happy families trust SivaCrackers every Diwali, Pongal, and celebration. Your joy is our mission.'},
        ].map(({icon:Icon, title, desc}) => (
          <div key={title} className="card p-6">
            <Icon className="w-10 h-10 text-brand-500 mb-4"/>
            <h3 className="font-display text-xl font-bold text-white mb-2">{title}</h3>
            <p className="text-gray-400">{desc}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
