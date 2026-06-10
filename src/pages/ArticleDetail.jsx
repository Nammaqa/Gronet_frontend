import { useState } from "react";
import PageLayout from "../components/layout/PageLayout";
import ContentWrapper from "../components/layout/ContentWrapper";
import { ARTICLE } from "../data/keywords";
import {
  HeartIcon,
  MessageIcon,
  ShareIcon,
  BookmarkIcon,
} from "../components/Icons";
import CommentSection from "../components/feed/CommentSection";
import { likeContent, unlikeContent } from "../services/api";
import { useSave } from "../hooks/useSave";

// ── Hard-coded article ID (replace with route param / API call later) ──
// Once ArticleDetail fetches a real article from the backend, use that article's UUID.
// For now we use a placeholder so the comment section can demonstrate its connection.
const ARTICLE_CONTENT_TYPE = "article";
const ARTICLE_ID = null; // set to a real UUID string when available, e.g. "uuid-from-db"

// Current user from localStorage (same token the API interceptor uses)
function getCurrentUser() {
  try {
    const raw = localStorage.getItem("user");
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return { name: "You", displayName: "You", avatar: null, id: null };
}

export default function ArticleDetail() {
  const [showComments, setShowComments] = useState(false);
  const [liked, setLiked]               = useState(false);
  const [likeCount, setLikeCount]       = useState(ARTICLE.engagement.likes);
  const { saved: bookmarked, toggle: toggleBookmark } = useSave({
    contentSlug: ARTICLE_ID,
    contentType: ARTICLE_CONTENT_TYPE,
  });
  const [commentCount, setCommentCount] = useState(ARTICLE.engagement.comments);

  const currentUser = getCurrentUser();

  const handleToggleLike = async () => {
    try {
      if (liked) {
        if (ARTICLE_ID) await unlikeContent({ contentType: "article", contentId: ARTICLE_ID });
        setLiked(false);
        setLikeCount((n) => Math.max(0, n - 1));
      } else {
        if (ARTICLE_ID) await likeContent({ contentType: "article", contentId: ARTICLE_ID });
        setLiked(true);
        setLikeCount((n) => n + 1);
      }
    } catch {
      // silent fail — count already updated optimistically
    }
  };

  return (
    <PageLayout>
      <div className="w-full bg-[#f5f7fb] min-h-screen font-['Mada']">
        {/* Hero Banner */}
        <div
          className="relative w-full h-72 overflow-hidden"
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

        {/* Article Card */}
        <ContentWrapper>
          <div className="-mt-12 relative z-10 pb-16">
            <div className="w-full bg-white shadow-lg border border-gray-100 flex flex-col rounded-2xl overflow-hidden">

              {/* Header */}
              <div className="px-10 pt-10 pb-6 border-b border-gray-50">
                <h1
                  className="text-[26px] font-bold leading-snug mb-6"
                  style={{
                    color: "#000000",
                    fontWeight: 500,
                    fontFamily: "Mada, sans-serif",
                    margin: 0,
                  }}
                >
                  {ARTICLE.title}
                </h1>
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={ARTICLE.author.avatar}
                      alt={ARTICLE.author.name}
                      className="w-11 h-11 rounded-full object-cover border-2 border-gray-100 shadow-sm"
                    />
                    <div>
                      <p className="text-sm font-bold text-gray-800">
                        {ARTICLE.author.name}
                      </p>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {ARTICLE.author.meta}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    {ARTICLE.tags.map((tag) => (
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
              <div className="px-10 py-8 flex flex-col gap-6">
                <blockquote className="bg-gray-50 border-l-4 border-[#2563eb] rounded-r-xl px-6 py-5">
                  <p className="text-[15px] text-gray-600 italic leading-relaxed">
                    "{ARTICLE.quote}"
                  </p>
                </blockquote>
                {ARTICLE.paragraphs.map((p, i) => (
                  <p key={i} className="text-[15px] text-gray-600 leading-8">
                    {p}
                  </p>
                ))}
              </div>

              {/* Engagement */}
              <div className="px-10 py-5 border-t border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <button
                    onClick={handleToggleLike}
                    className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                      liked
                        ? "text-[#2563eb]"
                        : "text-gray-400 hover:text-[#2563eb]"
                    }`}
                  >
                    <HeartIcon className="w-4 h-4" filled={liked} />
                    {likeCount}
                  </button>

                  {/* Comment toggle button */}
                  <button
                    onClick={() => setShowComments((v) => !v)}
                    className={`flex items-center gap-2 text-sm font-semibold transition-colors ${
                      showComments
                        ? "text-[#2563eb]"
                        : "text-gray-400 hover:text-[#2563eb]"
                    }`}
                  >
                    <MessageIcon className="w-4 h-4" />
                    {commentCount} {showComments ? "▴" : "▾"}
                  </button>

                  <button className="flex items-center gap-2 text-sm font-semibold text-gray-400 hover:text-[#2563eb] transition-colors">
                    <ShareIcon className="w-4 h-4" />
                    {ARTICLE.engagement.shares}
                  </button>
                </div>
                <div className="flex items-center gap-4">
                  <button
                    onClick={toggleBookmark}
                    className={`transition-colors ${
                      bookmarked
                        ? "text-[#2563eb]"
                        : "text-gray-400 hover:text-[#2563eb]"
                    }`}
                  >
                    <BookmarkIcon className="w-4 h-4" filled={bookmarked} />
                  </button>
                  <button className="text-gray-400 hover:text-[#2563eb] transition-colors">
                    <ShareIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Discussion / Comment Section */}
              <div className="px-10 py-8 border-t border-gray-100">
                <h3 className="text-base font-bold text-gray-800 mb-6">
                  Discussion
                </h3>

                {ARTICLE_ID ? (
                  // ── Real API-backed comment section ──
                  <CommentSection
                    contentId={ARTICLE_ID}
                    contentType={ARTICLE_CONTENT_TYPE}
                    currentUser={currentUser}
                    isOpen={showComments}
                  />
                ) : (
                  // ── Graceful placeholder when no article ID is wired up yet ──
                  <div className="text-sm text-gray-400 bg-gray-50 rounded-xl px-5 py-4 border border-gray-100">
                    💬 Comment section is ready — wire up a real article UUID to
                    enable live comments from the backend.
                  </div>
                )}
              </div>
            </div>
          </div>
        </ContentWrapper>
      </div>
    </PageLayout>
  );
}
