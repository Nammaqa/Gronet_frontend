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
      console.log(`📨 [${config.method.toUpperCase()}] ${config.url}`);
      console.log("   Authorization: Bearer <token>");
    } else {
      console.warn(`📨 [${config.method.toUpperCase()}] ${config.url}`);
      console.warn("⚠️  No token found");
    }

    if (config.data) {
      console.log("   Payload:", JSON.stringify(config.data, null, 2));
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// ── Response Interceptor ──────────────────────────────
api.interceptors.response.use(
  (response) => {
    const successStatuses = [200, 201, 204];
    if (successStatuses.includes(response.status)) {
      console.log(`✅ [${response.status}] ${response.config.method.toUpperCase()} ${response.config.url}`);
    }
    return response.data;
  },
  (error) => {
    const status = error.response?.status;
    const url = error.config?.url || "unknown";
    const message = error.response?.data?.message || error.message || "Error";

    if (status === 404 && url.includes("/saved")) {
      console.warn(`⚠️ [404] GET /saved - Endpoint not available`);
      return Promise.resolve([]);
    }

    if (status === 401) {
      clearToken();
      window.location.href = "/login";
    }

    if (status && status >= 400 && !url.includes("/saved")) {
      console.error(`❌ [${status}] ${error.config?.method?.toUpperCase()} ${url}`);
    }

    // Preserve response so callers can inspect status / message via err.message
    const enriched = new Error(message);
    enriched.response = error.response;
    enriched.status = error.response?.status;
    return Promise.reject(enriched);
  },
);

// ── POSTS ─────────────────────────────────────────────
const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
};

export const createPost = (data) => {
  const slug = data.slug || generateSlug(data.title);
  const payload = {
    title: data.title,
    content: data.content,
    community: data.community,
    industry: data.industry,
    images: data.images || [],
    groupId: data.groupId || "f30e50c1-1061-4ddf-bb2b-19ef98a8cd3e",
    isPublic: data.isPublic ?? true,
    tags: data.tags || [],
    slug: slug,
  };
  console.log("📤 Creating Post:", payload);
  return api.post("/posts", payload);
};

export const getPosts = () => api.get("/posts");
export const getPostById = (id) => api.get(`/posts/${id}`);
export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
export const deletePost = (id) => api.delete(`/posts/${id}`);

// ── USERS ─────────────────────────────────────────────
export const getProfile = () => api.get("/users/profile");
export const updateProfile = (data) => api.put("/users/profile", data);

// ── PROFILE SETTINGS ──────────────────────────────────
export const updateProfileSettings = (data) => {
  const payload = {
    headline: data.headline || "",
    designation: data.designation || "",
    bio: data.bio || "",
    location: data.location || "",
    phone: data.phone || "",
    github: data.github || "",
    linkedin: data.linkedin || "",
    portfolio: data.portfolio || "",
  };
  console.log("Sending profile update:", payload);
  return api.patch("/profile/me", payload);
};

export const updateProfileSkills = (skills) => {
  return api.patch("/profile/me", { skills });
};

