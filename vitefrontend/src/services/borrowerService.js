// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\services\borrowerService.js
import api from "./api";

const borrowerService = {
  list: async ({ q = "", page = 1, per_page = 20 } = {}) => {
    const params = new URLSearchParams();
    if (q) params.append("q", q);
    params.append("page", page);
    params.append("per_page", per_page);
    const res = await api.get(`/borrowers?${params.toString()}`);
    return res?.data ?? res;
  },

  previewNumber: async () => {
    const res = await api.get("/borrowers/number-preview");
    return res?.data?.next_number || res?.next_number;
  },

  get: async (id) => {
    const res = await api.get(`/borrowers/${id}`);
    return res?.data?.borrower || res?.borrower;
  },

  create: async (payload) => {
    const res = await api.post("/borrowers", payload);
    return res?.data?.borrower || res?.borrower;
  },

  update: async (id, payload) => {
    const res = await api.put(`/borrowers/${id}`, payload);
    return res?.data?.borrower || res?.borrower;
  },

  setRestriction: async (id, restricted, reason = "") => {
    const res = await api.post(`/borrowers/${id}/restrict`, { restricted, reason });
    return res?.data?.borrower || res?.borrower;
  },

  setActive: async (id, active) => {
    const res = await api.post(`/borrowers/${id}/activate`, { active });
    return res?.data?.borrower || res?.borrower;
  },

  addNote: async (id, text) => {
    const res = await api.post(`/borrowers/${id}/notes`, { text });
    return res?.data?.note || res?.note;
  },

  deleteNote: async (id, noteId) => {
    const res = await api.delete(`/borrowers/${id}/notes/${noteId}`);
    return res?.data ?? res;
  },
};

export default borrowerService;