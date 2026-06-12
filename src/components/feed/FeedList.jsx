import { useState, useEffect } from "react";
import PostCard from "./PostCard";
import { getPosts } from "../../services/api";
import { useUser } from "../../UserContext";

// Fallback static posts (shown while loading or on error)
const FALLBACK_POSTS = [
  {
    id: null,
    isFeatured: false,
    author: {
      name: "Sarah Jenkins",
      avatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1000&auto=format&fit=crop",
      role: "Senior Cloud Architect",
    },
    title: "The Shift to Multi-Cloud: Lessons from 500 Migrations",
    content:
      "After analyzing over 500 cloud migration projects across various industries, we've identified key patterns that separate success from failure.",
    timestamp: "2 hours ago",
    tag: "@CLOUD ARCHITECTURE",
    engagement: { likes: 24, comments: 12 },
  },
];

// Normalize a raw API post into the shape PostCard expects
function normalizePost(raw) {
  return {
    id: raw.id, // real UUID — required for comments
    isFeatured: false,
    author: {
      name: raw.author?.displayName || raw.author?.name || "Unknown",
      avatar: raw.author?.avatar || null,
      role: raw.author?.role || "",
    },
    title: raw.title || "",
    content: raw.content || "",
    image: raw.images && raw.images.length > 0 ? raw.images[0] : null, // Added image field
    timestamp: raw.createdAt
      ? new Date(raw.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        })
      : "",
    tag: raw.industry ? `@${raw.industry.toUpperCase()}` : "",
    engagement: {
      likes: raw.likesCount ?? 0,
      comments: raw.commentsCount ?? 0,
    },
    hashtags: raw.tags || [],
  };
}

export default function FeedList() {
  const { user } = useUser();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getPosts()
      .then((res) => {
        const raw = res?.data || res || [];
        const normalized = Array.isArray(raw) ? raw.map(normalizePost) : [];
        setPosts(normalized.length > 0 ? normalized : FALLBACK_POSTS);
      })
      .catch(() => {
        // Gracefully fall back to static data so the UI never breaks
        setPosts(FALLBACK_POSTS);
        setError("Could not connect to backend — showing sample posts.");
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-full font-['Mada']">
      {/* Post Input Box */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-gray-100 p-5 flex items-center gap-4">
        <div className="w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
          <img
            src={user.avatar}
            alt={user.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="flex-1 bg-gray-50 rounded-full px-6 py-3 text-gray-400 text-[15px] font-bold cursor-text hover:bg-gray-100 transition-colors">
          Share your professional insight...
        </div>
      </div>

      {/* Backend notice (only when fallback is active) */}
      {error && (
        <div className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold rounded-xl px-4 py-2.5">
          ⚠️ {error}
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="space-y-6">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 animate-pulse"
            >
              <div className="flex items-center gap-3 mb-5">
                <div className="w-12 h-12 rounded-full bg-gray-200" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-200 rounded w-1/5" />
                </div>
              </div>
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-gray-200 rounded w-full mb-2" />
              <div className="h-3 bg-gray-200 rounded w-5/6" />
            </div>
          ))}
        </div>
      )}

      {/* Posts */}
      {!loading && (
        <div className="space-y-6">
          {posts.map((post, idx) => (
            <PostCard
              key={post.id || idx}
              post={post}
              currentUser={user}
            />
          ))}
        </div>
      )}
    </div>
  );
}
