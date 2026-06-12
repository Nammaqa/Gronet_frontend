import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import ContentWrapper from "../components/layout/ContentWrapper";
import { ARTICLE, ARTICLE_COMMENTS } from "../data/keywords";
import {
  HeartIcon,
  MessageIcon,
  ShareIcon,
  BookmarkIcon,
  SendIcon,
} from "../components/Icons";
import { createComment, likeComment } from "../services/api";

const getRelativeTime = (date) => {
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

function CommentItem({ comment, nested = false, onLike, isLiked }) {
  const [liked, setLiked] = useState(isLiked || false);
  const [displayTime, setDisplayTime] = useState(getRelativeTime(comment.time));

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setDisplayTime(getRelativeTime(comment.time));
    }, 60000);
    return () => clearInterval(interval);
  }, [comment.time]);

  return (
    <div className={`flex gap-3 ${nested ? "ml-10 mt-3" : ""}`}>
      <img
        src={comment.avatar}
        alt={comment.name}
        className={`rounded-full object-cover flex-shrink-0 ${nested ? "w-7 h-7" : "w-9 h-9"}`}
      />
      <div className="flex-1">
        <div className="bg-gray-50 rounded-2xl px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-bold text-gray-800">
              {comment.name}
            </span>
            <span className="text-xs text-gray-400">{displayTime}</span>
          </div>
          <p className="text-sm text-gray-600 leading-relaxed">
            {comment.text}
          </p>
        </div>
        <div className="flex items-center gap-4 mt-1.5 px-2">
          <button
            onClick={() => {
              setLiked(!liked);
              if (onLike) onLike();
            }}
            className={`flex items-center gap-1 text-xs font-semibold transition-colors ${
              liked ? "text-[#2563eb]" : "text-gray-400 hover:text-[#2563eb]"
            }`}
          >
            <HeartIcon className="w-3.5 h-3.5" filled={liked} />
            {comment.likes + (liked ? 1 : 0)}
          </button>
          <button className="text-xs font-semibold text-gray-400 hover:text-[#2563eb] transition-colors">
            Reply
          </button>
        </div>
        {comment.replies?.map((r) => (
          <CommentItem key={r.id} comment={r} nested />
        ))}
      </div>
    </div>
  );
}

