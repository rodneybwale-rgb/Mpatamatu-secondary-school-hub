import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Search,
  Send,
  Paperclip,
  Smile,
  CheckCheck,
  Phone,
  Video,
  PlusCircle,
  Users,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  X,
  ArrowLeft,
  Pin,
  Info,
  Reply,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { ChatGroup, ChatMessage, User } from '../../types';
import { INITIAL_CHAT_GROUPS, INITIAL_CHAT_MESSAGES } from '../../data/seedData';
import { buildInitialsAvatarDataUrl } from '../../utils/profileAvatarUtils';
import {
  ChatFilterType,
  CHAT_QUICK_EMOJIS,
  CHAT_REACTION_EMOJIS,
  resolveChatSenderAvatar,
  filterChatGroups,
  selectChatChannel,
  appendChatMessage,
  toggleChatMessageReaction,
  createChatChannelRecord,
} from '../../utils/chatSystem';

interface ChatViewProps {
  currentUser: User | null;
  onSendMessage: (groupId: string, text: string) => void;
}

export const ChatView: React.FC<ChatViewProps> = ({
  currentUser,
  onSendMessage,
}) => {
  const actorId = currentUser?.id || 'curr_user';
  const activeUserName = currentUser?.name || 'Member';
  const activeUserRole = currentUser?.role || 'student';
  const activeUserAvatar =
    currentUser?.avatar || buildInitialsAvatarDataUrl(activeUserName, activeUserRole);

  const [chatGroups, setChatGroups] = useState<ChatGroup[]>(INITIAL_CHAT_GROUPS);
  const [messagesByGroup, setMessagesByGroup] =
    useState<Record<string, ChatMessage[]>>(INITIAL_CHAT_MESSAGES);
  const [activeGroupId, setActiveGroupId] = useState<string>(INITIAL_CHAT_GROUPS[0]?.id || '');
  const [mobileShowThread, setMobileShowThread] = useState<boolean>(false);

  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<ChatFilterType>('all');
  const [replyingTo, setReplyingTo] = useState<ChatMessage | null>(null);
  const [pendingAttachment, setPendingAttachment] =
    useState<ChatMessage['attachment'] | null>(null);

  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [showChannelInfo, setShowChannelInfo] = useState(false);
  const [showPinnedNotice, setShowPinnedNotice] = useState(true);
  const [activeCallSession, setActiveCallSession] = useState<'audio' | 'video' | null>(null);
  const [previewAttachment, setPreviewAttachment] =
    useState<ChatMessage['attachment'] | null>(null);

  // New Channel Modal State
  const [showCreateGcModal, setShowCreateGcModal] = useState(false);
  const [newGcName, setNewGcName] = useState('');
  const [newGcType, setNewGcType] = useState<ChatGroup['type']>('club');
  const [newGcDesc, setNewGcDesc] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamContainerRef = useRef<HTMLDivElement>(null);
  const streamEndRef = useRef<HTMLDivElement>(null);
  const prevThreadStateRef = useRef<{ groupId: string; count: number }>({
    groupId: INITIAL_CHAT_GROUPS[0]?.id || '',
    count: INITIAL_CHAT_GROUPS[0] ? (INITIAL_CHAT_MESSAGES[INITIAL_CHAT_GROUPS[0].id] || []).length : 0,
  });

  const activeGroup =
    chatGroups.find((g) => g.id === activeGroupId) || chatGroups[0] || null;
  const activeMessages = activeGroup ? (messagesByGroup[activeGroup.id] || []) : [];
  const filteredGroups = filterChatGroups(chatGroups, filterType, searchQuery);

  useEffect(() => {
    if (!activeGroup) return;
    const prev = prevThreadStateRef.current;
    const container = streamContainerRef.current;
    if (prev.groupId !== activeGroup.id) {
      if (container) {
        container.scrollTop = 0;
      }
    } else if (activeMessages.length > prev.count && container) {
      container.scrollTo({ top: container.scrollHeight, behavior: 'smooth' });
    }
    prevThreadStateRef.current = {
      groupId: activeGroup.id,
      count: activeMessages.length,
    };
  }, [activeGroup?.id, activeMessages.length]);

  const handleSelectGroup = (groupId: string) => {
    const result = selectChatChannel(chatGroups, groupId);
    setChatGroups(result.groups);
    setActiveGroupId(result.activeGroupId);
    setMobileShowThread(true);
    setReplyingTo(null);
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
    setShowPinnedNotice(true);
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeGroup) return;
    const trimmed = inputText.trim();
    if (!trimmed && !pendingAttachment) return;

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      groupId: activeGroup.id,
      senderId: actorId,
      senderName: activeUserName,
      senderRole: activeUserRole,
      text:
        trimmed ||
        (pendingAttachment ? `Shared ${pendingAttachment.name}` : ''),
      timestamp: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'read',
      ...(pendingAttachment ? { attachment: pendingAttachment } : {}),
      ...(replyingTo
        ? {
            replyTo: {
              id: replyingTo.id,
              senderName: replyingTo.senderName,
              text: replyingTo.text,
            },
          }
        : {}),
    };

    const next = appendChatMessage(
      chatGroups,
      messagesByGroup,
      activeGroup.id,
      newMsg
    );
    setChatGroups(next.groups);
    setMessagesByGroup(next.messagesByGroup);
    onSendMessage(activeGroup.id, newMsg.text);

    setInputText('');
    setPendingAttachment(null);
    setReplyingTo(null);
    setShowEmojiPicker(false);
    setShowAttachMenu(false);
  };

  const handleReactionToggle = (messageId: string, emoji: string) => {
    if (!activeGroup) return;
    setMessagesByGroup((prev) =>
      toggleChatMessageReaction(prev, activeGroup.id, messageId, emoji, actorId)
    );
  };

  const handleLocalFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    const sizeKb = Math.max(1, Math.round(file.size / 1024));
    const sizeLabel =
      sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
    setPendingAttachment({
      type: isImage ? 'image' : 'pdf',
      name: file.name,
      size: sizeLabel,
    });
    setShowAttachMenu(false);
    e.target.value = '';
  };

  const handleCreateGcSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const { group, welcomeMessage } = createChatChannelRecord({
      name: newGcName,
      type: newGcType,
      description: newGcDesc,
      creator: currentUser,
    });

    setChatGroups((prev) => [group, ...prev]);
    setMessagesByGroup((prev) => ({
      ...prev,
      [group.id]: [welcomeMessage],
    }));
    setActiveGroupId(group.id);
    setMobileShowThread(true);
    setShowCreateGcModal(false);
    setNewGcName('');
    setNewGcDesc('');
  };

  return (
    <section
      aria-label="Mpatamatu Campus Chat"
      className="glass-panel rounded-3xl overflow-hidden flex flex-col md:flex-row h-[76vh] min-h-[520px] max-h-[820px]"
    >
      {/* Left Sidebar: Campus Channel Directory */}
      <aside
        aria-label="Campus chat channels"
        className={`w-full md:w-80 lg:w-96 border-b md:border-b-0 md:border-r border-slate-200/70 dark:border-white/15 flex-col bg-white/40 dark:bg-slate-900/35 min-h-0 flex-1 md:flex-none ${
          mobileShowThread ? 'hidden md:flex' : 'flex'
        }`}
      >
        {/* Directory Brand Bar */}
        <div className="p-3.5 glass-emerald-hero text-white flex items-center justify-between gap-2 shrink-0 border-x-0 border-t-0 rounded-none">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={activeUserAvatar}
              alt={activeUserName}
              referrerPolicy="no-referrer"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-amber-400/80 bg-slate-900 flex-shrink-0"
            />
            <div className="min-w-0">
              <h2 className="font-display font-bold text-sm leading-tight truncate">
                Mpatamatu Campus Chat
              </h2>
              <p className="text-[11px] text-slate-100 truncate">
                {activeUserName} · Official Forums
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowCreateGcModal(true)}
            data-testid="chat-new-channel-btn"
            className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-900 text-xs font-extrabold flex items-center gap-1 transition-colors whitespace-nowrap shrink-0"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>New Channel</span>
          </button>
        </div>

        {/* Search & Channel Category Filters */}
        <div className="p-3 border-b border-slate-200/70 dark:border-white/15 space-y-2.5 bg-white/45 dark:bg-slate-900/65 shrink-0">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search clubs, grades, or faculty..."
              aria-label="Search chat channels"
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-white/15 bg-white/55 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div
            role="tablist"
            aria-label="Filter chat channels"
            className="flex items-center gap-1 p-1 rounded-xl bg-white/50 dark:bg-white/10 backdrop-blur-md overflow-x-auto no-scrollbar"
          >
            {[
              { id: 'all' as ChatFilterType, label: 'All' },
              { id: 'club' as ChatFilterType, label: 'Clubs' },
              { id: 'pta_teacher' as ChatFilterType, label: 'PTA & Class' },
              { id: 'department' as ChatFilterType, label: 'Staff' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={filterType === tab.id}
                onClick={() => setFilterType(tab.id)}
                className={`flex-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors ${
                  filterType === tab.id
                    ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-white hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Semantic Channel Button List */}
        <div className="flex-1 min-h-0 overflow-y-auto divide-y divide-slate-200/80 dark:divide-white/10">
          {filteredGroups.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 dark:text-white">
              {chatGroups.length === 0
                ? 'No channels created yet. Click New Channel to start a discussion.'
                : `No channels match "${searchQuery}". Clear search or create a new channel.`}
            </div>
          ) : (
            filteredGroups.map((group) => {
              const isSelected = activeGroup ? group.id === activeGroup.id : false;
              return (
                <button
                  key={group.id}
                  type="button"
                  data-testid={`chat-channel-${group.id}`}
                  aria-current={isSelected ? 'true' : undefined}
                  onClick={() => handleSelectGroup(group.id)}
                  className={`w-full text-left p-3.5 flex items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500 ${
                    isSelected
                      ? 'bg-white/50 dark:bg-white/10 backdrop-blur-md'
                      : 'hover:bg-white dark:hover:bg-white/10'
                  }`}
                >
                  <img
                    src={group.avatar}
                    alt={group.name}
                    referrerPolicy="no-referrer"
                    className="w-11 h-11 rounded-xl object-cover flex-shrink-0 shadow-xs"
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-extrabold text-slate-950 dark:text-white truncate">
                        {group.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-sky-300 font-semibold tabular-nums shrink-0">
                        {group.lastMessageTime || ''}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 dark:text-white truncate mt-0.5">
                      {group.lastMessage || group.description}
                    </p>

                    <div className="flex items-center justify-between gap-2 mt-1.5 text-[11px]">
                      <span className="text-slate-500 dark:text-sky-300 font-medium truncate">
                        {group.badge || 'Forum'} · {group.membersCount} members
                      </span>
                      {group.unreadCount > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-sky-700 text-white text-[10px] font-black tabular-nums shrink-0">
                          {group.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </aside>

      {/* Right Pane: Active Channel Thread */}
      <div
        data-testid="chat-thread-pane"
        className={`flex-1 min-w-0 min-h-0 flex-col bg-white/25 dark:bg-slate-900/65 relative ${
          mobileShowThread ? 'flex' : 'hidden md:flex'
        }`}
      >
        {!activeGroup ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-slate-200/80 dark:bg-slate-800/65 text-slate-700 dark:text-amber-300 flex items-center justify-center">
              <MessageSquare className="w-8 h-8" />
            </div>
            <div className="space-y-1 max-w-sm">
              <h3 className="font-display text-lg font-bold text-slate-950 dark:text-white">
                No active channel selected
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-white">
                Create a club, PTA, or subject discussion channel to start collaborating with students and staff.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreateGcModal(true)}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
            >
              <PlusCircle className="w-4 h-4 text-amber-300" />
              <span>Create First Channel</span>
            </button>
          </div>
        ) : (
          <>
        {/* Active Thread Header */}
        <div className="px-3 sm:px-4 py-2.5 sm:py-3 bg-white/65 dark:bg-slate-900/65 backdrop-blur-md border-b border-slate-200/70 dark:border-white/15 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileShowThread(false)}
              aria-label="Back to channels list"
              className="md:hidden p-1.5 sm:px-2.5 sm:py-1.5 rounded-lg bg-white/55 dark:bg-white/15 backdrop-blur-md text-slate-800 dark:text-white text-xs font-bold inline-flex items-center gap-1 shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="sr-only sm:not-sr-only">Channels</span>
            </button>

            <img
              src={activeGroup.avatar}
              alt={activeGroup.name}
              referrerPolicy="no-referrer"
              className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl object-cover flex-shrink-0"
            />
            <div className="min-w-0 flex-1">
              <h3
                data-testid="active-chat-title"
                className="font-extrabold text-xs sm:text-base text-slate-950 dark:text-white leading-tight truncate"
              >
                {activeGroup.name}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-white truncate">
                {activeGroup.badge || 'Official Forum'} · {activeGroup.membersCount} participants
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => setActiveCallSession('audio')}
              title="Start Audio Study Briefing"
              aria-label="Start audio briefing"
              className="p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              <Phone className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveCallSession('video')}
              title="Start Video Study Room"
              aria-label="Start video briefing"
              className="p-1.5 sm:p-2 rounded-xl border border-slate-200 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10 transition-colors"
            >
              <Video className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setShowChannelInfo(!showChannelInfo)}
              aria-expanded={showChannelInfo}
              title="Channel Guidelines & Info"
              aria-label="Toggle channel info"
              className={`p-1.5 sm:px-2.5 sm:py-2 rounded-xl border text-xs font-bold inline-flex items-center gap-1 transition-colors ${
                showChannelInfo
                  ? 'bg-slate-800 border-sky-800 text-white'
                  : 'border-slate-200 dark:border-white/15 text-slate-700 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
            >
              <Info className="w-4 h-4" />
              <span className="hidden sm:inline">Info</span>
            </button>
          </div>
        </div>

        {/* Pinned Channel Notice Strip */}
        {showPinnedNotice && activeGroup.pinnedNotice && (
          <div className="px-4 py-2 bg-amber-50 dark:bg-amber-950/50 border-b border-amber-200/80 dark:border-amber-800/70 flex items-center justify-between gap-3 text-xs text-amber-950 dark:text-amber-100 shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <Pin className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <span className="truncate font-semibold">
                <strong className="font-extrabold">Pinned:</strong> {activeGroup.pinnedNotice}
              </span>
            </div>
            <button
              type="button"
              onClick={() => setShowPinnedNotice(false)}
              aria-label="Dismiss pinned notice"
              className="p-0.5 rounded hover:bg-amber-200/60 dark:hover:bg-amber-900 text-amber-800 dark:text-amber-200 shrink-0"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Active Briefing Banner if Launched */}
        {activeCallSession && (
          <div className="px-4 py-2.5 bg-slate-800 text-white flex items-center justify-between gap-3 text-xs shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              {activeCallSession === 'video' ? (
                <Video className="w-4 h-4 text-amber-300 shrink-0" />
              ) : (
                <Phone className="w-4 h-4 text-amber-300 shrink-0" />
              )}
              <span className="font-bold truncate">
                {activeCallSession === 'video' ? 'Study Video Room' : 'Audio Briefing'} ready for {activeGroup.name} · 1 participant connected ({activeUserName})
              </span>
            </div>
            <button
              type="button"
              onClick={() => setActiveCallSession(null)}
              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold text-[11px] shrink-0"
            >
              End Call
            </button>
          </div>
        )}

        {/* Channel Body: Message Stream + Optional Info Drawer */}
        <div className="flex-1 min-h-0 flex overflow-hidden">
          <div
            ref={streamContainerRef}
            className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-5 space-y-4"
          >
            <div className="flex items-center justify-center">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 dark:text-white">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-700 dark:text-sky-300" />
                <span>Moderated under Mpatamatu Secondary School Conduct Policy</span>
              </div>
            </div>

            {activeMessages.length === 0 ? (
              <div className="text-center py-12 text-xs text-slate-500 dark:text-white">
                No messages posted yet in {activeGroup.name}. Start the discussion below.
              </div>
            ) : (
              activeMessages.map((msg) => {
                const isMe =
                  msg.senderId === actorId ||
                  (currentUser ? msg.senderName.trim().toLowerCase() === currentUser.name.trim().toLowerCase() : false);
                const senderAvatar = isMe
                  ? activeUserAvatar
                  : resolveChatSenderAvatar(msg.senderName, msg.senderRole, currentUser);
                const reactionEntries = Object.entries(msg.reactions || {}).filter(
                  ([, actors]) => actors.length > 0
                );

                return (
                  <div
                    key={msg.id}
                    className={`flex items-start gap-2.5 group ${
                      isMe ? 'flex-row-reverse' : 'flex-row'
                    }`}
                  >
                    <img
                      src={senderAvatar}
                      alt={msg.senderName}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-300 dark:ring-sky-400/40 flex-shrink-0 mt-0.5"
                    />

                    <div
                      className={`max-w-[82%] sm:max-w-lg flex flex-col ${
                        isMe ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-[11px] mb-1 px-1">
                        <span className="font-extrabold text-slate-900 dark:text-white">
                          {isMe ? `${msg.senderName} (You)` : msg.senderName}
                        </span>
                        <span className="text-slate-600 dark:text-sky-300">·</span>
                        <span className="capitalize font-semibold text-slate-700 dark:text-amber-300">
                          {msg.senderRole}
                        </span>
                        <span className="text-slate-600 dark:text-sky-300">·</span>
                        <span className="text-slate-500 dark:text-sky-300 tabular-nums">
                          {msg.timestamp}
                        </span>
                      </div>

                      <div
                        className={`p-3.5 rounded-2xl text-xs sm:text-sm border ${
                          isMe
                            ? 'bg-slate-900/90 border-sky-600/80 text-white rounded-tr-sm shadow-sm'
                            : 'glass-panel text-slate-900 dark:text-white rounded-tl-sm'
                        }`}
                      >
                        {msg.replyTo && (
                          <div
                            className={`mb-2 p-2 rounded-xl text-[11px] border ${
                              isMe
                                ? 'bg-slate-900/70 border-sky-600 text-slate-100'
                                : 'bg-white/55 dark:bg-white/10 backdrop-blur-md border-slate-200 dark:border-white/15 text-slate-600 dark:text-white'
                            }`}
                          >
                            <div className="font-bold">Replying to {msg.replyTo.senderName}</div>
                            <div className="truncate opacity-85">{msg.replyTo.text}</div>
                          </div>
                        )}

                        {msg.attachment && (
                          <button
                            type="button"
                            onClick={() => setPreviewAttachment(msg.attachment!)}
                            className={`w-full mb-2.5 p-2.5 rounded-xl border flex items-center gap-2.5 text-left transition-colors ${
                              isMe
                                ? 'bg-slate-900/60 border-sky-600 hover:bg-slate-900 text-white'
                                : 'bg-white/55 dark:bg-white/10 backdrop-blur-md border-slate-200 dark:border-white/15 hover:bg-slate-100 text-slate-900 dark:text-white'
                            }`}
                          >
                            {msg.attachment.type === 'pdf' ? (
                              <FileText className="w-5 h-5 text-amber-400 flex-shrink-0" />
                            ) : (
                              <ImageIcon className="w-5 h-5 text-sky-400 flex-shrink-0" />
                            )}
                            <div className="flex-1 min-w-0">
                              <div className="text-xs font-bold truncate">
                                {msg.attachment.name}
                              </div>
                              <div className="text-[10px] opacity-75">
                                {msg.attachment.size} · Click to inspect file
                              </div>
                            </div>
                          </button>
                        )}

                        <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                        {isMe && (
                          <div className="mt-1.5 flex items-center justify-end gap-1 text-[10px] text-slate-100">
                            <CheckCheck className="w-3.5 h-3.5 text-amber-300" />
                            <span>Delivered</span>
                          </div>
                        )}
                      </div>

                      {/* Reactions & Reply Controls */}
                      <div className="mt-1.5 flex flex-wrap items-center gap-1 px-1">
                        {reactionEntries.map(([emoji, actors]) => {
                          const iReacted = actors.includes(actorId);
                          return (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleReactionToggle(msg.id, emoji)}
                              className={`px-2 py-0.5 rounded-full text-[11px] font-bold border transition-colors ${
                                iReacted
                                  ? 'bg-white/70 dark:bg-white/15 backdrop-blur-md border-sky-400 text-slate-900 dark:text-white'
                                  : 'bg-white/65 dark:bg-slate-900/50 backdrop-blur-md border-slate-200 dark:border-white/15 text-slate-700 dark:text-white'
                              }`}
                            >
                              {emoji} {actors.length}
                            </button>
                          );
                        })}

                        <div className="flex items-center gap-1 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 focus-within:opacity-100 transition-opacity">
                          {CHAT_REACTION_EMOJIS.map((emoji) => (
                            <button
                              key={emoji}
                              type="button"
                              onClick={() => handleReactionToggle(msg.id, emoji)}
                              aria-label={`React ${emoji} to ${msg.senderName}'s message`}
                              className="px-1.5 py-0.5 rounded-md bg-white/65 dark:bg-slate-900/55 backdrop-blur-md border border-slate-200 dark:border-white/15 text-[11px] hover:bg-slate-50"
                            >
                              {emoji}
                            </button>
                          ))}
                          <button
                            type="button"
                            onClick={() => setReplyingTo(msg)}
                            aria-label={`Reply to ${msg.senderName}`}
                            className="px-2 py-0.5 rounded-md bg-white/65 dark:bg-slate-900/55 backdrop-blur-md border border-slate-200 dark:border-white/15 text-[11px] font-semibold text-slate-600 dark:text-white hover:text-slate-900 inline-flex items-center gap-1"
                          >
                            <Reply className="w-3 h-3" />
                            <span>Reply</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={streamEndRef} />
          </div>

          {/* Slide-in Channel Info & Guidelines Panel */}
          {showChannelInfo && (
            <div className="w-72 border-l border-slate-200 dark:border-white/15 bg-white/65 dark:bg-slate-900/55 backdrop-blur-md/95 p-4 overflow-y-auto space-y-4 shrink-0 hidden lg:block">
              <div className="flex items-center justify-between">
                <h4 className="font-extrabold text-xs uppercase tracking-wide text-slate-500 dark:text-white">
                  Channel Details
                </h4>
                <button
                  type="button"
                  onClick={() => setShowChannelInfo(false)}
                  aria-label="Close channel info"
                  className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-white dark:hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-3">
                <img
                  src={activeGroup.avatar}
                  alt={activeGroup.name}
                  className="w-12 h-12 rounded-xl object-cover"
                />
                <div>
                  <div className="text-sm font-extrabold text-slate-950 dark:text-white">
                    {activeGroup.name}
                  </div>
                  <div className="text-xs text-slate-700 dark:text-amber-300 font-semibold">
                    {activeGroup.membersCount} Active Participants
                  </div>
                </div>
              </div>

              <p className="text-xs text-slate-600 dark:text-white leading-relaxed">
                {activeGroup.description}
              </p>

              <div className="pt-3 border-t border-slate-200 dark:border-white/15 space-y-2">
                <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                  Community Standards
                </div>
                <ul className="space-y-1.5 text-[11px] text-slate-600 dark:text-white leading-relaxed">
                  <li>01. Keep messages focused on coursework, club schedules, and school updates.</li>
                  <li>02. Credit faculty study notes accurately when sharing PDFs.</li>
                  <li>03. Report login or technical issues to Rodney Bwale (ICT Admin).</li>
                </ul>
              </div>
            </div>
          )}
        </div>

        {/* Channel Info Compact Overlay for Mobile/Tablet */}
        {showChannelInfo && (
          <div className="lg:hidden px-4 py-3 bg-white/65 dark:bg-slate-900/55 backdrop-blur-md border-t border-slate-200 dark:border-white/15 text-xs space-y-1.5 shrink-0">
            <div className="flex items-center justify-between font-extrabold text-slate-950 dark:text-white">
              <span>About {activeGroup.name}</span>
              <button
                type="button"
                onClick={() => setShowChannelInfo(false)}
                className="text-slate-500 hover:text-slate-900 dark:text-white"
              >
                Close
              </button>
            </div>
            <p className="text-slate-600 dark:text-white">{activeGroup.description}</p>
          </div>
        )}

        {/* Composer Bar with Reply/Attachment Preview & Popovers */}
        <div className="relative bg-white/65 dark:bg-slate-900/65 backdrop-blur-md border-t border-slate-200/70 dark:border-white/15 shrink-0">
          {showEmojiPicker && (
            <div className="px-4 py-2 border-b border-slate-200 dark:border-white/15 bg-white/55 dark:bg-white/10 backdrop-blur-md flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 overflow-x-auto">
                <span className="text-[11px] font-bold text-slate-500 dark:text-white mr-1">
                  Quick Insert:
                </span>
                {CHAT_QUICK_EMOJIS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setInputText((prev) => `${prev}${prev ? ' ' : ''}${emoji}`)}
                    className="px-2 py-1 rounded-lg bg-white/65 dark:bg-slate-900/55 backdrop-blur-md border border-slate-200 dark:border-white/15 text-sm hover:bg-slate-100"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowEmojiPicker(false)}
                aria-label="Close emoji picker"
                className="p-1 text-slate-500 hover:text-slate-800 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {showAttachMenu && (
            <div className="px-4 py-2.5 border-b border-slate-200 dark:border-white/15 bg-white/55 dark:bg-white/10 backdrop-blur-md space-y-2">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-white">
                <span>Attach Study Worksheet or File</span>
                <button
                  type="button"
                  onClick={() => setShowAttachMenu(false)}
                  aria-label="Close attachment menu"
                  className="p-0.5 text-slate-500 hover:text-slate-800 dark:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">

                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleLocalFileChange}
                  className="sr-only"
                  aria-label="Choose local file to attach"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold inline-flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5 text-amber-300" />
                  <span>Choose Device File</span>
                </button>
              </div>
            </div>
          )}

          {(replyingTo || pendingAttachment) && (
            <div className="px-4 py-2 border-b border-slate-200 dark:border-white/15 bg-slate-100/80 dark:bg-slate-900/65 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-3 min-w-0">
                {replyingTo && (
                  <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white truncate">
                    <Reply className="w-3.5 h-3.5 text-slate-700 dark:text-amber-300" />
                    <span>
                      Replying to <strong>{replyingTo.senderName}</strong>
                    </span>
                    <button
                      type="button"
                      onClick={() => setReplyingTo(null)}
                      aria-label="Cancel reply"
                      className="text-slate-500 hover:text-slate-900 dark:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
                {pendingAttachment && (
                  <span className="inline-flex items-center gap-1.5 text-slate-900 dark:text-white">
                    <Paperclip className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-bold">{pendingAttachment.name}</span>
                    <span className="opacity-70">({pendingAttachment.size})</span>
                    <button
                      type="button"
                      onClick={() => setPendingAttachment(null)}
                      aria-label="Remove attachment"
                      className="text-slate-500 hover:text-slate-900 dark:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleSend} className="p-3 flex items-center gap-2">
            <img
              src={activeUserAvatar}
              alt={activeUserName}
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-sky-500/40 flex-shrink-0 hidden sm:block"
            />
            <button
              type="button"
              onClick={() => {
                setShowEmojiPicker(!showEmojiPicker);
                setShowAttachMenu(false);
              }}
              aria-expanded={showEmojiPicker}
              aria-label="Insert emoji"
              className={`p-2 rounded-xl transition-colors ${
                showEmojiPicker
                  ? 'bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
              title="Insert Emoji"
            >
              <Smile className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(!showAttachMenu);
                setShowEmojiPicker(false);
              }}
              aria-expanded={showAttachMenu}
              aria-label="Attach worksheet or file"
              className={`p-2 rounded-xl transition-colors ${
                showAttachMenu
                  ? 'bg-white/70 dark:bg-white/15 backdrop-blur-md text-slate-900 dark:text-white'
                  : 'text-slate-600 dark:text-white hover:bg-slate-100 dark:hover:bg-white/10'
              }`}
              title="Attach Worksheet or File"
            >
              <Paperclip className="w-5 h-5" />
            </button>

            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Message ${activeGroup.name}...`}
              aria-label={`Message ${activeGroup.name}`}
              className="flex-1 min-w-0 px-4 py-2 text-xs sm:text-sm rounded-xl border border-slate-200 dark:border-white/15 bg-white/55 dark:bg-white/10 backdrop-blur-md text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
            />

            <button
              type="submit"
              disabled={!inputText.trim() && !pendingAttachment}
              className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 disabled:opacity-45 text-white font-bold text-xs flex items-center gap-1.5 transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
          </>
        )}
      </div>

      {/* Attachment Quick Preview Modal */}
      {previewAttachment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-white/15">
              <div className="flex items-center gap-2 min-w-0">
                <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
                <h4 className="font-extrabold text-sm text-slate-950 dark:text-white truncate">
                  {previewAttachment.name}
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                aria-label="Close attachment preview"
                className="p-1 rounded-lg text-slate-500 hover:bg-slate-100 dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 rounded-xl bg-white/55 dark:bg-white/10 backdrop-blur-md border border-slate-200 dark:border-white/15 text-xs text-slate-700 dark:text-white space-y-2">
              <div>
                <strong>File Type:</strong> {previewAttachment.type.toUpperCase()} Resource
              </div>
              <div>
                <strong>File Size:</strong> {previewAttachment.size}
              </div>
              {activeGroup && (
                <div>
                  <strong>Channel:</strong> {activeGroup.name}
                </div>
              )}
              <p className="text-slate-500 dark:text-white pt-1">
                Verified for offline Mpatamatu student revision. You can also access full PDFs in the Digital Library tab.
              </p>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setPreviewAttachment(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create New Channel */}
      {showCreateGcModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/60 backdrop-blur-md">
          <div className="glass-modal rounded-3xl max-w-md w-full p-5 sm:p-6 overflow-hidden">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-white/15">
              <h3 className="text-base font-extrabold text-slate-950 dark:text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-slate-700 dark:text-amber-400" />
                <span>Create New Campus Channel</span>
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateGcModal(false)}
                aria-label="Close modal"
                className="p-1 text-slate-600 hover:bg-slate-100 dark:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateGcSubmit} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Channel Name <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={newGcName}
                  onChange={(e) => setNewGcName(e.target.value)}
                  placeholder="e.g. Grade 12 Science Study Group"
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-950 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Use a clear name including grade, club, or department.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Channel Category <span className="text-red-600 dark:text-red-400">*</span>
                </label>
                <select
                  value={newGcType}
                  onChange={(e) => setNewGcType(e.target.value as ChatGroup['type'])}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-950 dark:text-white font-medium"
                >
                  <option value="club">Club Forum (JETS, Debate, Sports, ICT)</option>
                  <option value="pta_teacher">PTA &amp; Faculty Forum</option>
                  <option value="department">Academic Department Channel</option>
                </select>
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Determines which directory tab displays this channel.
                </span>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-900 dark:text-white mb-1">
                  Purpose &amp; Guidelines <span className="font-semibold text-slate-700 dark:text-sky-300">(Optional)</span>
                </label>
                <textarea
                  rows={2}
                  value={newGcDesc}
                  onChange={(e) => setNewGcDesc(e.target.value)}
                  placeholder="Purpose of this channel, meeting schedules, and study topics..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 dark:border-white/15 bg-white/65 dark:bg-slate-900/50 backdrop-blur-md text-slate-950 dark:text-white"
                />
                <span className="text-[10px] text-slate-600 dark:text-white mt-0.5 block">
                  Briefly explain approved topics and respectful posting expectations.
                </span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateGcModal(false)}
                  className="px-3 py-2 rounded-xl text-xs font-bold text-slate-700 dark:text-white hover:underline"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Create Channel</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
