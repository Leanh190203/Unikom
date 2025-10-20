import React, { useState, useEffect } from 'react';
import { Save, Copy, FileText, MessageSquare, AlertTriangle, ChevronRight, Loader2, Monitor } from 'lucide-react';
import axios from 'axios';
import SimpleBar from 'simplebar-react';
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

  useEffect(() => {
    console.log('ChatArea: uploadedFiles changed:', uploadedFiles);
    console.log('ChatArea: uploadedFiles.length:', uploadedFiles.length);
    const remainingValidFiles = uploadedFiles.filter(fileName => fileObjects[fileName]);

    if (remainingValidFiles.length === 0) {
      console.log('🧹 Clearing all reports (no valid files)');
      setSummary('');
      setContradictionReport('');
      setEvaluationReport('');
      setError('');
    }
  }, [uploadedFiles, fileObjects]);

  const getValidFiles = () => {
    return uploadedFiles.filter(fileName => fileObjects[fileName]);
  };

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
      formData.append('files', fileObjects[fileName]);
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

  const handleEvaluate = async () => {
    const validFiles = getValidFiles();
    
    if (validFiles.length === 0) {
      setError('Không có file hợp lệ để đánh giá.');
      return;
    }

    setIsEvaluating(true);
    setEvaluationReport('');
    setError('');

    const formData = new FormData();
    validFiles.forEach(fileName => {
      formData.append('files', fileObjects[fileName]);
    });

    try {
      console.log('📊 Evaluating files:', validFiles);
      const response = await axios.post('http://localhost:8080/api/evaluation/word', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 60000,
      });
      
      if (response.data.data) {
        const evaluations = response.data.data;
        const combinedReport = Object.entries(evaluations)
          .map(([fileName, report]) => `**${fileName}:**\n${report}`)
          .join('\n\n');
        setEvaluationReport(combinedReport);
        console.log('✅ Evaluation report received');
      }
    } catch (error) {
      console.error('❌ Error evaluating:', error);
      setError('Lỗi kết nối đến server.');
    } finally {
      setIsEvaluating(false);
    }
  };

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
      formData.append('files', fileObjects[fileName]);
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

  const validFilesForUI = getValidFiles();

  return (
    <div className="flex-1 flex flex-col bg-[#1e1e1e] h-screen">
      {/* Header */}
      <div className="flex items-center gap-2 px-6 py-3 border-b border-gray-800 bg-[#1a1a1a]">
        <button className="px-4 py-2 rounded-lg text-sm bg-[#2a2a2a] text-gray-200 hover:bg-[#333]">
          Chat
        </button>
      </div>

      {/* Main Content Area with Scroll */}
      <div className="flex-1 overflow-hidden">
        <SimpleBar style={{ height: '100%' }}>
          <div className="p-8">
            <div className="max-w-4xl mx-auto">
              {/* Header với icon và tiêu đề */}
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

              {/* Nội dung tóm tắt hoặc empty state */}
              {summary || contradictionReport || evaluationReport ? (
                <div className="bg-[#252525] rounded-xl p-6 mb-6">
                  <div className="text-sm leading-relaxed text-gray-300 mb-6">
                    {summary && (
                      <div className="mb-6">
                        <div className="whitespace-pre-line">{summary}</div>
                      </div>
                    )}
                    {evaluationReport && (
                      <div className="mb-6">
                        <div className="whitespace-pre-line">{evaluationReport}</div>
                      </div>
                    )}
                    {contradictionReport && (
                      <div>
                        <div className="whitespace-pre-line">{contradictionReport}</div>
                      </div>
                    )}
                  </div>

                  {/* Save & Copy buttons */}
                  <div className="flex items-center gap-6 pt-4 border-t border-gray-700">
                    <button className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors">
                      <Save className="w-4 h-4" /> 
                      Save to note
                    </button>
                    <button 
                      onClick={() => {
                        const textToCopy = summary || evaluationReport || contradictionReport;
                        navigator.clipboard.writeText(textToCopy);
                      }}
                      className="flex items-center gap-2 text-sm text-gray-400 hover:text-gray-200 transition-colors"
                    >
                      <Copy className="w-4 h-4" /> 
                      Copy
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-[#252525] rounded-xl p-12 mb-6 text-center">
                  <div className="w-20 h-20 bg-gradient-to-br from-blue-500/20 to-cyan-400/20 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Monitor className="w-10 h-10 text-blue-400" />
                  </div>
                  <p className="text-gray-500 mb-2">Chưa có nội dung</p>
                  <p className="text-sm text-gray-600">
                    Chọn một trong các chức năng bên dưới để bắt đầu
                  </p>
                </div>
              )}
              {/* Error Display */}
              {error && (
                <div className="bg-red-900/20 border border-red-700 rounded-xl p-4 mb-6 text-sm text-red-400 flex items-start gap-3">
                  <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                  <span>{error}</span >
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <button
                  onClick={handleSummarize}
                  disabled={isSummarizing || validFilesForUI.length === 0}
                  className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-medium transition-all ${
                    isSummarizing || validFilesForUI.length === 0
                      ? 'bg-[#2a2a2a] text-gray-600 cursor-not-allowed'
                      : 'bg-[#2a2a2a] text-white hover:bg-[#333]'
                  }`}
                >
                  {isSummarizing ? (
                    <Loader2 className="w-5 h-5 text-yellow-500 animate-spin" />
                  ) : (
                    <FileText className="w-5 h-5 text-yellow-500" />
                  )}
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
                  {isEvaluating ? (
                    <Loader2 className="w-5 h-5 text-blue-500 animate-spin" />
                  ) : (
                    <MessageSquare className="w-5 h-5 text-blue-500" />
                  )}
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
                  {isCheckingContradiction ? (
                    <Loader2 className="w-5 h-5 text-red-500 animate-spin" />
                  ) : (
                    <AlertTriangle className="w-5 h-5 text-red-500" />
                  )}
                  <span>{isCheckingContradiction ? 'Đang kiểm tra...' : 'Mâu thuẫn VB'}</span>
                </button>
              </div>
            </div>
          </div>
        </SimpleBar>
      </div>

      {/* Chat Input - Fixed at bottom */}
      <div className="border-t border-gray-800 p-16 bg-[#1a1a1a]">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-3 bg-[#2a2a2a] rounded-xl px-5 py-3 border border-gray-700">
            <input
              type="text"
              placeholder="Start typing..."
              className="flex-1 bg-transparent outline-none text-sm text-white placeholder-gray-500"
            />
            <span className="text-xs text-gray-500 px-3 py-1 bg-[#1e1e1e] rounded-lg">
              {validFilesForUI.length} {validFilesForUI.length === 1 ? 'source' : 'sources'}
            </span>
            <button 
              disabled={validFilesForUI.length === 0}
              className="w-9 h-9 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-lg flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default ChatArea;