export default function ArticleDetail() {
  const location = useLocation();
  const isDiscussion = location.state?.type === "discussion";
  const discussionData = location.state;
  const articleData = isDiscussion ? discussionData : ARTICLE;

  const [comment, setComment] = useState("");
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [comments, setComments] = useState(ARTICLE_COMMENTS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [likedComments, setLikedComments] = useState({});

  const postId = "1";

  const handleSubmitComment = async () => {
    if (!comment.trim()) {
      setError("Comment cannot be empty");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // Try to post to backend, but if it fails, add locally
      const newComment = {
        id: Date.now(),
        name: "You",
        avatar:
          "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop",
        text: comment.trim(),
        time: new Date().toISOString(),
        likes: 0,
        replies: [],
      };

      try {
        const response = await createComment(postId, {
          text: comment.trim(),
        });
        newComment.id = response.id || newComment.id;
      } catch (apiErr) {
        console.warn("Backend comment failed, storing locally:", apiErr);
      }

      setComments([newComment, ...comments]);
      setComment("");
    } catch (err) {
      setError(err.message || "Failed to post comment");
      console.error("Comment error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleLikeComment = async (commentId) => {
    try {
      try {
        await likeComment(postId, commentId);
      } catch (apiErr) {
        console.warn("Backend like failed, updating locally:", apiErr);
      }

      setLikedComments((prev) => ({
        ...prev,
        [commentId]: !prev[commentId],
      }));
      setComments(
        comments.map((c) =>
          c.id === commentId
            ? { ...c, likes: c.likes + (likedComments[commentId] ? -1 : 1) }
            : c,
        ),
      );
    } catch (err) {
      console.error("Like error:", err);
    }
  };

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: ARTICLE.title,
          text: ARTICLE.quote,
          url: window.location.href,
        });
      } else {
        alert("Share link: " + window.location.href);
      }
    } catch (err) {
      console.error("Share error:", err);
    }
  };

  const handleLikeArticle = async () => {
    setLiked(!liked);
    console.log("Article liked:", !liked);
  };

  const handleBookmark = async () => {
    setBookmarked(!bookmarked);
    console.log("Article bookmarked:", !bookmarked);
  };

  return (
    <PageLayout>
      <div className="w-full bg-[#f5f7fb] min-h-screen font-['Mada'] flex flex-col">
        {/* Scrollable Content Area */}
        <div
          className="flex-1 flex flex-col justify-start overflow-y-auto relative"
          style={{
            minHeight: 0,
            scrollBehavior: "smooth",
            scrollbarWidth: "auto",
            scrollbarColor: "#9ca3af #f3f4f6",
          }}
        >
          {/* Hero Banner */}
          <div
            className="relative w-full h-72 overflow-hidden flex-shrink-0"
            style={{
              background:
                "linear-gradient(135deg, #0f172a 0%, #1e3a5f 45%, #064e3b 100%)",
            }}
          >
            <svg
              className="absolute inset-0 w-full h-full opacity-10"
              xmlns="http://www.w3.org/2000/svg"
            >
              <defs>
                <pattern
                  id="hero-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="white"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#hero-grid)" />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center gap-20 select-none pointer-events-none overflow-hidden opacity-[0.04]">
              <span className="text-white font-black tracking-widest whitespace-nowrap text-[90px]">
                COLLABORATION
              </span>
              <span className="text-white font-black tracking-widest whitespace-nowrap text-[90px]">
                DEEP WORK
              </span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center gap-3">
              {ARTICLE.categories.map((cat) => (
                <span
                  key={cat}
                  className="bg-white/15 backdrop-blur-sm text-white text-xs font-black tracking-widest px-5 py-2 rounded-full border border-white/25 uppercase"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* Article Card - Overlapping Above */}
          <div
            className="flex justify-center px-6 pb-16"
            style={{ marginTop: "-80px" }}
          >
            <div
              className="bg-white shadow-lg border border-gray-100 flex flex-col rounded-2xl overflow-hidden relative z-20"
              style={{
                width: "752px",
                minHeight: "168px",
                display: "flex",
                flexDirection: "column",
                gap: "24px",
              }}
            >
              {/* Header */}
              <div className="px-10 pt-10 pb-0 border-b border-gray-50">
                <h1
                  className="text-[26px] font-bold leading-snug mb-6"
                  style={{
                    color: "#000000",
                    fontWeight: 500,
                    fontFamily: "Mada, sans-serif",
                    margin: 0,
                  }}
                >
                  {articleData.title}
                </h1>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={articleData.author.avatar}
                      alt={articleData.author.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-gray-100 shadow-sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {articleData.author.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {articleData.author.meta}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {ARTICLE.tags?.map((tag) => (
                      <span
                        key={tag}
                        className="text-xs font-semibold text-[#2563eb] bg-blue-50 px-3 py-1 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Body */}
              <div className="px-10 py-0 flex flex-col gap-6">
                {!isDiscussion && (
                  <blockquote className="bg-gray-50 border-l-4 border-[#2563eb] rounded-r-xl px-6 py-5">
                    <p className="text-[15px] text-gray-600 italic leading-relaxed">
                      "{ARTICLE.quote}"
                    </p>
                  </blockquote>
                )}
                {articleData.paragraphs?.map((p, i) => (
                  <p key={i} className="text-[15px] text-gray-600 leading-8">
                    {p}
                  </p>
                ))}
              </div>

              {/* Engagement */}
              <div className="px-10 py-0 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button
                    onClick={handleLikeArticle}
                    className={`flex items-center gap-2 text-sm font-semibold transition-colors ${liked ? "text-[#2563eb]" : "text-gray-400 hover:text-[#2563eb]"}`}
                  >
                    <HeartIcon className="w-4 h-4" filled={liked} />
                    {(articleData.engagement?.likes ||
                      ARTICLE.engagement.likes) + (liked ? 1 : 0)}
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
                    {articleData.engagement?.shares ||
                      ARTICLE.engagement.shares}
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={handleBookmark}
                    className={`transition-colors ${bookmarked ? "text-[#2563eb]" : "text-gray-400 hover:text-[#2563eb]"}`}
                  >
                    <BookmarkIcon className="w-4 h-4" filled={bookmarked} />
                  </button>
                  <button
                    onClick={handleShare}
                    className="text-gray-400 hover:text-[#2563eb] transition-colors"
                  >
                    <ShareIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Discussion */}
              <div className="px-10 py-0 border-t border-gray-100">
                <h3 className="text-base font-bold text-gray-800 mb-6">
                  {isDiscussion ? "Discussion" : "Discussion"}
                </h3>
                <div className="flex items-center gap-3 mb-8">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=200&auto=format&fit=crop"
                    alt="You"
                    className="w-10 h-10 rounded-full object-cover flex-shrink-0 border-2 border-gray-100"
                  />
                  <div className="flex-1 flex items-center gap-3 bg-gray-50 rounded-2xl px-5 py-3 border border-gray-200 focus-within:border-[#2563eb] focus-within:ring-2 focus-within:ring-[#2563eb]/10 transition">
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
                          : "text-[#2563eb] hover:text-blue-700 cursor-pointer"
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
                <div className="flex flex-col gap-6">
                  {comments.map((c) => (
                    <CommentItem
                      key={c.id}
                      comment={c}
                      isLiked={likedComments[c.id]}
                      onLike={() => handleLikeComment(c.id)}
                    />
                  ))}
                </div>
                <div className="mt-8 flex justify-center">
                  <button className="px-8 py-3 rounded-xl border border-gray-200 text-sm font-semibold text-gray-500 hover:bg-gray-50 hover:border-gray-300 transition-all">
                    View 10 more comments
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
