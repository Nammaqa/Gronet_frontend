import { useState, useEffect, useCallback } from "react";
import PageLayout from "../components/layout/PageLayout";
import ContentWrapper from "../components/layout/ContentWrapper";
import { EXPLORE_CARDS } from "../data/keywords";
import { BookmarkIcon } from "../components/Icons";

function SearchBar() {
  return (
    <div className="w-full max-w-2xl mx-auto">
      <div className="relative">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          type="text"
          placeholder="Search insights, people, or professional circles..."
          className="w-full pl-11 pr-5 py-3.5 rounded-2xl bg-white border border-gray-200 text-sm text-gray-700 font-['Mada'] placeholder-gray-400 shadow-sm focus:outline-none focus:border-[#191970] focus:ring-2 focus:ring-[#191970]/10 transition"
        />
      </div>
    </div>
  );
}

function LargeCard({ card }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const checkIfSaved = useCallback(() => {
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const isSaved = savedContent.some((item) => item.id === card.id);
      setBookmarked(isSaved);
    } catch (err) {
      console.error("Error checking saved status:", err);
    }
  }, [card.id]);

  useEffect(() => {
    checkIfSaved();
  }, [card.id, checkIfSaved]);

  useEffect(() => {
    const handleStorageChange = () => {
      checkIfSaved();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [card.id, checkIfSaved]);

  const handleBookmark = (e) => {
    e.stopPropagation();
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const newBookmarked = !bookmarked;

      if (newBookmarked) {
        const exists = savedContent.some((item) => item.id === card.id);
        if (!exists) {
          const newSavedItem = {
            id: card.id,
            title: card.title,
            description: card.description,
            image: card.image,
            type: "article",
            likes: card.engagement || 0,
            author: {
              name: card.author.name,
              avatar: card.author.avatar,
            },
            savedAt: new Date().toISOString(),
          };
          savedContent.push(newSavedItem);
          setNotificationMessage("✓ Added to Saved");

          console.log("✅ SAVED ARTICLE");
          console.log("   Article ID:", card.id);
          console.log("   Article Title:", card.title);
        } else {
          setNotificationMessage("Already saved");
        }
      } else {
        const filtered = savedContent.filter((item) => item.id !== card.id);
        savedContent.length = 0;
        savedContent.push(...filtered);
        setNotificationMessage("✓ Removed from Saved");

        console.log("🗑️ REMOVED ARTICLE");
        console.log("   Article ID:", card.id);
      }

      localStorage.setItem("savedContent", JSON.stringify(savedContent));
      setBookmarked(newBookmarked);

      console.log("📌 TOTAL SAVED ITEMS:", savedContent.length);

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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow flex flex-col h-full">
      {showNotification && (
        <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-50 animate-bounce">
          <div
            className={`${notificationMessage.includes("✗") ? "bg-red-600" : "bg-black"} text-white px-6 py-3 rounded-full shadow-lg flex items-center gap-2 font-semibold`}
          >
            {notificationMessage}
          </div>
        </div>
      )}

      <div className="relative h-52 overflow-hidden">
        <img
          src={card.image}
          alt={card.title}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        <span
          className={`absolute top-3 left-3 text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase ${card.tagColor}`}
        >
          {card.tag}
        </span>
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
        <h3 className="text-base font-bold text-gray-900 leading-snug mb-2">
          {card.title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed flex-1">
          {card.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <img
              src={card.author.avatar}
              alt={card.author.name}
              className="w-7 h-7 rounded-full object-cover"
            />
            <span className="text-xs font-semibold text-gray-600">
              {card.author.name}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {card.engagement}
          </div>
        </div>
      </div>
    </div>
  );
}

function MediumCard({ card }) {
  const [bookmarked, setBookmarked] = useState(false);
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState("");

  const checkIfSaved = useCallback(() => {
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const isSaved = savedContent.some((item) => item.id === card.id);
      setBookmarked(isSaved);
    } catch (err) {
      console.error("Error checking saved status:", err);
    }
  }, [card.id]);

  useEffect(() => {
    checkIfSaved();
  }, [card.id, checkIfSaved]);

  useEffect(() => {
    const handleStorageChange = () => {
      checkIfSaved();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [card.id, checkIfSaved]);

  const handleBookmark = (e) => {
    e.stopPropagation();
    try {
      const savedContent = JSON.parse(
        localStorage.getItem("savedContent") || "[]",
      );
      const newBookmarked = !bookmarked;

      if (newBookmarked) {
        const exists = savedContent.some((item) => item.id === card.id);
        if (!exists) {
          const newSavedItem = {
            id: card.id,
            title: card.title,
            description: card.description,
            image: card.image,
            type: "article",
            likes: card.engagement || 0,
            author: {
              name: card.author.name,
              avatar: card.author.avatar,
            },
            savedAt: new Date().toISOString(),
          };
          savedContent.push(newSavedItem);
          setNotificationMessage("✓ Added to Saved");

          console.log("✅ SAVED ARTICLE");
          console.log("   Article ID:", card.id);
          console.log("   Article Title:", card.title);
        } else {
          setNotificationMessage("Already saved");
        }
      } else {
        const filtered = savedContent.filter((item) => item.id !== card.id);
        savedContent.length = 0;
        savedContent.push(...filtered);
        setNotificationMessage("✓ Removed from Saved");

        console.log("🗑️ REMOVED ARTICLE");
        console.log("   Article ID:", card.id);
      }

      localStorage.setItem("savedContent", JSON.stringify(savedContent));
      setBookmarked(newBookmarked);

      console.log("📌 TOTAL SAVED ITEMS:", savedContent.length);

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
        {card.image && (
          <div className="h-36 overflow-hidden">
            <img
              src={card.image}
              alt={card.title}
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
        <span
          className={`text-[10px] font-black tracking-widest px-3 py-1 rounded-full uppercase self-start mb-3 ${card.tagColor}`}
        >
          {card.tag}
        </span>
        <h3 className="text-base font-bold text-gray-900 leading-snug mb-2">
          {card.title}
        </h3>
        <p className="text-sm text-gray-500 leading-relaxed flex-1">
          {card.description}
        </p>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-gray-50">
          <div className="flex items-center gap-2">
            <img
              src={card.author.avatar}
              alt={card.author.name}
              className="w-7 h-7 rounded-full object-cover"
            />
            <span className="text-xs font-semibold text-gray-600">
              {card.author.name}
            </span>
          </div>
          <div className="flex items-center gap-1 text-xs text-gray-400 font-semibold">
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
            {card.engagement}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Explore() {
  return (
    <PageLayout>
      <ContentWrapper>
        <div className="mb-6">
          <SearchBar />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <LargeCard card={EXPLORE_CARDS[0]} />
          <MediumCard card={EXPLORE_CARDS[1]} />
          <MediumCard card={EXPLORE_CARDS[2]} />
        </div>
      </ContentWrapper>
    </PageLayout>
  );
}
