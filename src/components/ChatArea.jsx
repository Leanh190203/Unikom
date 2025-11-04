import React, { useState, useEffect, useRef } from 'react';
import { Save, Copy, FileText, MessageSquare, AlertTriangle, ChevronRight, Loader2, Monitor } from 'lucide-react';
import SimpleBar from 'simplebar-react';
import axios from 'axios';
import 'simplebar-react/dist/simplebar.min.css';
import '../styles/ChatArea.css';

function ChatArea({ uploadedFiles, fileSummaries, fileObjects }) {
  const [summary, setSummary] = useState('');
  const [contradictionReport, setContradictionReport] = useState('');
  const [evaluationReport, setEvaluationReport] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isCheckingContradiction, setIsCheckingContradiction] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [error, setError] = useState('');

  // Ref để giữ báo cáo đang stream
  const evalReportRef = useRef('');

  useEffect(() => {
    const remainingValidFiles = uploadedFiles.filter(fileName => fileObjects[fileName]);
    if (remainingValidFiles.length === 0) {
      setSummary('');
      setContradictionReport('');
      setEvaluationReport('');
      evalReportRef.current = '';
      setError('');
    }
  }, [uploadedFiles, fileObjects]);

  const getValidFiles = () => {
    return uploadedFiles.filter(fileName => fileObjects[fileName]);
  };

  // Helper: Lấy File object từ fileObjects (có thể là File trực tiếp hoặc {file, docType})
  const getFileObject = (fileName) => {
    const data = fileObjects[fileName];
    // Nếu là object có property 'file', lấy file
    if (data && typeof data === 'object' && data.file instanceof File) {
      return data.file;
    }
    // Nếu là File trực tiếp
    if (data instanceof File) {
      return data;
    }
    return null;
  };

  // Helper: Lấy docType từ fileObjects
  const getDocType = (fileName) => {
    const data = fileObjects[fileName];
    if (data && typeof data === 'object' && data.docType) {
      return data.docType;
    }
    // Mặc định là 'van_ban' nếu không có
    return 'van_ban';
  };

  // Mapping docType sang label tiếng Việt
  const getDocTypeLabel = (docType) => {
    const mapping = {
      'to_trinh': 'Tờ trình',
      'cong_van': 'Công văn',
      'van_ban': 'Văn bản',
      'khac': 'Khác'
    };
    return mapping[docType] || 'Văn bản';
  };

  // === TÓM TẮT (giữ nguyên API cũ) ===
  const handleSummarize = async () => {
    const validFiles = getValidFiles();

    if (validFiles.length === 0) {
      setError('Không có file hợp lệ để tóm tắt.');
      return;
    }
    setIsSummarizing(true);
    setSummary('');
    setError('');

    const formData = new FormData();
    validFiles.forEach(fileName => {
      const file = getFileObject(fileName);
      if (file) {
        formData.append('files', file);
      }
    });

    try {
      console.log('📝 Sending summarize request for:', validFiles);
      const response = await axios.post('http://localhost:8080/api/summarize/word', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      if (response.data.data) {
        const newSummaries = response.data.data;
        const combinedSummary = Object.entries(newSummaries)
          .map(([fileName, summary]) => `**${fileName}:**\n${summary}`)
          .join('\n\n');
        setSummary(combinedSummary);
        console.log('✅ Summary received');
      } else if (response.data.error) {
        setError(response.data.error);
      }
    } catch (error) {
      console.error('❌ Error summarizing:', error);
      setError('Lỗi kết nối đến server.');
    } finally {
      setIsSummarizing(false);
    }
  };

  // === MÂU THUẪN (giữ nguyên API cũ) ===
  const handleCheckContradiction = async () => {
    const validFiles = getValidFiles();

    if (validFiles.length < 2) {
      setError('Cần ít nhất 2 file để kiểm tra mâu thuẫn.');
      return;
    }

    setIsCheckingContradiction(true);
    setContradictionReport('');
    setError('');

    const formData = new FormData();
    validFiles.forEach(fileName => {
      const file = getFileObject(fileName);
      if (file) {
        formData.append('files', file);
      }
    });

    try {
      console.log('🔍 Checking contradiction for:', validFiles);
      const response = await axios.post('http://localhost:8080/api/contradiction/word', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 30000,
      });

      if (response.data.data) {
        const contradictions = response.data.data;
        if (contradictions.report) {
          setContradictionReport(contradictions.report);
        } else {
          const combinedReport = Object.entries(contradictions)
            .map(([fileName, report]) => `**${fileName}:**\n${report}`)
            .join('\n\n');
          setContradictionReport(combinedReport);
        }
        console.log('✅ Contradiction report received');
      }
    } catch (error) {
      console.error('❌ Error checking contradiction:', error);
      setError('Lỗi kết nối đến server.');
    } finally {
      setIsCheckingContradiction(false);
    }
  };

  // === ĐÁNH GIÁ MỚI: Unikom Streaming API với docType ===
  const handleEvaluate = async () => {
    const validFiles = getValidFiles();
    if (validFiles.length === 0) {
      setError('Không có file hợp lệ để đánh giá.');
      return;
    }

    setIsEvaluating(true);
    setEvaluationReport('');
    setError('');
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

        // 1️⃣ Upload file (browser tự set boundary - KHÔNG set Content-Type)
        const uploadForm = new FormData();
        uploadForm.append('file', file);
        uploadForm.append('user', 'thanhpham001');

        const uploadRes = await fetch('http://chatbot.dev.unikom.vn/v1/files/upload', {
          method: 'POST',
          headers: { Authorization: 'Bearer app-S8QQwQ9IDAnWQkq4Sxj1mtND' },
          body: uploadForm
        });

        // parse response and debug
        let uploadJson = null;
        try {
          uploadJson = await uploadRes.json();
        } catch (e) {
          const txt = await uploadRes.text();
          throw new Error(`Upload thất bại (không parse JSON) cho ${fileName}: HTTP ${uploadRes.status} - ${txt}`);
        }
        console.log("UPLOAD RESPONSE FOR", fileName, uploadJson);

        if (!uploadRes.ok) {
          throw new Error(`Upload lỗi HTTP ${uploadRes.status} cho ${fileName}: ${uploadJson?.message || JSON.stringify(uploadJson)}`);
        }

        // Accept either "id" or "file_id" depending on API
        const fileId = uploadJson?.id || uploadJson?.file_id || uploadJson?.fileId;
        if (!fileId) {
          // server trả về data nhưng không có id -> show server response để debug
          throw new Error(`Upload thất bại: ${fileName} - Server trả về: ${JSON.stringify(uploadJson)}`);
        }

        // append header for this file in UI
        evalReportRef.current += `\n\n🗂 **${fileName}** (${docTypeLabel}):\n`;
        setEvaluationReport(evalReportRef.current);

        // 2️⃣ Call workflow + read streaming response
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

        // read stream chunk by chunk
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });

          // Unikom trả các dòng dạng "data: {...}" (SSE) - split theo newline
          const lines = chunk.split('\n').filter(Boolean);
          for (const line of lines) {
            if (!line.trim()) continue;
            // remove leading 'data:' nếu có
            const jsonText = line.startsWith('data:') ? line.replace(/^data:/, '').trim() : line.trim();
            
            // Skip các dòng không phải JSON (như "event: ping")
            if (jsonText.startsWith('event:')) continue;
            
            try {
              const data = JSON.parse(jsonText);

              // Ưu tiên xử lý theo format từ document của bạn
              // Format: {"event": "text_chunk", "data": {"text": "...", "from_variable_selector": [...]}}
              if (data?.event === 'text_chunk' && data?.data?.text) {
                evalReportRef.current += data.data.text;
                setEvaluationReport(evalReportRef.current);
              }
              // Các format backup khác
              else if (data?.event === 'agent_message' && data?.data?.answer) {
                evalReportRef.current += data.data.answer;
                setEvaluationReport(evalReportRef.current);
              } 
              else if (data?.event === 'answer' && data?.data) {
                const textContent = typeof data.data === 'string' ? data.data : data.data.text || '';
                evalReportRef.current += textContent;
                setEvaluationReport(evalReportRef.current);
              }
              // Ignore các event không chứa text (như node_finished, workflow_finished)
              else if (data?.event && ['node_finished', 'workflow_finished', 'node_started'].includes(data.event)) {
                // Skip these events silently
                continue;
              }
            } catch (e) {
              // Nếu parse JSON thất bại, bỏ qua dòng này (không append raw)
              console.debug('Skipping non-JSON line:', line);
            }
          }
        }

        // nhỏ giọt kết thúc file
        evalReportRef.current += '\n\n';
        setEvaluationReport(evalReportRef.current);
      }

      // toàn bộ file xong
      evalReportRef.current += '\n\n✅ **Hoàn tất tất cả file!**';
      setEvaluationReport(evalReportRef.current);

    } catch (err) {
      console.error("❌ Lỗi đánh giá:", err);
      setError(String(err?.message || err));
    } finally {
      setIsEvaluating(false);
    }
  };

  const validFilesForUI = getValidFiles();

  // Hàm copy
  const handleCopy = () => {
    const text = evaluationReport || summary || contradictionReport;
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e] h-screen">
      {/* Header */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-800 bg-[#1a1a1a]">
        <button className="px-4 py-2 rounded-lg text-sm bg-[#2a2a2a] text-gray-200 hover:bg-[#333]">
          Chat
        </button>
      </div>

      {/* Nội dung chính */}
      <div className="flex-1 overflow-hidden">
        <SimpleBar style={{ height: '100%' }}>
          <div className="p-8">
            <div className="max-w-4xl mx-auto">

              {/* Tiêu đề */}
              <div className="flex items-start gap-4 mb-8">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Monitor className="w-7 h-7 text-white" />
                </div>
                <div className="flex-1">
                  <h2 className="text-2xl font-semibold text-white mb-2">
                    Quản lý và Trang bị Dự án Chuyển đổi số Bộ Công An
                  </h2>
                  <p className="text-sm text-gray-400">
                    {validFilesForUI.length} {validFilesForUI.length === 1 ? 'source' : 'sources'}
                  </p>
                </div>
              </div>

              {/* Báo cáo */}
              {summary || contradictionReport || evaluationReport ? (
                <div className="bg-[#252525] rounded-xl p-6 mb-6">
                  <div className="text-sm leading-relaxed text-gray-300 mb-6">
                    <pre className="whitespace-pre-wrap font-sans">
                      {evaluationReport || summary || contradictionReport}
                    </pre>
                  </div>

                  <div className="flex items-center gap-6 pt-4 border-t border-gray-700">
                    <button className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200">
                      <Save className="w-4 h-4" /> Save to note
                    </button>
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

              {/* Lỗi */}
              {error && (
                <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mb-6 text-sm text-red-400 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Nút hành động */}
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

      {/* Input cố định dưới cùng */}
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