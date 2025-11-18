// src/pages/AppContent.jsx
import React, { useState, useEffect } from 'react';
import SidebarLeft from '../components/SidebarLeft';
import ChatArea from '../components/ChatArea';
import SidebarRight from '../components/SidebarRight';
import Header from '../components/Header';

function AppContent() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [fileSummaries, setFileSummaries] = useState({});
  const [fileObjects, setFileObjects] = useState({});
  const [history, setHistory] = useState([]);

  // Load lịch sử từ localStorage khi khởi động
  useEffect(() => {
    const savedHistory = localStorage.getItem('document_history');
    if (savedHistory) {
      try {
        const parsedHistory = JSON.parse(savedHistory);
        setHistory(parsedHistory);
        console.log('📚 Đã load lịch sử:', parsedHistory.length, 'items');
      } catch (error) {
        console.error('❌ Error loading history:', error);
        localStorage.removeItem('document_history');
      }
    }
  }, []);

  // Lưu lịch sử vào localStorage mỗi khi thay đổi
  useEffect(() => {
    if (history.length > 0) {
      try {
        localStorage.setItem('document_history', JSON.stringify(history));
        console.log('💾 Đã lưu lịch sử:', history.length, 'items');
      } catch (error) {
        console.error('❌ Error saving history:', error);
      }
    } else {
      // Xóa localStorage nếu history rỗng
      localStorage.removeItem('document_history');
    }
  }, [history]);

  const handleAddFiles = (newFiles) => {
    console.log('📁 Adding files:', newFiles);
    setUploadedFiles(prev => {
      const unique = [...new Set([...prev, ...newFiles])];
      console.log('✅ Updated uploadedFiles:', unique);
      return unique;
    });
  };

  const handleUpdateFiles = (newFiles, newSummaries, newFileObjects) => {
    console.log('🔄 Updating files:', newFiles);
    setUploadedFiles(prev => {
      const unique = [...new Set([...prev, ...newFiles])];
      console.log('✅ Updated uploadedFiles:', unique);
      return unique;
    });
    setFileSummaries(prev => {
      const updated = { ...prev, ...newSummaries };
      console.log('✅ Updated summaries:', Object.keys(updated));
      return updated;
    });
    setFileObjects(prev => {
      const updated = { ...prev, ...newFileObjects };
      console.log('✅ Updated fileObjects:', Object.keys(updated));
      return updated;
    });
  };

  const handleDeleteFile = (fileName) => {
    console.log('🗑️ Deleting file:', fileName);
    setUploadedFiles(prev => {
      const updated = prev.filter(file => file !== fileName);
      console.log('✅ Files after delete:', updated);
      return updated;
    });
    setFileSummaries(prev => {
      const updated = { ...prev };
      delete updated[fileName];
      console.log('✅ Summaries after delete:', Object.keys(updated));
      return updated;
    });
    setFileObjects(prev => {
      const updated = { ...prev };
      delete updated[fileName];
      console.log('✅ FileObjects after delete:', Object.keys(updated));
      return updated;
    });
  };

  // ========== QUẢN LÝ LỊCH SỬ ==========
  
  // Xử lý lưu lịch sử (được gọi từ ChatArea)
  const handleSaveHistory = (historyItem) => {
    setHistory(prev => {
      const newHistory = [historyItem, ...prev]; // Thêm vào đầu mảng (mới nhất ở trên)
      console.log('✅ Đã lưu vào lịch sử:', historyItem.type, '- Total:', newHistory.length);
      return newHistory;
    });
  };

  // Xử lý xóa lịch sử (được gọi từ SidebarRight)
  const handleDeleteHistory = (id) => {
    setHistory(prev => {
      const filtered = prev.filter(item => item.id !== id);
      console.log('🗑️ Đã xóa lịch sử:', id, '- Remaining:', filtered.length);
      return filtered;
    });
  };

  // Xử lý xem chi tiết lịch sử (được gọi từ SidebarRight)
  const handleViewHistory = (item) => {
    console.log('👁️ Xem chi tiết:', item.type, '-', item.files?.length || 0, 'files');
    // Modal hiển thị chi tiết đã có trong SidebarRight
  };

  // Xử lý xóa tất cả lịch sử (được gọi từ SidebarRight)
  const handleClearAllHistory = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử?')) {
      setHistory([]);
      localStorage.removeItem('document_history');
      console.log('🗑️ Đã xóa toàn bộ lịch sử');
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-900">
      {/* Header */}
      <Header />

      {/* Main content with SidebarLeft, ChatArea, and SidebarRight */}
      <div className="flex flex-1 overflow-hidden">
        <SidebarLeft 
          onAddFiles={handleAddFiles}
          onUpdateFiles={handleUpdateFiles}
          onDeleteFile={handleDeleteFile}
        />
        <ChatArea 
          uploadedFiles={uploadedFiles}
          fileSummaries={fileSummaries}
          fileObjects={fileObjects}
          onSaveHistory={handleSaveHistory}
        />
        <SidebarRight 
          history={history}
          onDeleteHistory={handleDeleteHistory}
          onViewHistory={handleViewHistory}
          onClearAll={handleClearAllHistory}
        />
      </div>
    </div>
  );
}

export default AppContent;