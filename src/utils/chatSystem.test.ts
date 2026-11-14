import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildChatChannelEmblemDataUrl,
  resolveChatSenderAvatar,
  filterChatGroups,
  selectChatChannel,
  appendChatMessage,
  toggleChatMessageReaction,
  createChatChannelRecord,
} from './chatSystem';
import { ChatGroup, ChatMessage } from '../types';

const SAMPLE_GROUPS: ChatGroup[] = [
  {
    id: 'group_jets',
    name: 'JETS Club Innovations',
    type: 'club',
    avatar: buildChatChannelEmblemDataUrl('jets', 'JETS'),
    description: 'Robotics & solar science club',
    lastMessage: 'Mr. Tembo: Lab 2 tomorrow',
    lastMessageTime: '14:25',
    unreadCount: 3,
    membersCount: 48,
    badge: 'Club Forum',
    isOfficial: true,
  },
  {
    id: 'group_pta_9b',
    name: 'Grade 9B PTA & Teacher Forum',
    type: 'pta_teacher',
    avatar: buildChatChannelEmblemDataUrl('pta', '9B'),
    description: 'JSLE exam prep & guardians',
    lastMessage: 'Mrs. Libuku R. C.: Timetables out',
    lastMessageTime: '12:10',
    unreadCount: 2,
    membersCount: 38,
    badge: 'PTA & Faculty',
    isOfficial: true,
  },
];

test('buildChatChannelEmblemDataUrl emits inline SVG data URIs with zero external hosts', () => {
  const url = buildChatChannelEmblemDataUrl('ict', 'ICT');
  assert.ok(url.startsWith('data:image/svg+xml;utf8,'));
  assert.ok(decodeURIComponent(url).includes('ICT'));
});

test('resolveChatSenderAvatar maps uploaded staff photos and falls back to initials SVG', () => {
  const rodney = resolveChatSenderAvatar('Mr. Rodney Bwale', 'admin');
  assert.ok(rodney.includes('Facebook_creation_AE93975F'));

  const head = resolveChatSenderAvatar('Mrs. Kajimoto R. C.', 'admin');
  assert.ok(head.includes('1793265206273_1566b81b.jpg'));

  const tembo = resolveChatSenderAvatar('Mr. Kenneth Tembo', 'teacher');
  assert.ok(tembo.startsWith('data:image/svg+xml;utf8,'));
});

test('filterChatGroups filters accurately by channel type and search text', () => {
  assert.equal(filterChatGroups(SAMPLE_GROUPS, 'all', '').length, 2);
  assert.equal(filterChatGroups(SAMPLE_GROUPS, 'club', '').length, 1);
  assert.equal(filterChatGroups(SAMPLE_GROUPS, 'all', 'Timetables')[0].id, 'group_pta_9b');
});

test('selectChatChannel switches active group and clears unread count for selected group', () => {
  const result = selectChatChannel(SAMPLE_GROUPS, 'group_pta_9b');
  assert.equal(result.activeGroupId, 'group_pta_9b');
  const pta = result.groups.find((g) => g.id === 'group_pta_9b');
  const jets = result.groups.find((g) => g.id === 'group_jets');
  assert.equal(pta?.unreadCount, 0);
  assert.equal(jets?.unreadCount, 3);
});

test('appendChatMessage adds message to thread and updates channel preview', () => {
  const msg: ChatMessage = {
    id: 'msg_test_1',
    groupId: 'group_jets',
    senderId: 'u1',
    senderName: 'Natasha Musonda',
    senderRole: 'student',
    text: 'Multimeters are ready for Lab 2.',
    timestamp: '15:00',
    status: 'read',
  };

  const res = appendChatMessage(SAMPLE_GROUPS, { group_jets: [] }, 'group_jets', msg);
  assert.equal(res.messagesByGroup.group_jets.length, 1);
  assert.equal(
    res.groups.find((g) => g.id === 'group_jets')?.lastMessage,
    'Natasha: Multimeters are ready for Lab 2.'
  );
  assert.equal(res.groups.find((g) => g.id === 'group_jets')?.unreadCount, 0);
});

test('toggleChatMessageReaction toggles reactions per actor cleanly', () => {
  const base: Record<string, ChatMessage[]> = {
    group_jets: [
      {
        id: 'm1',
        groupId: 'group_jets',
        senderId: 'u2',
        senderName: 'Mr. Tembo',
        senderRole: 'teacher',
        text: 'Lab check tomorrow.',
        timestamp: '14:00',
        status: 'read',
      },
    ],
  };

  const added = toggleChatMessageReaction(base, 'group_jets', 'm1', '👍', 'user_1');
  assert.deepEqual(added.group_jets[0].reactions, { '👍': ['user_1'] });

  const removed = toggleChatMessageReaction(added, 'group_jets', 'm1', '👍', 'user_1');
  assert.deepEqual(removed.group_jets[0].reactions, {});
});

test('createChatChannelRecord builds SVG emblem channel with welcome message', () => {
  const created = createChatChannelRecord({
    name: 'Grade 12 Chemistry Clinic',
    type: 'department',
    description: 'Titration help and past paper reviews.',
    creator: null,
  });

  assert.equal(created.group.name, 'Grade 12 Chemistry Clinic');
  assert.ok(created.group.avatar.startsWith('data:image/svg+xml;utf8,'));
  assert.equal(created.welcomeMessage.groupId, created.group.id);
});
