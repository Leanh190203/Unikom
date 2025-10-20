// src/components/AuthCallback.js
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

function AuthCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        console.log(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Current URL:`, window.location.href);
        console.log(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Search params:`, window.location.search);
        console.log(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Pathname:`, window.location.pathname);

        // Hỗ trợ lấy param từ cả query và hash (trường hợp backend redirect dạng fragment)
        const searchParams = new URLSearchParams(window.location.search || '');
        const hash = window.location.hash?.startsWith('#') ? window.location.hash.substring(1) : window.location.hash;
        const hashParams = new URLSearchParams(hash || '');

        const getParam = (key) => searchParams.get(key) || hashParams.get(key);

        let token = getParam('token') || getParam('access_token');
        let email = getParam('email');
        let name = getParam('name');
        let role = getParam('role');

        console.log(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Parsed URL parameters:`, { 
          token: token ? token.substring(0, 20) + '...' : null, 
          email, 
          name, 
          role 
        });

        const errorFromParams = getParam('error');
        if (errorFromParams) {
          throw new Error(`Lỗi từ backend: ${errorFromParams}`);
        }

        // Nếu có token nhưng thiếu email/name, thử giải mã JWT để lấy thông tin
        if (token && (!email || !name)) {
          try {
            const [, payloadB64] = token.split('.');
            const json = JSON.parse(atob(payloadB64.replace(/-/g, '+').replace(/_/g, '/')));
            email = email || json.sub || json.email;
            name = name || json.name;
            console.log('Đã lấy thông tin từ JWT:', { email, name });
          } catch (e) {
            console.warn('Không thể giải mã JWT để lấy thông tin người dùng:', e);
          }
        }

        if (!token || !email || !name) {
          console.warn('Thiếu tham số cần thiết trong URL. Thử lấy thông tin từ phiên đăng nhập (cookie) ...');
          try {
            const meResp = await axios.get('http://localhost:8080/auth/me', {
              withCredentials: true,
              timeout: 10000,
            });

            const me = meResp?.data?.data || meResp?.data;
            if (me && (me.token || token) && (me.email || email) && (me.name || name)) {
              token = me.token || token;
              email = me.email || email;
              name = me.name || name;
              role = me.role || role || 'USER';
              console.log('Đã lấy thông tin người dùng từ /api/auth/me');
            } else {
              throw new Error('Không lấy được thông tin người dùng từ /api/auth/me');
            }
          } catch (meErr) {
            console.error('Lỗi khi gọi /api/auth/me:', meErr);
            if (window.location.pathname === '/summarize') {
              throw new Error('Backend redirect về /summarize nhưng không có parameters. Kiểm tra backend configuration.');
            }
            throw new Error('Thiếu thông tin xác thực từ server');
          }
        }

        const userData = {
          token,
          email,
          name,
          role: role || 'USER',
          provider: 'google'
        };

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(userData));
        login(userData);

        console.log(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Login successful, redirecting to home...`);
        navigate('/', { replace: true });
      } catch (error) {
        console.error(`[${new Date().toLocaleString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}] Error in auth callback:`, error);
        setError(`Đã xảy ra lỗi: ${error.message}`);
        setIsProcessing(false);
        setTimeout(() => {
          navigate('/debug', { replace: true });
        }, 3000);
      }
    };

    handleCallback();
  }, [login, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="text-center">
        {isProcessing ? (
          <>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-white mt-4">Đang xử lý đăng nhập...</p>
          </>
        ) : (
          <>
            <div className="text-red-500 text-6xl mb-4">⚠️</div>
            <p className="text-red-500 text-lg">{error}</p>
            <p className="text-gray-400 text-sm mt-2">Chuyển hướng về trang đăng nhập...</p>
          </>
        )}
      </div>
    </div>
  );
}

export default AuthCallback;