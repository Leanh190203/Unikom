import React, { useState } from 'react';
import { Box } from '@mui/material';
import Header from './Header';
import ChatArea from './ChatArea';
import SidebarLeft from './SidebarLeft';
import SidebarRight from './SidebarRight';
import { useAuth } from '../context/AuthContext'; // Import useAuth nếu cần

function AppContent() {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [fileSummaries, setFileSummaries] = useState({});
  const [fileObjects, setFileObjects] = useState({});

  const handleAddFiles = (newFiles) => {
    if (Array.isArray(newFiles)) {
      setUploadedFiles((prev) => [...prev, ...newFiles]);
    }
  };

  const handleUpdateFiles = (newFiles, newSummaries, fileObjectsData) => {
    if (Array.isArray(newFiles)) {
      setUploadedFiles((prev) => [...prev, ...newFiles]);
      setFileSummaries((prev) => ({ ...prev, ...newSummaries }));
      setFileObjects((prev) => ({ ...prev, ...fileObjectsData }));
    }
  };

  return (
    <Box className="h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        
        <SidebarLeft 
          onAddFiles={handleAddFiles}
          onUpdateFiles={handleUpdateFiles}
        />
        <ChatArea 
          uploadedFiles={uploadedFiles} 
          fileSummaries={fileSummaries}
          fileObjects={fileObjects}
        />
        <SidebarRight />
      </div>
    </Box>
  );
}

export default AppContent;