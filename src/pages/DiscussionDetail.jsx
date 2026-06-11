import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FEED_POSTS, DISCUSSIONS_LIST, CURRENT_USER } from "../data/keywords";
import PageLayout from "../components/layout/PageLayout";
import {
  HeartIcon,
  MessageIcon,
  ShareIcon,
  BookmarkIcon,
  SendIcon,
  ArrowLeftIcon,
  CheckIcon,
} from "../components/Icons";
import {
  saveContent,
  unsaveContent,
  createDiscussionReply,
  createChildDiscussionReply,
  getDiscussionRepliesTree,
  likeDiscussionReply,
  unlikeDiscussionReply,
  deleteDiscussionReply,
} from "../services/api";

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

function CommentItem({ comment, onReply, onDelete, discussionId, currentUserId }) {
  const [liked, setLiked] = useState(comment.isLiked || false);
  const [likesCount, setLikesCount] = useState(comment.likes || 0);
  const [showReplyInput, setShowReplyInput] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLike = async () => {
    try {
      if (liked) {
        await unlikeDiscussionReply(comment.id);
        setLikesCount(prev => prev - 1);
      } else {
        await likeDiscussionReply(comment.id);
        setLikesCount(prev => prev + 1);
      }
      setLiked(!liked);
    } catch (err) {
      console.error("Error liking reply:", err);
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
    <div className={`flex gap-3 ${comment.parentReplyId ? "ml-8 mt-4" : "mt-6"}`}>
      <img
        src={comment.author?.avatar || "https://via.placeholder.com/40"}
        alt={comment.author?.name}
        className={`rounded-full object-cover flex-shrink-0 ${comment.parentReplyId ? "w-7 h-7" : "w-9 h-9"}`}
      />
      <div className="flex-1">
        <div className="bg-gray-50 rounded-2xl px-4 py-3 border border-gray-100">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-bold text-gray-800">
              {comment.author?.name || "Anonymous"}
            </span>
            <span className="text-xs text-gray-400">{getRelativeTime(comment.createdAt)}</span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {comment.content}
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
          {comment.author?.id === currentUserId && (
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
            discussionId={discussionId}
            currentUserId={currentUserId}
          />
        ))}
      </div>
    </div>
  );
}

