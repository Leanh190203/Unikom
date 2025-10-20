import React, {
  createContext,
  useState,
  useContext,
  useCallback,
} from 'react';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('user');
      const savedToken = localStorage.getItem('token');
      if (savedUser && savedToken) {
        const parsedUser = JSON.parse(savedUser);
        console.log('Loaded user from storage:', parsedUser);
        return parsedUser;
      }
      return null;
    } catch (error) {
      console.error('Error parsing user from localStorage:', error);
      localStorage.removeItem('user');
      localStorage.removeItem('token');
      return null;
    }
  });

  const login = useCallback((userData) => {
    return new Promise((resolve, reject) => {
      try {
        console.log('Login attempt with:', userData);
        
        if (!userData.token) {
          throw new Error('No token provided');
        }

        const userToStore = {
          email: userData.email,
          name: userData.name,
          role: userData.role || 'USER',
          token: userData.token,
          provider: userData.provider || 'google'
        };

        // Lưu thông tin vào localStorage trước
        localStorage.setItem('token', userData.token);
        localStorage.setItem('user', JSON.stringify(userToStore));

        // Sau đó cập nhật state
        setUser(userToStore);
        console.log('User logged in successfully:', userToStore);
        
        resolve(userToStore);
      } catch (error) {
        console.error('Error during login:', error);
        reject(error);
      }
    });
  }, []);

  const logout = useCallback(() => {
    try {
      setUser(null);
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    } catch (error) {
      console.error('Error during logout:', error);
    }
  }, []);

  const getToken = () => user?.token || localStorage.getItem('token');

  return (
    <AuthContext.Provider value={{ user, login, logout, getToken }}>
      {children}
    </AuthContext.Provider>
  );
}

// ✅ THÊM EXPORT NÀY
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

// ✅ GIỮ LẠI DEFAULT EXPORT (nếu có chỗ nào dùng)
export default AuthContext;