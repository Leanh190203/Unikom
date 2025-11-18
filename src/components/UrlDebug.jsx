import React, { useEffect, useState } from 'react';

function UrlDebug() {
  const [debugInfo, setDebugInfo] = useState({});

  useEffect(() => {
    const updateDebugInfo = () => {
      const urlParams = new URLSearchParams(window.location.search);
      setDebugInfo({
        currentUrl: window.location.href,
        pathname: window.location.pathname,
        search: window.location.search,
        allParams: Object.fromEntries(urlParams.entries()),
        token: urlParams.get('token') ? urlParams.get('token').substring(0, 20) + '...' : null,
        email: urlParams.get('email'),
        name: urlParams.get('name'),
        role: urlParams.get('role'),
        error: urlParams.get('error')
      });
    };

    updateDebugInfo();
  }, []);

  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-900">
      <div className="bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-4xl">
        <h2 className="text-2xl font-bold text-center mb-6 text-white">
          URL Debug Information
        </h2>
        
        <div className="space-y-4">
          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">URL Information</h3>
            <div className="space-y-2 text-sm">
              <div><strong>Current URL:</strong> <code className="text-blue-300 break-all">{debugInfo.currentUrl}</code></div>
              <div><strong>Pathname:</strong> <code className="text-green-300">{debugInfo.pathname}</code></div>
              <div><strong>Search:</strong> <code className="text-yellow-300">{debugInfo.search}</code></div>
            </div>
          </div>

          <div className="bg-gray-700 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-white mb-2">URL Parameters</h3>
            <div className="space-y-2 text-sm">
              <div><strong>Token:</strong> <code className="text-blue-300">{debugInfo.token || 'null'}</code></div>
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
      </div>
    </div>
  );
}

export default UrlDebug;
