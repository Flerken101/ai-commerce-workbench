import type { Conversation, UserSettings } from "../types";

const keys = {
  favorites: "ai-workbench:favorites",
  recents: "ai-workbench:recents",
  conversations: "ai-workbench:conversations",
  settings: "ai-workbench:settings",
};

const defaultSettings: UserSettings = {
  model: "deepseek-chat",
  temperature: 0.7,
  language: "中文",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export const storage = {
  getFavorites: () => readJson<string[]>(keys.favorites, []),
  setFavorites: (favorites: string[]) => writeJson(keys.favorites, favorites),
  getRecents: () => readJson<string[]>(keys.recents, []),
  setRecents: (recents: string[]) => writeJson(keys.recents, recents.slice(0, 8)),
  getConversations: () => readJson<Conversation[]>(keys.conversations, []),
  setConversations: (conversations: Conversation[]) => writeJson(keys.conversations, conversations.slice(0, 30)),
  getSettings: () => readJson<UserSettings>(keys.settings, defaultSettings),
  setSettings: (settings: UserSettings) => writeJson(keys.settings, settings),
};