export const uploadProfileAvatar = (formData) => {
  return api.post("/profile/me/avatar", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const uploadProfileCover = (formData) => {
  return api.post("/profile/me/cover", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const getProfileSettings = () => api.get("/profile/me");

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
export const getMyNetwork = () => api.get("/connections");
export const getRequestsReceived = () => api.get("/connections/pending");
export const getRequestsSent = () => api.get("/connections/sent");
export const getConnectionSuggestions = () => api.get("/connections/suggestions");
export const sendConnectionRequest = (recipientId) => api.post("/connections/send", { recipientId });
export const acceptConnectionRequest = (requestId) => api.post("/connections/accept", { requestId });
export const rejectConnectionRequest = (requestId) => api.post("/connections/reject", { requestId });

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
export const createComment = (postId, data) => {
  const slug = data.slug || generateSlug(data.text);
  return api.post(`/posts/${postId}/comments`, {
    text: data.text,
    parentCommentId: data.parentCommentId || null,
    slug: slug,
  });
};

export const getComments = (postId) => api.get(`/posts/${postId}/comments`);

export const getCommentCount = (contentType, contentId) =>
  api.get(`/comments/count/${contentType}/${contentId}`);

export const editComment = (id, content) =>
  api.patch(`/comments/${id}`, { content });

export const updateComment = (postId, commentId, data) =>
  api.put(`/posts/${postId}/comments/${commentId}`, data);

export const deleteComment = (postId, commentId) =>
  api.delete(`/posts/${postId}/comments/${commentId}`);

export const likeComment = (postId, commentId) =>
  api.post(`/posts/${postId}/comments/${commentId}/like`);

export const unlikeComment = (postId, commentId) =>
  api.delete(`/posts/${postId}/comments/${commentId}/like`);

// ── DISCUSSIONS ────────────────────────────────────────
export const createDiscussion = (data) => {
  const slug = data.slug || generateSlug(data.title);
  const payload = {
    title: data.title,
    content: data.content,
    community: data.community,
    industry: data.industry,
    groupId: data.groupId || "f30e50c1-1061-4ddf-bb2b-19ef98a8cd3e",
    tags: data.tags || [],
    slug: slug,
  };
  console.log("📤 Creating Discussion:", payload);
  return api.post("/discussions", payload);
};

export const getAllDiscussions = () => api.get("/discussions");
export const getDiscussionById = (id) => api.get(`/discussions/${id}`);
export const getDiscussionsByGroup = (groupId) => api.get(`/discussions/group/${groupId}`);
export const updateDiscussion = (id, data) => api.put(`/discussions/${id}`, data);
export const deleteDiscussion = (id) => api.delete(`/discussions/${id}`);

// ── DISCUSSION REPLIES ──────────────────────────────────
export const createDiscussionReply = (discussionId, data) => {
  const payload = {
    discussionId: discussionId,
    content: data.content || "",
  };
  console.log("📤 Creating Discussion Reply:", payload);
  return api.post("/discussion-replies", payload);
};

export const createChildDiscussionReply = (discussionId, parentReplyId, data) => {
  const payload = {
    discussionId: discussionId,
    parentReplyId: parentReplyId,
    content: data.content || "",
  };
  console.log("📤 Creating Child Discussion Reply:", payload);
  return api.post("/discussion-replies", payload);
};

export const getDiscussionRepliesTree = (discussionId) => {
  console.log(`📥 Fetching discussion replies tree for: ${discussionId}`);
  return api.get(`/discussion-replies/tree/${discussionId}`);
};

export const getRootDiscussionReplies = (discussionId) => {
  console.log(`📥 Fetching root discussion replies for: ${discussionId}`);
  return api.get(`/discussion-replies/root/${discussionId}`);
};

export const updateDiscussionReply = (replyId, data) => {
  console.log(`📝 Updating discussion reply: ${replyId}`);
  return api.put(`/discussion-replies/${replyId}`, data);
};

export const deleteDiscussionReply = (replyId) => {
  console.log(`🗑️ Deleting discussion reply: ${replyId}`);
  return api.delete(`/discussion-replies/${replyId}`);
};

export const likeDiscussionReply = (replyId) => {
  console.log(`❤️ Liking discussion reply: ${replyId}`);
  return api.post(`/discussion-replies/${replyId}/like`);
};

export const unlikeDiscussionReply = (replyId) => {
  console.log(`💔 Unliking discussion reply: ${replyId}`);
  return api.delete(`/discussion-replies/${replyId}/like`);
};

// ── LEGACY DISCUSSION REPLIES (Old endpoints - keep for backward compatibility) ──
export const createRootReply = (discussionId, data) => {
  const slug = data.slug || generateSlug(data.text);
  return api.post(`/discussions/${discussionId}/replies`, {
    text: data.text,
    slug: slug,
  });
};

export const createChildReply = (discussionId, replyId, data) => {
  const slug = data.slug || generateSlug(data.text);
  return api.post(`/discussions/${discussionId}/replies/${replyId}/replies`, {
    text: data.text,
    slug: slug,
  });
};

export const getReplyTree = (discussionId) => api.get(`/discussions/${discussionId}/replies/tree`);
export const getRootReplies = (discussionId) => api.get(`/discussions/${discussionId}/replies`);
export const updateReply = (discussionId, replyId, data) =>
  api.put(`/discussions/${discussionId}/replies/${replyId}`, data);
export const deleteReply = (discussionId, replyId) =>
  api.delete(`/discussions/${discussionId}/replies/${replyId}`);

// ── SAVED CONTENT ──────────────────────────────────────
export const saveContent = async (contentSlug, contentType = "post") => {
  try {
    const response = await api.post("/saved/save", {
      contentSlug: String(contentSlug),
      contentType: contentType === "discussion" ? "discussion" : "post",
    });
    console.log(`✅ [201] POST /saved/save - Saved (${contentType}): ${contentSlug}`);
    return response;
  } catch (error) {
    console.warn(`⚠️ Save request sent but may have failed: ${error?.message || 'Unknown error'}`);
    return null;
  }
};

export const unsaveContent = async (contentSlug, contentType = "post") => {
  try {
    const response = await api.post("/saved/unsave", {
      contentSlug: String(contentSlug),
      contentType: contentType === "discussion" ? "discussion" : "post",
    });
    console.log(`✅ [200] POST /saved/unsave - Unsaved (${contentType}): ${contentSlug}`);
    return response;
  } catch (error) {
    console.warn(`⚠️ Unsave request sent but may have failed: ${error?.message || 'Unknown error'}`);
    return null;
  }
};

export const getSavedContent = async () => {
  try {
    const response = await api.get("/saved");
    return response;
  } catch {
    return [];
  }
};

// ── LEGACY SAVE ENDPOINTS ──────────────────────────────
export const savePost = (postId) =>
  api.post(`/posts/${postId}/save`);

export const unsavePost = (postId) =>
  api.delete(`/posts/${postId}/save`);

export const getSavedPosts = () =>
  api.get("/users/saved-posts");

export const saveDiscussion = (discussionId) =>
  api.post(`/discussions/${discussionId}/save`);

export const unsaveDiscussion = (discussionId) =>
  api.delete(`/discussions/${discussionId}/save`);

export const getSavedDiscussions = () =>
  api.get("/users/saved-discussions");

// ── AUTH ──────────────────────────────────────────────
export const setToken = (token) => localStorage.setItem("token", token);
export const clearToken = () => localStorage.removeItem("token");
export const getStoredToken = () => localStorage.getItem("token");

export default api;





// import axios from "axios";

// const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// // ── Token validation — clear any token that lacks required claims ─────────
// export const decodeJWTPayload = (token) => {
//   try {
//     // Convert URL-safe base64 → standard base64, then restore padding
//     const b64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
//     const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
//     return JSON.parse(atob(padded));
//   } catch {
//     return null;
//   }
// };

// const validateStoredToken = () => {
//   const token = localStorage.getItem("token");
//   if (!token) return;
//   const payload = decodeJWTPayload(token);
//   if (!payload || !payload.enquiryId || !payload.email) {
//     localStorage.removeItem("token");
//     localStorage.removeItem("user");
//   }
// };
// validateStoredToken();

// // ── Get Token — localStorage first, fallback to .env token ───────────────
// const getToken = () => localStorage.getItem("token") || import.meta.env.VITE_API_TOKEN;

// // ── Axios Instance ────────────────────────────────────
// const api = axios.create({
//   baseURL: BASE_URL,
//   headers: { "Content-Type": "application/json" },
//   timeout: 10000,
// });

// // ── Request Interceptor ───────────────────────────────
// api.interceptors.request.use(
//   (config) => {
//     const token = getToken();

//     config.headers = config.headers || {};

//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//       console.log("🔑 Token attached");
//     } else {
//       console.warn("⚠️ No token found");
//     }

//     return config;
//   },
//   (error) => Promise.reject(error),
// );

// // ── Response Interceptor ──────────────────────────────
// api.interceptors.response.use(
//   (response) => response.data,
//   (error) => {
//     const message = error.response?.data?.message || error.message || "Error";
//     console.error("❌", message);
//     // Preserve response so callers can inspect status / message via err.message
//     const enriched = new Error(message);
//     enriched.response = error.response;
//     enriched.status = error.response?.status;
//     return Promise.reject(enriched);
//   },
// );

// // ── POSTS ─────────────────────────────────────────────
// export const createPost = (data) =>
//   api.post("/posts", {
//     title: data.title,
//     content: data.content,
//     community: data.community,
//     industry: data.industry,
//     images: data.images || [],
//     groupId: data.groupId || "f30e50c1-1061-4ddf-bb2b-19ef98a8cd3e",
//     isPublic: data.isPublic ?? true,
//     tags: data.tags || [],
//   });

// export const getPosts = () => api.get("/posts");
// export const getPostById = (id) => api.get(`/posts/${id}`);
// export const updatePost = (id, data) => api.put(`/posts/${id}`, data);
// export const deletePost = (id) => api.delete(`/posts/${id}`);

// // ── USERS ─────────────────────────────────────────────
// export const getProfile = () => api.get("/users/profile");
// export const updateProfile = (data) => api.put("/users/profile", data);

// // ── GROUPS ─────────────────────────────────────────────
// export const createGroup = (data) =>
//   api.post("/groups", data);

// export const getAllGroups = () =>
//   api.get("/groups");

// export const getGroupById = (id) =>
//   api.get(`/groups/${String(id)}`);

// export const updateGroup = (id, data) =>
//   api.put(`/groups/${String(id)}`, data);

// export const deleteGroup = (id) =>
//   api.delete(`/groups/${String(id)}`);

// export const joinGroup = (groupId) =>
//   api.post("/group-members/join", { groupId: String(groupId) });

// export const leaveGroup = (groupId) =>
//   api.post("/group-members/leave", { groupId: String(groupId) });

// export const getMyGroups = () =>
//   api.get("/group-members/my-groups");

// export const getSuggestions = () =>
//   api.get("/group-members/suggestions");

// export const getMyPendingRequests = () =>
//   api.get("/group-members/pending");

// export const getGroupMembers = (groupId) =>
//   api.get(`/group-members/${String(groupId)}`);

// export const getPostsByGroup = (groupId, page = 1, limit = 10) =>
//   api.get(`/posts?groupId=${String(groupId)}&page=${page}&limit=${limit}`);

// // ── CONNECTIONS ───────────────────────────────────────
// export const getMyNetwork         = () => api.get("/connections");
// export const getRequestsReceived  = () => api.get("/connections/pending");
// export const getRequestsSent      = () => api.get("/connections/sent");
// export const getConnectionSuggestions = () => api.get("/connections/suggestions");
// export const sendConnectionRequest   = (recipientId) => api.post("/connections/send", { recipientId });
// export const acceptConnectionRequest = (requestId)   => api.post("/connections/accept", { requestId });
// export const rejectConnectionRequest = (requestId)   => api.post("/connections/reject", { requestId });

// // ── AUTH ──────────────────────────────────────────────
// export const setToken = (token) => localStorage.setItem("token", token);
// export const clearToken = () => localStorage.removeItem("token");
// export const getStoredToken = () => localStorage.getItem("token");


// export default api;

// // ── LIKES ──────────────────────────────────────────────
// // payload: { contentType: string, contentId: string|number }
// export const likeContent = ({ contentType, contentId }) =>
//   api.post("/likes", {
//     contentType,
//     contentId: String(contentId),
//   });

// export const unlikeContent = ({ contentType, contentId }) =>
//   api.delete("/likes", {
//     data: {
//       contentType,
//       contentId: String(contentId),
//     },
//   });

// export const getLikeCount = (contentType, contentId) =>
//   api.get(`/likes/count/${contentType}/${String(contentId)}`);

// export const checkUserLiked = (contentType, contentId) =>
//   api.get(`/likes/check/${contentType}/${String(contentId)}`);

// // ── COMMENTS ───────────────────────────────────────────

// export const createComment = (data) =>
//   api.post("/comments", data);

// export const getComments = (contentType, contentId) =>
//   api.get(`/comments/${contentType}/${contentId}`);

// export const getCommentCount = (contentType, contentId) =>
//   api.get(`/comments/count/${contentType}/${contentId}`);

// export const editComment = (id, content) =>
//   api.patch(`/comments/${id}`, { content });

// export const deleteComment = (id) =>
//   api.delete(`/comments/${id}`);


// // ── save ───────────────────────────────────────────

// export const saveContent = ({ contentSlug, contentType }) =>
//   api.post("/saved/save", {
//     contentSlug,
//     contentType,
//   });

// export const unsaveContent = ({ contentSlug, contentType }) =>
//   api.post("/saved/unsave", {
//     contentSlug,
//     contentType,
//   });

// export const getSavedContent = () =>
//   api.get("/saved");

