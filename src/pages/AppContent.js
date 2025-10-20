// src/pages/AppContent.js
import React, { useState } from 'react';
import SidebarLeft from '../components/SidebarLeft';
import ChatArea from '../components/ChatArea';
import SidebarRight from '../components/SidebarRight';
import Header from '../components/Header';

function AppContent() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [fileSummaries, setFileSummaries] = useState({});
  const [fileObjects, setFileObjects] = useState({});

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
        />
        <SidebarRight />
      </div>
    </div>
  );
}

export default AppContent;