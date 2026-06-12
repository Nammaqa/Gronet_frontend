import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    likeContent,
    unlikeContent,
    getGroupById,
    getPosts,
    joinGroup,
    leaveGroup,
} from "../services/api";
import { useSave } from "../hooks/useSaveContent.js";
import CommentSection from "../components/feed/CommentSection";
import BottomNav from "../components/layout/BottomNav.jsx";

// ── Helpers ───────────────────────────────────────────
function getTimeAgo(date) {
    if (!date) return "";
    const now = new Date();
    const past = new Date(date);
    const diff = Math.floor((now - past) / 1000);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
    return past.toLocaleDateString();
}

function Avatar({ src, name, size = 40, className = "" }) {
    const initials = (name || "?").slice(0, 2).toUpperCase();
    return src ? (
        <img
            src={src}
            alt={name}
            style={{ width: size, height: size }}
            className={`rounded-lg object-cover flex-shrink-0 ${className}`}
        />
    ) : (
        <div
            style={{ width: size, height: size }}
            className={`rounded-lg bg-gradient-to-br from-[#191970] to-[#2563eb] flex items-center justify-center text-white font-bold text-xs flex-shrink-0 ${className}`}
        >
            {initials}
        </div>
    );
}

// ── Post Card (single group post) ───────────────────
function GroupPostCard({ post, currentUser }) {
    const [liked, setLiked] = useState(false);
    const [likeCount, setLikeCount] = useState(post.likesCount ?? 0);
    const [showComments, setShowComments] = useState(false);
    const [commentCount, setCommentCount] = useState(post.commentsCount ?? 0);
    const { saved, loading: saveLoading, toggle: toggleSave } = useSave({
        contentSlug: post.slug,
        contentType: "post",
    });

    const handleLike = async () => {
        try {
            if (liked) {
                await unlikeContent({ contentType: "post", contentId: post.id });
                setLiked(false);
                setLikeCount((n) => Math.max(0, n - 1));
            } else {
                await likeContent({ contentType: "post", contentId: post.id });
                setLiked(true);
                setLikeCount((n) => n + 1);
            }
        } catch {
            // silent fail — optimistic update already applied
        }
    };

    const authorName =
        post.author?.displayName || post.author?.name || "Unknown";
    const authorRole = post.author?.designation || post.author?.role || "";

    return (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mb-5 overflow-hidden">
            {/* Post image if present */}
            {post.coverImage && (
                <img
                    src={post.coverImage}
                    alt={post.title}
                    className="w-full h-48 object-cover"
                />
            )}

            <div className="p-5">
                {/* Author */}
                <div className="flex items-center gap-3 mb-4">
                    <Avatar src={post.author?.avatar} name={authorName} size={40} />
                    <div>
                        <h4 className="font-bold text-gray-900 text-sm">{authorName}</h4>
                        <p className="text-xs text-gray-400">
                            {authorRole}{authorRole && " • "}{getTimeAgo(post.createdAt)}
                        </p>
                    </div>
                </div>

                {/* Content */}
                <h3 className="text-lg font-bold text-gray-900 mb-2 leading-tight">
                    {post.title}
                </h3>
                <p className="text-sm text-gray-500 leading-relaxed mb-4">
                    {post.content}
                </p>

                {/* Tags */}
                {post.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                        {post.tags.map((t) => (
                            <span
                                key={t}
                                className="bg-blue-50 text-[#191970] text-[10px] font-bold px-2.5 py-1 rounded-full"
                            >
                                {t}
                            </span>
                        ))}
                    </div>
                )}

                {/* Engagement bar */}
                <div className="flex items-center gap-5 pt-4 border-t border-gray-50 text-sm">
                    {/* Like */}
                    <button
                        onClick={handleLike}
                        className={`flex items-center gap-1.5 font-semibold transition-colors ${liked ? "text-[#191970]" : "text-gray-400 hover:text-[#191970]"}`}
                    >
                        <img
                            src="/assets/icons/ThumbUpIcon.svg"
                            alt="like"
                            className={`w-5 h-5 transition-all ${liked ? "opacity-100" : "opacity-50"}`}
                        />
                        {likeCount}
                    </button>

                    {/* Comment */}
                    <button
                        onClick={() => setShowComments((v) => !v)}
                        className={`flex items-center gap-1.5 font-semibold transition-colors ${showComments ? "text-[#191970]" : "text-gray-400 hover:text-[#191970]"}`}
                    >
                        <img
                            src="/assets/icons/MessageIcon.svg"
                            alt="comment"
                            className="w-5 h-5 opacity-60"
                        />
                        {commentCount}
                        <span className="text-xs">{showComments ? "▴" : "▾"}</span>
                    </button>

                    {/* Save */}
                    <button
                        onClick={toggleSave}
                        disabled={saveLoading}
                        title={saved ? "Remove bookmark" : "Save post"}
                        className="ml-auto"
                    >
                        <img
                            src="/assets/icons/BookmarkIcon.svg"
                            alt="save"
                            className={`w-5 h-5 transition-all ${saved ? "opacity-100 scale-110" : "opacity-50 hover:opacity-80"}`}
                        />
                    </button>
                </div>

                {/* Comments */}
                <CommentSection
                    contentId={post.id}
                    contentType="post"
                    currentUser={currentUser}
                    isOpen={showComments}
                    onCommentPosted={(delta) =>
                        setCommentCount((n) => Math.max(0, n + delta))
                    }
                />
            </div>
        </div>
    );
}

