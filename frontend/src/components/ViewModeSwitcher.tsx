'use client'

import { useAuth } from "../contexts/AuthContext";

export default function ViewModeSwitcher() {
  const { user, viewMode, setViewMode } = useAuth();
  const isAdmin = user && (user.role === 'admin' || user.role === 'super_admin');
  if (!isAdmin) return null;
  return (
    <div style={{ position: 'fixed', top: 12, right: 12, zIndex: 1000 }}>
      <div className="bg-white/90 backdrop-blur border border-gray-200 rounded-md shadow px-2 py-1 flex items-center gap-2">
        <span className="text-xs text-gray-600">視圖</span>
        <button
          onClick={() => setViewMode('user')}
          className={`text-xs px-2 py-1 rounded ${viewMode === 'user' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          title="切換成一般使用者視角"
        >使用者</button>
        <button
          onClick={() => setViewMode('admin')}
          className={`text-xs px-2 py-1 rounded ${viewMode === 'admin' ? 'bg-red-600 text-white' : 'bg-gray-100 text-gray-700'}`}
          title="切換成管理後台視角"
        >管理</button>
      </div>
    </div>
  );
}
