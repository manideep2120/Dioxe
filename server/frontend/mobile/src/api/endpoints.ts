import { MOCK_DATA } from '../data/mockData';

// Types
export type LoginPayload = { email: string; password: string };
export type RegisterPayload = { email: string; password: string; firstName: string; lastName: string; organizationCode?: string; role?: string };
export type PaginatedParams = { page?: number; limit?: number } & Record<string, any>;

// Helper to simulate network delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Auth
export async function login(payload: LoginPayload) {
  await delay(500);
  const user = MOCK_DATA.users.find(u => u.email === payload.email);
  if (user) {
    return {
      message: 'Login successful',
      user: {
        ...user,
        firstName: user.firstName || user.name.split(' ')[0],
        lastName: user.lastName || user.name.split(' ')[1] || ''
      },
      token: 'mock-jwt-token-123'
    };
  }
  return {
    message: 'Login successful (Mock Mode)',
    user: { id: 'user1', email: payload.email, name: 'Mock User', role: 'admin', firstName: 'Mock', lastName: 'User' },
    token: 'mock-jwt-token-fallback'
  };
}

export async function register(payload: RegisterPayload) {
  await delay(800);
  return {
    message: 'Registration successful',
    user: { id: 'new-user-' + Date.now(), ...payload },
    token: 'mock-jwt-token-new'
  };
}

export async function fetchProfile() {
  await delay(300);
  const user = MOCK_DATA.users[0];
  return {
    user: {
      ...user,
      firstName: user.firstName || user.name.split(' ')[0],
      lastName: user.lastName || user.name.split(' ')[1] || ''
    }
  };
}

export async function changePassword(payload: { currentPassword: string; newPassword: string }) {
  await delay(500);
  return { message: 'Password changed successfully' };
}

// Projects
export async function listProjects(params: PaginatedParams = {}) {
  await delay(300);
  const allProjects = MOCK_DATA.clients.flatMap(c => c.projects).map(p => ({
    ...p,
    client_name: MOCK_DATA.clients.find(c => c.projects.includes(p))?.name || 'Unknown Client',
    progress: Math.floor(Math.random() * 100),
    status: p.status || 'active'
  }));
  return { projects: allProjects, pagination: { total: allProjects.length, page: 1, limit: 100 } };
}

export async function getProject(id: string | number) {
  await delay(300);
  const project = MOCK_DATA.clients.flatMap(c => c.projects).find(p => p.id === id);
  if (project) {
    return { project: { ...project, client_name: 'Mock Client', status: 'active', progress: 75, due_date: project.startDate } };
  }
  return { project: { id, name: 'Mock Project Details', client_name: 'Mock Client', status: 'active', progress: 50 } };
}

export async function createProject(payload: any) {
  await delay(600);
  const { clientId, ...rest } = payload;
  const newProject = {
    id: 'project-' + Date.now(),
    ...rest,
    status: 'active',
    progress: 0,
    startDate: payload.startDate || new Date().toISOString()
  };

  // Update MOCK_DATA
  if (clientId) {
    const client = MOCK_DATA.clients.find(c => c.id === clientId);
    if (client) {
      if (!client.projects) client.projects = [];
      client.projects.push(newProject);
    }
  }

  return { message: 'Project created', project: newProject };
}

// Organizations
export async function registerOrganization(payload: any) {
  await delay(1000);
  return {
    organization: {
      id: 'org-' + Date.now(),
      unique_id: 'ORG-12345',
      name: payload.name,
      join_code: 'MOCK-CODE-123'
    }
  };
}

export async function resolveOrganizationByCode(code: string) {
  await delay(500);
  return { organization: { id: 'org-1', name: 'Mock Organization' } };
}

export async function joinOrganization(payload: any) {
  await delay(800);
  return { success: true, employee: { id: 'emp-new', ...payload }, organization_id: 'org-1' };
}

export async function getMyOrganization() {
  await delay(300);
  return { organization: { id: 'org-1', name: 'Mock Tech Corp', join_code: 'MOCK-123', unique_id: 'ORG-001' } };
}

