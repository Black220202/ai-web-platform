'use client';

import React, { createContext, useContext, useReducer, useCallback, useEffect } from 'react';
import { getSocket, connectSocket } from '@/lib/socket';

interface Agent {
  id: string;
  name: string;
  role: string;
  status: string;
  currentTask?: string;
}

interface Project {
  id: string;
  name: string;
  status: string;
  currentIteration: number;
  currentQualityScore?: number;
}

interface AppState {
  agents: Agent[];
  projects: Project[];
  metrics: {
    activeProjects: number;
    totalAgents: number;
    activeAgents: number;
    tasksCompleted: number;
    tasksPending: number;
    averageQualityScore: number;
    errorRate: number;
    systemUptime: number;
  };
  logs: Array<{ timestamp: string; message: string; type: string }>;
  connected: boolean;
  loading: boolean;
}

type Action =
  | { type: 'SET_AGENTS'; payload: Agent[] }
  | { type: 'UPDATE_AGENT'; payload: Partial<Agent> & { id: string } }
  | { type: 'SET_PROJECTS'; payload: Project[] }
  | { type: 'UPDATE_PROJECT'; payload: Partial<Project> & { id: string } }
  | { type: 'SET_METRICS'; payload: Partial<AppState['metrics']> }
  | { type: 'ADD_LOG'; payload: { message: string; type: string } }
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_LOADING'; payload: boolean };

const initialState: AppState = {
  agents: [],
  projects: [],
  metrics: {
    activeProjects: 0,
    totalAgents: 0,
    activeAgents: 0,
    tasksCompleted: 0,
    tasksPending: 0,
    averageQualityScore: 0,
    errorRate: 0,
    systemUptime: 0,
  },
  logs: [],
  connected: false,
  loading: false,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'SET_AGENTS':
      return { ...state, agents: action.payload };
    case 'UPDATE_AGENT':
      return {
        ...state,
        agents: state.agents.map((a) =>
          a.id === action.payload.id ? { ...a, ...action.payload } : a
        ),
      };
    case 'SET_PROJECTS':
      return { ...state, projects: action.payload };
    case 'UPDATE_PROJECT':
      return {
        ...state,
        projects: state.projects.map((p) =>
          p.id === action.payload.id ? { ...p, ...action.payload } : p
        ),
      };
    case 'SET_METRICS':
      return { ...state, metrics: { ...state.metrics, ...action.payload } };
    case 'ADD_LOG':
      return {
        ...state,
        logs: [
          { timestamp: new Date().toISOString(), ...action.payload },
          ...state.logs,
        ].slice(0, 200),
      };
    case 'SET_CONNECTED':
      return { ...state, connected: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    default:
      return state;
  }
}

interface AppContextType {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  startProject: (name: string, requirements: string, techStack: string[]) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    const socket = getSocket();

    socket.on('connect', () => {
      dispatch({ type: 'SET_CONNECTED', payload: true });
      dispatch({ type: 'ADD_LOG', payload: { message: 'Connected to platform', type: 'info' } });
    });

    socket.on('disconnect', () => {
      dispatch({ type: 'SET_CONNECTED', payload: false });
    });

    socket.on('agent:status', (data: any) => {
      dispatch({
        type: 'UPDATE_AGENT',
        payload: { id: data.agentId, status: data.status, ...data },
      });
    });

    socket.on('task:assigned', (data: any) => {
      dispatch({
        type: 'ADD_LOG',
        payload: { message: `Task "${data.task?.title}" assigned to ${data.agent?.name}`, type: 'info' },
      });
    });

    socket.on('task:completed', (data: any) => {
      dispatch({
        type: 'ADD_LOG',
        payload: { message: `Task completed by ${data.agentId}`, type: 'success' },
      });
    });

    socket.on('task:failed', (data: any) => {
      dispatch({
        type: 'ADD_LOG',
        payload: { message: `Task failed: ${data.errors?.join(', ')}`, type: 'error' },
      });
    });

    socket.on('project:created', (data: any) => {
      dispatch({
        type: 'ADD_LOG',
        payload: { message: `Project "${data.name}" created`, type: 'success' },
      });
    });

    socket.connect();

    return () => {
      socket.disconnect();
    };
  }, []);

  const startProject = useCallback((name: string, requirements: string, techStack: string[]) => {
    const socket = getSocket();
    socket.emit('project:start', { name, requirements, techStack });
    dispatch({
      type: 'ADD_LOG',
      payload: { message: `Starting project: ${name}`, type: 'info' },
    });
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch, startProject }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp(): AppContextType {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}
