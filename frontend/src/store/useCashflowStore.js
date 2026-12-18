import { create } from 'zustand';
import { cashflowApi } from '../api/endpoints/cashflow';

export const useCashflowStore = create((set, get) => ({
  summary: null,
  projection: null,
  profile: null,
  incomes: [],
  recurringRules: [],
  isLoadingSummary: false,
  isLoadingProjection: false,
  isLoadingIncomes: false,
  isLoadingRecurring: false,
  error: null,

  fetchSummary: async () => {
    set({ isLoadingSummary: true, error: null });
    try {
      const res = await cashflowApi.getSummary();
      set({ summary: res.data, isLoadingSummary: false });
      return res.data;
    } catch (err) {
      set({ error: err.message || 'Failed to load cash-flow summary', isLoadingSummary: false });
      return null;
    }
  },

  fetchProjection: async (params = { days: 30, income_drop_pct: 0, extra_monthly_emi: 0 }) => {
    set({ isLoadingProjection: true, error: null });
    try {
      const res = await cashflowApi.getProjection(params);
      set({ projection: res.data, isLoadingProjection: false });
      return res.data;
    } catch (err) {
      set({ error: err.message || 'Failed to load cash-flow projection', isLoadingProjection: false });
      return null;
    }
  },

  fetchProfile: async () => {
    try {
      const res = await cashflowApi.getProfile();
      set({ profile: res.data });
      return res.data;
    } catch (err) {
      set({ error: err.message || 'Failed to load cash-flow profile' });
      return null;
    }
  },

  updateProfile: async (payload) => {
    const res = await cashflowApi.updateProfile(payload);
    set({ profile: res.data });
    await get().fetchSummary();
    return res.data;
  },

  fetchIncomes: async (params = { page: 1, page_size: 20 }) => {
    set({ isLoadingIncomes: true, error: null });
    try {
      const res = await cashflowApi.listIncomes(params);
      set({ incomes: res.data || [], isLoadingIncomes: false });
      return res.data || [];
    } catch (err) {
      set({ error: err.message || 'Failed to load incomes', isLoadingIncomes: false });
      return [];
    }
  },

  addIncome: async (payload) => {
    const res = await cashflowApi.createIncome(payload);
    await Promise.all([get().fetchIncomes(), get().fetchSummary()]);
    return res.data;
  },

  deleteIncome: async (id) => {
    await cashflowApi.deleteIncome(id);
    await Promise.all([get().fetchIncomes(), get().fetchSummary()]);
  },

  fetchRecurring: async (params = {}) => {
    set({ isLoadingRecurring: true, error: null });
    try {
      const res = await cashflowApi.listRecurring(params);
      set({ recurringRules: res.data || [], isLoadingRecurring: false });
      return res.data || [];
    } catch (err) {
      set({ error: err.message || 'Failed to load recurring rules', isLoadingRecurring: false });
      return [];
    }
  },

  addRecurring: async (payload) => {
    const res = await cashflowApi.createRecurring(payload);
    await Promise.all([get().fetchRecurring(), get().fetchSummary()]);
    return res.data;
  },

  updateRecurring: async (id, payload) => {
    const res = await cashflowApi.updateRecurring(id, payload);
    await Promise.all([get().fetchRecurring(), get().fetchSummary()]);
    return res.data;
  },

  deleteRecurring: async (id) => {
    await cashflowApi.deleteRecurring(id);
    await Promise.all([get().fetchRecurring(), get().fetchSummary()]);
  },

  logRecurring: async (id, logDate = null) => {
    const res = await cashflowApi.logRecurring(id, logDate);
    await Promise.all([get().fetchRecurring(), get().fetchSummary(), get().fetchIncomes()]);
    return res.data;
  },

  refreshAll: async () => {
    await Promise.all([
      get().fetchSummary(),
      get().fetchProjection(),
      get().fetchRecurring(),
      get().fetchIncomes(),
    ]);
  },
}));
