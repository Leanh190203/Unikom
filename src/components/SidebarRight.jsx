import React, { useState } from 'react';
import { Brain, Bookmark, CreditCard, HelpCircle, Plus, Menu, X } from 'lucide-react';
import DocumentGenerator from './DocumentGenerator'; // ✅ Thay NotebookLMViewer bằng DocumentGenerator


function SidebarRight() {
  const [isViewerOpen, setIsViewerOpen] = useState(false);

  const handleSaveViewer = () => {
    setIsViewerOpen(false);
    // Nếu cần có logic lưu thêm thì đặt ở đây
  };

  return (
    <div className="w-96 bg-gray-800 border-l border-gray-700 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-700 flex items-center justify-between">
        <h2 className="font-semibold">Studio</h2>
        <Menu className="w-5 h-5" />
      </div>

      {/* Body */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-2 gap-3 mb-6">
          <button className="bg-gray-700 hover:bg-gray-600 rounded-lg p-4 text-left">
            <Brain className="w-6 h-6 mb-2 text-purple-400" />
            <div className="text-sm font-medium">Mind Map</div>
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 rounded-lg p-4 text-left">
            <Bookmark className="w-6 h-6 mb-2 text-green-400" />
            <div className="text-sm font-medium">Reports</div>
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 rounded-lg p-4 text-left">
            <CreditCard className="w-6 h-6 mb-2 text-blue-400" />
            <div className="text-sm font-medium">Flashcards</div>
          </button>
          <button className="bg-gray-700 hover:bg-gray-600 rounded-lg p-4 text-left">
            <HelpCircle className="w-6 h-6 mb-2 text-yellow-400" />
            <div className="text-sm font-medium">Quiz</div>
          </button>
        </div>

        <div className="bg-gray-900 rounded-lg p-6 text-center">
          <div className="text-blue-400 mb-2">Studio output will be saved here.</div>
          <p className="text-sm text-gray-400">
            After adding sources, click to add Audio Overview, Study Guide, Mind Map, and more!
          </p>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-700">
        <button
          onClick={() => setIsViewerOpen(true)}
          className="w-full bg-white hover:bg-gray-100 text-gray-900 rounded-lg py-2.5 px-4 flex items-center justify-center gap-2 font-medium"
        >
          <Plus className="w-4 h-4" />
          Add note
        </button>
      </div>

      {/* Modal hiển thị DocumentGenerator */}
      {isViewerOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl w-[95%] h-[95%] overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-700 bg-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Plus size={16} className="text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-semibold text-white">Quản lý và Trang bị Dự án Chuyển đổi số Bộ Công An</h2>
               
                </div>
              </div>
              <button
                onClick={handleSaveViewer}
                className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </button>
            </div>

            {/* DocumentGenerator với full height */}
            <div className="h-full">
              <DocumentGenerator />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default SidebarRight;
