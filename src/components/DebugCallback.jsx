import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function DebugCallback() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [debugInfo, setDebugInfo] = useState({});
  const [isProcessing, setIsProcessing] = useState(true);

  useEffect(() => {
    const handleCallback = () => {
      const urlParams = new URLSearchParams(window.location.search);
      const debugData = {
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        search: window.location.search,
        hash: window.location.hash,
        allParams: Object.fromEntries(urlParams.entries()),
        token: urlParams.get('token'),
        email: urlParams.get('email'),
        name: urlParams.get('name'),
        role: urlParams.get('role'),
        error: urlParams.get('error')
      };

      setDebugInfo(debugData);
      console.log('Debug Callback - Full URL info:', debugData);

      // Kiểm tra nếu có đủ thông tin để đăng nhập
      if (debugData.token && debugData.email && debugData.name) {
        try {
          const userData = {
            token: debugData.token,
            email: debugData.email,
            name: debugData.name,
            role: debugData.role || 'USER',
            provider: 'google'
          };

          // Lưu vào localStorage
          localStorage.setItem('token', debugData.token);
          localStorage.setItem('user', JSON.stringify(userData));

          // Cập nhật context
          login(userData);

          console.log('Login successful from debug callback');
          navigate('/', { replace: true });
        } catch (error) {
          console.error('Error in debug callback login:', error);
          setIsProcessing(false);
        }
      } else {
        console.log('Insufficient parameters for login');
        setIsProcessing(false);
      }
    };

    handleCallback();
  }, [login, navigate]);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-4xl">
        <h2 className="text-2xl font-bold text-center mb-6 text-white">
          Debug Callback Information
        </h2>
        
        {isProcessing ? (
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
            <p className="text-white mt-4">Đang xử lý đăng nhập...</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-2">URL Information</h3>
              <div className="space-y-2 text-sm">
                <div><strong>Current URL:</strong> <code className="text-blue-300 break-all">{debugInfo.currentUrl}</code></div>
                <div><strong>Pathname:</strong> <code className="text-green-300">{debugInfo.pathname}</code></div>
                <div><strong>Search:</strong> <code className="text-yellow-300">{debugInfo.search}</code></div>
                <div><strong>Hash:</strong> <code className="text-purple-300">{debugInfo.hash}</code></div>
              </div>
            </div>

            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-2">URL Parameters</h3>
              <div className="space-y-2 text-sm">
                <div><strong>Token:</strong> <code className="text-blue-300">{debugInfo.token ? debugInfo.token.substring(0, 20) + '...' : 'null'}</code></div>
                <div><strong>Email:</strong> <code className="text-green-300">{debugInfo.email || 'null'}</code></div>
                <div><strong>Name:</strong> <code className="text-yellow-300">{debugInfo.name || 'null'}</code></div>
                <div><strong>Role:</strong> <code className="text-purple-300">{debugInfo.role || 'null'}</code></div>
                <div><strong>Error:</strong> <code className="text-red-300">{debugInfo.error || 'null'}</code></div>
              </div>
            </div>

            <div className="bg-gray-700 p-4 rounded-lg">
              <h3 className="text-lg font-semibold text-white mb-2">All Parameters</h3>
              <pre className="text-xs text-gray-300 bg-gray-800 p-2 rounded overflow-auto">
                {JSON.stringify(debugInfo.allParams, null, 2)}
              </pre>
            </div>

            <div className="text-center space-x-4">
              <button
                onClick={() => window.location.href = '/login'}
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Quay về Login
              </button>
              <button
                onClick={() => window.location.href = '/test'}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                Test Backend
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default DebugCallback;
