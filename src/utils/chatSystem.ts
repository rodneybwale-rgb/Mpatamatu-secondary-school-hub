import { ChatGroup, ChatMessage, User, UserRole } from '../types';
import { buildInitialsAvatarDataUrl } from './profileAvatarUtils';

export type ChatFilterType = 'all' | 'club' | 'pta_teacher' | 'department';

export const CHAT_QUICK_EMOJIS = ['👍', '✅', '📚', '🔬', '💻', '👏', '🙏', '📝'] as const;

export const CHAT_REACTION_EMOJIS = ['👍', '✅', '👏'] as const;

export const SAMPLE_ACADEMIC_ATTACHMENTS: Array<{
  id: string;
  label: string;
  attachment: NonNullable<ChatMessage['attachment']>;
  defaultText: string;
}> = [
  {
    id: 'att_physics',
    label: 'Physics 5054 Formula Sheet (PDF)',
    attachment: {
      type: 'pdf',
      name: 'Mpatamatu_Physics_5054_Formulas.pdf',
      size: '1.8 MB',
    },
    defaultText: 'Shared the Physics 5054 revision formula sheet for reference.',
  },
  {
    id: 'att_ecz_mock',
    label: 'Term 3 JSLE & Grade 12 Timetable (PDF)',
    attachment: {
      type: 'pdf',
      name: 'Term3_Examination_Timetable_2026.pdf',
      size: '940 KB',
    },
    defaultText: 'Attached the updated Term 3 examination room & invigilation schedule.',
  },
  {
    id: 'att_lab_photo',
    label: 'JETS Solar Circuit Diagram (PNG)',
    attachment: {
      type: 'image',
      name: 'JETS_Solar_Array_Diagram.png',
      size: '1.1 MB',
    },
    defaultText: 'Uploaded the circuit wiring schematic for our lab session.',
  },
];

const STAFF_PHOTO_MAP: Array<{ match: string; url: string }> = [
  {
    match: 'rodney bwale',
    url: '/assets/aistudio/Facebook_creation_AE93975F-52CB-4968-9BE3-83580C365A42_c565d725.jpeg',
  },
  {
    match: 'kajimoto',
    url: '/assets/aistudio/1793265206273_1566b81b.jpg',
  },
  {
    match: 'natasha musonda',
    url: '/assets/images/avatar_senior_luminary_1792559260493.jpg',
  },
  {
    match: 'chileshe mulenga',
    url: '/assets/images/avatar_stem_explorer_1792559259012.jpg',
  },
];

/**
 * Generates an inline SVG institutional emblem avatar for a Mpatamatu Chat channel
 * so channels never depend on external image hosts and always render cleanly.
 */
