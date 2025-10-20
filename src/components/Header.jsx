import React from 'react';
import { Share2, Settings, Grid3x3, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

function Header() {
  const { user, logout } = useAuth();
  
  const handleLogout = () => {
    logout();
  };

  const getUserFromStorage = () => {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  };
  const localUser = getUserFromStorage();
  return (
    <div className="bg-gray-800 border-b border-gray-700 px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <h1 className="text-2xl font-semibold">
          Quản lý và Trang bị Dự án Chuyển đổi số Bộ Công An
        </h1>
      </div>
      <div className="flex items-center gap-4">
        <button className="p-1.5 hover:bg-gray-700 rounded" aria-label="Cài đặt">
          <Settings className="w-5 h-5" />
        </button>
        <button className="p-1.5 hover:bg-gray-700 rounded" aria-label="Bố cục">
          <Grid3x3 className="w-5 h-5" />
        </button>
        {(user || localUser) ? (
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-700 rounded">
              <User className="w-4 h-4 text-blue-400" />
              <span className="text-sm font-medium">{user?.name || localUser?.name}</span>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-3 py-1.5 bg-red-600 hover:bg-red-700 rounded text-white text-sm"
            >
              <LogOut className="w-4 h-4" />
              Đăng xuất
            </button>
          </div>
        ) : (
          <button className="p-1.5 hover:bg-gray-700 rounded" aria-label="Đăng nhập">
            <User className="w-5 h-5 text-blue-600" />
          </button>
        )}
      </div>
    </div>
  );
}

export default Header;