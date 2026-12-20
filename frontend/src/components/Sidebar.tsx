import { useEffect, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import SidebarSkeleton from "./skeletons/SidebarSkeleton";
import { Search, Users } from "lucide-react";

const Sidebar = () => {
  const { getUsers, users, selectedUser, setSelectedUser, isUsersLoading, typingUsers } =
    useChatStore();

  const { authUser, onlineUsers } = useAuthStore();
  const [showOnlineOnly, setShowOnlineOnly] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    getUsers();
  }, [getUsers]);

  const onlineContactsCount = onlineUsers.filter((id) => id !== authUser?._id).length;

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredUsers = users.filter((user) => {
    if (showOnlineOnly && !onlineUsers.includes(user._id)) return false;
    if (
      normalizedQuery &&
      !user.fullName?.toLowerCase().includes(normalizedQuery) &&
      !user.email?.toLowerCase().includes(normalizedQuery)
    ) {
      return false;
    }
    return true;
  });

  if (isUsersLoading) return <SidebarSkeleton />;

  return (
    <aside
      className={`h-full border-r border-base-300 flex-col transition-all duration-200 w-full md:w-72 ${
        selectedUser ? "hidden md:flex" : "flex"
      }`}
    >
      <div className="border-b border-base-300 w-full p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Users className="size-6" />
          <span className="font-medium">Contacts</span>
        </div>

        <label className="input input-bordered input-sm flex items-center gap-2">
          <Search className="size-4 opacity-50" />
          <input
            type="text"
            className="grow"
            placeholder="Search contacts..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search contacts"
          />
        </label>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer flex items-center gap-2">
            <input
              type="checkbox"
              checked={showOnlineOnly}
              onChange={(e) => setShowOnlineOnly(e.target.checked)}
              className="checkbox checkbox-sm"
            />
            <span className="text-sm">Show online only</span>
          </label>
          <span className="text-xs text-base-content/60">
            ({onlineContactsCount} online)
          </span>
        </div>
      </div>

      <div className="overflow-y-auto w-full py-3 flex-1">
        {filteredUsers.map((user) => {
          const unreadCount = user.unreadCount ?? 0;
          return (
            <button
              key={user._id}
              onClick={() => setSelectedUser(user)}
              className={`
                w-full p-3 flex items-center gap-3
                hover:bg-base-300 transition-colors
                ${selectedUser?._id === user._id ? "bg-base-300 ring-1 ring-base-300" : ""}
              `}
            >
              <div className="relative shrink-0">
                <img
                  src={user.profilePic || "/avatar.png"}
                  alt={user.fullName}
                  className="size-12 object-cover rounded-full"
                />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-error text-error-content text-xs rounded-full min-w-5 h-5 px-1 flex items-center justify-center font-bold">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
                {onlineUsers.includes(user._id) && (
                  <span className="absolute bottom-0 right-0 size-3 bg-green-500 rounded-full ring-2 ring-base-100" />
                )}
              </div>

              <div className="text-left min-w-0 flex-1">
                <div
                  className={`font-medium truncate ${
                    unreadCount > 0 ? "font-bold text-primary" : ""
                  }`}
                >
                  {user.fullName}
                </div>
                <div className="text-sm">
                  {typingUsers.has(user._id) ? (
                    <span className="text-primary animate-pulse">Typing...</span>
                  ) : onlineUsers.includes(user._id) ? (
                    <span className="text-base-content/60">Online</span>
                  ) : (
                    <span className="text-base-content/40">Offline</span>
                  )}
                </div>
              </div>
            </button>
          );
        })}

        {filteredUsers.length === 0 && (
          <div className="text-center text-base-content/50 py-6 text-sm px-4">
            {normalizedQuery
              ? "No matching contacts"
              : showOnlineOnly
                ? "No online users"
                : "No contacts yet"}
          </div>
        )}
      </div>
    </aside>
  );
};
export default Sidebar;