// Clients
export async function listClients(params: PaginatedParams = {}) {
  await delay(300);
  return { clients: MOCK_DATA.clients, pagination: { total: MOCK_DATA.clients.length, page: 1, limit: 100 } };
}

export async function getClient(id: string | number) {
  await delay(300);
  const client = MOCK_DATA.clients.find(c => c.id === id) || MOCK_DATA.clients[0];
  return { client };
}

// Tasks
export async function listProjectTasks(projectId: string, page = 1, limit = 100) {
  await delay(300);
  const tasks = MOCK_DATA.tasks.filter(t => t.projectId === projectId);
  return { tasks: tasks, total: tasks.length, page, limit };
}

// Employees
export async function listEmployees(params: PaginatedParams = {}) {
  await delay(300);
  return { employees: MOCK_DATA.users.filter(u => u.role === 'employee'), pagination: { total: MOCK_DATA.users.length, page: 1, limit: 100 } };
}

// Dashboard
export async function getOverview() {
  await delay(400);
  return {
    activeProjects: 5,
    totalEmployees: 12,
    totalHours: 1250,
    activeTasks: 24,
    revenue: 50000
  };
}

// Export missing functions to satisfy imports
export async function updateProject(id: any, p: any) { return { message: 'ok' }; }
export async function deleteProject(id: any) { return { message: 'ok' }; }
export async function getProjectStats(id: any) { return { total_hours: 100 }; }
export async function createClient(payload: any) {
  await delay(600);
  const newClient = {
    id: 'client-' + Date.now(),
    projects: [],
    status: 'ACTIVE',
    ...payload
  };
  MOCK_DATA.clients.push(newClient);
  return { message: 'Client created successfully', client: newClient };
}
export async function updateClient(id: any, p: any) { return { message: 'ok' }; }
export async function deleteClient(id: any) { return { message: 'ok' }; }
export async function getClientProjects(id: any) { return { projects: [] }; }
export async function listTimeEntries(p: any) { return { timeEntries: [] }; }
export async function getEmployeeRecentTimeEntries(id: any, l: any) { return { timeEntries: [] }; }
export async function getTimeEntry(id: any) { return { timeEntry: {} }; }
export async function startTimeEntry(p: any) { return { message: 'ok' }; }
export async function stopTimeEntry(id: any, p: any) { return { message: 'ok' }; }
export async function createTimeEntry(p: any) { return { message: 'ok' }; }
export async function updateTimeEntry(id: any, p: any) { return { message: 'ok' }; }
export async function deleteTimeEntry(id: any) { return { message: 'ok' }; }
export async function listActiveTimeEntries() { return { activeTimeEntries: [] }; }
export async function createProjectTask(id: any, p: any) { return { task: {} }; }
export async function getEmployeeTasks(id: any, p: any, l: any, s: any) { return { tasks: [] }; }
export async function updateTask(id: any, p: any) { return { task: {} }; }
export async function getEmployee(id: any) { return { employee: {} }; }
export async function createEmployee(p: any) { return { message: 'ok' }; }
export async function updateEmployee(id: any, p: any) { return { message: 'ok' }; }
export async function deleteEmployee(id: any) { return { message: 'ok' }; }
export async function getEmployeeAnalytics(p: any) { return { totalHours: 100 }; }
export async function getProjectAnalytics(p: any) { return { labels: [], data: [] }; }
export async function getCostAnalysis(p: any) { return { totalCost: 0, breakdown: [] }; }
export async function getProjectTeamMembers(id: any) { return { teamMembers: [] }; }
export async function getProjectTeam(id: any) { return { teamMembers: [] }; }
export async function addProjectTeamMember(id: any, e: any) { return { message: 'ok' }; }
export async function removeProjectTeamMember(id: any, e: any) { return { message: 'ok' }; }
export async function assignTask(id: any, a: any) { return { task: {} }; }
export async function getPermissionsMatrix() { return { roles: [], permissions: [] }; }
export async function updatePermissions(u: any) { return { message: 'ok' }; }
export async function getTaskDetails(id: any) { return { task: {} }; }
export async function getTaskTimeEntries(id: any) { return { timeEntries: [] }; }