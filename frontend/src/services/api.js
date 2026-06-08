import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("safetour_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem("safetour_token");
      localStorage.removeItem("safetour_user");
    }
    return Promise.reject(err);
  }
);

export const authApi = {
  register:    (data) => api.post("/auth/register", data),
  login:       (data) => api.post("/auth/login", data),
  getMe:       ()     => api.get("/auth/me"),
  getAllUsers:  ()     => api.get("/auth/users"),
  updateUser:  (id,d) => api.put(`/auth/users/${id}`, d),
  deleteUser:  (id)   => api.delete(`/auth/users/${id}`),
};

export const touristApi = {
  getAll:   (params={}) => api.get("/tourists", { params }),
  getOne:   (id)        => api.get(`/tourists/${id}`),
  register: (fd)        => api.post("/tourists/register", fd, { headers:{"Content-Type":"multipart/form-data"} }),
  update:   (id,d)      => api.put(`/tourists/${id}`, d),
  delete:   (id)        => api.delete(`/tourists/${id}`),
};

export const alertApi = {
  getAll:  (params={}) => api.get("/alerts", { params }),
  getOne:  (id)        => api.get(`/alerts/${id}`),
  create:  (d)         => api.post("/alerts", d),
  resolve: (id)        => api.put(`/alerts/${id}/resolve`),
  assign:  (id,unit)   => api.put(`/alerts/${id}/assign`, { unit }),
  delete:  (id)        => api.delete(`/alerts/${id}`),
};

export const incidentApi = {
  getAll:  (params={}) => api.get("/incidents", { params }),
  getOne:  (id)        => api.get(`/incidents/${id}`),
  create:  (fd)        => api.post("/incidents", fd, { headers:{"Content-Type":"multipart/form-data"} }),
  update:  (id,d)      => api.put(`/incidents/${id}`, d),
  delete:  (id)        => api.delete(`/incidents/${id}`),
};

export const statsApi = {
  getDashboard: () => api.get("/stats"),
};

export default api;
