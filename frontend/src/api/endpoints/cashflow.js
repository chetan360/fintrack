import apiClient from '../client';

export const cashflowApi = {
  getSummary: () => apiClient.get('/cashflow/summary'),
  getProjection: (params = {}) => apiClient.get('/cashflow/projection', { params }),
  getProfile: () => apiClient.get('/cashflow/profile'),
  updateProfile: (data) => apiClient.put('/cashflow/profile', data),

  listIncomes: (params = {}) => apiClient.get('/cashflow/incomes', { params }),
  createIncome: (data) => apiClient.post('/cashflow/incomes', data),
  updateIncome: (id, data) => apiClient.put(`/cashflow/incomes/${id}`, data),
  deleteIncome: (id) => apiClient.delete(`/cashflow/incomes/${id}`),

  listRecurring: (params = {}) => apiClient.get('/cashflow/recurring', { params }),
  createRecurring: (data) => apiClient.post('/cashflow/recurring', data),
  updateRecurring: (id, data) => apiClient.put(`/cashflow/recurring/${id}`, data),
  deleteRecurring: (id) => apiClient.delete(`/cashflow/recurring/${id}`),
  logRecurring: (id, logDate = null) =>
    apiClient.post(`/cashflow/recurring/${id}/log`, null, {
      params: logDate ? { log_date: logDate } : {},
    }),
};
