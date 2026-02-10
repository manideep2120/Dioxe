// MOCK MODE: All salary API calls return empty/mock data

export interface Salary {
  id: string;
  employee_id: string;
  salary_type: 'hourly' | 'daily' | 'monthly';
  salary_amount: number;
  hourly_rate?: number;
  effective_date: string;
  end_date?: string;
  is_current: boolean;
  notes?: string;
  created_at: string;
  updated_at: string;
  first_name?: string;
  last_name?: string;
  emp_id?: string;
  department?: string;
}

export interface SalaryStats {
  overall_stats: {
    total_salaries: number;
    employees_with_salaries: number;
    average_salary: number;
    min_salary: number;
    max_salary: number;
    current_salaries: number;
  };
  department_stats: Array<{
    department: string;
    salary_count: number;
    avg_salary: number;
    min_salary: number;
    max_salary: number;
  }>;
}

export interface SalaryFilters {
  page?: number;
  limit?: number;
  employee_id?: string;
  salary_type?: string;
  is_current?: boolean;
  start_date?: string;
  end_date?: string;
  search?: string;
}

export const salariesApi = {
  getAll: async (filters: SalaryFilters = {}) => {
    return { salaries: [], total: 0, page: 1, limit: 100 };
  },
  getCurrent: async () => {
    return { salaries: [] };
  },
  getByEmployee: async (employeeId: string, includeInactive = false) => {
    return { salaries: [] };
  },
  getStats: async () => {
    return {
      overall_stats: { total_salaries: 0, employees_with_salaries: 0, average_salary: 0, min_salary: 0, max_salary: 0, current_salaries: 0 },
      department_stats: []
    };
  },
  create: async (salaryData: any) => {
    return { message: 'ok (mock)', salary: { id: 'mock-salary-' + Date.now(), ...salaryData } };
  },
  update: async (id: string, salaryData: any) => {
    return { message: 'ok (mock)' };
  },
  delete: async (id: string) => {
    return { message: 'ok (mock)' };
  },
};
