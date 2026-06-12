import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import PageLayout from "../components/layout/PageLayout";
import ContentWrapper from "../components/layout/ContentWrapper";
import { DISCUSSIONS_LIST } from "../data/keywords";
import { BookmarkIcon } from "../components/Icons";

function MediumCard({ discussion, onViewDiscussion }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const checkIfSaved = useCallback(() => {
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const isSaved = savedContent.some((item) => item.id === discussion.id);
      setBookmarked(isSaved);
    } catch (err) {
      console.error("Error checking saved status:", err);
    }
  }, [discussion.id]);

  useEffect(() => {
    checkIfSaved();
  }, [discussion.id, checkIfSaved]);

  useEffect(() => {
    const handleStorageChange = () => {
      checkIfSaved();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [discussion.id, checkIfSaved]);

  const handleBookmark = (e) => {
    e.stopPropagation();
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const newBookmarked = !bookmarked;

      if (newBookmarked) {
        const exists = savedContent.some((item) => item.id === discussion.id);
        if (!exists) {
          const newSavedItem = {
            id: discussion.id,
            title: discussion.title,
            description: discussion.description,
            image: discussion.image,
            type: "discussion",
            likes: discussion.engagement?.likes || 0,
            comments: discussion.engagement?.comments || 0,
            views: discussion.views || 0,
            author: {
              name: discussion.author.name,
              avatar: discussion.author.avatar,
            },
            savedAt: new Date().toISOString(),
          };
          savedContent.push(newSavedItem);
          setNotificationMessage("✓ Added to Saved");

          console.log("✅ SAVED DISCUSSION");
          console.log("   Discussion ID:", discussion.id);
          console.log("   Discussion Title:", discussion.title);
        } else {
          setNotificationMessage("Already saved");
        }
      } else {
        const filtered = savedContent.filter(
          (item) => item.id !== discussion.id,
        );
        savedContent.length = 0;
        savedContent.push(...filtered);
        setNotificationMessage("✓ Removed from Saved");

        console.log("🗑️ REMOVED DISCUSSION");
        console.log("   Discussion ID:", discussion.id);
      }

      localStorage.setItem("savedContent", JSON.stringify(savedContent));
      setBookmarked(newBookmarked);

      console.log("📌 TOTAL SAVED ITEMS:", savedContent.length);
      console.log("📌 ALL SAVED ITEMS:", savedContent);

      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);

      window.dispatchEvent(
        new StorageEvent("storage", {
          key: "savedContent",
        }),
      );
    } catch (err) {
      console.error("Error saving:", err);
      setNotificationMessage("✗ Error saving");
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 2000);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full relative">
      {showNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div
            className={`${notificationMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}
          >
            {notificationMessage}
          </div>
        </div>
      )}

      <div className="relative">
        {discussion.image && (
          <div className="h-36 overflow-hidden">
            <img
              src={discussion.image}
              alt={discussion.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        <button
          onClick={handleBookmark}
          className={`absolute top-3 right-3 p-2 rounded-lg transition-all flex items-center gap-1 ${
            bookmarked
              ? "bg-blue-100 text-blue-600 hover:bg-blue-200"
              : "bg-white text-gray-400 hover:bg-gray-100 hover:text-gray-600 shadow-sm"
          }`}
          title={bookmarked ? "Remove from saved" : "Save"}
        >
          <BookmarkIcon className="w-4 h-4" filled={bookmarked} />
        </button>
      </div>

      <div className="p-5 flex flex-col flex-1">
        <span className="text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase self-start mb-3 bg-blue-100 text-blue-700">
          Discussion
        </span>
        <h3 className="text-base font-bold text-gray-900 leading-snug mb-2">
          {discussion.title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed flex-1">
          {discussion.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <img
              src={discussion.author.avatar}
              alt={discussion.author.name}
              className="w-7 h-7 rounded-full object-cover"
            />
            <span className="text-xs font-semibold text-gray-600">
              {discussion.author.name}
            </span>
          </div>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDiscussion(discussion.id);
            }}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 transition-colors"
          >
            View →
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PopularDiscussions() {
  const navigate = useNavigate();

  const handleViewDiscussion = (discussionId) => {
    navigate(`/discussion/${discussionId}`);
  };

  return (
    <PageLayout>
      <ContentWrapper>
        <div className="w-full font-['Mada']">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900 mb-1">
              Popular Discussions
            </h1>
            <p className="text-sm text-gray-600">
              Trending conversations from our professional community
            </p>
          </div>

          {/* Discussions Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {DISCUSSIONS_LIST.map((discussion) => (
              <MediumCard
                key={discussion.id}
                discussion={discussion}
                onViewDiscussion={handleViewDiscussion}
              />
            ))}
          </div>

          {/* CTA Section */}
          <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl border border-blue-100 p-8 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-2">
              Start Your Discussion
            </h2>
            <p className="text-sm text-gray-600 mb-4">
              Share your thoughts and insights with the community
            </p>
            <button className="px-6 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 transition-colors">
              Create Discussion
            </button>
          </div>
        </div>
      </ContentWrapper>
    </PageLayout>
  );
}
