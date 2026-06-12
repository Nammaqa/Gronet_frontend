import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import {
  HeartIcon,
  MessageIcon,
  ShareIcon,
  BookmarkIcon,
  SendIcon,
} from "../components/Icons";
import {
  getPostById,
  saveContent,
  unsaveContent,
  createComment,
  getComments,
  likeComment,
  unlikeComment,
  deleteComment,
} from "../services/api";
import { CURRENT_USER } from "../data/keywords";

const getRelativeTime = (date) => {
  if (!date) return "";
  const now = new Date();
  const diffMs = now - new Date(date);
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "just now";
  if (diffMins < 60) return `${diffMins} min ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;

  return new Date(date).toLocaleDateString();
};

function CommentItem({ comment, onReply, onDelete, postId, currentUserId }) {
  const [liked, setLiked] = useState(comment.isLiked || false);
  const [likesCount, setLikesCount] = useState(comment.likes || 0);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLike = async () => {
    try {
      if (liked) {
        await unlikeComment(postId, comment.id);
        setLikesCount((prev) => prev - 1);
      } else {
        await likeComment(postId, comment.id);
        setLikesCount((prev) => prev + 1);
      }
      setLiked(!liked);
    } catch (err) {
      console.error("Error liking comment:", err);
    }
  };

  const handleSubmitReply = async () => {
    if (!replyText.trim()) return;
    setSubmitting(true);
    try {
      await onReply(comment.id, replyText.trim());
      setReplyText("");
      setShowReplyInput(false);
    } catch (err) {
      console.error("Error submitting reply:", err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`flex gap-3 ${comment.parentCommentId ? "ml-8 mt-4" : "mt-6"}`}
    >
      <img
        src={
          comment.author?.avatar ||
          comment.avatar ||
          "https://via.placeholder.com/40"
        }
        alt={comment.author?.name || comment.name}
        className={`rounded-full object-cover flex-shrink-0 ${comment.parentCommentId ? "w-7 h-7" : "w-9 h-9"}`}
      />
      <div className="flex-1">
        <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-bold text-gray-800">
              {comment.author?.name || comment.name || "Anonymous"}
            </span>
            <span className="text-xs text-gray-400">
              {getRelativeTime(comment.createdAt || comment.time)}
            </span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {comment.content || comment.text}
          </p>
        </div>
        <div className="flex items-center gap-4 mt-1.5 px-2">
          <button
            onClick={handleLike}
            className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
              liked ? "text-blue-600" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            <HeartIcon className="w-3.5 h-3.5" filled={liked} />
            {likesCount}
          </button>
          <button
            onClick={() => setShowReplyInput(!showReplyInput)}
            className="text-xs font-semibold text-gray-400 hover:text-gray-600 transition-colors"
          >
            Reply
          </button>
          {(comment.author?.id === currentUserId || comment.name === "You") && (
            <button
              onClick={() => onDelete(comment.id)}
              className="text-xs font-semibold text-red-400 hover:text-red-600 transition-colors"
            >
              Delete
            </button>
          )}
        </div>

        {showReplyInput && (
          <div className="mt-3 flex gap-2">
            <input
              type="text"
              value={replyText}
              onChange={(e) => setReplyText(e.target.value)}
              placeholder="Write a reply..."
              className="flex-1 bg-white border border-gray-200 rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-blue-500"
              autoFocus
            />
            <button
              onClick={handleSubmitReply}
              disabled={submitting || !replyText.trim()}
              className="bg-black text-white px-4 py-2 rounded-xl text-xs font-bold disabled:opacity-50"
            >
              Post
            </button>
          </div>
        )}

        {comment.children?.map((child) => (
          <CommentItem
            key={child.id}
            comment={child}
            onReply={onReply}
            onDelete={onDelete}
            postId={postId}
            currentUserId={currentUserId}
          />
        ))}
      </div>
    </div>
  );
}

export default function PostDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comment, setComment] = useState("");
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  useEffect(() => {
    loadPost();
  }, [id]);

  const buildCommentTree = (flatComments) => {
    const map = {};
    const roots = [];

    flatComments.forEach((c) => {
      map[c.id] = { ...c, children: [] };
    });

    flatComments.forEach((c) => {
      if (c.parentCommentId && map[c.parentCommentId]) {
        map[c.parentCommentId].children.push(map[c.id]);
      } else {
        roots.push(map[c.id]);
      }
    });

    return roots;
  };

  const loadComments = async (postId) => {
    try {
      const apiComments = await getComments(postId);
      if (apiComments) {
        const flatComments = apiComments.data || apiComments;
        setComments(buildCommentTree(flatComments));
      }
    } catch (err) {
      console.warn(
        "Failed to load comments from API, using local storage fallback",
        err,
      );
      const savedComments = JSON.parse(
        localStorage.getItem(`comments_${postId}`) || "[]",
      );
      setComments(savedComments);
    }
  };

  const loadPost = async () => {
    try {
      setLoading(true);
      let foundPost = null;

      // Check localStorage first
      let allPosts = JSON.parse(localStorage.getItem("userPosts") || "[]");
      foundPost = allPosts.find((p) => p.id === parseInt(id) || p.slug === id);

      if (!foundPost) {
        const savedContent = JSON.parse(
          localStorage.getItem("savedContent") || "[]",
        );
        foundPost = savedContent.find(
          (p) => p.id === parseInt(id) || p.slug === id,
        );
      }

      if (!foundPost) {
        try {
          const apiPost = await getPostById(id);
          if (apiPost) {
            foundPost = apiPost.data || apiPost.post || apiPost;
          }
        } catch (apiErr) {
          console.warn("Failed to fetch from API:", apiErr);
        }
      }

      if (foundPost) {
        setPost(foundPost);
        loadComments(foundPost.id);
        checkIfSaved(foundPost.id || foundPost.slug);
      }
    } catch (err) {
      console.error("Error loading post:", err);
    } finally {
      setLoading(false);
    }
  };

  const checkIfSaved = (postId) => {
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const isSaved = savedContent.some(
        (item) => item.id === postId || item.contentSlug === postId,
      );
      setBookmarked(isSaved);
    } catch (err) {
      console.error("Error checking saved status:", err);
    }
  };

  const handleAddComment = async () => {
    if (!comment.trim()) return;

    try {
      await createComment(post.id, {
        text: comment.trim(),
      });
      setComment("");
      loadComments(post.id);
    } catch (err) {
      console.error("Error posting comment:", err);
      // Fallback
      const newComment = {
        id: Date.now(),
        name: "You",
        avatar: CURRENT_USER.avatar,
        text: comment.trim(),
        time: "just now",
        likes: 0,
      };
      setComments([newComment, ...comments]);
      setComment("");
    }
  };

  const handleReplyToComment = async (parentCommentId, text) => {
    try {
      await createComment(post.id, {
        text: text,
        parentCommentId: parentCommentId,
      });
      loadComments(post.id);
    } catch (err) {
      console.error("Error replying to comment:", err);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await deleteComment(post.id, commentId);
      loadComments(post.id);
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const newBookmarked = !bookmarked;
      const contentSlug = post.slug || post.id;
      const type = post.type || "post";

      if (newBookmarked) {
        await saveContent(contentSlug, type);

        const exists = savedContent.some(
          (item) => item.id === post.id || item.contentSlug === contentSlug,
        );
        if (!exists) {
          const newSavedItem = {
            id: post.id,
            contentSlug: contentSlug,
            title: post.title,
            description: post.description || post.content?.substring(0, 150),
            image: null,
            type: type,
            likes: post.likes || 0,
            comments: comments.length || 0,
            author: {
              name: post.author?.name || "Anonymous",
              avatar: post.author?.avatar,
            },
            savedAt: new Date().toISOString(),
          };
          savedContent.push(newSavedItem);
          setNotificationMessage("✓ Added to Saved");
        }
      } else {
        await unsaveContent(contentSlug, type);
        const filtered = savedContent.filter(
          (item) => item.id !== post.id && item.contentSlug !== contentSlug,
        );
        savedContent.length = 0;
        savedContent.push(...filtered);
        setNotificationMessage("✓ Removed from Saved");
      }

      localStorage.setItem("savedContent", JSON.stringify(savedContent));
      setBookmarked(newBookmarked);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
      window.dispatchEvent(
        new StorageEvent("storage", { key: "savedContent" }),
      );
    } catch (err) {
      console.error("Error saving:", err);
      setNotificationMessage("✗ Error saving");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.description,
          url: window.location.href,
        });
      } else {
        alert("Share link: " + window.location.href);
      }
    } catch (err) {
      console.error("Share error:", err);
    }
  };

  if (loading) {
    return (
      <PageLayout>
        <div className="w-full min-h-screen bg-[#f5f7fb] flex items-center justify-center font-['Mada']">
          <div className="text-gray-400">Loading...</div>
        </div>
      </PageLayout>
    );
  }

  if (!post) {
    return (
      <PageLayout>
        <div className="w-full min-h-screen bg-[#f5f7fb] flex flex-col items-center justify-center font-['Mada']">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">
              Post Not Found
            </h1>
            <p className="text-gray-500 mb-6">
              This post doesn't exist or has been deleted.
            </p>
            <button
              onClick={() => navigate("/profile")}
              className="px-6 py-2.5 rounded-xl bg-[#191970] text-white font-semibold hover:bg-[#1e2d8a] transition-colors"
            >
              Back to Profile
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="w-full bg-[#f5f7fb] min-h-screen font-['Mada'] flex flex-col overflow-y-auto">
        <div className="max-w-4xl mx-auto w-full px-6 py-8">
          {showNotification && (
            <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
              <div
                className={`${notificationMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}
              >
                {notificationMessage}
              </div>
            </div>
          )}

          {/* Back Button */}
          <button
            onClick={() => navigate(-1)}
            className="mb-6 flex items-center gap-2 text-[#191970] hover:text-[#2563eb] transition-colors font-semibold"
          >
            ← Back
          </button>

          {/* Post Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            {/* Header */}
            <div className="px-8 py-6 border-b border-gray-100">
              <div className="flex items-center justify-between mb-4">
                <span className="text-[10px] font-bold tracking-widest text-blue-500 uppercase">
                  {post.isDraft ? "Draft Post" : "Post"}
                </span>
                <span className="text-xs text-gray-400">
                  {post.createdAt
                    ? new Date(post.createdAt).toLocaleDateString()
                    : new Date().toLocaleDateString()}
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">
                {post.title}
              </h1>
              <p className="text-gray-600 text-base leading-relaxed">
                {post.description || post.content?.substring(0, 200)}
              </p>

              {/* Author Info */}
              <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                <img
                  src={
                    post.author?.avatar ||
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
                  }
                  alt={post.author?.name || "Author"}
                  className="w-9 h-9 rounded-full object-cover"
                />
                <div>
                  <p className="text-sm font-bold text-gray-800">
                    {post.author?.name || "Anonymous"}
                  </p>
                  <p className="text-xs text-gray-400">
                    {post.community || post.industry || "General"}
                  </p>
                </div>
              </div>
            </div>

            {/* Content */}
            <div className="px-8 py-6 border-b border-gray-100">
              <div
                className="prose prose-sm max-w-none text-gray-700 leading-relaxed"
                dangerouslySetInnerHTML={{
                  __html: post.content || post.description,
                }}
              />

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-6 pt-6 border-t border-gray-100">
                  {post.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 bg-blue-50 text-blue-600 text-xs font-semibold rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Engagement */}
            <div className="px-8 py-4 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-6">
                <button
                  onClick={() => setLiked(!liked)}
                  className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                    liked
                      ? "text-[#2563eb]"
                      : "text-gray-400 hover:text-[#2563eb]"
                  }`}
                >
                  <HeartIcon className="w-4 h-4" filled={liked} />
                  {(post.likes || 0) + (liked ? 1 : 0)}
                </button>
                <button className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-[#2563eb] transition-colors">
                  <MessageIcon className="w-4 h-4" />
                  {comments.length}
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-[#2563eb] transition-colors"
                >
                  <ShareIcon className="w-4 h-4" />
                  Share
                </button>
              </div>
              <button
                onClick={handleBookmark}
                className={`p-2 rounded-lg transition-all flex items-center gap-1 ${
                  bookmarked
                    ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                    : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
                }`}
                title={bookmarked ? "Remove from saved" : "Save"}
              >
                <BookmarkIcon className="w-4 h-4" filled={bookmarked} />
                <span className="text-xs font-semibold">
                  {bookmarked ? "Saved" : "Save"}
                </span>
              </button>
            </div>

            {/* Comments Section */}
            <div className="px-8 py-6">
              <h3 className="text-base font-bold text-gray-800 mb-6">
                Comments ({comments.length})
              </h3>

              {/* Add Comment */}
              <div className="flex items-start gap-3 mb-8">
                <img
                  src={CURRENT_USER.avatar}
                  alt="You"
                  className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 flex gap-3 bg-gray-50 rounded-2xl px-5 py-3 border border-gray-200 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition">
                  <input
                    type="text"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddComment();
                      }
                    }}
                    placeholder="Add a comment..."
                    className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none font-['Mada']"
                  />
                  <button
                    onClick={handleAddComment}
                    disabled={!comment.trim()}
                    className={`flex-shrink-0 transition-colors ${
                      comment.trim()
                        ? "text-[#2563eb] hover:text-blue-700 cursor-pointer"
                        : "text-gray-300 cursor-not-allowed"
                    }`}
                  >
                    <SendIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Comments List */}
              <div className="space-y-2">
                {comments.length > 0 ? (
                  comments.map((c) => (
                    <CommentItem
                      key={c.id}
                      comment={c}
                      onReply={handleReplyToComment}
                      onDelete={handleDeleteComment}
                      postId={post.id}
                      currentUserId={CURRENT_USER.id}
                    />
                  ))
                ) : (
                  <p className="text-center text-gray-400 py-8">
                    No comments yet. Be the first to comment!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
