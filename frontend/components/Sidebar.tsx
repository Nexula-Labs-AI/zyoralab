'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, LogOut, Zap } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();

  const links = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/users', label: 'Users', icon: Users },
  ];

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    window.location.href = '/login';
  };

  return (
    <div className="fixed left-4 top-4 bottom-4 w-16 bg-slate-900 rounded-2xl shadow-xl border border-slate-800 flex flex-col items-center py-6 z-50">
      <div className="mb-8">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
          <Zap className="w-5 h-5 text-white" />
        </div>
      </div>
      <nav className="flex-1 flex flex-col gap-3">
        {links.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              title={link.label}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all duration-200 group relative ${
                isActive 
                  ? 'bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg' 
                  : 'hover:bg-slate-800'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'} />
              <span className="absolute left-full ml-4 px-2.5 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700">
                {link.label}
              </span>
            </Link>
          );
        })}
      </nav>
      <button
        onClick={handleLogout}
        title="Logout"
        className="w-11 h-11 rounded-xl flex items-center justify-center hover:bg-red-500/10 transition-all duration-200 group relative"
      >
        <LogOut size={18} className="text-slate-400 group-hover:text-red-400" />
        <span className="absolute left-full ml-4 px-2.5 py-1 bg-slate-800 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none border border-slate-700">
          Logout
        </span>
      </button>
    </div>
  );
}
