import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Package, ShoppingBag, Tag, FolderOpen, MessageSquare, Sparkles, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'

const NAV = [
  { path:'/admin', icon:LayoutDashboard, label:'Dashboard', exact:true },
  { path:'/admin/products', icon:Package, label:'Products' },
  { path:'/admin/orders', icon:ShoppingBag, label:'Orders' },
  { path:'/admin/categories', icon:FolderOpen, label:'Categories' },
  { path:'/admin/coupons', icon:Tag, label:'Coupons' },
  { path:'/admin/bulk-enquiries', icon:MessageSquare, label:'Bulk Enquiries' },
]

export default function AdminLayout() {
  const location = useLocation()
  const navigate = useNavigate()
  const { signOut } = useAuthStore()
  return (
    <div className="flex min-h-screen">
      <aside className="w-56 bg-dark-800 border-r border-white/5 flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center gap-2">
          <div className="w-8 h-8 bg-festival-gradient rounded-lg flex items-center justify-center"><Sparkles className="w-4 h-4 text-dark-900"/></div>
          <span className="font-display font-bold gradient-text text-sm">Admin Panel</span>
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {NAV.map(({path,icon:Icon,label,exact})=>{
            const active = exact ? location.pathname===path : location.pathname.startsWith(path)
            return <Link key={path} to={path} className={`admin-nav-item text-sm ${active?'active':''}`}><Icon className="w-4 h-4"/>{label}</Link>
          })}
        </nav>
        <div className="p-3 border-t border-white/10">
          <Link to="/" className="admin-nav-item text-sm block">← View Site</Link>
          <button onClick={()=>{signOut();navigate('/')}} className="admin-nav-item text-sm w-full text-red-400 hover:text-red-300 hover:bg-red-500/10"><LogOut className="w-4 h-4"/>Sign Out</button>
        </div>
      </aside>
      <main className="flex-1 p-6 overflow-auto"><Outlet/></main>
    </div>
  )
}