// ── Loading skeleton ─────────────────────────────────
function Skeleton({ className }) {
    return (
        <div className={`bg-gray-200 rounded animate-pulse ${className}`} />
    );
}

// ── Main Component ────────────────────────────────────
export default function GroupDetail() {
    const { id: groupId } = useParams();
    const navigate = useNavigate();

    const [group, setGroup] = useState(null);
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [postsLoading, setPostsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [isMember, setIsMember] = useState(false);
    const [joinLoading, setJoinLoading] = useState(false);
    const [joinError, setJoinError] = useState(null);

    // Current user from localStorage
    const currentUser = (() => {
        try { return JSON.parse(localStorage.getItem("user") || "{}"); }
        catch { return {}; }
    })();

    // ── Membership helpers (localStorage cache) ───────
    const memberKey = groupId ? `gronet_member_${groupId}` : null;
    const getCachedMembership = () => memberKey ? localStorage.getItem(memberKey) === "1" : false;
    const setCachedMembership = (val) => { if (memberKey) localStorage.setItem(memberKey, val ? "1" : "0"); };

    // ── Fetch group info + detect membership on load ──
    useEffect(() => {
        if (!groupId) { setLoading(false); return; }

        // Restore cached membership instantly (no flash)
        setIsMember(getCachedMembership());

        setLoading(true);
        getGroupById(groupId)
            .then((res) => {
                const g = res?.data || res;
                setGroup(g);
            })
            .catch(() => setError("Could not load group."))
            .finally(() => setLoading(false));

        // Silently probe membership status:
        // • success  → we just joined (rare), mark as member
        // • "Already joined" → we are a member
        // • other error → not a member (or not logged in)
        joinGroup(groupId)
            .then(() => { setIsMember(true); setCachedMembership(true); })
            .catch((err) => {
                if (err?.message === "Already joined") {
                    setIsMember(true);
                    setCachedMembership(true);
                } else {
                    setIsMember(false);
                    setCachedMembership(false);
                }
            });
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [groupId]);

    // ── Fetch posts ───────────────────────────────────
    useEffect(() => {
        setPostsLoading(true);
        getPosts()
            .then((res) => {
                const rawPosts = res?.data || res?.posts || res || [];
                const list = Array.isArray(rawPosts) ? rawPosts : [];
                // Filter to this group's posts if groupId is known
                const filtered = groupId
                    ? list.filter(
                          (p) =>
                              p.groupId === groupId ||
                              p.group?.id === groupId ||
                              !p.groupId // fallback: show all if backend doesn't filter
                      )
                    : list;
                setPosts(filtered);
            })
            .catch(() => setPosts([]))
            .finally(() => setPostsLoading(false));
    }, [groupId]);

    return (
        <div className="font-sans w-full bg-[#f5f7fb] text-gray-700 min-h-screen">

            {/* NAVBAR */}
            <nav className="w-full bg-white shadow-sm sticky top-0 z-50">
                <div className="flex items-center justify-between px-4 py-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="text-gray-600 hover:text-[#191970] transition-colors font-semibold flex items-center gap-1.5"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Back
                    </button>
                    <span className="font-bold text-gray-900 text-sm">
                        {loading ? "Loading…" : (group?.name || "Group")}
                    </span>
                    <div className="w-10" />
                </div>
            </nav>

            {/* BANNER */}
            <div className="w-full h-40 bg-gradient-to-br from-[#031D4E] via-[#1a3a8a] to-[#2563eb] relative overflow-hidden">
                <div className="absolute inset-0 opacity-10">
                    {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute rounded-full bg-white"
                            style={{
                                width: `${80 + i * 40}px`,
                                height: `${80 + i * 40}px`,
                                top: `${-20 + i * 15}%`,
                                left: `${i * 18}%`,
                                opacity: 0.3,
                            }}
                        />
                    ))}
                </div>
                {loading ? (
                    <div className="absolute inset-0 flex items-end px-5 pb-4">
                        <Skeleton className="h-7 w-48" />
                    </div>
                ) : (
                    <div className="absolute inset-0 flex flex-col justify-end px-5 pb-4">
                        <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-white/60 uppercase tracking-widest">
                                {group?.type === "private" ? "🔒 Private" : "🌐 Public"} Group
                            </span>
                        </div>
                        <h1 className="text-2xl font-black text-white leading-tight">
                            {group?.name || "Group"}
                        </h1>
                    </div>
                )}
            </div>

            {/* ERROR */}
            {error && (
                <div className="mx-4 mt-4 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                    ⚠️ {error}
                </div>
            )}

            {/* BODY */}
            <div className="px-4 py-6 max-w-6xl mx-auto flex flex-col lg:flex-row gap-6">

                {/* LEFT — Posts */}
                <div className="flex-[2] min-w-0">

                    {/* Group Info card */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-6">
                        {loading ? (
                            <div className="space-y-3">
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-5/6" />
                            </div>
                        ) : (
                            <>
                                <div className="flex items-center justify-between mb-3">
                                    <div>
                                        <h2 className="text-lg font-bold text-gray-900">{group?.name}</h2>
                                        <p className="text-xs text-gray-400 mt-0.5">
                                            {group?.industry && `${group.industry} · `}
                                            {group?.type === "private" ? "Private" : "Public"}
                                            {group?.createdAt && ` · Since ${new Date(group.createdAt).getFullYear()}`}
                                        </p>
                                    </div>
                                    <button
                                        onClick={async () => {
                                            if (!groupId || joinLoading) return;
                                            setJoinLoading(true);
                                            setJoinError(null);
                                            try {
                                                if (isMember) {
                                                    await leaveGroup(groupId);
                                                    setIsMember(false);
                                                    setCachedMembership(false);
                                                } else {
                                                    await joinGroup(groupId);
                                                    setIsMember(true);
                                                    setCachedMembership(true);
                                                }
                                            } catch (err) {
                                                const msg = err?.message || err?.response?.data?.message || "Something went wrong";
                                                if (msg === "Already joined") {
                                                    setIsMember(true);
                                                    setCachedMembership(true);
                                                } else if (msg === "Not a member") {
                                                    setIsMember(false);
                                                    setCachedMembership(false);
                                                } else {
                                                    setJoinError(msg);
                                                    setTimeout(() => setJoinError(null), 4000);
                                                }
                                            } finally {
                                                setJoinLoading(false);
                                            }
                                        }}
                                        disabled={joinLoading || !groupId}
                                        className={`text-xs font-bold px-4 py-2 rounded-full transition-all duration-200 flex items-center gap-1.5 min-w-[80px] justify-center
                                            ${ isMember
                                                ? "bg-gray-100 text-gray-600 hover:bg-red-50 hover:text-red-600 border border-gray-200"
                                                : "bg-[#031D4E] text-white hover:bg-[#1a3a8a]"
                                            } ${(joinLoading || !groupId) ? "opacity-50 cursor-not-allowed" : ""}`}
                                    >
                                        {joinLoading ? (
                                            <svg className="animate-spin w-3.5 h-3.5" viewBox="0 0 24 24" fill="none">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                                            </svg>
                                        ) : isMember ? (
                                            "✓ Joined"
                                        ) : (
                                            "+ Join"
                                        )}
                                    </button>
                                </div>

                                <p className="text-sm text-gray-600 leading-relaxed">
                                    {group?.about || "No description available."}
                                </p>

                                {/* Join error */}
                                {joinError && (
                                    <p className="mt-2 text-xs text-red-500 font-medium">
                                        ⚠️ {joinError}
                                    </p>
                                )}

                                {/* Guidelines pill */}
                                {group?.guidelines && (
                                    <div className="mt-3 bg-blue-50 border border-blue-100 rounded-xl px-4 py-2.5">
                                        <p className="text-xs font-semibold text-[#191970] mb-1">📋 Guidelines</p>
                                        <p className="text-xs text-gray-500">{group.guidelines}</p>
                                    </div>
                                )}
                            </>
                        )}
                    </div>

                    {/* Posts header */}
                    <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xl font-extrabold text-gray-900">Recent Discussions</h3>
                        <div className="flex bg-indigo-50 rounded-lg overflow-hidden">
                            <button className="px-4 py-2 bg-[#031D4E] text-white text-sm font-semibold">Top</button>
                            <button className="px-4 py-2 text-sm font-semibold text-gray-600">New</button>
                        </div>
                    </div>

                    {/* Posts */}
                    {postsLoading ? (
                        <div className="space-y-4">
                            {[1, 2, 3].map((i) => (
                                <div key={i} className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 animate-pulse">
                                    <div className="flex items-center gap-3 mb-4">
                                        <div className="w-10 h-10 rounded-lg bg-gray-200" />
                                        <div className="flex-1 space-y-2">
                                            <Skeleton className="h-3 w-1/3" />
                                            <Skeleton className="h-3 w-1/5" />
                                        </div>
                                    </div>
                                    <Skeleton className="h-5 w-3/4 mb-3" />
                                    <Skeleton className="h-3 w-full mb-2" />
                                    <Skeleton className="h-3 w-5/6" />
                                </div>
                            ))}
                        </div>
                    ) : posts.length > 0 ? (
                        posts.map((post) => (
                            <GroupPostCard
                                key={post.id}
                                post={post}
                                currentUser={currentUser}
                            />
                        ))
                    ) : (
                        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-10 text-center">
                            <p className="text-4xl mb-3">💬</p>
                            <p className="text-gray-500 font-semibold">No discussions yet.</p>
                            <p className="text-gray-400 text-sm mt-1">Be the first to start a conversation!</p>
                        </div>
                    )}
                </div>

                {/* RIGHT sidebar */}
                <div className="flex-1 min-w-0 space-y-5">

                    {/* Group Stats */}
                    <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
                        <h4 className="font-bold text-gray-900 mb-4">Group Info</h4>
                        {loading ? (
                            <div className="space-y-2">
                                <Skeleton className="h-3 w-full" />
                                <Skeleton className="h-3 w-2/3" />
                            </div>
                        ) : (
                            <div className="space-y-3 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Industry</span>
                                    <span className="font-semibold text-gray-700">{group?.industry || "—"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Type</span>
                                    <span className="font-semibold text-gray-700 capitalize">{group?.type || "Public"}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Status</span>
                                    <span className={`font-semibold capitalize ${group?.status === "active" ? "text-green-600" : "text-gray-400"}`}>
                                        {group?.status || "Active"}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-400">Posts</span>
                                    <span className="font-semibold text-gray-700">{posts.length}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Community Standards */}
                    <div className="bg-[#eeeeF6] p-5 rounded-2xl border-l-4 border-[#031D4E]">
                        <h4 className="font-bold mb-3 text-gray-900">Community Standards</h4>
                        <ul className="space-y-2 text-sm text-gray-600">
                            <li>✔ Be respectful</li>
                            <li>✔ No spam</li>
                            <li>✔ Safe discussions</li>
                            {group?.guidelines && (
                                <li className="text-[#191970] font-medium">✔ {group.guidelines}</li>
                            )}
                        </ul>
                    </div>

                </div>
            </div>

            {/* FOOTER */}
            <BottomNav />
        </div>
    );
}
