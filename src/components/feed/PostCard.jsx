import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { EyeIcon, MessageIcon, ThumbUpIcon, UploadIcon, MoreIcon, BookmarkIcon } from "../Icons";
import { saveContent, unsaveContent } from "../../services/api";

const generateSlug = (text) => {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
};

export default function PostCard({ post }) {
  const navigate = useNavigate();
  const { id, isFeatured, author, title, content, timestamp, tag, engagement, hashtags, image, slug } = post;
  const [bookmarked, setBookmarked] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if post is saved on mount
  useEffect(() => {
    checkIfSaved();
  }, [id, slug]);

  // Listen for storage changes
  useEffect(() => {
    const handleStorageChange = () => {
      checkIfSaved();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [id, slug]);

  const checkIfSaved = () => {
    try {
      const savedContent = JSON.parse(localStorage.getItem("savedContent") || "[]");
      const isSaved = savedContent.some(item => item.id === id || (slug && item.contentSlug === slug));
      setBookmarked(isSaved);
    } catch (err) {
      console.error("Error checking saved status:", err);
    }
  };

  const handleBookmark = async (e) => {
    e.stopPropagation();
    if (loading) return;
    
    try {
      setLoading(true);
      const savedContent = JSON.parse(localStorage.getItem("savedContent") || "[]");
      const newBookmarked = !bookmarked;
      const type = post.type || "post";
      
      // Use existing slug or generate one from title. 
      // Numeric IDs (like 1, 2) often cause 404s if the DB doesn't have them, 
      // but generated slugs are more likely to match backend patterns if they exist.
      const contentSlug = slug || generateSlug(title || "") || id?.toString();

      if (newBookmarked) {
        // API Call
        try {
          await saveContent(contentSlug, type);
          console.log(`✅ API Save successful (${type}):`, contentSlug);
        } catch (apiErr) {
          console.warn(`⚠️ API Save failed (${type}):`, apiErr);
        }

        const exists = savedContent.some(item => item.id === id || (slug && item.contentSlug === slug));
        if (!exists) {
          let imageToSave = image;
          // Skip blob URLs - they don't persist
          if (image && image.startsWith('blob:')) {
            console.warn('Skipping blob URL image for saved item');
            imageToSave = null;
          }
          const newSavedItem = {
            id: id,
            contentSlug: contentSlug,
            title: title,
            description: content?.substring(0, 150),
            image: imageToSave,
            type: "post",
            likes: engagement?.likes || 0,
            comments: engagement?.comments || 0,
            author: {
              name: author.name,
              avatar: author.avatar,
            },
            savedAt: new Date().toISOString(),
          };
          savedContent.push(newSavedItem);
          setNotificationMessage("✓ Added to Saved");
        } else {
          setNotificationMessage("Already saved");
        }
      } else {
        // API Call
        try {
          await unsaveContent(contentSlug, "post");
          console.log("✅ API Unsave successful");
        } catch (apiErr) {
          console.warn("⚠️ API Unsave failed, continuing locally:", apiErr);
        }

        const filtered = savedContent.filter(item => item.id !== id && (slug ? item.contentSlug !== slug : true));
        savedContent.length = 0;
        savedContent.push(...filtered);
        setNotificationMessage("✓ Removed from Saved");
      }

      localStorage.setItem("savedContent", JSON.stringify(savedContent));
      setBookmarked(newBookmarked);
      
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);

      window.dispatchEvent(new StorageEvent("storage", {
        key: "savedContent",
      }));

    } catch (err) {
      console.error("Error saving:", err);
      setNotificationMessage("✗ Error saving");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDiscussion = () => {
    // Determine the correct route based on post type
    // Default to /discussion/ if no type is specified (for static FEED_POSTS)
    const route = post.type === "post" ? `/post/${id}` : `/discussion/${id}`;
    navigate(route);
  };

  if (isFeatured) {
    return (
      <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-gray-100 text-left font-['Mada']">
        {showNotification && (
          <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
            <div className={`${notificationMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}>
              {notificationMessage}
            </div>
          </div>
        )}
        <div className="relative h-48 bg-gray-900 flex items-center justify-center overflow-hidden">
          <span className="text-gray-700 font-bold text-xl tracking-[0.2em]">COVER</span>
          <div className="absolute top-4 right-4">
            <span className="bg-[#191970] text-white text-[10px] font-bold px-3 py-1 rounded-full tracking-wider">FEATURED</span>
          </div>
          <div className="absolute bottom-4 left-6 right-6">
            <h2 className="text-2xl font-bold text-white leading-tight">{title}</h2>
          </div>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-100">
                <img src={author?.avatar || "https://via.placeholder.com/40"} alt={author?.name || "Anonymous"} className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="font-bold text-gray-900 leading-tight">
                  {author?.name || "Anonymous"} <span className="text-gray-400 font-medium">{author?.org ? `from ${author.org}` : ""}</span>
                </h4>
                <p className="text-[12px] font-bold text-gray-400 uppercase tracking-wide mt-0.5">{timestamp}</p>
              </div>
            </div>
            <button
              onClick={handleBookmark}
              className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 ${bookmarked ? "bg-blue-100 text-blue-600 hover:bg-blue-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"}`}
              title={bookmarked ? "Remove from saved" : "Save"}
            >
              <BookmarkIcon className="w-5 h-5" filled={bookmarked} />
              <span className="text-xs font-semibold">{bookmarked ? "Saved" : "Save"}</span>
            </button>
          </div>

          <p className="text-gray-500 text-[14px] leading-relaxed">{content}</p>

          <div className="flex flex-wrap gap-2">
            {hashtags?.map(t => (
              <span key={t} className="px-3 py-1 bg-gray-100 text-gray-500 text-[11px] font-bold rounded-full">{t}</span>
            ))}
          </div>

          <div className="flex items-center gap-6 pt-4 border-t border-gray-50">
            <span className="flex items-center gap-1.5 text-[13px] font-bold text-gray-400">
              <EyeIcon className="w-4 h-4" />
              {engagement?.views || 0} views
            </span>
            <button onClick={handleViewDiscussion} className="flex items-center gap-1.5 text-[13px] font-bold text-blue-600 hover:text-blue-700 transition-colors cursor-pointer">
              <MessageIcon className="w-4 h-4" />
              {engagement?.comments || 0} comments
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-gray-100 text-left font-['Mada'] flex flex-col p-5 gap-4 min-h-[500px]">
      {showNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div className={`${notificationMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}>
            {notificationMessage}
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full overflow-hidden border border-gray-100">
            <img src={author?.avatar || "https://via.placeholder.com/48"} alt={author?.name || "Anonymous"} className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h4 className="font-bold text-gray-900 leading-none">{author?.name || "Anonymous"}</h4>
              <span className="bg-blue-50 text-[#191970] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-widest">{tag}</span>
            </div>
            <span className="text-[12px] font-bold text-gray-400 uppercase tracking-wide">{timestamp}</span>
          </div>
        </div>
        <button
          onClick={handleBookmark}
          className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 ${bookmarked ? "bg-blue-100 text-blue-600 hover:bg-blue-200" : "bg-gray-100 text-gray-400 hover:bg-gray-200 hover:text-gray-600"} flex-shrink-0`}
          title={bookmarked ? "Remove from saved" : "Save"}
        >
          <BookmarkIcon className="w-5 h-5" filled={bookmarked} />
          <span className="text-xs font-semibold">{bookmarked ? "Saved" : "Save"}</span>
        </button>
      </div>

      {/* Content - Grows to fill available space */}
      <div className="flex-grow flex flex-col gap-3">
        <h3 onClick={handleViewDiscussion} className="text-lg font-bold text-gray-900 leading-tight cursor-pointer hover:text-blue-600 transition-colors">{title}</h3>
        <p className="text-gray-500 text-[14px] leading-relaxed">{content}</p>

        {/* Image - Handle Base64 and URL properly */}
        {image && !image.startsWith('blob:') && (
          <div onClick={handleViewDiscussion} className="w-full h-48 rounded-2xl overflow-hidden mt-2 cursor-pointer hover:opacity-90 transition-opacity bg-gray-100">
            <img 
              src={image} 
              alt={title} 
              className="w-full h-full object-cover" 
              onError={(e) => {
                e.target.style.display = "none";
              }}
            />
          </div>
        )}
      </div>

      {/* Footer - Stays at bottom */}
      <div className="flex items-center gap-8 pt-4 border-t border-gray-50 mt-auto flex-shrink-0">
        <button className="flex items-center gap-2 text-[14px] font-bold text-gray-400 hover:text-[#191970] transition-colors">
          <ThumbUpIcon className="w-4 h-4" />
          {engagement?.likes || 0}
        </button>
        <button onClick={handleViewDiscussion} className="flex items-center gap-2 text-[14px] font-bold text-gray-400 hover:text-[#191970] transition-colors">
          <MessageIcon className="w-4 h-4" />
          {engagement?.comments || 0}
        </button>
        <button className="flex items-center gap-2 text-[14px] font-bold text-gray-400 hover:text-[#191970] transition-colors ml-auto">
          <UploadIcon className="w-4 h-4" />
          Share
        </button>
      </div>
    </div>
  );
}
