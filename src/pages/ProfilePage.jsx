import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import ContentWrapper from "../components/layout/ContentWrapper";
import { PROFILE_TABS, PROFILE_POSTS } from "../data/keywords";
import { LocationIcon, BuildingIcon, HeartIcon, MessageIcon, BookmarkIcon, XIcon } from "../components/Icons";
import { 
  getPosts, 
  getAllDiscussions, 
  saveContent, 
  unsaveContent, 
  getSavedContent,
  deletePost,
  deleteDiscussion
} from "../services/api";

function ProfileHeader() {
  const [profileData, setProfileData] = useState({
    name: "",
    designation: "",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
    cover: null,
    bio: "",
    location: "",
    organization: "",
    tags: [],
  });

  useEffect(() => {
    const loadUserData = () => {
      console.log("ProfileHeader - Loading data");
      
      const savedProfile = localStorage.getItem("userProfile");
      const avatar = localStorage.getItem("userAvatar");
      const cover = localStorage.getItem("userCover");
      
      console.log("ProfileHeader localStorage:", { savedProfile, avatar, cover });
      
      if (savedProfile) {
        try {
          const parsed = JSON.parse(savedProfile);
          console.log("ProfileHeader - Parsed profile:", parsed);
          
          setProfileData({
            name: parsed.name || "",
            designation: parsed.designation || "",
            bio: parsed.bio || "",
            avatar: avatar || "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
            cover: cover || null,
            location: parsed.location || "",
            organization: parsed.organization || "",
            tags: [
              { label: parsed.designation || "", color: "bg-blue-100 text-blue-700" },
              { label: parsed.location || "", color: "bg-gray-100 text-gray-600" },
            ].filter(t => t.label),
          });
        } catch (err) {
          console.error("Error parsing profile data:", err);
        }
      } else if (avatar || cover) {
        setProfileData(prev => ({
          ...prev,
          avatar: avatar || prev.avatar,
          cover: cover || prev.cover,
        }));
      }
    };

    loadUserData();
    
    window.addEventListener("storage", loadUserData);
    window.addEventListener("profileUpdated", loadUserData);
    
    return () => {
      window.removeEventListener("storage", loadUserData);
      window.removeEventListener("profileUpdated", loadUserData);
    };
  }, []);

  return (
    <div className="w-full rounded-2xl overflow-visible shadow-sm">
      <div
        className="relative w-full h-[180px] rounded-t-2xl"
        style={{
          background: profileData.cover
            ? `url(${profileData.cover})`
            : "linear-gradient(135deg, #0f172a 0%, #1e3a5f 40%, #7f1d1d 100%)",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="absolute inset-0 bg-black/30"></div>
        <div className="absolute left-8 bottom-0 translate-y-[50%] z-10">
          <div className="w-28 h-28 rounded-full border-4 border-white shadow-xl overflow-hidden bg-gray-200">
            <img
              src={profileData.avatar}
              alt={profileData.name}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-b-2xl px-8 pt-4 pb-5">
        <div className="h-14" />
        <div>
          <h1
            style={{ color: "#000000", fontWeight: 400, fontFamily: "Mada, sans-serif" }}
            className="text-2xl leading-tight"
          >
            {profileData.name || "User Profile"}
          </h1>
          <p className="text-sm text-gray-500 mt-1">{profileData.designation}</p>
          <div className="flex flex-wrap gap-2 mt-3">
            {profileData.tags.map((tag) => (
              <span key={tag.label} className={`text-[11px] font-bold tracking-wider px-3 py-1 rounded-full uppercase ${tag.color}`}>
                {tag.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function SidebarAbout() {
  const [about, setAbout] = useState({
    bio: "",
    location: "",
    organization: "",
  });

  useEffect(() => {
    const loadAbout = () => {
      console.log("SidebarAbout - Loading about");
      
      const saved = localStorage.getItem("userProfile");
      console.log("SidebarAbout localStorage:", saved);
      
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          console.log("SidebarAbout - Parsed profile:", parsed);
          
          setAbout({
            bio: parsed.bio || "",
            location: parsed.location || "",
            organization: parsed.organization || "",
          });
        } catch (err) {
          console.error("Error parsing about data:", err);
        }
      }
    };

    loadAbout();
    
    window.addEventListener("storage", loadAbout);
    window.addEventListener("profileUpdated", loadAbout);
    
    return () => {
      window.removeEventListener("storage", loadAbout);
      window.removeEventListener("profileUpdated", loadAbout);
    };
  }, []);

  return (
    <div className="bg-gray-50 rounded-xl shadow-sm p-5 border border-gray-100">
      <h3 className="text-sm font-bold text-gray-800 mb-3">About</h3>
      <p className="text-sm text-gray-500 leading-relaxed">
        {about.bio || "No bio added yet"}
      </p>
      <div className="mt-4 space-y-2 text-sm text-gray-500">
        {about.location && (
          <div className="flex items-center gap-2">
            <LocationIcon className="w-3.5 h-3.5 text-gray-400" />
            {about.location}
          </div>
        )}
        {about.organization && (
          <div className="flex items-center gap-2">
            <BuildingIcon className="w-3.5 h-3.5 text-gray-400" />
            {about.organization}
          </div>
        )}
      </div>
    </div>
  );
}

const TABS = ["All", "Posts", "Discussions", "Saved"];

function Tabs({ active, onChange }) {
  return (
    <div className="sticky top-0 z-20 bg-[#f5f7fa] pt-2 pb-0">
      <div className="flex gap-6 border-b border-black-200">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => onChange(tab)}
            className={`pb-3 text-sm font-semibold transition-colors ${
              active === tab
                ? "text-[#191970] border-b-2 border-[#191970]"
                : "text-gray-400 hover:text-gray-700"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

function PostCard({ post, onClick, onRemoveSave, onDelete, isSaved }) {
  const [localSaved, setLocalSaved] = useState(isSaved);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLocalSaved(isSaved);
  }, [isSaved]);

  const handleSaveClick = async (e) => {
    e.stopPropagation();
    if (loading) return;

    try {
      setLoading(true);
      const newBookmarked = !localSaved;
      const type = post.type || "post";
      const contentSlug = post.contentSlug || post.slug || generateSlug(post.title || "") || post.id?.toString();

      if (newBookmarked) {
        const saved = JSON.parse(localStorage.getItem("savedContent") || "[]");
        const exists = saved.some(s => (s.contentSlug || s.slug || s.id?.toString()) === contentSlug);
        if (!exists) {
          const compactItem = {
            id: post.id,
            slug: post.slug || contentSlug,
            contentSlug: contentSlug,
            title: post.title || "Untitled",
            description: post.description || post.content?.substring(0, 100) || "",
            content: post.content || post.description || "",
            image: post.image || "",
            type: type,
            author: post.author || { name: "You", avatar: "" },
            engagement: post.engagement || { likes: 0, comments: 0 },
            likes: post.likes || 0,
            comments: post.comments || 0,
            savedAt: new Date().toISOString(),
          };
          saved.push(compactItem);
          
          try {
            localStorage.setItem("savedContent", JSON.stringify(saved));
          } catch (storageErr) {
            if (storageErr.name === 'QuotaExceededError') {
              console.warn("📌 Storage full, removing oldest saves...");
              const trimmed = saved.slice(0, Math.floor(saved.length / 2));
              localStorage.setItem("savedContent", JSON.stringify([compactItem, ...trimmed]));
            } else {
              throw storageErr;
            }
          }
        }
        
        try {
          await saveContent(contentSlug, type);
        } catch (apiErr) {
          console.warn(`⚠️ API Save failed (${type})`);
        }
        setLocalSaved(true);
      } else {
        const saved = JSON.parse(localStorage.getItem("savedContent") || "[]");
        const updated = saved.filter(s => (s.contentSlug || s.slug || s.id?.toString()) !== contentSlug);
        localStorage.setItem("savedContent", JSON.stringify(updated));
        
        try {
          await unsaveContent(contentSlug, type);
        } catch (apiErr) {
          console.warn(`⚠️ API Unsave failed (${type})`);
        }
        onRemoveSave?.();
        setLocalSaved(false);
      }
    } catch (err) {
      console.error("Error toggling save:", err);
      alert("Storage is full. Please clear some saved items.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteClick = async (e) => {
    e.stopPropagation();
    if (!window.confirm(`Are you sure you want to delete this ${post.type}?`)) return;
    
    try {
      setDeleting(true);
      await onDelete(post);
    } catch (err) {
      console.error("Delete failed:", err);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-xl shadow-sm border border-gray-100 p-5 hover:shadow-md transition-shadow cursor-pointer hover:border-[#191970] group"
    >
      <div className="flex justify-between items-start mb-3">
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold tracking-widest text-blue-500 uppercase">
            {post.type === "post" ? "📝 Post" : "💬 Discussion"}
          </span>
          {post.isDraft && (
            <span className="text-[10px] font-bold tracking-widest text-orange-500 uppercase bg-orange-50 px-2 py-0.5 rounded">
              ✏️ Draft
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {!isSaved && (
            <button
              onClick={handleDeleteClick}
              disabled={deleting}
              className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all opacity-0 group-hover:opacity-100"
              title="Delete"
            >
              <XIcon className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={handleSaveClick}
            disabled={loading}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1 text-xs font-semibold ${
              localSaved
                ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
                : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"
            } ${loading ? "opacity-50 cursor-not-allowed" : ""}`}
            title={localSaved ? "Remove from saved" : "Save"}
          >
            <BookmarkIcon className="w-4 h-4" filled={localSaved} />
            {loading ? "..." : localSaved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
      <h2 className="text-base font-bold text-gray-900 leading-snug mb-2">
        {post.title}
      </h2>
      <p className="text-sm text-gray-500 line-clamp-2 mb-4">
        {post.description || post.content}
      </p>
      {post.image && !post.image.startsWith('blob:') && (
        <img
          src={post.image}
          alt={post.title}
          className="w-full h-44 object-cover rounded-xl mb-4 bg-gray-100"
          onError={(e) => {
            e.target.style.display = "none";
          }}
        />
      )}
      <div className="flex items-center gap-5 text-sm text-gray-400">
        <button className="flex items-center gap-1.5 hover:text-[#191970] transition-colors">
          <HeartIcon className="w-4 h-4" />
          {post.likes || post.engagement?.likes || 0}
        </button>
        <button className="flex items-center gap-1.5 hover:text-[#191970] transition-colors">
          <MessageIcon className="w-4 h-4" />
          {post.comments || post.engagement?.comments || 0}
        </button>
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState("All");
  const [allItems, setAllItems] = useState([]);
  const [savedItems, setSavedItems] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const tabParam = params.get("tab");
    if (tabParam && TABS.includes(tabParam)) {
      setActiveTab(tabParam);
    }
    
    loadAllContent();
    
    const handleStorageChange = (e) => {
      if (['userPosts', 'userDiscussions', 'savedContent'].includes(e.key)) {
        console.log("📝 Storage changed:", e.key);
        loadAllContent();
      }
    };
    
    const handleContentCreated = () => {
      console.log("📝 New content created, reloading...");
      loadAllContent();
    };
    
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("contentUpdated", handleContentCreated);
    
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("contentUpdated", handleContentCreated);
    };
  }, [location]);

  const loadAllContent = async () => {
    try {
      
      let userPosts = [];
      try {
        const postsData = localStorage.getItem("userPosts");
        userPosts = postsData ? JSON.parse(postsData) : [];
      } catch (err) {
        console.warn("Failed to load user posts:", err);
      }
      
      let userDiscussions = [];
      try {
        const discussionsData = localStorage.getItem("userDiscussions");
        userDiscussions = discussionsData ? JSON.parse(discussionsData) : [];
      } catch (err) {
        console.warn("Failed to load user discussions:", err);
      }
      
      let apiPosts = [];
      try {
        const postsResponse = await getPosts();
        apiPosts = Array.isArray(postsResponse) ? postsResponse : (postsResponse?.data || []);
      } catch (err) {
        console.warn("Failed to fetch posts from API:", err);
      }
      
      let apiDiscussions = [];
      try {
        const discussionsResponse = await getAllDiscussions();
        apiDiscussions = Array.isArray(discussionsResponse) ? discussionsResponse : (discussionsResponse?.data || []);
      } catch (err) {
        console.warn("Failed to fetch discussions from API:", err);
      }
      
      const allItemsData = [
        ...userPosts.map(p => ({
          ...p,
          type: "post",
          contentSlug: p.contentSlug || p.slug || p.id?.toString(),
        })),
        ...userDiscussions.map(d => ({
          ...d,
          type: "discussion",
          contentSlug: d.contentSlug || d.slug || d.id?.toString(),
        })),
        ...apiPosts.map(p => ({
          ...p,
          type: "post",
          contentSlug: p.contentSlug || p.slug || p.id?.toString(),
        })),
        ...apiDiscussions.map(d => ({
          ...d,
          type: "discussion",
          contentSlug: d.contentSlug || d.slug || d.id?.toString(),
        })),
      ];
      
      let localSaved = [];
      try {
        const localData = localStorage.getItem("savedContent");
        localSaved = localData ? JSON.parse(localData) : [];
      } catch (err) {
        console.warn("Failed to load local saved content:", err);
      }
      
      const normalizedSaved = localSaved.map(item => ({
        id: item.id,
        slug: item.slug || item.contentSlug,
        contentSlug: item.contentSlug,
        title: item.title || "Untitled",
        description: item.description || "",
        content: item.content || "",
        image: item.image || "",
        type: item.type || "post",
        author: item.author || { name: "Unknown", avatar: "" },
        engagement: item.engagement || { likes: item.likes || 0, comments: item.comments || 0 },
        likes: item.likes || 0,
        comments: item.comments || 0,
        savedAt: item.savedAt,
      }));
      
      setAllItems(allItemsData);
      setSavedItems(normalizedSaved);
      
      console.log("✅ Loaded", userPosts.length, "user posts from localStorage");
      console.log("✅ Loaded", userDiscussions.length, "user discussions from localStorage");
      console.log("✅ Loaded", normalizedSaved.length, "saved items from localStorage");
      
    } catch (error) {
      console.error("Error loading content:", error);
      setAllItems([]);
      setSavedItems([]);
    }
  };

  const handleRemoveSavedItem = (itemId) => {
    const updated = savedItems.filter(i => {
      const iId = i.id?.toString();
      const slug = i.contentSlug || i.slug;
      return iId !== itemId?.toString() && slug !== itemId?.toString();
    });
    setSavedItems(updated);
    
    try {
      const localSaved = JSON.parse(localStorage.getItem("savedContent") || "[]");
      const filtered = localSaved.filter(item => {
        const iId = item.id?.toString();
        const slug = item.contentSlug || item.slug;
        return iId !== itemId?.toString() && slug !== itemId?.toString();
      });
      localStorage.setItem("savedContent", JSON.stringify(filtered));
    } catch (err) {
      console.error("Error removing from localStorage:", err);
    }
    
    console.log("🗑️ Removed saved item:", itemId);
    window.dispatchEvent(new StorageEvent("storage", { key: "savedContent" }));
  };

  const handleDeleteItem = async (item) => {
    try {
      if (item.type === "post") {
        await deletePost(item.id);
      } else {
        await deleteDiscussion(item.id);
      }

      // Update local state
      setAllItems(prev => prev.filter(i => i.id !== item.id));

      // Update localStorage
      const storageKey = item.type === "post" ? "userPosts" : "userDiscussions";
      const localData = JSON.parse(localStorage.getItem(storageKey) || "[]");
      const updatedLocalData = localData.filter(i => i.id !== item.id);
      localStorage.setItem(storageKey, JSON.stringify(updatedLocalData));

      // Also remove from saved if it was there
      handleRemoveSavedItem(item.id);

      console.log(`✅ Deleted ${item.type}:`, item.id);
      window.dispatchEvent(new Event("contentUpdated"));
    } catch (err) {
      console.error(`Error deleting ${item.type}:`, err);
      // Even if API fails, try to remove from local if it's a local-only post
      if (typeof item.id === 'number') {
        const storageKey = item.type === "post" ? "userPosts" : "userDiscussions";
        const localData = JSON.parse(localStorage.getItem(storageKey) || "[]");
        const updatedLocalData = localData.filter(i => i.id !== item.id);
        localStorage.setItem(storageKey, JSON.stringify(updatedLocalData));
        setAllItems(prev => prev.filter(i => i.id !== item.id));
        handleRemoveSavedItem(item.id);
        console.log(`✅ Deleted local ${item.type}:`, item.id);
        window.dispatchEvent(new Event("contentUpdated"));
      } else {
        alert(`Failed to delete ${item.type}. Please try again.`);
      }
    }
  };

  const getFilteredItems = () => {
    if (activeTab === "Saved") {
      return savedItems;
    } else if (activeTab === "Posts") {
      return allItems.filter(p => p.type === "post");
    } else if (activeTab === "Discussions") {
      return allItems.filter(p => p.type === "discussion");
    } else {
      return allItems;
    }
  };

  const filteredItems = getFilteredItems();

  return (
    <PageLayout>
      <ContentWrapper>
        <ProfileHeader />
        <div className="mt-6 grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-6">
          <div className="space-y-4"><SidebarAbout /></div>
          <div>
            <Tabs active={activeTab} onChange={setActiveTab} />
            <div className="mt-4 space-y-4 min-h-[200px]">
              {filteredItems && filteredItems.length > 0 ? (
                <>
                  {activeTab === "Saved" && (
                    <p className="text-xs text-gray-400 mb-3">
                      📌 {savedItems.length} saved item{savedItems.length !== 1 ? 's' : ''}
                    </p>
                  )}
                  {filteredItems.map((item) => (
                    <PostCard
                      key={`${item.type}-${item.id || item.contentSlug}`}
                      post={item}
                      onClick={() => {
                        const route = item.type === "post" ? `/post/${item.id}` : `/discussion/${item.id}`;
                        navigate(route);
                      }}
                      isSaved={activeTab === "Saved"}
                      onRemoveSave={() => handleRemoveSavedItem(item.id || item.contentSlug)}
                      onDelete={handleDeleteItem}
                    />
                  ))}
                </>
              ) : (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center text-gray-400">
                    <p className="text-sm">
                      {activeTab === "Saved"
                        ? "📌 No saved items yet. Click the bookmark icon to save content!"
                        : activeTab === "Posts"
                        ? "📝 No posts yet. Create your first post!"
                        : activeTab === "Discussions"
                        ? "💬 No discussions yet. Start a discussion!"
                        : "✨ No content yet"}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </ContentWrapper>
    </PageLayout>
  );
}
