'use client';
import { User } from '@/lib/api';

export default function UserTable({ users, refresh }: { users: User[]; refresh: () => void }) {
  return (
    <div className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-800/50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Tier</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Model</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Keys</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Usage</th>
              <th className="px-6 py-3 text-left text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-6 py-3 text-sm font-medium text-slate-300">{user.email}</td>
                <td className="px-6 py-3 text-sm text-slate-400">{user.name}</td>
                <td className="px-6 py-3 text-sm">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    user.tier === 'free' ? 'bg-slate-800 text-slate-300' :
                    user.tier === 'hobby' ? 'bg-blue-500/20 text-blue-400' :
                    user.tier === 'pro' ? 'bg-purple-500/20 text-purple-400' :
                    'bg-gradient-to-r from-orange-500/20 to-pink-500/20 text-orange-400'
                  }`}>
                    {user.tier.toUpperCase()}
                  </span>
                </td>
                <td className="px-6 py-3 text-sm text-slate-400">{user.model_name}</td>
                <td className="px-6 py-3 text-sm font-semibold text-slate-300">{user.key_count}</td>
                <td className="px-6 py-3 text-sm font-semibold text-slate-300">{user.total_usage || 0}</td>
                <td className="px-6 py-3 text-sm">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                    user.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}>
                    {user.active ? 'Active' : 'Inactive'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
