import { useState, useEffect, useRef } from "react";
import {
  createComment,
  getComments,
  editComment,
  deleteComment,
} from "../../services/api";

// ── Helpers ────────────────────────────────────────────
function timeAgo(dateStr) {
  if (!dateStr) return "";
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60) return `${diff}s ago`;
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

function getInitials(name = "") {
  return name
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
}

// ── Avatar ─────────────────────────────────────────────
function Avatar({ src, name, size = 36 }) {
  const [err, setErr] = useState(false);
  const style = { width: size, height: size, minWidth: size };
  if (src && !err) {
    return (
      <img
        src={src}
        alt={name}
        style={style}
        onError={() => setErr(true)}
        className="rounded-full object-cover flex-shrink-0 border border-gray-200"
      />
    );
  }
  return (
    <div
      style={style}
      className="rounded-full flex-shrink-0 flex items-center justify-center bg-gradient-to-br from-[#191970] to-[#2563eb] text-white font-bold text-xs select-none"
    >
      {getInitials(name) || "?"}
    </div>
  );
}

// ── Single Comment ─────────────────────────────────────
function CommentItem({ comment, currentUserId, onDelete, onEdit }) {
  const [editing, setEditing] = useState(false);
  const [editVal, setEditVal] = useState(comment.content || "");
  const [saving, setSaving] = useState(false);
  const inputRef = useRef(null);

  const authorName =
    comment.author?.displayName || comment.author?.name || "Unknown";
  const authorAvatar = comment.author?.avatar || null;
  const isOwner =
    comment.authorId === "__local__" ||          // local-mode comment
    (currentUserId && comment.authorId === currentUserId);

  const handleEdit = () => {
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleSave = async () => {
    if (!editVal.trim() || editVal === comment.content) {
      setEditing(false);
      return;
    }
    setSaving(true);
    try {
      await onEdit(comment.id, editVal.trim());
    } finally {
      setSaving(false);
      setEditing(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      setEditVal(comment.content);
      setEditing(false);
    }
  };

  return (
    <div className="flex gap-3 group animate-fadeIn">
      <Avatar src={authorAvatar} name={authorName} size={34} />
      <div className="flex-1 min-w-0">
        <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
          <div className="flex items-center justify-between gap-2 mb-1 flex-wrap">
            <span className="text-sm font-bold text-gray-800 leading-none">
              {authorName}
            </span>
            <span className="text-[11px] text-gray-400 leading-none flex-shrink-0">
              {timeAgo(comment.createdAt)}
            </span>
          </div>

          {editing ? (
            <div className="flex gap-2 mt-1">
              <input
                ref={inputRef}
                type="text"
                value={editVal}
                onChange={(e) => setEditVal(e.target.value)}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm text-gray-700 bg-white border border-[#2563eb] rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
              />
              <button
                onClick={handleSave}
                disabled={saving}
                className="text-xs font-bold text-[#2563eb] hover:underline disabled:opacity-50"
              >
                {saving ? "Saving…" : "Save"}
              </button>
              <button
                onClick={() => {
                  setEditVal(comment.content);
                  setEditing(false);
                }}
                className="text-xs font-bold text-gray-400 hover:underline"
              >
                Cancel
              </button>
            </div>
          ) : (
            <p className="text-sm text-gray-600 leading-relaxed break-words">
              {comment.content}
            </p>
          )}
        </div>

        {/* Actions */}
        {!editing && isOwner && (
          <div className="flex items-center gap-4 mt-1 px-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
            <button
              onClick={handleEdit}
              className="text-[11px] font-semibold text-gray-400 hover:text-[#2563eb] transition-colors"
            >
              Edit
            </button>
            <button
              onClick={() => onDelete(comment.id)}
              className="text-[11px] font-semibold text-gray-400 hover:text-red-500 transition-colors"
            >
              Delete
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── UUID guard — prevents API calls with local dummy IDs ─
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const isValidUUID = (id) => id && UUID_RE.test(String(id));

// ── Main CommentSection ─────────────────────────────────
export default function CommentSection({
  contentId,
  contentType,
  currentUser,
  isOpen,
  onCommentPosted,   // optional: called with +1 on post, -1 on delete
}) {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [posting, setPosting] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState(null);
  const textareaRef = useRef(null);
  const hasFetched = useRef(false);

  // Fetch comments when opened — only when contentId is a real UUID
  useEffect(() => {
    if (!isOpen || !isValidUUID(contentId)) return;
    if (hasFetched.current) return;
    hasFetched.current = true;
    fetchComments();
  }, [isOpen, contentId]);

  const fetchComments = async () => {
    if (!isValidUUID(contentId)) return;
    setLoading(true);
    setError(null);
    try {
      const res = await getComments(contentType, contentId);
      setComments(res?.data || []);
    } catch (err) {
      setError("Couldn't load comments. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePost = async () => {
    if (!text.trim() || posting) return;

    // ── Local mode: no real UUID, store comment in local state only ──
    if (!isValidUUID(contentId)) {
      const localComment = {
        id: `local-${Date.now()}`,
        content: text.trim(),
        createdAt: new Date().toISOString(),
        author: {
          displayName: currentUser?.displayName || currentUser?.name || "You",
          avatar: currentUser?.avatar || null,
        },
        authorId: "__local__",
      };
      setComments((prev) => [...prev, localComment]);
      setText("");
      onCommentPosted?.(1);
      return;
    }

    // ── API mode ──
    setPosting(true);
    setError(null);
    try {
      const res = await createComment({
        content: text.trim(),
        contentId: String(contentId),
        contentType,
      });
      const newComment = res?.data || {
        id: Date.now().toString(),
        content: text.trim(),
        createdAt: new Date().toISOString(),
        author: {
          displayName: currentUser?.displayName || currentUser?.name || "You",
          avatar: currentUser?.avatar || null,
        },
        authorId: currentUser?.id || null,
      };
      setComments((prev) => [...prev, newComment]);
      setText("");
      onCommentPosted?.(1);
    } catch (err) {
      setError("Failed to post comment. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const handleDelete = async (commentId) => {
    // Local mode: just remove from state
    if (!isValidUUID(contentId)) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      onCommentPosted?.(-1);
      return;
    }
    try {
      await deleteComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      onCommentPosted?.(-1);
    } catch {
      setError("Failed to delete comment.");
    }
  };

  const handleEdit = async (commentId, newContent) => {
    // Local mode: just update state
    if (!isValidUUID(contentId)) {
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId ? { ...c, content: newContent } : c
        )
      );
      return;
    }
    try {
      const res = await editComment(commentId, newContent);
      const updated = res?.data;
      setComments((prev) =>
        prev.map((c) =>
          c.id === commentId
            ? { ...c, content: updated?.content || newContent }
            : c
        )
      );
    } catch {
      setError("Failed to update comment.");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handlePost();
    }
  };

  if (!isOpen) return null;


  return (
    <div className="border-t border-gray-100 pt-4 mt-1 space-y-4 animate-slideDown">
      {/* Error banner */}
      {error && (
        <div className="text-xs text-red-500 bg-red-50 border border-red-100 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      {/* Comment list */}
      <div className="space-y-3 max-h-72 overflow-y-auto pr-1 scroll-smooth">
        {loading ? (
          // Skeleton
          [1, 2, 3].map((i) => (
            <div key={i} className="flex gap-3 items-start animate-pulse">
              <div className="w-8 h-8 rounded-full bg-gray-200 flex-shrink-0" />
              <div className="flex-1 space-y-2">
                <div className="h-3 bg-gray-200 rounded w-1/4" />
                <div className="h-3 bg-gray-200 rounded w-3/4" />
              </div>
            </div>
          ))
        ) : comments.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-4">
            No comments yet. Be the first!
          </p>
        ) : (
          comments.map((c) => (
            <CommentItem
              key={c.id}
              comment={c}
              currentUserId={currentUser?.id}
              onDelete={handleDelete}
              onEdit={handleEdit}
            />
          ))
        )}
      </div>

      {/* Input */}
      <div className="flex items-center gap-3">
        <Avatar
          src={currentUser?.avatar}
          name={currentUser?.displayName || currentUser?.name}
          size={34}
        />
        <div className="flex-1 flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-2xl px-4 py-2.5 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition-all">
          <input
            ref={textareaRef}
            type="text"
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Write a comment…"
            className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none font-['Mada']"
          />
          <button
            onClick={handlePost}
            disabled={!text.trim() || posting}
            className={`flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center transition-all ${
              text.trim() && !posting
                ? "bg-[#191970] text-white hover:bg-[#2563eb] scale-100"
                : "bg-gray-200 text-gray-400 scale-90 cursor-not-allowed"
            }`}
          >
            {posting ? (
              <svg className="w-3.5 h-3.5 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle
                  className="opacity-25"
                  cx="12" cy="12" r="10"
                  stroke="currentColor" strokeWidth="4"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8v8z"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" className="w-3.5 h-3.5">
                <path
                  d="M22 2L11 13"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                />
                <path
                  d="M22 2L15 22L11 13L2 9L22 2Z"
                  stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
