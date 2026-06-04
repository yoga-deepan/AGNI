import { Phone, Mail, MapPin } from 'lucide-react'
import { useState } from 'react'
import toast from 'react-hot-toast'
export default function ContactPage() {
  const [form, setForm] = useState({name:'',email:'',message:''})
  const set = (k,v) => setForm(f=>({...f,[k]:v}))
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-display text-4xl font-bold text-white text-center mb-8">Contact Us</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <div className="space-y-4">
          {[{icon:Phone,label:'Phone',val:'+91 98765 43210'},{icon:Mail,label:'Email',val:'support@sivacrackers.com'},{icon:MapPin,label:'Address',val:'123 Cracker Street, Sivakasi, TN 626123'}].map(({icon:Icon,label,val})=>(
            <div key={label} className="card p-4 flex items-center gap-4">
              <Icon className="w-6 h-6 text-brand-500"/><div><p className="text-gray-400 text-xs">{label}</p><p className="text-white">{val}</p></div>
            </div>
          ))}
        </div>
        <div className="card p-6 space-y-3">
          <input value={form.name} onChange={e=>set('name',e.target.value)} className="input" placeholder="Your Name"/>
          <input value={form.email} onChange={e=>set('email',e.target.value)} className="input" placeholder="Email"/>
          <textarea value={form.message} onChange={e=>set('message',e.target.value)} rows={4} className="input resize-none" placeholder="Your message..."/>
          <button onClick={()=>toast.success('Message sent!')} className="btn-primary w-full">Send Message</button>
        </div>
      </div>
    </div>
  )
}
