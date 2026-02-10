import { MOCK_DATA } from '../data/mockData';

export interface DashboardOverview {
  totalClients: number;
  activeClients: number;
  clientsWithActiveProjects?: number;
  totalActiveProjects?: number;
  completedProjects: number;
  pendingProjects: number;
  onHoldProjects?: number;
  cancelledProjects?: number;
  totalProjects?: number;
  activeProjects?: number;
  totalActiveEmployees: number;
  totalCost: number;
  activeTimeEntries?: number;
  totalTimeEntries?: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: string;
  start_date: string;
  end_date?: string;
  budget: number;
  created_at: string;
  updated_at: string;
  client_name: string;
  client_id: string;
}

export interface TimeEntry {
  id: string;
  project_id: string;
  employee_id: string;
  manager_id: string;
  start_time: string;
  end_time?: string;
  duration_minutes?: number;
  cost?: number;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  project_name?: string;
  employee_name?: string;
  first_name?: string;
  last_name?: string;
}

export interface Employee {
  id: string;
  employee_id: string;
  first_name: string;
  last_name: string;
  email?: string;
  phone?: string;
  department?: string;
  salary_type: 'hourly' | 'daily' | 'monthly';
  salary_amount: number;
  hourly_rate: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Client {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  created_at: string;
  updated_at: string;
}

export interface ActivityLog {
  id: string;
  type: string;
  actor_id?: string;
  actor_name?: string;
  employee_id?: string;
  employee_name?: string;
  project_id?: string;
  project_name?: string;
  task_id?: string;
  task_title?: string;
  description?: string;
  created_at: string;
}

// Helper for delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const dashboardApi = {
  getOverview: async (): Promise<{ overview: DashboardOverview; recentActivity: ActivityLog[] }> => {
    await delay(500);
    const allProjects = MOCK_DATA.clients.flatMap(c => c.projects);
    const overview: DashboardOverview = {
      totalClients: MOCK_DATA.clients.length,
      activeClients: MOCK_DATA.clients.filter(c => c.status === 'ACTIVE').length,
      totalProjects: allProjects.length,
      activeProjects: allProjects.filter(p => !p.status || p.status === 'active').length,
      totalActiveProjects: allProjects.filter(p => !p.status || p.status === 'active').length,
      completedProjects: allProjects.filter(p => p.status === 'completed').length,
      pendingProjects: 0,
      totalActiveEmployees: MOCK_DATA.users.filter(u => u.role === 'employee').length,
      totalCost: 50000, // Mock value
      totalTimeEntries: MOCK_DATA.timeEntries.length,
      activeTimeEntries: MOCK_DATA.timeEntries.filter(t => t.isActive).length,
    };

    // Mock activity log
    const recentActivity: ActivityLog[] = [
      {
        id: 'act-1',
        type: 'project_created',
        description: 'New project "Phoenix Platform" created',
        created_at: new Date().toISOString(),
        actor_name: 'Admin User'
      },
      {
        id: 'act-2',
        type: 'time_logged',
        description: 'Alice logged 4 hours on API Integration',
        created_at: new Date(Date.now() - 3600000).toISOString(),
        actor_name: 'Alice Johnson'
      }
    ];

    return { overview, recentActivity };
  },

