import { useState, useEffect } from "react";
import {
  EyeIcon,
  MessageIcon,
  ThumbUpIcon,
  UploadIcon,
  MoreIcon,
  BookmarkIcon,
} from "../Icons";
import CommentSection from "./CommentSection";
import {
  likeContent,
  unlikeContent,
  getLikeCount,
  checkUserLiked,
  getCommentCount,
} from "../../services/api";
import { useSave } from "../../hooks/useSave";

export default function PostCard({ post, currentUser }) {
  const {
    id,
    slug,
    isFeatured,
    author,
    title,
    content,
    timestamp,
    tag,
    engagement,
    hashtags,
  } = post;

  const hasRealId = Boolean(id);

  // ── Save state ───────────────────────────────────────
  const { saved, loading: saveLoading, toggle: toggleSave } = useSave({
    contentSlug: slug || id,
    contentType: "post",
  });

  // ── Like state ──────────────────────────────────────
  const [liked, setLiked]     = useState(false);
  const [likeCount, setLikeCount] = useState(engagement?.likes ?? 0);
  const [likeLoading, setLikeLoading] = useState(false);

  // ── Comment state ───────────────────────────────────
  const [showComments, setShowComments] = useState(false);
  const [commentCount, setCommentCount] = useState(0);

  // ── Bootstrap like/comment counts from API ──────────
  useEffect(() => {
    if (!hasRealId) return;

    // Parallel: check if liked + get like count + get comment count
    Promise.allSettled([
      checkUserLiked("post", id),
      getLikeCount("post", id),
      getCommentCount("post", id),
    ]).then(([likedRes, countRes, commentRes]) => {
      if (likedRes.status === "fulfilled")
        setLiked(likedRes.value?.data?.liked ?? false);
      if (countRes.status === "fulfilled")
        setLikeCount(countRes.value?.data?.count ?? 0);
      if (commentRes.status === "fulfilled")
        setCommentCount(commentRes.value?.data?.count ?? 0);
    });
  }, [id, hasRealId]);

  const handleToggleLike = async () => {
    if (!hasRealId || likeLoading) return;
    setLikeLoading(true);
    try {
      if (liked) {
        await unlikeContent({ contentType: "post", contentId: id });
        setLiked(false);
        setLikeCount((n) => Math.max(0, n - 1));
      } else {
        await likeContent({ contentType: "post", contentId: id });
        setLiked(true);
        setLikeCount((n) => n + 1);
      }
    } catch {
      // silently ignore — UI is already updated optimistically above
    } finally {
      setLikeLoading(false);
    }
  };

  const handleToggleComments = () => {
    setShowComments((v) => !v);
  };

  // ── FEATURED variant ────────────────────────────────
  if (isFeatured) {
    return (
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 text-left font-['Mada']">
        <div className="relative h-48 bg-gray-900 flex items-center justify-center overflow-hidden">
          <span className="text-gray-700 font-bold text-xl tracking-[0.2em]">
            COVER
          </span>
          <div className="absolute top-4 right-4">
            <span className="bg-[#191970] text-white text-[10px] font-bold px-3 py-1 rounded-full tracking-wider">
              FEATURED
            </span>
          </div>
          <div className="absolute bottom-4 left-6 right-6">
            <h2 className="text-2xl font-bold text-white leading-tight">
              {title}
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-100">
              <img
                src={author.avatar}
                alt={author.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <h4 className="font-bold text-gray-900 leading-tight">
                {author.name}{" "}
                <span className="text-gray-400 font-medium">
                  from {author.org}
                </span>
              </h4>
              <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">
                {timestamp}
              </p>
            </div>
          </div>

          <p className="text-gray-500 text-[14px] leading-relaxed mb-4">
            {content}
          </p>

          <div className="flex flex-wrap gap-2 mb-6">
            {hashtags?.map((t) => (
              <span
                key={t}
                className="px-3 py-1 bg-gray-100 text-gray-500 text-[11px] font-bold rounded-full"
              >
                {t}
              </span>
            ))}
          </div>

          <div className="flex items-center gap-6 pt-5 border-t border-gray-50">
            <span className="flex items-center gap-1.5 text-[13px] font-bold text-gray-400">
              <EyeIcon className="w-4 h-4" />
              {engagement.views} views
            </span>
            <button
              onClick={handleToggleComments}
              className="flex items-center gap-1.5 text-[13px] font-bold text-gray-400 hover:text-[#191970] transition-colors"
            >
              <MessageIcon className="w-4 h-4" />
              {commentCount} comments
            </button>
          </div>

          {/* Comment section */}
          {hasRealId && (
            <div className="mt-4">
              <CommentSection
                contentId={id}
                contentType="post"
                currentUser={currentUser}
                isOpen={showComments}
                onCommentPosted={(delta) => setCommentCount((n) => Math.max(0, n + delta))}
              />
            </div>
          )}
        </div>
      </div>
    );
  }

  // ── STANDARD variant ────────────────────────────────
  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 text-left font-['Mada']">
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-100 flex-shrink-0">
            {author.avatar ? (
              <img
                src={author.avatar}
                alt={author.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#191970] to-[#2563eb] flex items-center justify-center text-white font-bold text-sm">
                {author.name?.slice(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-bold text-gray-900 leading-none">
                {author.name}
              </h4>
              {tag && (
                <span className="bg-blue-50 text-[#191970] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">
                  {tag}
                </span>
              )}
            </div>
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">
              {timestamp}
            </span>
          </div>
        </div>
        <button className="text-gray-400 hover:text-gray-600 p-1">
          <MoreIcon className="w-5 h-5" />
        </button>
      </div>

      {/* Body */}
      <h3 className="text-xl font-bold text-gray-900 mb-3 leading-tight">
        {title}
      </h3>
      <p className="text-gray-500 text-[14px] leading-relaxed mb-6">
        {content}
      </p>

      {/* Engagement bar */}
      <div className="flex items-center gap-8 pt-6 border-t border-gray-50">
        {/* Like */}
        <button
          onClick={handleToggleLike}
          disabled={!hasRealId || likeLoading}
          className={`flex items-center gap-2 text-[14px] font-bold transition-colors ${
            liked
              ? "text-[#191970]"
              : "text-gray-400 hover:text-[#191970]"
          } disabled:opacity-50`}
        >
          <ThumbUpIcon
            className="w-4 h-4"
            style={liked ? { filter: "brightness(0.5) sepia(1) hue-rotate(200deg)" } : {}}
          />
          {likeCount}
        </button>

        {/* Comment toggle */}
        <button
          onClick={handleToggleComments}
          className={`flex items-center gap-2 text-[14px] font-bold transition-colors ${
            showComments
              ? "text-[#191970]"
              : "text-gray-400 hover:text-[#191970]"
          }`}
        >
          <MessageIcon className="w-4 h-4" />
          {commentCount}
          {showComments ? " ▴" : " ▾"}
        </button>

        {/* Share + Bookmark */}
        <div className="flex items-center gap-3 ml-auto">
          <button className="flex items-center gap-2 text-[14px] font-bold text-gray-400 hover:text-[#191970] transition-colors">
            <UploadIcon className="w-4 h-4" />
            Share
          </button>
          <button
            onClick={toggleSave}
            disabled={saveLoading}
            title={saved ? "Remove bookmark" : "Save post"}
            className={`transition-all duration-200 p-1 rounded-lg ${
              saved
                ? "text-[#191970]"
                : "text-gray-400 hover:text-[#191970]"
            } disabled:opacity-50`}
          >
            <BookmarkIcon
              className="w-4 h-4"
              style={saved ? { fill: "#191970", stroke: "#191970" } : {}}
            />
          </button>
        </div>
      </div>

      {/* Comment section — only renders when post has a real UUID */}
      {hasRealId ? (
        <div className="mt-4">
          <CommentSection
            contentId={id}
            contentType="post"
            currentUser={currentUser}
            isOpen={showComments}
            onCommentPosted={(delta) => setCommentCount((n) => Math.max(0, n + delta))}
          />
        </div>
      ) : (
        showComments && (
          <div className="mt-4 border-t border-gray-100 pt-4 text-center text-sm text-gray-400">
            Connect to the backend to view & post comments.
          </div>
        )
      )}
    </div>
  );
}
