import React, { useState, useRef } from 'react';
import { Upload, X, Sparkles } from 'lucide-react';
import axios from 'axios';
import '../styles/NotebookLMUpload.css';

function NotebookLMUpload({ onClose, onUpdateFiles }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const fileInputRef = useRef(null);
  const sourceCount = uploadedFiles.length;
  const maxSources = 50;
  const maxFileSizeBytes = 10 * 1024 * 1024;

  // --- Xử lý kéo thả ---
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files.length > 0) {
      handleFiles(e.target.files);
    }
  };

  // --- Xử lý upload ---
  const handleFiles = async (files) => {
    const fileArray = Array.from(files).slice(0, maxSources - sourceCount);

    const validFiles = fileArray.filter(
      (file) =>
        (file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.name.endsWith('.docx')) &&
        file.size <= maxFileSizeBytes
    );

    if (validFiles.length !== fileArray.length) {
      setErrorMessage(
        '❌ Chỉ chấp nhận file .docx với kích thước dưới 10MB. Vui lòng kiểm tra lại.'
      );
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    const uniqueValidFiles = validFiles.filter(
      (file) => !uploadedFiles.includes(file.name)
    );

    if (uniqueValidFiles.length === 0) {
      setErrorMessage('⚠️ Tất cả file đã tồn tại trong danh sách.');
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const formData = new FormData();
    uniqueValidFiles.forEach((file) => formData.append('files', file));

    try {
      const response = await axios.post('http://localhost:8080/api/summarize/word', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      if (response.status === 200 && response.data.data) {
        const newSummaries = response.data.data;
        const newFileNames = uniqueValidFiles.map((file) => file.name);

        setSummaries((prev) => ({ ...prev, ...newSummaries }));
        setUploadedFiles((prev) => [...prev, ...newFileNames]);

        const fileObjectsData = {};
        uniqueValidFiles.forEach((file) => {
          fileObjectsData[file.name] = file;
        });

        if (onUpdateFiles) {
          onUpdateFiles(newFileNames, newSummaries, fileObjectsData);
        }
      } else {
        setErrorMessage(
          '⚠️ Lỗi từ server: ' + (response.data.error || 'Không có dữ liệu trả về.')
        );
        setTimeout(() => setErrorMessage(''), 5000);
      }
    } catch (error) {
      console.error('❌ Lỗi khi tải hoặc tóm tắt file:', error);
      setErrorMessage(
        'Lỗi kết nối đến server hoặc xử lý file. Đảm bảo file .docx hợp lệ.'
      );
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setLoading(false);
    }
  };

  const onButtonClick = () => fileInputRef.current.click();
  const handleSave = () => onClose && onClose();

  const removeFile = (fileName) => {
    setUploadedFiles((prev) => prev.filter((name) => name !== fileName));
    setSummaries((prev) => {
      const updated = { ...prev };
      delete updated[fileName];
      return updated;
    });
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-2xl w-[850px] max-h-[90vh] overflow-y-auto shadow-lg border border-gray-700 custom-scrollbar">
        {/* Header */}
        <div className="flex items-center justify-between p-2 border-b border-gray-700 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white rounded-full"></div>
            </div>
            <h1 className="text-xl font-semibold">NotebookLM</h1>
          </div>
          <button
            onClick={handleSave}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Upload Area */}
        <div className="p-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-normal">Add sources</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors">
              <Sparkles size={16} />
              <span>Discover sources</span>
            </button>
          </div>

          <p className="text-gray-400 mb-2">
            Sources let NotebookLM base its responses on the information that matters most to you.
          </p>
          <p className="text-gray-400 mb-8">
            (Examples: marketing plans, research notes, meeting transcripts, etc.)
          </p>

          <div
            className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
              dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 bg-[#2a2a2a]'
            } ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleChange}
              accept=".docx"
              disabled={loading}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <Upload size={24} />
              </div>
              <h3 className="text-lg font-medium">Upload sources</h3>
              <p className="text-gray-400">
                Drag & drop or{' '}
                <button
                  onClick={onButtonClick}
                  className="text-blue-400 hover:text-blue-300 underline"
                  disabled={loading}
                >
                  choose file
                </button>{' '}
                to upload
              </p>
              {loading && <p className="text-blue-400 text-sm">Đang xử lý...</p>}
            </div>
            <p className="text-center text-gray-500 text-sm mt-4">
              Supported file types: Word (.docx) | Max size: 10MB
            </p>
          </div>

          {errorMessage && (
            <div className="mt-4 text-red-400 text-sm text-center">{errorMessage}</div>
          )}

          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center gap-2">
              <Upload size={16} className="text-gray-400" />
              <span className="text-sm text-gray-400">Source limit</span>
            </div>
            <div className="flex-1 relative">
              <div className="h-2 bg-gray-700 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-300"
                  style={{ width: `${(sourceCount / maxSources) * 100}%` }}
                ></div>
              </div>
            </div>
            <span className="text-sm text-gray-400 min-w-[60px] text-right">
              {sourceCount} / {maxSources}
            </span>
          </div>

          {uploadedFiles.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="text-sm font-medium text-gray-400 mb-2">Uploaded files:</h3>
              {uploadedFiles.map((file, index) => (
                <div
                  key={index}
                  className="flex flex-col gap-1 p-3 bg-gray-800 rounded-lg border border-gray-700 hover:bg-gray-750 transition"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm truncate">{file}</span>
                    <button
                      onClick={() => removeFile(file)}
                      className="p-1 hover:bg-gray-700 rounded transition-colors"
                      disabled={loading}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  {summaries[file] && (
                    <p className="text-xs text-gray-300 mt-1 italic">
                      <strong>Tóm tắt:</strong> {summaries[file].substring(0, 120)}...
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm text-white"
            disabled={loading}
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}

export default NotebookLMUpload;