import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ── Token validation — clear any token that lacks required claims ─────────
export const decodeJWTPayload = (token) => {
  try {
    // Convert URL-safe base64 → standard base64, then restore padding
    const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
    return JSON.parse(atob(padded));
  } catch {
    return null;
  }
};

const validateStoredToken = () => {
  const token = localStorage.getItem("token");
  if (!token) return;
  const payload = decodeJWTPayload(token);
  if (!payload || !payload.enquiryId || !payload.email) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
  }
};
validateStoredToken();

// ── Get Token — localStorage first, fallback to .env token ───────────────
const getToken = () => localStorage.getItem("token") || import.meta.env.VITE_API_TOKEN;

// ── Axios Instance ────────────────────────────────────
const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// ── Request Interceptor ───────────────────────────────
api.interceptors.request.use(
  (config) => {
    const token = getToken();

    config.headers = config.headers || {};

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log("🔑 Token attached");
    } else {
      console.warn("⚠️ No token found");
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor ──────────────────────────────
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || "Error";
    console.error("❌", message);
    // Preserve response so callers can inspect status / message via err.message
    const enriched = new Error(message);
    enriched.response = error.response;
    enriched.status = error.response?.status;
    return Promise.reject(enriched);
  },
);

// ── POSTS ─────────────────────────────────────────────
export const createPost = (data) =>
  api.post("/posts", {
    title: data.title,
    content: data.content,
    community: data.community,
    industry: data.industry,
    images: data.images || [],
    groupId: data.groupId || "f30e50c1-1061-4ddf-bb2b-19ef98a8cd3e",
    isPublic: data.isPublic ?? true,
    tags: data.tags || [],
  });

export const getPosts = () => api.get("/posts");
export const getPostById = (id) => api.get(`/posts/${id}`);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);

// ── USERS ─────────────────────────────────────────────
export const getProfile = () => api.get("/users/profile");
export const updateProfile = (data) => api.put("/users/profile", data);

// ── GROUPS ─────────────────────────────────────────────
export const createGroup = (data) =>
  api.post("/groups", data);

export const getAllGroups = () =>
  api.get("/groups");

export const getGroupById = (id) =>
  api.get(`/groups/${String(id)}`);

export const updateGroup = (id, data) =>
  api.put(`/groups/${String(id)}`, data);

export const deleteGroup = (id) =>
  api.delete(`/groups/${String(id)}`);

export const joinGroup = (groupId) =>
  api.post("/group-members/join", { groupId: String(groupId) });

export const leaveGroup = (groupId) =>
  api.post("/group-members/leave", { groupId: String(groupId) });

export const getMyGroups = () =>
  api.get("/group-members/my-groups");

export const getSuggestions = () =>
  api.get("/group-members/suggestions");

export const getMyPendingRequests = () =>
  api.get("/group-members/pending");

export const getGroupMembers = (groupId) =>
  api.get(`/group-members/${String(groupId)}`);

export const getPostsByGroup = (groupId, page = 1, limit = 10) =>
  api.get(`/posts?groupId=${String(groupId)}&page=${page}&limit=${limit}`);

// ── CONNECTIONS ───────────────────────────────────────
export const getMyNetwork         = () => api.get("/connections");
export const getRequestsReceived  = () => api.get("/connections/pending");
export const getRequestsSent      = () => api.get("/connections/sent");
export const getConnectionSuggestions = () => api.get("/connections/suggestions");
export const sendConnectionRequest   = (recipientId) => api.post("/connections/send", { recipientId });
export const acceptConnectionRequest = (requestId)   => api.post("/connections/accept", { requestId });
export const rejectConnectionRequest = (requestId)   => api.post("/connections/reject", { requestId });

// ── AUTH ──────────────────────────────────────────────
export const setToken = (token) => localStorage.setItem("token", token);
export const clearToken = () => localStorage.removeItem("token");
export const getStoredToken = () => localStorage.getItem("token");


export default api;

// ── LIKES ──────────────────────────────────────────────
// payload: { contentType: string, contentId: string|number }
export const likeContent = ({ contentType, contentId }) =>
  api.post("/likes", {
    contentType,
    contentId: String(contentId),
  });

export const unlikeContent = ({ contentType, contentId }) =>
  api.delete("/likes", {
    data: {
      contentType,
      contentId: String(contentId),
    },
  });

export const getLikeCount = (contentType, contentId) =>
  api.get(`/likes/count/${contentType}/${String(contentId)}`);

export const checkUserLiked = (contentType, contentId) =>
  api.get(`/likes/check/${contentType}/${String(contentId)}`);

// ── COMMENTS ───────────────────────────────────────────

export const createComment = (data) =>
  api.post("/comments", data);

export const getComments = (contentType, contentId) =>
  api.get(`/comments/${contentType}/${contentId}`);

export const getCommentCount = (contentType, contentId) =>
  api.get(`/comments/count/${contentType}/${contentId}`);

export const editComment = (id, content) =>
  api.patch(`/comments/${id}`, { content });

export const deleteComment = (id) =>
  api.delete(`/comments/${id}`);


// ── save ───────────────────────────────────────────

export const saveContent = ({ contentSlug, contentType }) =>
  api.post("/saved/save", {
    contentSlug,
    contentType,
  });

export const unsaveContent = ({ contentSlug, contentType }) =>
  api.post("/saved/unsave", {
    contentSlug,
    contentType,
  });

export const getSavedContent = () =>
  api.get("/saved");

