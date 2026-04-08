import { NavLink, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Timer,
  FolderKanban,
  ClipboardList,
  Users,
  Settings,
  type LucideIcon,
} from 'lucide-react'

interface NavItem {
  path: string
  name: string
  icon: LucideIcon
}

const navItems: NavItem[] = [
  { path: '/dashboard', name: 'Dashboard', icon: LayoutDashboard },
  { path: '/timer', name: 'Timer', icon: Timer },
  { path: '/projects', name: 'Projects', icon: FolderKanban },
  { path: '/time-entries', name: 'Time Entries', icon: ClipboardList },
  { path: '/team', name: 'Team', icon: Users },
  { path: '/settings', name: 'Settings', icon: Settings },
]

export default function Sidebar() {
  const location = useLocation()

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <>
      <style>{`
        .nav-item {
          position: relative;
        }

        /* The large left-pointing triangle tab on the right edge */
        .nav-item::after {
          content: '';
          position: absolute;
          right: -30px;
          top: 50%;
          transform: translateY(-50%);
          border-top: 34px solid transparent;
          border-bottom: 34px solid transparent;
          border-right: 30px solid #f4f3ef;
          opacity: 0;
          transition: opacity 0.2s ease;
          z-index: 50;
        }

        .nav-item:hover::after,
        .nav-item.active::after {
          opacity: 1;
        }

        .nav-item:hover .nav-link,
        .nav-item.active .nav-link {
          background-color: rgba(255,255,255,0.07);
        }
      `}</style>

      <aside className="fixed inset-y-0 left-0 w-56 flex flex-col z-40" style={{ backgroundColor: '#272727' }}>
        {/* Logo */}
        <div className="h-16 flex items-center px-5" style={{ borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center gap-2">
            <Timer className="w-5 h-5" style={{ color: '#4fc3d4' }} />
            <span className="font-bold text-base tracking-tight text-white">timeCraft</span>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-2 py-6 space-y-1 overflow-y-auto">
          {navItems.map(({ path, name, icon: Icon }) => {
            const active = isActive(path)
            return (
              <div key={path} className={`nav-item${active ? ' active' : ''}`}>
                <NavLink
                  to={path}
                  className="nav-link flex items-center gap-4 px-4 py-3 rounded-md text-sm transition-colors"
                >
                  <Icon
                    className="w-5 h-5 shrink-0"
                    style={{ color: active ? '#4fc3d4' : '#777777' }}
                  />
                  <span
                    className="uppercase tracking-widest text-xs font-medium"
                    style={{ color: active ? '#4fc3d4' : '#999999' }}
                  >
                    {name}
                  </span>
                </NavLink>
              </div>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-xs text-center" style={{ color: '#555' }}>MVP v0.1</p>
        </div>
      </aside>
    </>
  )
}
