import Sidebar from "../components/layout/Sidebar";
import RightSidebar from "../components/layout/RightSidebar";
import FeedList from "../components/feed/FeedList";
import PageLayout from "../components/layout/PageLayout";

export default function HomeFeed() {
  return (
    <PageLayout>
      {/* Main container — full width, no extra padding */}
      <div
        className="w-full h-full font-['Mada',sans-serif]"
        style={{
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* 3-column flex layout */}
        <div
          className="flex items-stretch"
          style={{
            flex: 1,
            minHeight: 0,
            overflow: "hidden",
            gap: "1.5rem",
          }}
        >
          {/* Left Sidebar — 260px, hidden on mobile, fixed */}
          <aside
            className="hidden lg:block flex-shrink-0 overflow-hidden"
            style={{
              width: "260px",
              paddingTop: "1.5rem",
              paddingLeft: "1.5rem",
            }}
          >
            <Sidebar />
          </aside>

          {/* Center Feed — flexible width, scrollable only */}
          <main
            className="flex-1 min-w-0 flex flex-col"
            style={{
              overflow: "hidden",
              display: "flex",
              flexDirection: "column",
              paddingTop: "1.5rem",
              paddingBottom: "1.5rem",
            }}
          >
            <FeedList />
          </main>

          {/* Right Sidebar — 280px, hidden below xl, fixed */}
          <aside
            className="hidden xl:block flex-shrink-0 overflow-hidden"
            style={{
              width: "280px",
              paddingTop: "1.5rem",
              paddingRight: "1.5rem",
            }}
          >
            <RightSidebar />
          </aside>
        </div>
      </div>
    </PageLayout>
  );
}
