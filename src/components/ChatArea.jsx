import React, { useState, useEffect, useRef } from 'react';
import { Save, Copy, FileText, MessageSquare, AlertTriangle, ChevronRight, Loader2, Monitor } from 'lucide-react';
import SimpleBar from 'simplebar-react';
import 'simplebar-react/dist/simplebar.min.css';
import '../styles/ChatArea.css';
function ChatArea({ uploadedFiles, fileSummaries, fileObjects, onSaveHistory }) {
  const [summary, setSummary] = useState('');
  const [contradictionReport, setContradictionReport] = useState('');
  const [evaluationReport, setEvaluationReport] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isCheckingContradiction, setIsCheckingContradiction] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState('');

  // Ref để giữ báo cáo đang stream
  const evalReportRef = useRef('');
  const summaryReportRef = useRef('');
  const contradictionReportRef = useRef('');

  useEffect(() => {
    const remainingValidFiles = uploadedFiles.filter(fileName => fileObjects[fileName]);
    if (remainingValidFiles.length === 0) {
      setSummary('');
      setContradictionReport('');
      setEvaluationReport('');
      evalReportRef.current = '';
      summaryReportRef.current = '';
      contradictionReportRef.current = '';
      setError('');
    }
  }, [uploadedFiles, fileObjects]);

  const getValidFiles = () => {
    return uploadedFiles.filter(fileName => fileObjects[fileName]);
  };

  const getFileObject = (fileName) => {
    const data = fileObjects[fileName];
    if (data && typeof data === 'object' && data.file instanceof File) {
      return data.file;
    }
    if (data instanceof File) {
      return data;
    }
    return null;
  };

  const getDocType = (fileName) => {
    const data = fileObjects[fileName];
    if (data && typeof data === 'object' && data.docType) {
      return data.docType;
    }
    return 'van_ban';
  };

  const getDocTypeLabel = (docType) => {
    const mapping = {
      'to_trinh': 'Tờ trình',
      'khac': 'Khác'
    };
    return mapping[docType] || 'Văn bản';
  };

  // Hàm lưu lịch sử
  const saveToHistory = (type, content, files) => {
    if (onSaveHistory && content) {
      const historyItem = {
        id: Date.now(),
        type, // 'summary', 'evaluation', 'contradiction'
        content,
        files: files || [],
        timestamp: new Date().toISOString()
      };
      onSaveHistory(historyItem);
    }
  };

  // === TÓM TẮT ===
  const handleSummarize = async () => {
    const validFiles = getValidFiles();

    if (validFiles.length === 0) {
      setError('Không có file hợp lệ để tóm tắt.');
      return;
    }

    setIsSummarizing(true);
    setSummary('');
    setEvaluationReport('');
    setContradictionReport('');
    setError('');
    summaryReportRef.current = '';
    evalReportRef.current = '';

    try {
      for (const fileName of validFiles) {
        const file = getFileObject(fileName);
        const docType = getDocType(fileName);
        const docTypeLabel = getDocTypeLabel(docType);

        if (!file) {
          console.warn(`Không tìm thấy file object cho ${fileName}`);
          continue;
        }

        const uploadForm = new FormData();
        uploadForm.append('file', file);
        uploadForm.append('user', 'thanhpham001');

        const uploadRes = await fetch('http://chatbot.dev.unikom.vn/v1/files/upload', {
          method: 'POST',
          headers: { Authorization: 'Bearer app-iQNu361a2hieFJVgVkKK8lLw' },
          body: uploadForm
        });

        let uploadJson = null;
        try {
          uploadJson = await uploadRes.json();
        } catch (e) {
          const txt = await uploadRes.text();
          throw new Error(`Upload thất bại cho ${fileName}: HTTP ${uploadRes.status} - ${txt}`);
        }

        if (!uploadRes.ok) {
          throw new Error(`Upload lỗi HTTP ${uploadRes.status} cho ${fileName}: ${uploadJson?.message || JSON.stringify(uploadJson)}`);
        }

        const fileId = uploadJson?.id || uploadJson?.file_id || uploadJson?.fileId;
        if (!fileId) {
          throw new Error(`Upload thất bại: ${fileName} - Server trả về: ${JSON.stringify(uploadJson)}`);
        }

        summaryReportRef.current += `\n\n📄 **${fileName}** (${docTypeLabel}):\n`;
        setSummary(summaryReportRef.current);

        const payload = {
          inputs: {
            type: docTypeLabel,
            content: {
              transfer_method: "local_file",
              upload_file_id: fileId,
              type: "document"
            }
          },
          response_mode: "streaming",
          user: "thanhpham001"
        };

        const res = await fetch("http://chatbot.dev.unikom.vn/v1/workflows/run", {
          method: "POST",
          headers: {
            "Authorization": "Bearer app-iQNu361a2hieFJVgVkKK8lLw",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`Workflow lỗi cho ${fileName}: HTTP ${res.status} - ${txt}`);
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error(`Không thể đọc stream từ server cho ${fileName}`);
        }
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });

          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            if (!line.trim()) continue;
            const jsonText = line.startsWith('data:') ? line.replace(/^data:/, '').trim() : line.trim();
            
            if (jsonText.startsWith('event:')) continue;
            
            try {
              const data = JSON.parse(jsonText);

              if (data?.event === 'text_chunk' && data?.data?.text) {
                summaryReportRef.current += data.data.text;
                setSummary(summaryReportRef.current);
              }
              else if (data?.event === 'agent_message' && data?.data?.answer) {
                summaryReportRef.current += data.data.answer;
                setSummary(summaryReportRef.current);
              } 
              else if (data?.event === 'answer' && data?.data) {
                const textContent = typeof data.data === 'string' ? data.data : data.data.text || '';
                summaryReportRef.current += textContent;
                setSummary(summaryReportRef.current);
              }
              else if (data?.event && ['node_finished', 'workflow_finished', 'node_started'].includes(data.event)) {
                continue;
              }
            } catch (e) {
              console.debug('Skipping non-JSON line:', line);
            }
          }
        }

        summaryReportRef.current += '\n\n';
        setSummary(summaryReportRef.current);
      }

      summaryReportRef.current += '\n\n✅ **Hoàn tất tóm tắt tất cả file!**';
      setSummary(summaryReportRef.current);

      // Lưu vào lịch sử
      saveToHistory('summary', summaryReportRef.current, validFiles);

    } catch (err) {
      console.error("❌ Lỗi tóm tắt:", err);
      setError(String(err?.message || err));
    } finally {
      setIsSummarizing(false);
    }
  };

  // === ĐÁNH GIÁ ===
  const handleEvaluate = async () => {
    const validFiles = getValidFiles();
    if (validFiles.length === 0) {
      setError('Không có file hợp lệ để đánh giá.');
      return;
    }

    setIsEvaluating(true);
    setEvaluationReport('');
    setSummary('');
    setContradictionReport('');
    setError('');
    evalReportRef.current = '';
    summaryReportRef.current = '';

    try {
      for (const fileName of validFiles) {
        const file = getFileObject(fileName);
        const docType = getDocType(fileName);
        const docTypeLabel = getDocTypeLabel(docType);

        if (!file) {
          console.warn(`Không tìm thấy file object cho ${fileName}`);
          continue;
        }

        const uploadForm = new FormData();
        uploadForm.append('file', file);
        uploadForm.append('user', 'thanhpham001');

        const uploadRes = await fetch('http://chatbot.dev.unikom.vn/v1/files/upload', {
          method: 'POST',
          headers: { Authorization: 'Bearer app-S8QQwQ9IDAnWQkq4Sxj1mtND' },
          body: uploadForm
        });

        let uploadJson = null;
        try {
          uploadJson = await uploadRes.json();
        } catch (e) {
          const txt = await uploadRes.text();
          throw new Error(`Upload thất bại cho ${fileName}: HTTP ${uploadRes.status} - ${txt}`);
        }

        if (!uploadRes.ok) {
          throw new Error(`Upload lỗi HTTP ${uploadRes.status} cho ${fileName}: ${uploadJson?.message || JSON.stringify(uploadJson)}`);
        }

        const fileId = uploadJson?.id || uploadJson?.file_id || uploadJson?.fileId;
        if (!fileId) {
          throw new Error(`Upload thất bại: ${fileName} - Server trả về: ${JSON.stringify(uploadJson)}`);
        }

        evalReportRef.current += `\n\n🗂 **${fileName}** (${docTypeLabel}):\n`;
        setEvaluationReport(evalReportRef.current);

        const payload = {
          inputs: {
            type: docTypeLabel,
            content: {
              transfer_method: "local_file",
              upload_file_id: fileId,
              type: "document"
            }
          },
          response_mode: "streaming",
          user: "thanhpham001"
        };

        const res = await fetch("http://chatbot.dev.unikom.vn/v1/workflows/run", {
          method: "POST",
          headers: {
            "Authorization": "Bearer app-S8QQwQ9IDAnWQkq4Sxj1mtND",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`Workflow lỗi cho ${fileName}: HTTP ${res.status} - ${txt}`);
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error(`Không thể đọc stream từ server cho ${fileName}`);
        }
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });

          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            if (!line.trim()) continue;
            const jsonText = line.startsWith('data:') ? line.replace(/^data:/, '').trim() : line.trim();
            
            if (jsonText.startsWith('event:')) continue;
            
            try {
              const data = JSON.parse(jsonText);

              if (data?.event === 'text_chunk' && data?.data?.text) {
                evalReportRef.current += data.data.text;
                setEvaluationReport(evalReportRef.current);
              }
              else if (data?.event === 'agent_message' && data?.data?.answer) {
                evalReportRef.current += data.data.answer;
                setEvaluationReport(evalReportRef.current);
              } 
              else if (data?.event === 'answer' && data?.data) {
                const textContent = typeof data.data === 'string' ? data.data : data.data.text || '';
                evalReportRef.current += textContent;
                setEvaluationReport(evalReportRef.current);
              }
              else if (data?.event && ['node_finished', 'workflow_finished', 'node_started'].includes(data.event)) {
                continue;
              }
            } catch (e) {
              console.debug('Skipping non-JSON line:', line);
            }
          }
        }

        evalReportRef.current += '\n\n';
        setEvaluationReport(evalReportRef.current);
      }

      evalReportRef.current += '\n\n✅ **Hoàn tất đánh giá tất cả file!**';
      setEvaluationReport(evalReportRef.current);

      // Lưu vào lịch sử
      saveToHistory('evaluation', evalReportRef.current, validFiles);

    } catch (err) {
      console.error("❌ Lỗi đánh giá:", err);
      setError(String(err?.message || err));
    } finally {
      setIsEvaluating(false);
    }
  };

  // === MÂU THUẪN ===
  const handleCheckContradiction = async () => {
    const validFiles = getValidFiles();

    if (validFiles.length < 2) {
      setError('Cần ít nhất 2 file để kiểm tra mâu thuẫn.');
      return;
    }

    setIsCheckingContradiction(true);
    setContradictionReport('');
    setSummary('');
    setEvaluationReport('');
    setError('');
    summaryReportRef.current = '';
    evalReportRef.current = '';
    contradictionReportRef.current = '';

    try {
      for (const fileName of validFiles) {
        const file = getFileObject(fileName);
        const docType = getDocType(fileName);
        const docTypeLabel = getDocTypeLabel(docType);

        if (!file) {
          console.warn(`Không tìm thấy file object cho ${fileName}`);
          continue;
        }

        const uploadForm = new FormData();
        uploadForm.append('file', file);
        uploadForm.append('user', 'thanhpham001');

        const uploadRes = await fetch('http://chatbot.dev.unikom.vn/v1/files/upload', {
          method: 'POST',
          headers: { Authorization: 'Bearer app-4PHG4Y4pmWrYtQJNc8zYCxpo' },
          body: uploadForm
        });

        let uploadJson = null;
        try {
          uploadJson = await uploadRes.json();
        } catch (e) {
          const txt = await uploadRes.text();
          throw new Error(`Upload thất bại cho ${fileName}: HTTP ${uploadRes.status} - ${txt}`);
        }

        if (!uploadRes.ok) {
          throw new Error(`Upload lỗi HTTP ${uploadRes.status} cho ${fileName}: ${uploadJson?.message || JSON.stringify(uploadJson)}`);
        }

        const fileId = uploadJson?.id || uploadJson?.file_id || uploadJson?.fileId;
        if (!fileId) {
          throw new Error(`Upload thất bại: ${fileName} - Server trả về: ${JSON.stringify(uploadJson)}`);
        }

        contradictionReportRef.current += `\n\n⚠️ **${fileName}** (${docTypeLabel}):\n`;
        setContradictionReport(contradictionReportRef.current);

        const payload = {
          inputs: {
            type: docTypeLabel,
            content: {
              transfer_method: "local_file",
              upload_file_id: fileId,
              type: "document"
            }
          },
          response_mode: "streaming",
          user: "thanhpham001"
        };

        const res = await fetch("http://chatbot.dev.unikom.vn/v1/workflows/run", {
          method: "POST",
          headers: {
            "Authorization": "Bearer app-4PHG4Y4pmWrYtQJNc8zYCxpo",
            "Content-Type": "application/json"
          },
          body: JSON.stringify(payload)
        });

        if (!res.ok) {
          const txt = await res.text();
          throw new Error(`Workflow lỗi cho ${fileName}: HTTP ${res.status} - ${txt}`);
        }

        const reader = res.body?.getReader();
        if (!reader) {
          throw new Error(`Không thể đọc stream từ server cho ${fileName}`);
        }
        const decoder = new TextDecoder();

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });

          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            if (!line.trim()) continue;
            const jsonText = line.startsWith('data:') ? line.replace(/^data:/, '').trim() : line.trim();
            
            if (jsonText.startsWith('event:')) continue;
            
            try {
              const data = JSON.parse(jsonText);

              if (data?.event === 'text_chunk' && data?.data?.text) {
                contradictionReportRef.current += data.data.text;
                setContradictionReport(contradictionReportRef.current);
              }
              else if (data?.event === 'agent_message' && data?.data?.answer) {
                contradictionReportRef.current += data.data.answer;
                setContradictionReport(contradictionReportRef.current);
              } 
              else if (data?.event === 'answer' && data?.data) {
                const textContent = typeof data.data === 'string' ? data.data : data.data.text || '';
                contradictionReportRef.current += textContent;
                setContradictionReport(contradictionReportRef.current);
              }
              else if (data?.event && ['node_finished', 'workflow_finished', 'node_started'].includes(data.event)) {
                continue;
              }
            } catch (e) {
              console.debug('Skipping non-JSON line:', line);
            }
          }
        }

        contradictionReportRef.current += '\n\n';
        setContradictionReport(contradictionReportRef.current);
      }

      contradictionReportRef.current += '\n\n✅ **Hoàn tất kiểm tra mâu thuẫn tất cả file!**';
      setContradictionReport(contradictionReportRef.current);

      // Lưu vào lịch sử
      saveToHistory('contradiction', contradictionReportRef.current, validFiles);

    } catch (error) {
      console.error('❌ Error checking contradiction:', error);
      setError(String(error?.message || error));
    } finally {
      setIsCheckingContradiction(false);
    }
  };

  const validFilesForUI = getValidFiles();

  const handleCopy = () => {
    const text = evaluationReport || summary || contradictionReport;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e] h-screen">
      <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-800 bg-[#1a1a1a]">
        <button className="px-4 py-2 rounded-lg text-sm bg-[#2a2a2a] text-gray-200 hover:bg-[#333]">
          Chat
        </button>
         {/* <h3 className="text-2xl font-semibold text-white mb-2">
                    Chat
                  </h3> */}
      </div>

      <div className="flex-1 overflow-hidden">
        <SimpleBar style={{ height: '100%' }}>
          <div className="p-8">
            <div className="max-w-4xl mx-auto">
              <div className="flex items-start gap-4 mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Monitor className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-white mb-2">
                    Đánh giá chất lượng Văn Bản
                  </h2>
                  <p className="text-sm text-gray-400">
                    {validFilesForUI.length} {validFilesForUI.length === 1 ? 'source' : 'sources'}
                  </p>
                </div>
              </div>

              {summary || contradictionReport || evaluationReport ? (
                <div className="bg-[#252525] rounded-xl p-6 mb-6">
                  <div className="text-sm leading-relaxed text-gray-300 mb-6">
                    <pre className="whitespace-pre-wrap font-sans">
                      {evaluationReport || summary || contradictionReport}
                    </pre>
                  </div>

                  <div className="flex items-center gap-6 pt-4 border-t border-gray-700">
                    <button onClick={handleCopy} className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200">
                      <Copy className="w-4 h-4" /> Copy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#252525] rounded-xl p-12 mb-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-cyan-400/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Monitor className="w-10 h-10 text-blue-400" />
                  </div>
                  <p className="text-gray-500 mb-2">Chưa có nội dung</p>
                  <p className="text-sm text-gray-600">Chọn chức năng bên dưới để bắt đầu</p>
                </div>
              )}

              {error && (
                <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mb-6 text-sm text-red-400 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div className="flex items-center justify-center gap-4">
                <button
                  onClick={handleSummarize}
                  disabled={isSummarizing || validFilesForUI.length === 0}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                    isSummarizing || validFilesForUI.length === 0
                      ? 'bg-[#2a2a2a] text-gray-600 cursor-not-allowed'
                      : 'bg-[#2a2a2a] text-white hover:bg-[#333]'
                  }`}
                >
                  {isSummarizing ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileText className="w-5 h-5 text-yellow-500" />}
                  <span>{isSummarizing ? 'Đang tóm tắt...' : 'Tóm tắt'}</span>
                </button>

                <button
                  onClick={handleEvaluate}
                  disabled={isEvaluating || validFilesForUI.length === 0}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                    isEvaluating || validFilesForUI.length === 0
                      ? 'bg-[#2a2a2a] text-gray-600 cursor-not-allowed'
                      : 'bg-[#2a2a2a] text-white hover:bg-[#333]'
                  }`}
                >
                  {isEvaluating ? <Loader2 className="w-5 h-5 animate-spin" /> : <MessageSquare className="w-5 h-5 text-blue-500" />}
                  <span>{isEvaluating ? 'Đang đánh giá...' : 'Đánh giá'}</span>
                </button>

                <button
                  onClick={handleCheckContradiction}
                  disabled={isCheckingContradiction || validFilesForUI.length < 2}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                    isCheckingContradiction || validFilesForUI.length < 2
                      ? 'bg-[#2a2a2a] text-gray-600 cursor-not-allowed'
                      : 'bg-[#2a2a2a] text-white hover:bg-[#333]'
                  }`}
                >
                  {isCheckingContradiction ? <Loader2 className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5 text-red-500" />}
                  <span>{isCheckingContradiction ? 'Đang kiểm tra...' : 'Mâu thuẫn VB'}</span>
                </button>
              </div>
            </div>
          </div>
        </SimpleBar>
      </div>

      <div className="border-t border-gray-800 p-16 bg-[#1a1a1a]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 bg-[#2a2a2a] rounded-xl px-5 py-3 border border-gray-700">
            <input
              type="text"
              placeholder="Start typing..."
              className="flex-1 bg-transparent outline-none text-sm text-white placeholder-gray-500"
            />
            <span className="text-xs text-gray-500 px-3 py-1 bg-[#1e1e1e] rounded-lg">
              {validFilesForUI.length} source{validFilesForUI.length !== 1 && 's'}
            </span>
            <button className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors">
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ChatArea;