export function buildChatChannelEmblemDataUrl(
  channelKey: string,
  shortCode: string
): string {
  const palettes: Record<string, { bg: string; ring: string; fg: string }> = {
    jets: { bg: '#065f46', ring: '#fbbf24', fg: '#ecfdf5' },
    pta: { bg: '#1e3a8a', ring: '#93c5fd', fg: '#eff6ff' },
    sciences: { bg: '#0f766e', ring: '#fcd34d', fg: '#f0fdfa' },
    ict: { bg: '#1e293b', ring: '#34d399', fg: '#f8fafc' },
    debate: { bg: '#7c2d12', ring: '#fde68a', fg: '#fffbeb' },
    staff: { bg: '#064e3b', ring: '#f59e0b', fg: '#fef3c7' },
  };
  const scheme = palettes[channelKey] || palettes.jets;
  const code = (shortCode || 'MS').slice(0, 3).toUpperCase();

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 128 128"><rect width="128" height="128" rx="32" fill="${scheme.bg}"/><rect x="8" y="8" width="112" height="112" rx="26" fill="none" stroke="${scheme.ring}" stroke-width="3.5" opacity="0.85"/><text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle" fill="${scheme.fg}" font-family="system-ui,-apple-system,sans-serif" font-size="38" font-weight="800" letter-spacing="1">${code}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

/**
 * Resolves a sender's avatar photo deterministically from local assets or role initials.
 */
export function resolveChatSenderAvatar(
  senderName: string,
  senderRole: UserRole = 'student',
  currentUser?: User | null
): string {
  const normalized = senderName.trim().toLowerCase();
  if (
    currentUser &&
    currentUser.avatar &&
    currentUser.name.trim().toLowerCase() === normalized
  ) {
    return currentUser.avatar;
  }

  for (const entry of STAFF_PHOTO_MAP) {
    if (normalized.includes(entry.match)) {
      return entry.url;
    }
  }

  return buildInitialsAvatarDataUrl(senderName, senderRole);
}

/**
 * Filters chat channels by category and search text (name, description, or preview message).
 */
export function filterChatGroups(
  groups: ChatGroup[],
  filterType: ChatFilterType,
  searchQuery: string
): ChatGroup[] {
  const q = searchQuery.trim().toLowerCase();
  return groups.filter((group) => {
    if (filterType !== 'all' && group.type !== filterType) {
      return false;
    }
    if (!q) return true;
    return (
      group.name.toLowerCase().includes(q) ||
      group.description.toLowerCase().includes(q) ||
      (group.lastMessage || '').toLowerCase().includes(q)
    );
  });
}

/**
 * Marks the chosen channel as read and returns the active group ID cleanly.
 */
export function selectChatChannel(
  groups: ChatGroup[],
  groupId: string
): { activeGroupId: string; groups: ChatGroup[] } {
  const exists = groups.some((g) => g.id === groupId);
  const resolvedId = exists ? groupId : groups[0]?.id || groupId;
  return {
    activeGroupId: resolvedId,
    groups: groups.map((g) =>
      g.id === resolvedId ? { ...g, unreadCount: 0 } : g
    ),
  };
}

/**
 * Appends a message to a specific channel and synchronizes that channel's preview metadata.
 */
export function appendChatMessage(
  groups: ChatGroup[],
  messagesByGroup: Record<string, ChatMessage[]>,
  groupId: string,
  message: ChatMessage
): {
  groups: ChatGroup[];
  messagesByGroup: Record<string, ChatMessage[]>;
} {
  const nextMessages = {
    ...messagesByGroup,
    [groupId]: [...(messagesByGroup[groupId] || []), message],
  };

  const previewText = message.attachment
    ? `${message.senderName.split(' ')[0]}: [${message.attachment.name}] ${message.text}`.trim()
    : `${message.senderName.split(' ')[0]}: ${message.text}`;

  const nextGroups = groups.map((g) =>
    g.id === groupId
      ? {
          ...g,
          lastMessage: previewText,
          lastMessageTime: message.timestamp,
          unreadCount: 0,
        }
      : g
  );

  return {
    groups: nextGroups,
    messagesByGroup: nextMessages,
  };
}

/**
 * Toggles an emoji reaction from an actor on a specific chat message.
 */
export function toggleChatMessageReaction(
  messagesByGroup: Record<string, ChatMessage[]>,
  groupId: string,
  messageId: string,
  emoji: string,
  actorId: string
): Record<string, ChatMessage[]> {
  const list = messagesByGroup[groupId] || [];
  const nextList = list.map((msg) => {
    if (msg.id !== messageId) return msg;
    const reactions = { ...(msg.reactions || {}) };
    const currentActors = reactions[emoji] || [];
    const hasReacted = currentActors.includes(actorId);
    const updatedActors = hasReacted
      ? currentActors.filter((id) => id !== actorId)
      : [...currentActors, actorId];

    if (updatedActors.length === 0) {
      delete reactions[emoji];
    } else {
      reactions[emoji] = updatedActors;
    }

    return {
      ...msg,
      reactions,
    };
  });

  return {
    ...messagesByGroup,
    [groupId]: nextList,
  };
}

/**
 * Builds a newly created Mpatamatu Chat channel with its initial welcome message.
 */
export function createChatChannelRecord(params: {
  name: string;
  type: ChatGroup['type'];
  description: string;
  creator: User | null;
  now?: Date;
}): { group: ChatGroup; welcomeMessage: ChatMessage } {
  const cleanName = params.name.trim() || 'Mpatamatu Study Circle';
  const words = cleanName
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  const shortCode =
    words.length >= 2
      ? `${words[0][0]}${words[1][0]}`
      : (words[0] || 'MS').slice(0, 2);

  const emblemKey =
    params.type === 'club'
      ? 'jets'
      : params.type === 'pta_teacher'
      ? 'pta'
      : 'staff';

  const timestamp = (params.now || new Date()).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const groupId = `group_${Date.now()}`;

  const group: ChatGroup = {
    id: groupId,
    name: cleanName,
    type: params.type,
    avatar: buildChatChannelEmblemDataUrl(emblemKey, shortCode),
    description:
      params.description.trim() ||
      'Official Mpatamatu Secondary School discussion channel.',
    lastMessage: 'Channel created. Welcome to Mpatamatu Campus Chat!',
    lastMessageTime: 'Just now',
    unreadCount: 0,
    membersCount: 14,
    badge:
      params.type === 'club'
        ? 'Club Forum'
        : params.type === 'pta_teacher'
        ? 'PTA & Faculty'
        : 'Department',
    isOfficial: true,
    pinnedNotice:
      'Keep discussions respectful and aligned with Mpatamatu Secondary School conduct.',
  };

  const welcomeMessage: ChatMessage = {
    id: `msg_welcome_${Date.now()}`,
    groupId,
    senderId: params.creator?.id || 'admin',
    senderName: params.creator?.name || 'Mpatamatu Coordinator',
    senderRole: params.creator?.role || 'admin',
    text: `Welcome to ${cleanName}. Share study resources, schedules, and announcements here.`,
    timestamp,
    status: 'read',
  };

  return { group, welcomeMessage };
}