  getProjects: async (params?: any): Promise<{ projects: Project[]; total: number; page: number; limit: number }> => {
    await delay(500);
    const allProjects = MOCK_DATA.clients.flatMap(c => c.projects).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      status: p.status || 'active',
      start_date: p.startDate || new Date().toISOString(),
      end_date: p.endDate,
      budget: p.budget || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      client_name: MOCK_DATA.clients.find(c => c.projects.includes(p))?.name || 'Unknown Client',
      client_id: MOCK_DATA.clients.find(c => c.projects.includes(p))?.id || 'c1'
    }));
    return { projects: allProjects, total: allProjects.length, page: 1, limit: 100 };
  },

  getAssignedProjects: async (): Promise<Project[]> => {
    await delay(300);
    // Return all projects for mock admin
    const allProjects = MOCK_DATA.clients.flatMap(c => c.projects).map(p => ({
      id: p.id,
      name: p.name,
      description: p.description || '',
      status: p.status || 'active',
      start_date: p.startDate || new Date().toISOString(),
      end_date: p.endDate,
      budget: p.budget || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      client_name: 'Mock Client',
      client_id: 'c1'
    }));
    return allProjects;
  },

  getTimeEntries: async (params?: any): Promise<{ timeEntries: TimeEntry[]; total: number; page: number; limit: number }> => {
    await delay(300);
    const entries = MOCK_DATA.timeEntries.map(t => ({
      id: t.id,
      project_id: t.projectId,
      employee_id: t.employeeId,
      manager_id: 'user1',
      start_time: t.startTime || new Date().toISOString(),
      end_time: t.endTime,
      duration_minutes: t.hours * 60,
      description: t.description,
      is_active: t.isActive || false,
      created_at: t.date,
      updated_at: t.date
    }));
    return { timeEntries: entries, total: entries.length, page: 1, limit: 100 };
  },

  getUserTimeEntries: async (userId: string, params?: any): Promise<{ timeEntries: TimeEntry[]; total: number; page: number; limit: number }> => {
    await delay(300);
    const entries = MOCK_DATA.timeEntries.filter(t => t.employeeId === userId).map(t => ({
      id: t.id,
      project_id: t.projectId,
      employee_id: t.employeeId,
      manager_id: 'user1',
      start_time: t.startTime || new Date().toISOString(),
      end_time: t.endTime,
      duration_minutes: t.hours * 60,
      description: t.description,
      is_active: t.isActive || false,
      created_at: t.date,
      updated_at: t.date
    }));
    return { timeEntries: entries, total: entries.length, page: 1, limit: 100 };
  },

  getActiveTimeEntries: async (): Promise<TimeEntry[]> => {
    await delay(200);
    return [];
  },

  getEmployees: async (params?: any): Promise<{ employees: Employee[]; total: number; page: number; limit: number }> => {
    await delay(300);
    const employees = MOCK_DATA.users.filter(u => u.role === 'employee').map(u => ({
      id: u.id,
      employee_id: u.id,
      first_name: u.name.split(' ')[0],
      last_name: u.name.split(' ')[1] || '',
      email: u.email,
      phone: u.phone,
      department: 'Engineering',
      salary_type: 'monthly',
      salary_amount: 50000,
      hourly_rate: 0,
      is_active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      salary_monthly: u.salaryMonthly,
      job_title: u.jobTitle
    } as unknown as Employee));
    return { employees, total: employees.length, page: 1, limit: 100 };
  },

  getClients: async (params?: any): Promise<{ clients: Client[]; total: number; page: number; limit: number }> => {
    await delay(300);
    const clients = MOCK_DATA.clients.map(c => ({
      id: c.id,
      name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
      created_at: c.created_at || new Date().toISOString(),
      updated_at: c.updated_at || new Date().toISOString()
    }));
    return { clients, total: clients.length, page: 1, limit: 100 };
  },

  getProject: async (projectId: string): Promise<Project> => {
    await delay(200);
    const p = MOCK_DATA.clients.flatMap(c => c.projects).find(pr => pr.id === projectId);
    if (!p) throw new Error('Project not found');
    return {
      id: p.id,
      name: p.name,
      description: p.description || '',
      status: p.status || 'active',
      start_date: p.startDate || new Date().toISOString(),
      end_date: p.endDate,
      budget: p.budget || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
      client_name: 'Mock Client',
      client_id: 'c1'
    };
  },

  // Stub other methods with mock responses or empty ops
  getProjectStats: async (id: string) => ({ totalHours: 100 }),
  startTimeTracking: async (data: any) => ({ ...data, id: 'te-new', is_active: true } as any),
  stopTimeTracking: async (id: string) => ({ id, is_active: false } as any),
  createTimeEntry: async (data: any) => ({ ...data, id: 'te-new' } as any),
  updateTimeEntry: async (id: string, data: any) => ({ id, ...data } as any),
  deleteTimeEntry: async (id: string) => { },
  getTaskDetails: async (id: string) => ({ id, title: 'Mock Task' }),
  getTaskTimeEntries: async (id: string) => [],
  getProjectTeam: async (id: string) => ({ teamMembers: [] }),
  getTaskActivityLogs: async (id: string) => [],
  getTaskAttachments: async (id: string) => [],
};

export const dashboardHelpers = {
  calculateTotalHours: (timeEntries: TimeEntry[]): number => {
    return timeEntries.reduce((total, entry) => {
      if (entry.duration_minutes) {
        return total + (entry.duration_minutes / 60);
      }
      return total;
    }, 0);
  },
  getTimeEntriesForWeek: (timeEntries: TimeEntry[], startDate: string): TimeEntry[] => {
    return timeEntries;
  },
  calculateProjectProgress: (projectId: string, timeEntries: TimeEntry[]): number => {
    return 50;
  },
  formatCurrency: (amount: number): string => {
    return `₹${amount.toLocaleString('en-IN')}`;
  },
  formatDate: (dateString: string): string => {
    return new Date(dateString).toLocaleDateString();
  },
  formatTime: (dateString: string): string => {
    return new Date(dateString).toLocaleTimeString();
  },
};
