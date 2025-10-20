import React, { useState, useEffect } from 'react';
import { Share2, Settings, Grid3x3, User, Copy, Download, ChevronDown, Send, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';

export default function DocumentGenerator() {
  const [chatInput, setChatInput] = useState('');
  const [documentType, setDocumentType] = useState('TO_TRINH');
  const [templates, setTemplates] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [generatedDocument, setGeneratedDocument] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [error, setError] = useState('');

  // Form data
  const [formData, setFormData] = useState({
    donViKinhGui: '',
    donViNhan: '',
    donViGui: '',
    canCuPhapLy: '',
    thucTrang: '',
    noiDungDeXuat: '',
    keHoachThucHien: '',
    nguoiKy: '',
    chucVuNguoiKy: '',
    ngayThangNam: '',
    soQuyetDinh: '',
    tieuDeQuyetDinh: '',
    noiDungQuyetDinh: '',
    danhSachNhanSu: ''
  });

  // Load templates on mount
  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/documents/templates');
      if (response.data.data) {
        setTemplates(response.data.data);
      }
    } catch (error) {
      console.error('Error loading templates:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleClearForm = () => {
    setFormData({
      donViKinhGui: '',
      donViNhan: '',
      donViGui: '',
      canCuPhapLy: '',
      thucTrang: '',
      noiDungDeXuat: '',
      keHoachThucHien: '',
      nguoiKy: '',
      chucVuNguoiKy: '',
      ngayThangNam: '',
      soQuyetDinh: '',
      tieuDeQuyetDinh: '',
      noiDungQuyetDinh: '',
      danhSachNhanSu: ''
    });
    setGeneratedDocument(null);
    setEvaluation(null);
    setError('');
  };

  const handleGenerateDocument = async () => {
    setIsGenerating(true);
    setError('');

    const requestData = {
      documentType: documentType,
      ...formData
    };

    try {
      const response = await axios.post('http://localhost:8080/api/documents/generate', requestData, {
        headers: { 'Content-Type': 'application/json' },
        timeout: 30000
      });

      if (response.data.data) {
        setGeneratedDocument(response.data.data);
        setEvaluation(response.data.data.evaluation);
      } else if (response.data.error) {
        setError(response.data.error);
      }
    } catch (error) {
      console.error('Error generating document:', error);
      setError(error.response?.data?.error || 'Lỗi kết nối đến server');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleEvaluateDocument = async () => {
    if (!generatedDocument) return;

    setIsEvaluating(true);
    try {
      const response = await axios.post('http://localhost:8080/api/documents/evaluate', {
        documentType: generatedDocument.documentType,
        content: generatedDocument.contentText
      }, {
        headers: { 'Content-Type': 'application/json' }
      });

      if (response.data.data) {
        setEvaluation(response.data.data);
      }
    } catch (error) {
      console.error('Error evaluating document:', error);
    } finally {
      setIsEvaluating(false);
    }
  };

  const handleDownload = () => {
    if (!generatedDocument) return;

    const blob = new Blob([generatedDocument.content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${documentType}_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyDocument = () => {
    if (!generatedDocument) return;
    navigator.clipboard.writeText(generatedDocument.contentText);
  };

  const renderFormFields = () => {
    switch (documentType) {
      case 'TO_TRINH':
        return (
          <>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Đơn vị kính gửi *</label>
              <input
                type="text"
                value={formData.donViKinhGui}
                onChange={(e) => handleInputChange('donViKinhGui', e.target.value)}
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Đơn vị gửi</label>
              <input
                type="text"
                value={formData.donViGui}
                onChange={(e) => handleInputChange('donViGui', e.target.value)}
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Đơn vị Nhận</label>
              <input
                type="text"
                value={formData.donViNhan}
                onChange={(e) => handleInputChange('donViNhan', e.target.value)}
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Căn cứ pháp lý</label>
              <textarea
                rows="2"
                value={formData.canCuPhapLy}
                onChange={(e) => handleInputChange('canCuPhapLy', e.target.value)}
                placeholder="Căn cứ..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Thực trạng</label>
              <textarea
                rows="2"
                value={formData.thucTrang}
                onChange={(e) => handleInputChange('thucTrang', e.target.value)}
                placeholder="Mô tả thực trạng..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Nội dung đề xuất *</label>
              <textarea
                rows="3"
                value={formData.noiDungDeXuat}
                onChange={(e) => handleInputChange('noiDungDeXuat', e.target.value)}
                placeholder="Nội dung đề xuất..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
              <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Kế hoạch thực hiện *</label>
              <textarea
                rows="3"
                value={formData.keHoachThucHien}
                onChange={(e) => handleInputChange('keHoachThucHien', e.target.value)}
                placeholder="Kế hoạch thực hiện..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
          </>
        );
      case 'QUYET_DINH':
        return (
          <>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Số quyết định</label>
              <input
                type="text"
                value={formData.soQuyetDinh}
                onChange={(e) => handleInputChange('soQuyetDinh', e.target.value)}
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Tiêu đề *</label>
              <input
                type="text"
                value={formData.tieuDeQuyetDinh}
                onChange={(e) => handleInputChange('tieuDeQuyetDinh', e.target.value)}
                placeholder="Về việc..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Căn cứ pháp lý</label>
              <textarea
                rows="2"
                value={formData.canCuPhapLy}
                onChange={(e) => handleInputChange('canCuPhapLy', e.target.value)}
                placeholder="Căn cứ Điều lệ..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Nội dung quyết định *</label>
              <textarea
                rows="4"
                value={formData.noiDungQuyetDinh}
                onChange={(e) => handleInputChange('noiDungQuyetDinh', e.target.value)}
                placeholder="Nội dung quyết định..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
          </>
        );
      case 'CONG_VAN':
        return (
          <>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Đơn vị nhận *</label>
              <input
                type="text"
                value={formData.donViNhan}
                onChange={(e) => handleInputChange('donViNhan', e.target.value)}
                placeholder="Các đơn vị thuộc Tập đoàn"
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Tiêu đề</label>
              <input
                type="text"
                value={formData.tieuDeQuyetDinh}
                onChange={(e) => handleInputChange('tieuDeQuyetDinh', e.target.value)}
                placeholder="Về việc..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 text-xs"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1 text-gray-300">Nội dung *</label>
              <textarea
                rows="4"
                value={formData.noiDungDeXuat}
                onChange={(e) => handleInputChange('noiDungDeXuat', e.target.value)}
                placeholder="Nội dung công văn..."
                className="w-full px-2 py-1.5 bg-gray-700 text-white border border-gray-600 rounded focus:outline-none focus:border-blue-500 resize-none text-xs"
              />
            </div>
          </>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex h-screen bg-gray-900 text-white font-sans overflow-hidden">
    
    {/* Left Sidebar - Form */}
        <div className="w-1/4 bg-gray-800 border-r border-gray-700 flex flex-col h-screen max-h-screen">
        {/* Header - Fixed */}
        <div className="flex-shrink-0 p-4 border-b border-gray-700">
            <h1 className="text-xl font-bold text-blue-400 mb-3">Tạo Văn Bản</h1>
            <div className="relative">
            <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full px-3 py-2 bg-gray-700 border border-gray-600 rounded-lg text-white focus:outline-none focus:border-blue-500 appearance-none text-sm cursor-pointer"
            >
                <option value="TO_TRINH"> Tờ trình</option>
                <option value="QUYET_DINH"> Quyết định</option>
                <option value="CONG_VAN"> Công văn</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" size={16} />
            </div>
        </div>

        {/* Form Content - Scrollable với max-height */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3" style={{ maxHeight: 'calc(100vh - 240px)' }}>
            {renderFormFields()}
        </div>

        {/* Action Buttons - Fixed at bottom - HEIGHT CỐ ĐỊNH */}
       <div
            className="flex-shrink-0 p-3 border-t border-gray-700 bg-gray-800"
            style={{
                minHeight: '150px',
                marginBottom: '20px',     
            }}
            >
            {error && (
                <div className="mb-3 p-2 bg-red-800/50 border border-red-700 rounded-lg flex items-start gap-2 text-red-200">
                <AlertCircle size={14} className="flex-shrink-0 mt-0.5" />
                <span className="text-xs">{error}</span>
                </div>
            )}

            <div className="flex gap-2 -translate-y-1">   {/* Đẩy cụm nút lên thêm 4px */}
                <button
                    onClick={handleClearForm}
                    disabled={isGenerating}
                    className="flex-1 px-3 py-2.5 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 disabled:opacity-100 text-sm transition-colors font-medium"
                    >
                Làm sạch
                </button>

                <button
                    onClick={handleGenerateDocument}
                    disabled={isGenerating}
                    className="flex-1 px-3 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2 text-sm transition-colors font-medium shadow-lg"
                >
                {isGenerating ? (
                    <>
                    <Loader2 size={14} className="animate-spin" />
                    Đang tạo...
                    </>
                ) : (
                    'Tạo văn bản'
                )}
                </button>
            </div>
            </div>
        </div>

    {/* Main Content Area */}
      <div className="flex-1 flex flex-col bg-[#1a1a1a]">
        <div className="flex-shrink-0 flex justify-between items-center px-6 py-3 border-b border-gray-800 bg-[#1e1e1e]">
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors" title="Toggle sidebar">
              <Grid3x3 size={18} className="text-gray-400" />
            </button>
            <button
              onClick={handleCopyDocument}
              disabled={!generatedDocument}
              className="p-2 hover:bg-gray-700 rounded-lg disabled:opacity-30 transition-colors"
              title="Copy"
            >
              <Copy size={18} className="text-gray-400" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors" title="Share">
              <Share2 size={18} className="text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors" title="Settings">
              <Settings size={18} className="text-gray-400" />
            </button>
            <button className="p-2 hover:bg-gray-700 rounded-lg transition-colors" title="User">
              <User size={18} className="text-gray-400" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-8">
          {generatedDocument ? (
            <div className="max-w-5xl mx-auto">
              <div className="bg-white text-black p-12 rounded-2xl shadow-2xl mb-6">
                <div dangerouslySetInnerHTML={{ __html: generatedDocument.content }} />
              </div>
              
              <div className="flex justify-center gap-3">
                <button
                  onClick={handleDownload}
                  className="px-6 py-3 bg-white text-gray-900 rounded-xl hover:bg-gray-100 flex items-center gap-2 transition-all text-sm shadow-lg font-medium"
                >
                  <Download size={18} />
                  Download
                </button>

                <button
                  onClick={handleEvaluateDocument}
                  disabled={isEvaluating}
                  className="px-6 py-3 bg-white text-gray-900 rounded-xl hover:bg-gray-100 disabled:opacity-50 flex items-center gap-2 transition-all text-sm shadow-lg font-medium"
                >
                  {isEvaluating ? (
                    <>
                      <Loader2 size={18} className="animate-spin" />
                      Đang đánh giá...
                    </>
                  ) : (
                    '📊 Đánh giá VB'
                  )}
                </button>

                <button className="px-6 py-3 bg-white text-gray-900 rounded-xl hover:bg-gray-100 flex items-center gap-2 transition-all text-sm shadow-lg font-medium">
                  ✍️ Viết lại
                </button>
              </div>
            </div>
          ) : (
            <div className="max-w-5xl mx-auto h-full flex items-center justify-center">
              <div className="text-center py-20 bg-[#252525] rounded-2xl border-2 border-dashed border-gray-700 w-full">
                <div className="text-gray-500">
                  <div className="text-7xl mb-6">📝</div>
                  <h3 className="text-xl font-semibold mb-3 text-gray-400">Chưa có văn bản</h3>
                  <p className="text-sm text-gray-600">Điền thông tin bên trái và nhấn "Tạo văn bản"</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 p-6 bg-[#1e1e1e] border-t border-gray-800">
          <div className="max-w-5xl mx-auto relative">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Start typing..."
              className="w-full px-5 py-3.5 pr-14 bg-[#2a2a2a] border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm text-white placeholder-gray-500"
            />
            <button className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors">
              <Send size={18} className="text-white" />
            </button>
          </div>
        </div>
      </div>



      {/* Right Sidebar - Evaluation */}
      <div className="w-96 bg-[#252525] border-l border-gray-800 flex flex-col">
        <div className="flex-shrink-0 p-6 border-b border-gray-800">
          <h2 className="text-lg font-bold text-white mb-1">BẢNG ĐÁNH GIÁ CHI TIẾT TỜ TRÌNH</h2>
          <p className="text-xs text-gray-500">Phân tích & Nhận xét</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {evaluation ? (
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-xl text-center shadow-lg">
                <div className="text-5xl font-bold text-white mb-2">{evaluation.totalScore}/16</div>
                <div className={`text-xl font-semibold ${
                  evaluation.grade === 'Xuất sắc' ? 'text-green-300' :
                  evaluation.grade === 'Tốt' ? 'text-blue-200' :
                  evaluation.grade === 'Khá' ? 'text-yellow-300' :
                  'text-orange-300'
                }`}>
                  {evaluation.grade}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wide">1. Nội dung & Lập luận</h3>
                
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm text-gray-400">Điểm:</span>
                    <span className="text-lg font-bold text-blue-400">{evaluation.contentScore}/4</span>
                  </div>
                  <div className="w-full bg-gray-700 h-2.5 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-blue-400 h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${(evaluation.contentScore / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <h3 className="text-sm font-bold text-gray-300 uppercase tracking-wide pt-2">Phân tích & Nhận xét:</h3>
                
                {evaluation.details?.strengths && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-400">Ưu điểm:</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed bg-green-900/20 border border-green-800 p-3 rounded-lg">
                      {evaluation.details.strengths}
                    </p>
                  </div>
                )}

                {evaluation.details?.weaknesses && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-400">Nhược điểm:</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed bg-red-900/20 border border-red-800 p-3 rounded-lg">
                      {evaluation.details.weaknesses}
                    </p>
                  </div>
                )}

                {evaluation.details?.suggestions && (
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-gray-400">Gợi ý cải thiện:</span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed bg-blue-900/20 border border-blue-800 p-3 rounded-lg">
                      {evaluation.details.suggestions}
                    </p>
                  </div>
                )}

                <div className="pt-2">
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-medium text-gray-400">Cấu trúc</h4>
                    <span className="text-sm font-bold text-green-400">{evaluation.structureScore}/4</span>
                  </div>
                  <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-green-500 to-green-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(evaluation.structureScore / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-medium text-gray-400">Tính chính thức</h4>
                    <span className="text-sm font-bold text-purple-400">{evaluation.formalityScore}/4</span>
                  </div>
                  <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-purple-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(evaluation.formalityScore / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-2">
                    <h4 className="text-sm font-medium text-gray-400">Độ rõ ràng</h4>
                    <span className="text-sm font-bold text-yellow-400">{evaluation.clarityScore}/4</span>
                  </div>
                  <div className="w-full bg-gray-700 h-2 rounded-full overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-yellow-500 to-yellow-400 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(evaluation.clarityScore / 4) * 100}%` }}
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <p className="text-xs text-gray-500 italic leading-relaxed">
                    Kết luận rõ ràng: "Vì vậy để nghị Ký quyết..."
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full flex items-center justify-center px-4">
              <div className="text-center">
                <div className="text-6xl mb-4">📊</div>
                <h3 className="text-base font-semibold mb-2 text-gray-300">Chưa có đánh giá</h3>
                <p className="text-xs text-gray-500 mb-6 leading-relaxed">
                  Tạo văn bản và nhấn<br />"Đánh giá VB" để xem phân tích
                </p>
                <div className="text-xs text-gray-600 space-y-2 text-left bg-[#2a2a2a] p-4 rounded-lg border border-gray-700">
                  <p>• Phân tích nội dung chi tiết</p>
                  <p>• Đánh giá 4 tiêu chí quan trọng</p>
                  <p>• Gợi ý cải thiện cụ thể</p>
                  <p>• Chấm điểm tổng quan</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}