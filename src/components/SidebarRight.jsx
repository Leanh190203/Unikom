import React, { useState } from 'react';
import { Plus, X, FileText, MessageSquare, AlertTriangle, Clock, Trash2, Eye } from 'lucide-react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';

function SidebarRight({ history = [], onDeleteHistory, onViewHistory, onClearAll, onCreateText }) {
  const [selectedHistory, setSelectedHistory] = useState(null);

  const getTypeInfo = (type) => {
    switch (type) {
      case 'summary':
        return { icon: FileText, label: 'Tóm tắt', color: 'text-yellow-500', bg: 'bg-yellow-500/10' };
      case 'evaluation':
        return { icon: MessageSquare, label: 'Đánh giá', color: 'text-blue-500', bg: 'bg-blue-500/10' };
      case 'contradiction':
        return { icon: AlertTriangle, label: 'Mâu thuẫn', color: 'text-red-500', bg: 'bg-red-500/10' };
      default:
        return { icon: FileText, label: 'Khác', color: 'text-gray-500', bg: 'bg-gray-500/10' };
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    
    return date.toLocaleDateString('vi-VN', { 
      day: '2-digit', 
      month: '2-digit', 
      year: 'numeric' 
    });
  };

  const handleViewHistory = (item) => {
    setSelectedHistory(item);
    if (onViewHistory) {
      onViewHistory(item);
    }
  };

  const handleDeleteHistory = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Bạn có chắc muốn xóa mục này?')) {
      if (onDeleteHistory) {
        onDeleteHistory(id);
      }
      // Nếu đang xem chi tiết item bị xóa, đóng modal
      if (selectedHistory?.id === id) {
        setSelectedHistory(null);
      }
    }
  };

  const handleClearAll = () => {
    if (onClearAll) {
      onClearAll();
      setSelectedHistory(null);
    }
  };

  const handleCreateText = () => {
    if (onCreateText) {
      onCreateText();
    }
  };

  return (
    <div className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 border-b border-gray-700">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-semibold text-white text-lg flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Lịch sử đoạn chat
          </h2>
          {history.length > 0 && (
            <button
              onClick={handleClearAll}
              className="text-xs text-red-400 hover:text-red-300 flex items-center gap-1 px-2 py-1 rounded hover:bg-red-500/10 transition-colors"
              title="Xóa tất cả lịch sử"
            >
              <Trash2 className="w-3 h-3" />
              Xóa tất cả
            </button>
          )}
        </div>
        <p className="text-xs text-gray-400">
          {history.length} kết quả đã lưu
        </p>
      </div>

      {/* History List */}
      <div className="flex-1 overflow-hidden">
        <SimpleBar style={{ height: '100%' }}>
          <div className="p-4 space-y-3">
            {history.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Clock className="w-8 h-8 text-gray-500" />
                </div>
                <p className="text-gray-400 text-sm mb-1">Chưa có lịch sử</p>
                <p className="text-gray-500 text-xs">
                  Kết quả sẽ được lưu tự động sau khi xử lý
                </p>
              </div>
            ) : (
              history.map((item) => {
                const typeInfo = getTypeInfo(item.type);
                const Icon = typeInfo.icon;
                
                return (
                  <div
                    key={item.id}
                    onClick={() => handleViewHistory(item)}
                    className={`bg-gray-700/50 hover:bg-gray-700 rounded-lg p-4 cursor-pointer transition-all border border-gray-600/50 hover:border-gray-500 ${
                      selectedHistory?.id === item.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 ${typeInfo.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
                          <Icon className={`w-4 h-4 ${typeInfo.color}`} />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-white">
                            {typeInfo.label}
                          </div>
                          <div className="text-xs text-gray-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatDate(item.timestamp)}
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={(e) => handleDeleteHistory(item.id, e)}
                        className="p-1 hover:bg-red-500/20 rounded text-gray-400 hover:text-red-400 transition-colors flex-shrink-0"
                        title="Xóa"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Files */}
                    {item.files && item.files.length > 0 && (
                      <div className="mb-2">
                        <div className="text-xs text-gray-400 mb-1">Files ({item.files.length}):</div>
                        <div className="flex flex-wrap gap-1">
                          {item.files.slice(0, 2).map((file, idx) => (
                            <span
                              key={idx}
                              className="text-xs bg-gray-600/50 text-gray-300 px-2 py-1 rounded"
                            >
                              {file.length > 15 ? `${file.substring(0, 15)}...` : file}
                            </span>
                          ))}
                          {item.files.length > 2 && (
                            <span className="text-xs bg-gray-600/50 text-gray-300 px-2 py-1 rounded">
                              +{item.files.length - 2}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Preview */}
                    <div className="text-xs text-gray-400 line-clamp-2">
                      {item.content.substring(0, 100)}...
                    </div>

                    {/* Action */}
                    <div className="mt-2 pt-2 border-t border-gray-600/50">
                      <button className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1">
                        <Eye className="w-3 h-3" />
                        Xem chi tiết
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </SimpleBar>
      </div>

      {/* Nút tạo văn bản ở cuối */}
      {/* <div className="p-16 border-t border-gray-700">
        <button
          onClick={handleCreateText}
          className="w-full bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-lg flex items-center justify-center gap-2 transition-colors font-medium"
        >
          <Plus className="w-5 h-5" />
          Tạo văn bản
        </button>
      </div> */}

      {/* Modal hiển thị chi tiết */}
      {selectedHistory && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-[90%] max-w-4xl max-h-[90%] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-700">
              <div className="flex items-center gap-3">
                {(() => {
                  const typeInfo = getTypeInfo(selectedHistory.type);
                  const Icon = typeInfo.icon;
                  return (
                    <>
                      <div className={`w-8 h-8 ${typeInfo.bg} rounded-lg flex items-center justify-center`}>
                        <Icon className={`w-5 h-5 ${typeInfo.color}`} />
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold text-white">{typeInfo.label}</h2>
                        <p className="text-xs text-gray-400">{formatDate(selectedHistory.timestamp)}</p>
                      </div>
                    </>
                  );
                })()}
              </div>
              <button
                onClick={() => setSelectedHistory(null)}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6 overflow-y-auto max-h-[calc(90vh-120px)]">
              <SimpleBar style={{ maxHeight: 'calc(90vh - 180px)' }}>
                {/* Files info */}
                {selectedHistory.files && selectedHistory.files.length > 0 && (
                  <div className="mb-4 p-3 bg-gray-700/50 rounded-lg">
                    <div className="text-sm text-gray-300 mb-2 font-medium">
                      Files đã xử lý ({selectedHistory.files.length}):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedHistory.files.map((file, idx) => (
                        <span
                          key={idx}
                          className="text-xs bg-gray-600 text-gray-200 px-3 py-1.5 rounded-full"
                        >
                          📄 {file}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Content */}
                <div className="bg-gray-700/30 rounded-lg p-4">
                  <pre className="whitespace-pre-wrap font-sans text-sm text-gray-200 leading-relaxed">
                    {selectedHistory.content}
                  </pre>
                </div>
              </SimpleBar>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}

export default SidebarRight;