import React, { useState } from "react";
import Header from "../components/Header";
import SidebarLeft from "../components/SidebarLeft";
import ChatArea from "../components/ChatArea";
import SidebarRight from "../components/SidebarRight";

export default function DocumentManagement() {
  const [selectedSources, setSelectedSources] = useState([
    "QĐ_Bổ sung dự án CDS BCA.pdf",
    "QĐ_Điều chỉnh nhân sự dự án CDS BCA.pdf",
  ]);
  const [activeTab, setActiveTab] = useState("chat");

  const sources = [
    "QĐ_Bổ sung dự án CDS BCA.pdf",
    "QĐ_Điều chỉnh nhân sự dự án CDS BCA.pdf",
    "QĐ_Định mức mạy tính văn phòng.pdf",
    "QĐ_Thành lập ban chuyển đổi số BCA.pdf",
    "TTr_HoTroCapMayTinhChoNhanSuDuAnBCA_e...",
  ];

  const toggleSource = (source) => {
    setSelectedSources((prev) =>
      prev.includes(source)
        ? prev.filter((s) => s !== source)
        : [...prev, source]
    );
  };

  const toggleAllSources = () => {
    if (selectedSources.length === sources.length) {
      setSelectedSources([]);
    } else {
      setSelectedSources([...sources]);
    }
  };

  return (
    <div className="h-screen bg-gray-900 text-gray-100 flex flex-col">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <SidebarLeft
          sources={sources}
          selectedSources={selectedSources}
          toggleAllSources={toggleAllSources}
          toggleSource={toggleSource}
        />
        <ChatArea
          selectedSources={selectedSources}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
        />
        <SidebarRight />
      </div>
    </div>
  );
}
