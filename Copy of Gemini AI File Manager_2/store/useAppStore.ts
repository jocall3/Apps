import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { persist } from 'zustand/middleware';
import type { WindowState, FeatureId, User, Repo, FileNode } from '../types';
import { initializeOctokit } from '../services';

interface AppState {
    windows: Record<string, WindowState>;
    activeWindowId: string | null;
    launchRequest: { featureId: FeatureId; props?: any } | null;
    isVoiceCommanderOpen: boolean;

    // GitHub & Auth State
    githubToken: string | null;
    githubUser: User | null;
    isGithubConnected: boolean;

    // Project Explorer State
    selectedRepo: { owner: string; repo: string } | null;
    projectFiles: FileNode | null;

    // Settings
    hiddenFeatures: string[];
}

interface AppActions {
    // Window Management
    openWindow: (featureId: FeatureId, props?: any) => void;
    closeWindow: (id: string) => void;
    minimizeWindow: (id: string) => void;
    restoreWindow: (id: string) => void;
    focusWindow: (id: string) => void;
    updateWindow: (id: string, updates: Partial<WindowState>) => void;
    
    // Launch Requests
    launchFeature: (featureId: FeatureId, props?: any) => void;
    consumeLaunchRequest: () => void;
    
    // Voice Commander
    setVoiceCommanderOpen: (isOpen: boolean) => void;

    // Auth
    setGithubToken: (token: string | null, user: User | null) => void;
    logout: () => void;

    // Project Explorer
    setSelectedRepo: (repo: { owner: string; repo: string } | null) => void;
    loadProjectFiles: (files: FileNode) => void;

    // Settings
    toggleFeatureVisibility: (featureId: string) => void;
}

const getNextZIndex = (windows: Record<string, WindowState>) => {
    const zIndexes = Object.values(windows).map(w => w.zIndex);
    return Math.max(10, ...zIndexes) + 1;
};

export const useAppStore = create<AppState & AppActions>()(
  persist(
    immer((set, get) => ({
      // --- INITIAL STATE ---
      windows: {},
      activeWindowId: null,
      launchRequest: null,
      isVoiceCommanderOpen: false,
      githubToken: null,
      githubUser: null,
      isGithubConnected: false,
      selectedRepo: null,
      projectFiles: null,
      hiddenFeatures: [],

      // --- ACTIONS ---
      openWindow: (featureId, props) => {
        const id = `${featureId}-${Date.now()}`;
        const newWindow: WindowState = {
          id,
          featureId,
          props,
          position: { x: Math.random() * 200 + 50, y: Math.random() * 200 + 50 },
          size: { width: 800, height: 600 },
          zIndex: getNextZIndex(get().windows),
          isMinimized: false,
        };
        set(state => {
          state.windows[id] = newWindow;
          state.activeWindowId = id;
        });
      },
      closeWindow: (id) => {
        set(state => {
          delete state.windows[id];
          if (state.activeWindowId === id) {
            state.activeWindowId = Object.keys(state.windows)[0] || null;
          }
        });
      },
      minimizeWindow: (id) => {
        set(state => {
          if (state.windows[id]) {
            state.windows[id].isMinimized = true;
          }
          if (state.activeWindowId === id) {
             state.activeWindowId = Object.values(state.windows).filter(w => !w.isMinimized).sort((a,b) => b.zIndex - a.zIndex)[0]?.id || null;
          }
        });
      },
      restoreWindow: (id) => {
         set(state => {
          if (state.windows[id]) {
            state.windows[id].isMinimized = false;
            state.windows[id].zIndex = getNextZIndex(get().windows);
            state.activeWindowId = id;
          }
        });
      },
      focusWindow: (id) => {
        set(state => {
          if (state.windows[id] && state.activeWindowId !== id) {
            state.windows[id].zIndex = getNextZIndex(get().windows);
            state.activeWindowId = id;
          }
        });
      },
      updateWindow: (id, updates) => {
        set(state => {
          if (state.windows[id]) {
            Object.assign(state.windows[id], updates);
          }
        });
      },
      launchFeature: (featureId, props) => {
        set({ launchRequest: { featureId, props } });
      },
      consumeLaunchRequest: () => {
        set({ launchRequest: null });
      },
      setVoiceCommanderOpen: (isOpen) => {
        set({ isVoiceCommanderOpen: isOpen });
      },
      setGithubToken: (token, user) => {
        initializeOctokit(token || '');
        set({
            githubToken: token,
            githubUser: user,
            isGithubConnected: !!token && !!user,
        });
      },
      logout: () => {
        initializeOctokit('');
        set({
            githubToken: null,
            githubUser: null,
            isGithubConnected: false,
            selectedRepo: null,
            projectFiles: null,
        });
      },
      setSelectedRepo: (repo) => {
        set({ selectedRepo: repo });
      },
      loadProjectFiles: (files) => {
        set({ projectFiles: files });
      },
      toggleFeatureVisibility: (featureId) => {
        set(state => {
            const isHidden = state.hiddenFeatures.includes(featureId);
            if(isHidden) {
                state.hiddenFeatures = state.hiddenFeatures.filter(id => id !== featureId);
            } else {
                state.hiddenFeatures.push(featureId);
            }
        });
      }
    })),
    {
      name: 'devcore-ai-store',
      partialize: (state) => ({
        githubToken: state.githubToken,
        githubUser: state.githubUser,
        isGithubConnected: state.isGithubConnected,
        selectedRepo: state.selectedRepo,
        hiddenFeatures: state.hiddenFeatures,
      }),
    }
  )
);
