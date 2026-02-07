'use client';
import { useEffect, useState } from 'react';
import { User } from '@/lib/api';
import { api } from '@/lib/api';
import UserTable from '@/components/UserTable';
import { TrendingUp, Users as UsersIcon, Key, Activity } from 'lucide-react';

export default function Dashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthAndLoadUsers();
  }, []);

  const checkAuthAndLoadUsers = async () => {
    const user = localStorage.getItem('adminUser');
    if (!user) {
      window.location.href = '/login';
      return;
    }

    try {
      const usersData = await api.getUsers();
      setUsers(usersData);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-xl font-semibold text-slate-600 animate-pulse">Loading...</div>
      </div>
    );
  }

  const stats = [
    {
      title: 'Total Users',
      value: users.length,
      icon: UsersIcon,
      gradient: 'from-blue-500 to-cyan-500',
      bg: 'bg-blue-500/10',
    },
    {
      title: 'Active Keys',
      value: users.filter(u => u.active).reduce((sum, u) => sum + u.key_count, 0),
      icon: Key,
      gradient: 'from-green-500 to-emerald-500',
      bg: 'bg-green-500/10',
    },
    {
      title: 'Free Tier',
      value: users.filter(u => u.tier === 'free').length,
      icon: TrendingUp,
      gradient: 'from-orange-500 to-amber-500',
      bg: 'bg-orange-500/10',
    },
    {
      title: 'Total Usage',
      value: users.reduce((sum, u) => sum + (u.total_usage || 0), 0),
      icon: Activity,
      gradient: 'from-purple-500 to-pink-500',
      bg: 'bg-purple-500/10',
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
        <p className="text-sm text-slate-400">Monitor your platform activity and user metrics</p>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-slate-900 p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-all duration-200">
              <div className={`w-10 h-10 ${stat.bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className="w-5 h-5 text-slate-300" />
              </div>
              <p className="text-xs font-medium text-slate-400 mb-1">{stat.title}</p>
              <p className={`text-2xl font-bold bg-gradient-to-r ${stat.gradient} bg-clip-text text-transparent`}>
                {stat.value}
              </p>
            </div>
          );
        })}
      </div>

      <div className="bg-slate-900 rounded-xl border border-slate-800 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800">
          <h2 className="text-lg font-bold text-white">Users</h2>
          <p className="text-xs text-slate-400 mt-1">Manage and monitor all registered users</p>
        </div>
        <UserTable users={users} refresh={checkAuthAndLoadUsers} />
      </div>
    </div>
  );
}
