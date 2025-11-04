import React, { useState, useRef } from 'react';
import { Upload, X, Sparkles, FileText } from 'lucide-react';
import axios from 'axios';
import '../styles/NotebookLMUpload.css';

function NotebookLMUpload({ onClose, onUpdateFiles }) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [summaries, setSummaries] = useState({});
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [pendingFiles, setPendingFiles] = useState(null);
  const [showDocTypeModal, setShowDocTypeModal] = useState(false);
  const [selectedDocTypes, setSelectedDocTypes] = useState({});
  const fileInputRef = useRef(null);
  const sourceCount = uploadedFiles.length;
  const maxSources = 50;
  const maxFileSizeBytes = 10 * 1024 * 1024;
  const maxFilesPerBatch = 5;

  const CHATBOT_API_URL = 'http://chatbot.dev.unikom.vn/v1/files/upload';
  const CHATBOT_API_TOKEN = 'Bearer app-S8QQwQ9IDAnWQkq4Sxj1mtND';
  const CURRENT_USER = 'thanhpham001';

  const DOC_TYPES = [
    { value: 'to_trinh', label: 'Tờ trình' },
    // { value: 'cong_van', label: 'Công văn' },
    // { value: 'van_ban', label: 'Văn bản' },
    { value: 'khac', label: 'Khác' }
  ];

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

  const handleFiles = async (files) => {
    const fileArray = Array.from(files);

    if (fileArray.length > maxFilesPerBatch) {
      setErrorMessage(`❌ Chỉ được upload tối đa ${maxFilesPerBatch} file mỗi lần`);
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    if (sourceCount + fileArray.length > maxSources) {
      setErrorMessage(`❌ Vượt quá giới hạn ${maxSources} nguồn`);
      setTimeout(() => setErrorMessage(''), 5000);
      return;
    }

    const validFiles = [];
    for (const file of fileArray) {
      const isDocx = file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
                     file.name.toLowerCase().endsWith('.docx');
      const isTxt = file.type === 'text/plain' || file.name.toLowerCase().endsWith('.txt');
      
      if (!isDocx && !isTxt) {
        setErrorMessage(`❌ File "${file.name}" không đúng định dạng. Chỉ chấp nhận .docx hoặc .txt`);
        setTimeout(() => setErrorMessage(''), 5000);
        return;
      }

      if (file.size > maxFileSizeBytes) {
        setErrorMessage(`❌ File "${file.name}" vượt quá 10MB`);
        setTimeout(() => setErrorMessage(''), 5000);
        return;
      }

      if (uploadedFiles.includes(file.name)) {
        setErrorMessage(`⚠️ File "${file.name}" đã tồn tại`);
        setTimeout(() => setErrorMessage(''), 5000);
        return;
      }

      validFiles.push(file);
    }

    if (validFiles.length === 0) {
      return;
    }

    // Hiển thị modal phân loại văn bản
    setPendingFiles(validFiles);
    const initialDocTypes = {};
    validFiles.forEach(file => {
      initialDocTypes[file.name] = 'to_trinh'; // Mặc định chọn "Tờ trình"
    });
    setSelectedDocTypes(initialDocTypes);
    setShowDocTypeModal(true);
  };

  const handleDocTypeChange = (fileName, docType) => {
    setSelectedDocTypes(prev => ({
      ...prev,
      [fileName]: docType
    }));
  };

  const confirmAndUpload = async () => {
    if (!pendingFiles) return;

    setShowDocTypeModal(false);
    setLoading(true);
    setErrorMessage('');

    try {
      console.log('📤 Uploading files to external API...');
      const uploadedFileData = [];

      for (const file of pendingFiles) {
        try {
          const uploadFormData = new FormData();
          uploadFormData.append('file', file);
          uploadFormData.append('user', CURRENT_USER);

          const uploadResponse = await axios.post(CHATBOT_API_URL, uploadFormData, {
            headers: {
              'Authorization': CHATBOT_API_TOKEN,
              'Content-Type': 'multipart/form-data'
            },
            timeout: 30000,
          });

          console.log(`✅ Uploaded ${file.name}:`, uploadResponse.data);
          
          uploadedFileData.push({
            fileName: file.name,
            fileId: uploadResponse.data?.id || null,
            fileUrl: uploadResponse.data?.url || null,
            originalFile: file,
            docType: selectedDocTypes[file.name]
          });
        } catch (uploadError) {
          console.error(`❌ Upload failed for ${file.name}:`, uploadError);
          throw new Error(`Upload thất bại cho file "${file.name}": ${uploadError.response?.data?.message || uploadError.message}`);
        }
      }

      console.log('📝 Sending files for summarization...');
      const summarizeFormData = new FormData();
      
      uploadedFileData.forEach(item => {
        summarizeFormData.append('files', item.originalFile);
      });

      const summarizeResponse = await axios.post(
        'http://localhost:8080/api/summarize/files',
        summarizeFormData,
        {
          headers: { 
            'Content-Type': 'multipart/form-data'
          },
          timeout: 60000,
          withCredentials: true
        }
      );

      console.log('✅ Summarization response:', summarizeResponse.data);

      if (summarizeResponse.status === 200 && summarizeResponse.data.data) {
        const newSummaries = summarizeResponse.data.data;
        const newFileNames = uploadedFileData.map(item => item.fileName);

        setSummaries((prev) => ({ ...prev, ...newSummaries }));
        setUploadedFiles((prev) => [...prev, ...newFileNames]);

        const fileObjectsData = {};
        uploadedFileData.forEach(item => {
          fileObjectsData[item.fileName] = {
            file: item.originalFile,
            docType: item.docType
          };
        });

        if (onUpdateFiles) {
          onUpdateFiles(newFileNames, newSummaries, fileObjectsData);
        }

        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        throw new Error(summarizeResponse.data?.error || 'Không nhận được dữ liệu từ server');
      }
    } catch (error) {
      console.error('❌ Error in handleFiles:', error);
      
      let errorMsg = 'Lỗi không xác định';
      
      if (error.response) {
        errorMsg = error.response.data?.error || 
                   error.response.data?.message || 
                   `Lỗi ${error.response.status}: ${error.response.statusText}`;
      } else if (error.request) {
        errorMsg = 'Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.';
      } else {
        errorMsg = error.message;
      }

      setErrorMessage(`❌ ${errorMsg}`);
      setTimeout(() => setErrorMessage(''), 7000);
    } finally {
      setLoading(false);
      setPendingFiles(null);
      setSelectedDocTypes({});
    }
  };

  const cancelDocTypeSelection = () => {
    setShowDocTypeModal(false);
    setPendingFiles(null);
    setSelectedDocTypes({});
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const onButtonClick = () => {
    if (!loading) {
      fileInputRef.current?.click();
    }
  };

  const handleSave = () => {
    if (onClose) onClose();
  };

  const removeFile = (fileName) => {
    setUploadedFiles((prev) => prev.filter((name) => name !== fileName));
    setSummaries((prev) => {
      const updated = { ...prev };
      delete updated[fileName];
      return updated;
    });
  };

  const getFileIcon = (fileName) => {
    if (fileName.toLowerCase().endsWith('.txt')) {
      return <FileText size={16} className="text-blue-400" />;
    }
    return <FileText size={16} className="text-green-400" />;
  };

  const getDocTypeLabel = (docType) => {
    const type = DOC_TYPES.find(t => t.value === docType);
    return type ? type.label : docType;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-800 p-6 rounded-2xl w-[850px] max-h-[90vh] overflow-y-auto custom-scrollbar shadow-lg border border-gray-700">
        <div className="flex items-center justify-between p-2 border-b border-gray-700 mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
              <div className="w-5 h-5 border-2 border-white rounded-full"></div>
            </div>
            <h1 className="text-xl font-semibold text-white">NotebookLM</h1>
          </div>
          <button
            onClick={handleSave}
            className="p-2 hover:bg-gray-700 rounded-lg transition-colors text-white"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-normal text-white">Add sources</h2>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors text-white">
              <Sparkles size={16} />
              <span>Discover sources</span>
            </button>
          </div>

          <p className="text-gray-400 mb-2">
            Sources let NotebookLM base its responses on the information that matters most to you.
          </p>
          <p className="text-gray-400 mb-4">
            (Examples: marketing plans, research notes, meeting transcripts, etc.)
          </p>

          <div
            className={`relative border-2 border-dashed rounded-xl p-8 transition-all ${
              dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-gray-600 bg-gray-900'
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
              accept=".docx,.txt"
              disabled={loading}
              className="hidden"
            />
            <div className="flex flex-col items-center justify-center gap-4">
              <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center">
                <Upload size={24} />
              </div>
              <h3 className="text-lg font-medium text-white">Upload sources</h3>
              <p className="text-gray-400">
                Drag & drop or{' '}
                <button
                  onClick={onButtonClick}
                  className="text-blue-400 hover:text-blue-300 underline disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={loading}
                >
                  choose file
                </button>{' '}
                to upload
              </p>
              {loading && (
                <div className="flex flex-col items-center gap-2">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  <p className="text-blue-400 text-sm">Đang xử lý file...</p>
                </div>
              )}
            </div>
            <p className="text-center text-gray-500 text-sm mt-4">
              Supported file types: Word (.docx), Text (.txt) | Max size: 10MB
            </p>
          </div>

          {errorMessage && (
            <div className="mt-4 p-3 bg-red-900/30 border border-red-500 rounded-lg">
              <p className="text-red-400 text-sm">{errorMessage}</p>
            </div>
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
                  className="flex flex-col gap-1 p-3 bg-gray-900 rounded-lg border border-gray-700 hover:bg-gray-800 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {getFileIcon(file)}
                      <span className="text-sm truncate text-white">{file}</span>
                    </div>
                    <button
                      onClick={() => removeFile(file)}
                      className="p-1 hover:bg-gray-700 rounded transition-colors disabled:opacity-50 text-white"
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
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded text-sm text-white disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            Save
          </button>
        </div>
      </div>

      {/* Modal Phân loại Văn bản */}
      {showDocTypeModal && (
        <div className="fixed inset-0 bg-black bg-opacity-70 flex items-center justify-center z-[60]">
          <div className="bg-gray-800 p-6 rounded-2xl w-[600px] max-h-[80vh] overflow-y-auto custom-scrollbar shadow-2xl border border-gray-700">
            <h2 className="text-xl font-semibold text-white mb-4">Phân loại văn bản</h2>
            <p className="text-gray-400 mb-6">Vui lòng chọn loại văn bản cho mỗi file trước khi upload:</p>
            
            <div className="space-y-4">
              {pendingFiles && pendingFiles.map((file, index) => (
                <div key={index} className="p-4 bg-gray-900 rounded-lg border border-gray-700">
                  <div className="flex items-center gap-2 mb-3">
                    {getFileIcon(file.name)}
                    <span className="text-sm font-medium text-white truncate">{file.name}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2">
                    {DOC_TYPES.map((docType) => (
                      <button
                        key={docType.value}
                        onClick={() => handleDocTypeChange(file.name, docType.value)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                          selectedDocTypes[file.name] === docType.value
                            ? 'bg-blue-600 text-white border-2 border-blue-400'
                            : 'bg-gray-800 text-gray-300 border border-gray-600 hover:bg-gray-700'
                        }`}
                      >
                        {docType.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-3 mt-6">
              <button
                onClick={cancelDocTypeSelection}
                className="px-4 py-2 bg-gray-700 hover:bg-gray-600 rounded-lg text-sm text-white transition-colors"
              >
                Hủy
              </button>
              <button
                onClick={confirmAndUpload}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm text-white transition-colors"
              >
                Xác nhận & Upload
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotebookLMUpload;