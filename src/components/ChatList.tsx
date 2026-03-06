import React, { useState, useRef } from "react";
import {
  Search,
  MessageSquarePlus,
  User,
  Plus,
  X,
  LogOut,
  Users,
  Send,
  Filter
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Chat } from "../types";
import { cn, formatSP } from "../lib/utils";

interface ChatListProps {
  chats: Chat[];
  activeChatId: string | null;
  onChatSelect: (id: string) => void;
  typingStatus: Record<string, boolean>;
  onStatusClick: (statuses: any[]) => void;
  currentUser: any;
  onLogout: () => void;
  onCreateGroup: () => void;
  statuses: any[];
  onStatusUpload: (file: File, caption: string) => void;
  onProfileClick: () => void;
  onNewChatClick: () => void;
}

export const ChatList = ({
  chats,
  activeChatId,
  onChatSelect,
  typingStatus,
  onStatusClick,
  currentUser,
  onLogout,
  onCreateGroup,
  statuses,
  onStatusUpload,
  onProfileClick,
  onNewChatClick,
}: ChatListProps) => {
  const [searchQuery, setSearchQuery] = useState("");
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [isStatusLoading, setIsStatusLoading] = useState(true);
  const statusFileInputRef = useRef<HTMLInputElement>(null);
  const [statusPreviewFile, setStatusPreviewFile] = useState<File | null>(null);
  const [statusCaption, setStatusCaption] = useState("");

  // Simulate status loading for demo purposes
  React.useEffect(() => {
    const timer = setTimeout(() => setIsStatusLoading(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const myStatuses = statuses.filter(
    (s) => s.username === currentUser?.username,
  );
  const otherStatuses = statuses.filter(
    (s) => s.username !== currentUser?.username,
  );

  // Group other statuses by user
  const groupedStatuses = otherStatuses.reduce(
    (acc, status) => {
      if (!acc[status.username]) acc[status.username] = [];
      acc[status.username].push(status);
      return acc;
    },
    {} as Record<string, any[]>,
  );

  const filteredChats = chats
    .filter((chat) => {
      const matchesSearch =
        chat.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.last_message.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesOnline = showOnlineOnly ? chat.isOnline : true;
      return matchesSearch && matchesOnline;
    })
    .sort((a, b) => {
      // Sort by last message timestamp descending
      return new Date(b.last_timestamp).getTime() - new Date(a.last_timestamp).getTime();
    });

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Sidebar Header */}
      <div className="flex items-center justify-between p-4 bg-gray-50 border-b border-gray-200">
        <div 
          className="flex items-center gap-3 cursor-pointer hover:bg-gray-200 p-1.5 rounded-lg transition-colors"
          onClick={onProfileClick}
        >
          <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center overflow-hidden">
            {currentUser?.avatar ? (
              <img
                src={currentUser.avatar}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <User className="text-gray-600" size={24} />
            )}
          </div>
          <span className="font-semibold text-sm">{currentUser?.username}</span>
        </div>
        <div className="flex gap-3 text-gray-500">
          <button
            onClick={onNewChatClick}
            title="Nova Conversa"
            className="hover:text-emerald-500 transition-colors p-1.5 rounded-full hover:bg-gray-200"
          >
            <MessageSquarePlus size={20} />
          </button>
          <button
            onClick={onCreateGroup}
            title="Novo Grupo"
            className="hover:text-emerald-500 transition-colors p-1.5 rounded-full hover:bg-gray-200"
          >
            <Users size={20} />
          </button>
          <button
            onClick={onLogout}
            title="Sair"
            className="hover:text-red-500 transition-colors p-1.5 rounded-full hover:bg-gray-200"
          >
            <LogOut size={20} />
          </button>
        </div>
      </div>

      {/* Status Bar (WhatsApp Style) */}
      <div className="p-3 flex gap-3 overflow-x-auto custom-scrollbar border-b border-gray-100 bg-white">
        <input
          type="file"
          ref={statusFileInputRef}
          className="hidden"
          accept="image/*,video/*"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              setStatusPreviewFile(e.target.files[0]);
            }
          }}
        />
        
        {isStatusLoading ? (
          // Status Placeholders
          [1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex flex-col items-center shrink-0 animate-pulse">
              <div className="w-12 h-12 rounded-full bg-gray-200 mb-1" />
              <div className="w-10 h-2 bg-gray-100 rounded" />
            </div>
          ))
        ) : (
          <>
            <div
              className="flex flex-col items-center shrink-0 cursor-pointer"
              onClick={() => {
                if (myStatuses.length > 0) {
                  onStatusClick(myStatuses);
                } else {
                  statusFileInputRef.current?.click();
                }
              }}
            >
              <div className="w-12 h-12 rounded-full border-2 border-emerald-500 p-0.5 mb-1 relative">
                <div className="w-full h-full rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                  {currentUser?.avatar ? (
                    <img
                      src={currentUser.avatar}
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <User size={20} className="text-gray-400" />
                  )}
                </div>
                <div
                  className="absolute bottom-0 right-0 bg-emerald-500 rounded-full p-0.5 border-2 border-white z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    statusFileInputRef.current?.click();
                  }}
                >
                  <Plus size={10} className="text-white" />
                </div>
              </div>
              <span className="text-[10px] text-gray-500 font-medium">
                Meu Status
              </span>
            </div>
            {Object.entries(groupedStatuses).map(([username, userStatuses]) => {
              const hasUnseen = (userStatuses as any[]).some((s) => !s.viewedByViewer);
              
              return (
                <div
                  key={username}
                  className="flex flex-col items-center shrink-0 cursor-pointer"
                  onClick={() => onStatusClick(userStatuses as any[])}
                >
                  <div className={cn(
                    "w-12 h-12 rounded-full p-0.5 mb-1 flex items-center justify-center",
                    hasUnseen ? "bg-emerald-500" : "bg-gray-300"
                  )}>
                    <div className="w-full h-full rounded-full border-2 border-white overflow-hidden">
                      <img
                        src={
                          (userStatuses as any[])[0].avatar ||
                          `https://picsum.photos/seed/${username}/100/100`
                        }
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                  </div>
                  <span className={cn(
                    "text-[10px] font-medium truncate w-14 text-center",
                    hasUnseen ? "text-gray-800 font-bold" : "text-gray-500"
                  )}>
                    {username}
                  </span>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* Status Upload Preview Modal */}
      <AnimatePresence>
        {statusPreviewFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 flex flex-col items-center justify-center p-4 backdrop-blur-sm"
          >
            <button
              className="absolute top-4 right-4 text-white/70 hover:text-white p-2 rounded-full hover:bg-white/10 transition-colors"
              onClick={() => {
                setStatusPreviewFile(null);
                setStatusCaption("");
                if (statusFileInputRef.current) statusFileInputRef.current.value = "";
              }}
            >
              <X size={32} />
            </button>
            
            <div className="w-full max-w-md bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col">
              <div className="bg-gray-100 flex items-center justify-center p-4 relative" style={{ minHeight: "300px" }}>
                {statusPreviewFile.type.startsWith("video/") ? (
                  <video
                    src={URL.createObjectURL(statusPreviewFile)}
                    className="max-h-[50vh] max-w-full object-contain rounded-lg"
                    controls
                  />
                ) : (
                  <img
                    src={URL.createObjectURL(statusPreviewFile)}
                    className="max-h-[50vh] max-w-full object-contain rounded-lg shadow-md"
                  />
                )}
              </div>
              <div className="p-4 bg-white flex items-center gap-3">
                <input
                  type="text"
                  placeholder="Adicione uma legenda..."
                  className="flex-1 bg-gray-100 border-none rounded-full px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  value={statusCaption}
                  onChange={(e) => setStatusCaption(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      onStatusUpload(statusPreviewFile, statusCaption);
                      setStatusPreviewFile(null);
                      setStatusCaption("");
                      if (statusFileInputRef.current) statusFileInputRef.current.value = "";
                    }
                  }}
                />
                <button
                  onClick={() => {
                    onStatusUpload(statusPreviewFile, statusCaption);
                    setStatusPreviewFile(null);
                    setStatusCaption("");
                    if (statusFileInputRef.current) statusFileInputRef.current.value = "";
                  }}
                  className="bg-emerald-500 text-white p-2.5 rounded-full hover:bg-emerald-600 transition-colors shadow-md"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Search Bar */}
      <div className="p-2 bg-white border-b border-gray-100 flex items-center gap-2">
        <div className="flex-1 relative flex items-center bg-gray-100 rounded-lg px-3 py-1.5 focus-within:bg-white focus-within:ring-1 focus-within:ring-emerald-500 transition-all">
          <Search size={18} className="text-gray-400 mr-2" />
          <input
            type="text"
            placeholder="Pesquisar ou iniciar nova conversa"
            className="bg-transparent border-none outline-none text-sm w-full"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <X
              size={16}
              className="text-gray-400 cursor-pointer hover:text-gray-600"
              onClick={() => setSearchQuery("")}
            />
          )}
        </div>
        <button
          onClick={() => setShowOnlineOnly(!showOnlineOnly)}
          className={cn(
            "p-2 rounded-lg transition-all",
            showOnlineOnly 
              ? "bg-emerald-100 text-emerald-600 ring-1 ring-emerald-500" 
              : "bg-gray-100 text-gray-500 hover:bg-gray-200"
          )}
          title={showOnlineOnly ? "Mostrando apenas online" : "Filtrar por online"}
        >
          <Filter size={18} />
        </button>
      </div>

      {/* Chats List */}
      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {filteredChats.length > 0 ? (
          filteredChats.map((chat) => {
            const userStatuses = groupedStatuses[chat.name];
            const hasStatus = !!userStatuses;
            const hasUnseenStatus = userStatuses?.some((s) => !s.viewedByViewer);

            return (
              <div
                key={chat.id}
                onClick={() => onChatSelect(chat.id)}
                className={cn(
                  "flex items-center p-3 cursor-pointer hover:bg-gray-50 transition-colors border-b border-gray-100",
                  activeChatId === chat.id && "bg-gray-100",
                )}
              >
                <div 
                  className={cn(
                    "relative mr-3 shrink-0 rounded-full",
                    hasStatus ? (hasUnseenStatus ? "p-[2px] bg-emerald-500" : "p-[2px] bg-gray-300") : ""
                  )}
                  onClick={(e) => {
                    if (hasStatus) {
                      e.stopPropagation();
                      onStatusClick(userStatuses);
                    }
                  }}
                >
                  <div className={cn("w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center overflow-hidden relative", hasStatus && "border-2 border-white")}>
                    {chat.avatar ? (
                      <img
                        src={chat.avatar}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : chat.id === "gemini" ? (
                      <div className="text-emerald-600 font-bold">G</div>
                    ) : (
                      <User className="text-emerald-600" size={24} />
                    )}
                  </div>
                  {chat.isOnline && (
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-white rounded-full z-10"></div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="font-semibold text-sm truncate text-gray-800">
                      {chat.name}
                    </h3>
                    <span className={cn("text-[10px] shrink-0 ml-2", chat.unreadCount ? "text-emerald-500 font-bold" : "text-gray-500")}>
                      {formatSP(new Date(chat.last_timestamp), "HH:mm")}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-1 mt-0.5">
                    <div className="flex-1 min-w-0">
                      <AnimatePresence mode="wait">
                        {typingStatus[chat.id] ? (
                          <motion.span
                            key="typing"
                            initial={{ opacity: 0, y: 5 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -5 }}
                            className="text-xs text-emerald-500 font-medium italic block"
                          >
                            digitando...
                          </motion.span>
                        ) : (
                          <motion.p
                            key="message"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className={cn("text-xs truncate", chat.unreadCount ? "text-gray-800 font-medium" : "text-gray-500")}
                          >
                            {chat.last_message}
                          </motion.p>
                        )}
                      </AnimatePresence>
                    </div>
                    {!!chat.unreadCount && chat.unreadCount > 0 && (
                      <div className="w-5 h-5 bg-emerald-500 rounded-full flex items-center justify-center shrink-0 ml-1">
                        <span className="text-[10px] text-white font-bold">{chat.unreadCount}</span>
                      </div>
                    )}
                  </div>
                </div>
            </div>
          );
        })
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 p-4 text-center">
            <Search size={48} className="mb-4 opacity-20" />
            <p className="text-sm">
              Nenhuma conversa encontrada para "{searchQuery}"
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
