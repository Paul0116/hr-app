import { create } from 'zustand';
import type { Task, DailyReport } from '../core/domain/entities/Task';
import { formatDate } from '../core/utils/dateUtils';

interface TaskState {
  tasks: Task[];
  reports: DailyReport[];
  draftTask: Partial<Task> | null;
  addTask: (task: Omit<Task, 'id'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  getDailyTasks: (date: string) => Task[];
  getTasksByProject: (project: string) => Task[];
  submitDailyReport: (summary: string) => void;
  setDraftTask: (task: Partial<Task> | null) => void;
}

const generateMockTasks = (): Task[] => {
  const today = new Date();
  const mockTasks: Task[] = [];
  const projects = ['Project Alpha', 'Project Beta', 'Internal Tools', 'Documentation'];
  const taskTitles = [
    'Review pull requests',
    'Update documentation',
    'Fix bug in authentication',
    'Implement new feature',
    'Code review session',
    'Team meeting',
    'Design system updates',
    'Performance optimization',
  ];
  
  for (let i = 6; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    const dateStr = formatDate(date);
    
    const tasksPerDay = 3 + Math.floor(Math.random() * 3);
    
    for (let j = 0; j < tasksPerDay; j++) {
      mockTasks.push({
        id: crypto.randomUUID(),
        userId: 'user-1',
        title: taskTitles[Math.floor(Math.random() * taskTitles.length)],
        description: 'Task description and notes',
        project: projects[Math.floor(Math.random() * projects.length)],
        duration: 30 + Math.floor(Math.random() * 120),
        date: dateStr,
        completed: Math.random() > 0.2,
        priority: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as 'low' | 'medium' | 'high',
        tags: [],
      });
    }
  }
  
  return mockTasks;
};

export const useTaskStore = create<TaskState>((set, get) => ({
  tasks: generateMockTasks(),
  reports: [],
  draftTask: null,
  
  addTask: (task) => {
    const newTask: Task = {
      ...task,
      id: crypto.randomUUID(),
    };
    
    set(state => ({
      tasks: [...state.tasks, newTask],
    }));
  },
  
  updateTask: (id, updates) => {
    set(state => ({
      tasks: state.tasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      ),
    }));
  },
  
  deleteTask: (id) => {
    set(state => ({
      tasks: state.tasks.filter(task => task.id !== id),
    }));
  },
  
  toggleTaskComplete: (id) => {
    set(state => ({
      tasks: state.tasks.map(task =>
        task.id === id ? { ...task, completed: !task.completed } : task
      ),
    }));
  },
  
  getDailyTasks: (date) => {
    const { tasks } = get();
    return tasks.filter(task => task.date === date);
  },
  
  getTasksByProject: (project) => {
    const { tasks } = get();
    return tasks.filter(task => task.project === project);
  },
  
  submitDailyReport: (summary) => {
    const { tasks } = get();
    const today = formatDate(new Date());
    const todayTasks = tasks.filter(t => t.date === today);
    
    const report: DailyReport = {
      id: crypto.randomUUID(),
      userId: 'user-1',
      date: today,
      tasks: todayTasks.map(t => t.id),
      totalDuration: todayTasks.reduce((sum, t) => sum + t.duration, 0),
      summary,
      submitted: true,
      approvedBy: null,
    };
    
    set(state => ({
      reports: [...state.reports, report],
    }));
  },
  
  setDraftTask: (task) => {
    set({ draftTask: task });
  },
}));