export default function DiscussionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  // Handle both numeric and slug IDs
  const parsedId = parseInt(id);
  let post = FEED_POSTS.find((p) => p.id === parsedId || p.slug === id);
  let isFromDiscussionsList = false;
  if (!post) {
    post = DISCUSSIONS_LIST.find((p) => p.id === parsedId || p.slug === id);
    isFromDiscussionsList = !!post;
  }
  
  if (!post) {
    const userDiscussions = JSON.parse(localStorage.getItem("userDiscussions") || "[]");
    const userPosts = JSON.parse(localStorage.getItem("userPosts") || "[]");
    post = userDiscussions.find(d => d.id === parsedId || d.slug === id) || 
           userPosts.find(p => p.id === parsedId || p.slug === id);
  }

  const [comment, setComment] = useState("");
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [likeCount, setLikeCount] = useState(post?.engagement?.likes || 0);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [bookmarkButtonScale, setBookmarkButtonScale] = useState(1);
  const [saveLoading, setSaveLoading] = useState(false);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (post) {
      checkIfSaved();
      loadReplies();
    }
  }, [id, post]);

  const loadReplies = async () => {
    try {
      const identifier = post?.slug || id;
      const tree = await getDiscussionRepliesTree(identifier);
      setComments(tree || []);
    } catch (err) {
      console.warn("Failed to load replies from API, using defaults:", err);
    }
  };

  const checkIfSaved = async () => {
    try {
      const savedItems = JSON.parse(localStorage.getItem("savedContent") || "[]");
      const isSaved = savedItems.some((item) => item.id === (post?.id || parsedId) || item.contentSlug === (post?.slug || id));
      setBookmarked(isSaved);
    } catch (err) {
      console.warn("Error checking saved status:", err);
      setBookmarked(false);
    }
  };

  if (!post) {
    return (
      <PageLayout>
        <div className="w-full bg-[#f5f7fb] min-h-screen font-['Mada'] flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Discussion Not Found
            </h1>
            <button
              onClick={() => navigate("/home")}
              className="px-6 py-2 bg-black text-white rounded-lg hover:opacity-90 transition-opacity"
            >
              Go Back to Home
            </button>
          </div>
        </div>
      </PageLayout>
    );
  }

  const {
    author,
    title,
    content,
    timestamp,
    tag,
    engagement,
    hashtags,
    image,
    description,
    slug,
  } = post;

  const handleSubmitComment = async () => {
    if (!comment.trim()) return;

    setLoading(true);
    setError("");

    try {
      const identifier = slug || id;
      await createDiscussionReply(identifier, {
        content: comment.trim(),
      });
      setComment("");
      loadReplies();
    } catch (err) {
      setError(err.message || "Failed to post comment");
      console.error("Comment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleReplyToComment = async (parentReplyId, text) => {
    try {
      const identifier = slug || id;
      await createChildDiscussionReply(identifier, parentReplyId, {
        content: text,
      });
      loadReplies();
    } catch (err) {
      console.error("Reply error:", err);
      throw err;
    }
  };

  const handleDeleteComment = async (replyId) => {
    if (!window.confirm("Are you sure you want to delete this reply?")) return;
    try {
      await deleteDiscussionReply(replyId);
      loadReplies();
    } catch (err) {
      console.error("Delete error:", err);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: title,
          text: description || content?.substring(0, 100),
          url: window.location.href,
        });
      } else {
        alert("Share link: " + window.location.href);
      }
    } catch (err) {
      console.error("Share error:", err);
    }
  };

  const handleLikeDiscussion = async () => {
    try {
      const newLiked = !liked;
      setLiked(newLiked);
      setLikeCount(newLiked ? likeCount + 1 : likeCount - 1);
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleBookmarkDiscussion = async () => {
    try {
      setBookmarkButtonScale(0.8);
      setTimeout(() => setBookmarkButtonScale(1), 200);

      setSaveLoading(true);
      const newBookmarked = !bookmarked;
      const type = post.type || (isFromDiscussionsList ? "discussion" : "post");
      const contentSlug = slug || post.contentSlug || id;

      if (newBookmarked) {
        try {
          await saveContent(contentSlug, type);
          setSaveMessage("✓ Added to Saved");
        } catch (apiErr) {
          console.warn("API save failed, using localStorage", apiErr);
          setSaveMessage("✓ Added to Saved (local)");
        }

        const savedContent = JSON.parse(localStorage.getItem("savedContent") || "[]");
        const exists = savedContent.some((item) => item.id === post.id || item.contentSlug === contentSlug);

        if (!exists) {
          const newSavedItem = {
            id: post.id,
            contentSlug: contentSlug,
            title: title,
            description: description || content?.substring(0, 150),
            image: null,
            type: type,
            likes: engagement?.likes || 0,
            comments: comments?.length || 0,
            author: {
              name: author.name,
              avatar: author.avatar,
            },
            savedAt: new Date().toISOString(),
          };

          savedContent.push(newSavedItem);
          localStorage.setItem("savedContent", JSON.stringify(savedContent));
        }
      } else {
        try {
          await unsaveContent(contentSlug, type);
          setSaveMessage("✓ Removed from Saved");
        } catch (apiErr) {
          console.warn("API unsave failed, using localStorage", apiErr);
          setSaveMessage("✓ Removed from Saved (local)");
        }

        const savedContent = JSON.parse(localStorage.getItem("savedContent") || "[]");
        const filtered = savedContent.filter((item) => item.id !== post.id && item.contentSlug !== contentSlug);
        localStorage.setItem("savedContent", JSON.stringify(filtered));
      }

      setBookmarked(newBookmarked);

      setShowSaveNotification(true);
      setTimeout(() => setShowSaveNotification(false), 2000);

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "savedContent",
        }),
      );
    } catch (err) {
      console.error("Bookmark error:", err);
      setSaveMessage("✗ Error saving");
      setShowSaveNotification(true);
      setTimeout(() => setShowSaveNotification(false), 3000);
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="w-full bg-[#f5f7fb] min-h-screen font-['Mada'] flex flex-col">
        <div className="sticky top-0 z-30 bg-[#f5f7fb]/95 backdrop-blur-sm border-b border-gray-200">
          <div className="px-6 py-4">
            <button
              onClick={() => navigate(-1)}
              className="flex items-center gap-2 text-black hover:opacity-75 transition-opacity font-bold text-sm"
            >
              <ArrowLeftIcon className="w-5 h-5" />
              Back
            </button>
          </div>
        </div>

        {showSaveNotification && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
            <div
              className={`${saveMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}
            >
              <CheckIcon className="w-5 h-5" />
              {saveMessage}
            </div>
          </div>
        )}

        <div
          className="flex-1 flex flex-col justify-start overflow-y-auto relative"
          style={{
            minHeight: 0,
            scrollBehavior: "smooth",
          }}
        >
          <div
            className="relative w-full h-72 overflow-hidden flex-shrink-0"
            style={{
              background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 45%, #064e3b 100%)",
            }}
          >
            <div className="absolute inset-0 flex items-center justify-center gap-3">
              <span className="bg-white/15 backdrop-blur-sm text-white text-xs font-black tracking-widest px-5 py-2 rounded-full border border-white/25 uppercase">
                {tag || "Discussion"}
              </span>
            </div>
          </div>

          <div className="flex justify-center pb-16" style={{ marginTop: "-80px" }}>
            <div
              className="bg-white shadow-lg border border-gray-100 flex flex-col relative z-20 rounded-lg p-12"
              style={{
                maxWidth: "848px",
                width: "100%",
              }}
            >
              <div className="pb-6 border-b border-gray-50">
                <h1 className="text-2xl font-bold text-gray-900 mb-4">{title}</h1>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={author.avatar}
                      alt={author.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-gray-100 shadow-sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {author.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {author.role || author.org || ""} • {timestamp}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {hashtags?.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-semibold text-black bg-blue-50 px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="py-6 flex flex-col gap-6">
                {image && (
                  <div className="w-full h-96 rounded-2xl overflow-hidden">
                    <img
                      src={image}
                      alt={title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                {content ? (
                  <div className="text-base text-gray-600 leading-8 whitespace-pre-wrap">
                    {content}
                  </div>
                ) : (
                  <p className="text-base text-gray-600 leading-8">
                    {description}
                  </p>
                )}
              </div>

              <div className="py-6 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button
                    onClick={handleLikeDiscussion}
                    className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                      liked ? "text-black" : "text-gray-400 hover:text-gray-600"
                    }`}
                  >
                    <HeartIcon className="w-4 h-4" filled={liked} />
                    {likeCount}
                  </button>
                  <button className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-gray-600 transition-colors">
                    <MessageIcon className="w-4 h-4" />
                    {comments.length}
                  </button>
                  <button
                    onClick={handleShare}
                    className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ShareIcon className="w-4 h-4" />
                    {engagement.shares || 0}
                  </button>
                </div>
                <button
                  onClick={handleBookmarkDiscussion}
                  disabled={saveLoading}
                  className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-2 ${bookmarked ? "bg-blue-100 text-blue-600 hover:bg-blue-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"} ${saveLoading ? "opacity-50 cursor-not-allowed" : ""}`}
                  title={bookmarked ? "Remove from saved" : "Save"}
                  style={{ transform: `scale(${bookmarkButtonScale})` }}
                >
                  <BookmarkIcon className="w-5 h-5" filled={bookmarked} />
                  <span className="text-xs font-semibold">{bookmarked ? "Saved" : "Save"}</span>
                </button>
              </div>

              <div className="py-6 border-t border-gray-100">
                <h3 className="text-base font-bold text-gray-800 mb-6">
                  Comments ({comments.length})
                </h3>
                <div className="flex items-center gap-3 mb-8">
                  <img
                    src={CURRENT_USER.avatar}
                    alt={CURRENT_USER.name}
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-gray-100"
                  />
                  <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-2xl px-5 py-3 border border-gray-200 focus-within:border-black focus-within:ring-2 focus-within:ring-black/10 transition">
                    <input
                      type="text"
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          handleSubmitComment();
                        }
                      }}
                      placeholder="Add to the discussion..."
                      className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 focus:outline-none font-['Mada']"
                      disabled={loading}
                    />
                    <button
                      onClick={handleSubmitComment}
                      disabled={loading || !comment.trim()}
                      className={`flex-shrink-0 transition-colors ${
                        loading || !comment.trim()
                          ? "text-gray-300 cursor-not-allowed"
                          : "text-black hover:text-gray-700 cursor-pointer"
                      }`}
                    >
                      <SendIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 w-full">
                    {error}
                  </div>
                )}
                <div className="flex flex-col">
                  {comments.length > 0 ? (
                    comments.map((c) => (
                      <CommentItem
                        key={c.id}
                        comment={c}
                        onReply={handleReplyToComment}
                        onDelete={handleDeleteComment}
                        discussionId={slug || id}
                        currentUserId={CURRENT_USER.id}
                      />
                    ))
                  ) : (
                    <p className="text-center text-gray-400 py-8">No comments yet. Be the first to reply!</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
