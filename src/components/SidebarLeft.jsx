import React, { useState } from 'react';
import { Plus, Search, FileText, Trash2, MoreVertical, X } from 'lucide-react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import NotebookLMUpload from './NotebookLMUpload';
import ReferenceDocumentModal from './ReferenceDocumentModal';
import '../styles/SidebarLeft.css'; // Import CSS tùy chỉnh cho SidebarLeft

function SidebarLeft({ onAddFiles, onUpdateFiles, onDeleteFile }) {
  const [selectedSources, setSelectedSources] = useState([]);
  const [sources, setSources] = useState([]);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isReferenceModalOpen, setIsReferenceModalOpen] = useState(false);
  const [tempSelectedForReference, setTempSelectedForReference] = useState([]);

  // Filter sources based on search query
  const filteredSources = sources.filter(source =>
    source.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Toggle source trong Reference Modal
  const toggleReferenceSource = (source) => {
    setTempSelectedForReference((prev) =>
      prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source]
    );
  };

  // Xác nhận chọn văn bản tham chiếu
  const handleConfirmReference = () => {
    console.log('Selected reference documents:', tempSelectedForReference);
    // Xử lý logic với các file đã chọn làm tham chiếu
  };

  // Mở modal văn bản tham chiếu
  const handleOpenReferenceModal = () => {
    setTempSelectedForReference([...selectedSources]);
    setIsReferenceModalOpen(true);
  };

  // Chọn hoặc bỏ chọn 1 file
  const toggleSource = (source) => {
    setSelectedSources((prev) =>
      prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source]
    );
  };

  // Chọn hoặc bỏ chọn tất cả (filtered sources)
  const toggleAllSources = () => {
    if (selectedSources.length === filteredSources.length && filteredSources.length > 0) {
      setSelectedSources((prev) => prev.filter(s => !filteredSources.includes(s)));
    } else {
      setSelectedSources((prev) => {
        const newSelected = [...prev];
        filteredSources.forEach(source => {
          if (!newSelected.includes(source)) {
            newSelected.push(source);
          }
        });
        return newSelected;
      });
    }
  };

  // Xóa các file đã chọn
  const handleRemoveSelected = () => {
    if (selectedSources.length === 0) {
      alert('Vui lòng chọn ít nhất 1 file để xóa');
      return;
    }
    
    if (window.confirm(`Bạn có chắc muốn xóa ${selectedSources.length} file đã chọn?`)) {
      selectedSources.forEach((file) => {
        if (onDeleteFile) onDeleteFile(file);
      });
      setSources((prev) => prev.filter((file) => !selectedSources.includes(file)));
      setSelectedSources([]);
    }
  };

  // Clear search
  const handleClearSearch = () => {
    setSearchQuery('');
    setIsSearching(false);
  };

  // Thêm file mới (từ modal)
  const handleAddFiles = (newFiles) => {
    console.log('New files added:', newFiles);
    if (Array.isArray(newFiles)) {
      const uniqueNewFiles = newFiles.filter((file) => !sources.includes(file));
      setSources((prev) => [...prev, ...uniqueNewFiles]);
      if (onAddFiles) onAddFiles(uniqueNewFiles);
    }
  };

  // Cập nhật file và tóm tắt (từ modal)
  const handleUpdateFiles = (newFiles, newSummaries, fileObjectsData) => {
    console.log('Updated files:', newFiles, 'Summaries:', newSummaries);
    if (Array.isArray(newFiles)) {
      const uniqueNewFiles = newFiles.filter((file) => !sources.includes(file));
      setSources((prev) => [...prev, ...uniqueNewFiles]);
      if (onUpdateFiles) onUpdateFiles(uniqueNewFiles, newSummaries, fileObjectsData);
    }
  };

  return (
    <>
      <div className="w-96 bg-[#1a1a1a] border-r border-gray-800 flex flex-col h-screen">
        {/* Header với nút Add và Discover */}
        <div className="p-3 border-b border-gray-800 flex gap-2">
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2a2a2a] hover:bg-[#333] rounded-lg text-sm flex-1 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add
          </button>
          <button 
            onClick={() => setIsSearching(!isSearching)}
            className="flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2a2a2a] hover:bg-[#333] rounded-lg text-sm flex-1 transition-colors"
          >
            <Search className="w-4 h-4" />
            Discover
          </button>
        </div>

        {/* Search Bar */}
        {isSearching && sources.length > 0 && (
          <div className="p-3 border-b border-gray-800">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm kiếm file..."
                className="w-full pl-10 pr-10 py-2 bg-[#2a2a2a] border border-gray-700 rounded-lg text-sm text-gray-200 placeholder-gray-500 focus:outline-none focus:border-blue-500 transition-colors"
                autoFocus
              />
              {searchQuery && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-700 rounded transition-colors"
                >
                  <X className="w-4 h-4 text-gray-400" />
                </button>
              )}
            </div>
            
            {searchQuery && (
              <div className="mt-2 text-xs text-gray-400">
                Tìm thấy <span className="text-blue-400 font-semibold">{filteredSources.length}</span> / {sources.length} file
              </div>
            )}
          </div>
        )}

        {/* Danh sách file */}
        <div className="flex-1 overflow-hidden">
          <SimpleBar style={{ height: '100%' }}>
            <div className="min-h-full">
              {sources.length > 0 ? (
                <>
                  {filteredSources.length > 0 && (
                    <div className="px-3 py-3 border-b border-gray-800">
                      <label className="flex items-center justify-between cursor-pointer group">
                        <span className="text-sm text-gray-400 group-hover:text-gray-200">
                          {searchQuery ? `Select all results (${filteredSources.length})` : 'Select all sources'}
                        </span>
                        <input
                          type="checkbox"
                          checked={
                            filteredSources.length > 0 && 
                            filteredSources.every(source => selectedSources.includes(source))
                          }
                          onChange={toggleAllSources}
                          className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-0 focus:ring-offset-0"
                        />
                      </label>
                    </div>
                  )}

                  <div className="px-3 py-2">
                    {filteredSources.length > 0 ? (
                      filteredSources.map((source, index) => (
                        <div
                          key={index}
                          className="flex items-center gap-3 py-2.5 hover:bg-[#2a2a2a] rounded-lg px-2 group transition-colors"
                        >
                          <FileText className="w-5 h-5 text-red-500 flex-shrink-0" />
                          
                          <span className="text-sm flex-1 truncate text-gray-200">
                            {searchQuery ? (
                              <HighlightText text={source} highlight={searchQuery} />
                            ) : (
                              source
                            )}
                          </span>
                          
                          <button
                            className="p-1 opacity-0 group-hover:opacity-100 hover:bg-gray-700 rounded transition-all"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                            title="More options"
                          >
                            <MoreVertical className="w-4 h-4 text-gray-400" />
                          </button>
                          
                          <input
                            type="checkbox"
                            checked={selectedSources.includes(source)}
                            onChange={() => toggleSource(source)}
                            className="w-4 h-4 rounded border-gray-600 bg-gray-700 text-blue-500 focus:ring-0 focus:ring-offset-0 flex-shrink-0"
                          />
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-12">
                        <Search className="w-12 h-12 text-gray-700 mx-auto mb-3" />
                        <p className="text-sm text-gray-500 mb-2">Không tìm thấy file nào</p>
                        <p className="text-xs text-gray-600">Thử tìm kiếm với từ khóa khác</p>
                        <button
                          onClick={handleClearSearch}
                          className="mt-4 px-4 py-2 bg-[#2a2a2a] hover:bg-[#333] rounded-lg text-sm transition-colors"
                        >
                          Xóa tìm kiếm
                        </button>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center h-full px-6">
                  <div className="text-center">
                    <FileText className="w-16 h-16 text-gray-700 mx-auto mb-4" />
                    <p className="text-sm text-gray-500 mb-4">No sources added yet.</p>
                    <button
                      onClick={() => setIsAddModalOpen(true)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm transition-colors"
                    >
                      Add your first source
                    </button>
                    
                  </div>
                </div>
              )}
            </div>
          </SimpleBar>
        </div>

        {/* Button Section (Văn bản tham chiếu & Remove source) */}
        <div className="border-t border-gray-800 p-4 space-y-2 bg-[#1a1a1a]">
          {sources.length > 0 && (
            <>
              <button
                onClick={handleRemoveSelected}
                disabled={selectedSources.length === 0}
                className="flex items-center gap-2 px-3 py-2.5 bg-[#2a2a2a] hover:bg-[#333] disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm w-full justify-center transition-colors text-gray-300"
              >
                <Trash2 className="w-4 h-4" />
                Remove source {selectedSources.length > 0 && `(${selectedSources.length})`}
              </button>
              <button
                onClick={handleOpenReferenceModal}
                className="px-3 py-2.5 bg-[#2a2a2a] hover:bg-[#333] rounded-lg text-sm w-full text-gray-300 transition-colors"
              >
                Văn bản tham chiếu
              </button>
            </>
          )}
        </div>

        {/* Modal thêm file */}
        {isAddModalOpen && (
          <NotebookLMUpload
            onClose={() => setIsAddModalOpen(false)}
            onAddFiles={handleAddFiles}
            onUpdateFiles={handleUpdateFiles}
          />
        )}

        {/* Modal Văn bản tham chiếu */}
        <ReferenceDocumentModal
          isOpen={isReferenceModalOpen}
          onClose={() => setIsReferenceModalOpen(false)}
          sources={sources}
          selectedSources={tempSelectedForReference}
          onToggleSource={toggleReferenceSource}
          onConfirm={handleConfirmReference}
        />
      </div>
    </>
  );
}

// Component để highlight text khi search
function HighlightText({ text, highlight }) {
  if (!highlight.trim()) {
    return <span>{text}</span>;
  }

  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <mark key={i} className="bg-yellow-500/30 text-yellow-200 rounded px-0.5">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  );
}

export default SidebarLeft;