/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";

const UserContext = createContext();

const DEFAULT_USER = {
  name: "Felix Anderson",
  designation: "Senior Data Architect",
  bio: "Passionate about building scalable data systems and architectural solutions.",
  avatar:
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1000&auto=format&fit=crop",
  cover: null,
  location: "Zurich, Switzerland",
  organization: "Advanced Systems Group",
  skills: ["Data Architecture", "Cloud Infrastructure", "System Design"],
  tags: [
    { label: "Web Developer", color: "bg-blue-100 text-blue-700" },
    { label: "Zurich, CH", color: "bg-gray-100 text-gray-600" },
  ],
};

export function UserProvider({ children }) {
  const [user, setUser] = useState(DEFAULT_USER);

  const loadUser = () => {
    const saved = localStorage.getItem("userProfile");
    const avatar = localStorage.getItem("userAvatar");
    const cover = localStorage.getItem("userCover");
    const skills = localStorage.getItem("userSkills");

    const loadedUser = { ...DEFAULT_USER };

    if (saved) {
      const parsedProfile = JSON.parse(saved);
      loadedUser.name = parsedProfile.name || loadedUser.name;
      loadedUser.designation =
        parsedProfile.designation || loadedUser.designation;
      loadedUser.bio = parsedProfile.bio || loadedUser.bio;
    }

    if (avatar) loadedUser.avatar = avatar;
    if (cover) loadedUser.cover = cover;
    if (skills) loadedUser.skills = JSON.parse(skills);

    setUser(loadedUser);
  };

  useEffect(() => {
    loadUser();

    window.addEventListener("storage", loadUser);
    window.addEventListener("userProfileUpdated", loadUser);
    return () => {
      window.removeEventListener("storage", loadUser);
      window.removeEventListener("userProfileUpdated", loadUser);
    };
  }, []);

  const updateUser = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
    // If updating avatar specifically, persist it
    if (updates.avatar) localStorage.setItem("userAvatar", updates.avatar);
    
    // Notify other tabs/components
    window.dispatchEvent(new Event("userProfileUpdated"));
  };

  return <UserContext.Provider value={{ user, updateUser }}>{children}</UserContext.Provider>;
}

export function useUser() {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within UserProvider");
  }
  return context;
}
