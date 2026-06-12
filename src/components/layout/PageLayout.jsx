import { useState } from "react";
import Navbar from "../Navbar/Navbar";
import Drawer from "./Drawer";
import BottomNav from "./BottomNav";

export default function PageLayout({ children }) {
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  return (
    <div
      className="font-['Mada',sans-serif]"
      style={{
        height: "100vh",
        background: "#f5f7fb",
        overflowX: "hidden",
        overflowY: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <Drawer isOpen={isDrawerOpen} onClose={() => setIsDrawerOpen(false)} />

      {/* Navbar — fixed height at top */}
      <Navbar onMenuClick={() => setIsDrawerOpen(true)} />

      {/* Main content — flex:1 fills all remaining vertical space, overflow hidden */}
      <main
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
        className="md:pb-0"
      >
        {children}
      </main>

      {/* Mobile bottom nav — stays at bottom */}
      <BottomNav />
    </div>
  );
}
