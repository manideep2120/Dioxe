// Centralized mock data for development/offline mode

export type User = {
  id: string;
  name: string;
  role: 'admin' | 'manager' | 'employee';
  email?: string;
  phone?: string;
  jobTitle?: string;
  salaryMonthly?: number;
  firstName?: string;
  lastName?: string;
};

export type Project = {
  id: string;
  name: string;
  description?: string;
  status?: 'active' | 'completed' | 'in_progress' | 'on_hold' | 'cancelled' | 'pending' | 'todo';
  startDate?: string;
  endDate?: string;
  budget?: number;
  allocated_hours?: number;
  assignedEmployees?: string[];
  employees?: string[];
};

export type Client = {
  id: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  contact_person?: string;
  status?: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  created_at?: string;
  updated_at?: string;
  projects: Project[];
};

export type Task = {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'Todo' | 'In Progress' | 'Completed' | 'Blocked';
  priority?: 'Low' | 'Medium' | 'High';
  assignedTo: string;
  dueDate: string;
  completedAt?: string;
};

export type TimeEntry = {
  id: string;
  employeeId: string;
  projectId: string;
  taskId?: string;
  date: string;
  hours: number;
  description?: string;
  isActive?: boolean;
  startTime?: string;
  endTime?: string;
};

export const MOCK_DATA: {
  users: User[];
  clients: Client[];
  tasks: Task[];
  timeEntries: TimeEntry[];
} = {
  users: [
    { id: 'user1', name: 'Admin User', role: 'admin', email: 'admin@company.com', jobTitle: 'System Administrator', salaryMonthly: 150000, firstName: 'Admin', lastName: 'User' },
    { id: 'user2', name: 'Rajesh Manager', role: 'manager', email: 'rajesh@company.com', jobTitle: 'Project Manager', salaryMonthly: 120000, firstName: 'Rajesh', lastName: 'Manager' },
    { id: 'user3', name: 'Alice Johnson', role: 'employee', email: 'alice@company.com', jobTitle: 'Senior Developer', salaryMonthly: 210000, firstName: 'Alice', lastName: 'Johnson' },
    { id: 'user4', name: 'Bob Williams', role: 'employee', email: 'bob@company.com', jobTitle: 'QA Engineer', salaryMonthly: 165000, firstName: 'Bob', lastName: 'Williams' },
    { id: 'user5', name: 'Charlie Davis', role: 'employee', email: 'charlie@company.com', jobTitle: 'Frontend Developer', salaryMonthly: 198000, firstName: 'Charlie', lastName: 'Davis' },
  ],
  clients: [
    {
      id: 'c1',
      name: 'Tech Corp',
      email: 'contact@techcorp.com',
      status: 'ACTIVE',
      projects: [
        { id: 'p1a', name: 'Phoenix Platform Relaunch', status: 'active', startDate: '2025-01-01' },
      ],
    },
  ],
  tasks: [],
  timeEntries: [],
};