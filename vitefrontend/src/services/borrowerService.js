// C:\Users\frban\Documents\SIX3ZERO-LMS\vitefrontend\src\services\borrowerService.js
import api from "./api";

const borrowerService = {
  // ---- List + search ----
  list: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.append(k, v);
    });
    if (!params.has("page")) params.append("page", 1);
    if (!params.has("per_page")) params.append("per_page", 20);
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

  // ---- Borrower ↔ User link ----
  linkUser: async (borrowerId, userId) => {
    const res = await api.put(`/borrowers/${borrowerId}/link-user`, { user_id: userId });
    return res?.data?.borrower || res?.borrower;
  },

  unlinkUser: async (borrowerId) => {
    const res = await api.put(`/borrowers/${borrowerId}/unlink-user`);
    return res?.data?.borrower || res?.borrower;
  },

  autoLinkUser: async (borrowerId) => {
    const res = await api.put(`/borrowers/${borrowerId}/auto-link-by-email`);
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

  // ---- Custom field definitions ----
  listFields: async () => {
    const res = await api.get("/borrowers/fields");
    return res?.data?.fields || res?.fields || [];
  },

  createField: async (payload) => {
    const res = await api.post("/borrowers/fields", payload);
    return res?.data?.field || res?.field;
  },

  updateField: async (fieldId, payload) => {
    const res = await api.put(`/borrowers/fields/${fieldId}`, payload);
    return res?.data?.field || res?.field;
  },

  deleteField: async (fieldId) => {
    const res = await api.delete(`/borrowers/fields/${fieldId}`);
    return res?.data ?? res;
  },

  setBorrowerFields: async (borrowerId, values) => {
    const res = await api.put(`/borrowers/${borrowerId}/fields`, { values });
    return res?.data?.borrower || res?.borrower;
  },

  // ---- Photo + file uploads (multipart) ----
  uploadPhoto: async (borrowerId, file) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.post(`/borrowers/${borrowerId}/photo`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data?.borrower || res?.borrower;
  },

  deletePhoto: async (borrowerId) => {
    const res = await api.delete(`/borrowers/${borrowerId}/photo`);
    return res?.data?.borrower || res?.borrower;
  },

  uploadDocument: async (borrowerId, file) => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await api.post(`/borrowers/${borrowerId}/files`, fd, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return res?.data?.file || res?.file;
  },

  listDocuments: async (borrowerId) => {
    const res = await api.get(`/borrowers/${borrowerId}/files`);
    return res?.data?.files || res?.files || [];
  },

  deleteDocument: async (borrowerId, fileId) => {
    const res = await api.delete(`/borrowers/${borrowerId}/files/${fileId}`);
    return res?.data ?? res;
  },

  // ---- Export ----
  exportCSV: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.append(k, v);
    });
    const qs = params.toString();
    const url = `/borrowers/export.csv${qs ? `?${qs}` : ""}`;
    const res = await api.get(url, { responseType: "blob" });
    return res;
  },

  exportXLSX: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== "") params.append(k, v);
    });
    const qs = params.toString();
    const url = `/borrowers/export.xlsx${qs ? `?${qs}` : ""}`;
    const res = await api.get(url, { responseType: "blob" });
    return res;
  },

  // ---- Timeline ----
  getTimeline: async (id) => {
    const res = await api.get(`/borrowers/${id}/timeline`);
    return res?.data?.timeline || res?.timeline || [];
  },
};

export default borrowerService;