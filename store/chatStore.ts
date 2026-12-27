import { create } from 'zustand';

export interface Message {
  id: number;
  mine: boolean;
  text: string;
}

// Demo only: nothing is sent anywhere, and the other person answers from this list.
const REPLIES = [
  "hey what's up",
  'will catch up later ok',
  'i am outside, will text later',
  'sounds good!',
  'haha nice',
  'give me a minute, in a meeting',
  'sure, call me in the evening',
  'ok got it \u{1F44D}',
  'let me check and get back to you',
  'good to hear from you!',
  'busy right now, talk soon',
  'on my way',
];

interface ChatState {
  /** Chats by "userId:contactId". Kept in memory only: gone when the app is closed. */
  chats: Record<string, Message[]>;
  /** Chats where the other person is typing a reply. */
  typing: Record<string, boolean>;
  send: (key: string, text: string) => void;
}

export const chatKey = (userId: string, contactId: string) => `${userId}:${contactId}`;

let nextId = 1;
const lastReply: Record<string, string> = {};

export const useChatStore = create<ChatState>()((set) => {
  const add = (key: string, message: Message) =>
    set((state) => ({ chats: { ...state.chats, [key]: [...(state.chats[key] ?? []), message] } }));
  const setTyping = (key: string, value: boolean) =>
    set((state) => ({ typing: { ...state.typing, [key]: value } }));

  return {
    chats: {},
    typing: {},

    send: (key, text) => {
      const clean = text.trim();
      if (!clean) return;
      add(key, { id: nextId++, mine: true, text: clean });

      // The reply is delivered even if the chat is closed meanwhile, so it is there on return.
      setTimeout(() => setTyping(key, true), 400);
      setTimeout(
        () => {
          const choices = REPLIES.filter((item) => item !== lastReply[key]);
          const picked = choices[Math.floor(Math.random() * choices.length)];
          lastReply[key] = picked;
          setTyping(key, false);
          add(key, { id: nextId++, mine: false, text: picked });
        },
        1400 + Math.random() * 1400,
      );
    },
  };
});

const NONE: Message[] = [];

export const selectMessages = (key: string) => (state: ChatState) => state.chats[key] ?? NONE;
