const API_BASE = 'http://localhost:9000';
const MASTER_KEY = 'zyora_master_2026_super_secret_key_xyz';

export interface User {
  id: number;
  email: string;
  name: string;
  tier: string;
  model_name: string;
  active: boolean;
  key_count: number;
  total_usage: number;
}

export const api = {
  login: async (email: string, password: string) => {
    const res = await fetch(`${API_BASE}/api/admin/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    return res.json();
  },

  createUser: async (user: { email: string; name: string; tier: string; model_name: string }) => {
    const res = await fetch(`${API_BASE}/api/admin/users`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(user),
    });
    return res.json();
  },

  getUsers: async (): Promise<User[]> => {
    const res = await fetch(`${API_BASE}/api/admin/users`);
    return res.json().then(data => data.users);
  },

  testApiKey: async (api_key: string) => {
    const res = await fetch(`${API_BASE}/api/auth/validate`, {
      method: 'POST',
      headers: {
        'x-master-key': MASTER_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ api_key }),
    });
    return res.json();
  },
};
