import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ── Get Token ─────────────────────────────────────────
const getToken = () =>
  localStorage.getItem("token") || import.meta.env.VITE_API_TOKEN;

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

    return Promise.reject(error.response?.data || { message });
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

// ── COMMENTS/DISCUSSIONS ──────────────────────────────
export const createComment = (postId, data) => {
  const slug = data.slug || generateSlug(data.text);
  return api.post(`/posts/${postId}/comments`, {
    text: data.text,
    parentCommentId: data.parentCommentId || null,
    slug: slug,
  });
};

export const getComments = (postId) => api.get(`/posts/${postId}/comments`);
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
/**
 * Create a root reply to a discussion
 * Method: POST
 * Endpoint: /api/discussion-replies
 * @param {string} discussionId - The discussion ID
 * @param {object} data - { content: "reply text" }
 * @returns {Promise}
 */
export const createDiscussionReply = (discussionId, data) => {
  const payload = {
    discussionId: discussionId,
    content: data.content || "",
  };
  console.log("📤 Creating Discussion Reply:", payload);
  return api.post("/discussion-replies", payload);
};

/**
 * Create a child reply (reply to a reply)
 * Method: POST
 * Endpoint: /api/discussion-replies
 * @param {string} discussionId - The discussion ID
 * @param {string} parentReplyId - The parent reply ID
 * @param {object} data - { content: "reply text" }
 * @returns {Promise}
 */
export const createChildDiscussionReply = (discussionId, parentReplyId, data) => {
  const payload = {
    discussionId: discussionId,
    parentReplyId: parentReplyId,
    content: data.content || "",
  };
  console.log("📤 Creating Child Discussion Reply:", payload);
  return api.post("/discussion-replies", payload);
};

/**
 * Get discussion replies as a tree (nested structure)
 * Method: GET
 * Endpoint: /api/discussion-replies/tree/:discussionId
 * @param {string} discussionId - The discussion ID
 * @returns {Promise} - Returns tree structure with nested replies
 */
export const getDiscussionRepliesTree = (discussionId) => {
  console.log(`📥 Fetching discussion replies tree for: ${discussionId}`);
  return api.get(`/discussion-replies/tree/${discussionId}`);
};

/**
 * Get only root replies (top-level replies)
 * Method: GET
 * Endpoint: /api/discussion-replies/root/:discussionId
 * @param {string} discussionId - The discussion ID
 * @returns {Promise} - Returns only root replies without children
 */
export const getRootDiscussionReplies = (discussionId) => {
  console.log(`📥 Fetching root discussion replies for: ${discussionId}`);
  return api.get(`/discussion-replies/root/${discussionId}`);
};

/**
 * Update a discussion reply
 * Method: PATCH/PUT
 * @param {string} replyId - The reply ID
 * @param {object} data - { content: "updated text" }
 * @returns {Promise}
 */
export const updateDiscussionReply = (replyId, data) => {
  console.log(`📝 Updating discussion reply: ${replyId}`);
  return api.put(`/discussion-replies/${replyId}`, data);
};

/**
 * Delete a discussion reply
 * Method: DELETE
 * @param {string} replyId - The reply ID
 * @returns {Promise}
 */
export const deleteDiscussionReply = (replyId) => {
  console.log(`🗑️ Deleting discussion reply: ${replyId}`);
  return api.delete(`/discussion-replies/${replyId}`);
};

/**
 * Like a discussion reply
 * Method: POST
 * @param {string} replyId - The reply ID
 * @returns {Promise}
 */
export const likeDiscussionReply = (replyId) => {
  console.log(`❤️ Liking discussion reply: ${replyId}`);
  return api.post(`/discussion-replies/${replyId}/like`);
};

/**
 * Unlike a discussion reply
 * Method: DELETE
 * @param {string} replyId - The reply ID
 * @returns {Promise}
 */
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

// ── SAVED POSTS & DISCUSSIONS ──────────────────────────────────
/**
 * Save content (post or discussion or article)
 * Method: POST
 * Endpoint: /api/saved/save
 * @param {string} contentSlug - The slug of the content to save (e.g. "FJ86y1ux")
 * @param {string} contentType - Type of content: "post"
 * @returns {Promise}
 */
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

/**
 * Get all saved content
 * Method: GET
 * Endpoint: /api/saved
 * @returns {Promise}
 */
export const getSavedContent = async () => {
  try {
    const response = await api.get("/saved");
    return response;
  } catch (error) {
    return [];
  }
};

// ── LEGACY ENDPOINTS ──────────────────────────────────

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

// ── AUTH ────────────────────────────────────────────────
export const setToken = (token) => localStorage.setItem("token", token);
export const clearToken = () => localStorage.removeItem("token");
export const getStoredToken = () => localStorage.getItem("token");

export default api;
