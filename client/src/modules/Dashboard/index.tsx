import { useEffect, useRef, useState } from "react";
import "react-toastify/dist/ReactToastify.css";
import Img1 from "../../assets/img1.jpg";
import tutorialsdev from "../../assets/Avatar.jpg";
import Input from "../../components/Input";
import { io, Socket } from "socket.io-client";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

const socket: Socket = io("http://localhost:5000");

interface User {
  id: string;
  email: string;
  fullName: string;
}

interface Conversation {
  user: {
    receiverId: string;
    email: string;
    fullName: string;
  };
  conversationId: string;
}

interface MessageUser {
  id: string;
  email: string;
  fullName: string;
}

interface Message {
  user: MessageUser;
  message: string;
}

interface MessageData {
  messages: Message[];
  receiver?: {
    receiverId: string;
    email: string;
    fullName: string;
  };
  conversationId?: string;
}

interface Notification {
  [key: string]: number;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(
    JSON.parse(localStorage.getItem("user:detail") || "null")
  );
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<MessageData>({ messages: [] });
  const [message, setMessage] = useState<string>("");
  const [users, setUsers] = useState<Array<{ userId?: string; user: User }>>(
    []
  );
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const notificationRef = useRef<boolean>(true);
  const messageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user?.id) return;

    socket?.emit("addUser", user.id);

    socket?.on(
      "getMessage",
      (data: {
        senderId: string;
        message: string;
        conversationId: string;
        receiverId: string;
        user: MessageUser;
      }) => {
        setMessages((prev) => ({
          ...prev,
          messages: prev.messages
            ? [...prev.messages, { user: data.user, message: data.message }]
            : [{ user: data.user, message: data.message }],
        }));

        socket.emit("sendNotification", {
          senderName: data.user.fullName,
          receiverId: user.id,
        });

        if (data.senderId !== user.id && notificationRef.current) {
          toast.success(`New message from ${data.user.fullName}`, {
            position: "top-left",
          });
        }

        socket.on("getNotification", (d: { senderName: string }) => {
          if (d.senderName !== user.fullName && notificationRef.current) {
            setNotifications((prev) => [
              {
                [d.senderName]:
                  prev.filter((notification) => notification[d.senderName])
                    .length + 1,
              },
            ]);
          }
        });
      }
    );

    return () => {
      notificationRef.current = false;
    };
  }, [socket, user]);

  useEffect(() => {
    messageRef?.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages?.messages]);

  useEffect(() => {
    const loggedInUser = JSON.parse(
      localStorage.getItem("user:detail") || "null"
    );
    const fetchConversations = async () => {
      const res = await fetch(
        `http://localhost:8000/api/conversations/${loggedInUser?.id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );
      const resData = await res.json();
      setConversations(resData);
    };
    if (loggedInUser?.id) {
      fetchConversations();
    }
  }, []);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!user?.id) return;
      const res = await fetch(`http://localhost:8000/api/users/${user.id}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });
      const resData = await res.json();
      setUsers(resData);
    };
    fetchUsers();
  }, [user]);

  const fetchMessages = async (
    conversationId: string,
    receiver: {
      receiverId: string;
      email: string;
      fullName: string;
    }
  ) => {
    const res = await fetch(
      `http://localhost:8000/api/message/${conversationId}?senderId=${user?.id}&&receiverId=${receiver?.receiverId}`,
      {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
    const resData = await res.json();
    setMessages({ messages: resData, receiver, conversationId });
    notificationRef.current = false;
    setNotifications(
      notifications.map((n) => {
        const newN = { ...n };
        newN[receiver.fullName] = 0;
        return newN;
      })
    );
  };

  const sendMessage = async () => {
    if (!message.trim() || !user?.id) return;

    const messageText = message;
    setMessage("");

    socket?.emit("sendMessage", {
      senderId: user.id,
      receiverId: messages?.receiver?.receiverId,
      message: messageText,
      conversationId: messages?.conversationId,
    });

    await fetch(`http://localhost:8000/api/message`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        conversationId: messages?.conversationId,
        senderId: user.id,
        message: messageText,
        receiverId: messages?.receiver?.receiverId,
      }),
    });
  };

  const handleLogout = () => {
    // Clear localStorage
    localStorage.removeItem("user:token");
    localStorage.removeItem("user:detail");

    // Disconnect socket
    socket?.disconnect();

    // Show success message
    toast.success("Logged out successfully");

    // Navigate to login page
    navigate("/users/sign_in");
  };

  return (
    <>
      <div className="w-screen flex">
        <div className="w-[25%] h-screen bg-secondary overflow-scroll">
          <div className="flex items-center justify-between my-8 mx-14">
            <div className="flex items-center">
              <div>
                <img
                  src={tutorialsdev}
                  width={75}
                  height={75}
                  className="border border-primary p-[2px] rounded-full"
                  alt="Avatar"
                />
              </div>
              <div className="ml-8">
                <h3 className="text-2xl">{user?.fullName}</h3>
                <p className="text-lg font-light">My Account</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
              title="Logout"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="icon icon-tabler icon-tabler-logout"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                strokeWidth="2"
                stroke="currentColor"
                fill="none"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                <path d="M14 8v-2a2 2 0 0 0 -2 -2h-7a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2 -2v-2" />
                <path d="M7 12h14l-3 -3m0 6l3 -3" />
              </svg>
              <span>Logout</span>
            </button>
          </div>
          <hr />
          <div className="mx-14 mt-10">
            <div className="text-primary text-lg">Messages</div>
            <div>
              {conversations.length > 0 ? (
                conversations.map(
                  ({ conversationId, user: conversationUser }) => {
                    return (
                      <div
                        key={conversationId}
                        className="flex items-center py-8 border-b border-b-gray-300"
                      >
                        <div
                          className="cursor-pointer flex items-center"
                          onClick={() =>
                            fetchMessages(conversationId, conversationUser)
                          }
                        >
                          <div>
                            {notifications.map((notification, idx) => (
                              <p key={idx}>
                                {notification[conversationUser.fullName]}
                              </p>
                            ))}
                            <img
                              src={Img1}
                              className="w-[60px] h-[60px] rounded-full p-[2px] border border-primary"
                              alt="User"
                            />
                          </div>
                          <div className="ml-6">
                            <h3 className="text-lg font-semibold">
                              {conversationUser?.fullName}
                            </h3>
                            <p className="text-sm font-light text-gray-600">
                              {conversationUser?.email}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  }
                )
              ) : (
                <div className="text-center text-lg font-semibold mt-24">
                  No Conversations
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="w-[50%] h-screen bg-white flex flex-col items-center">
          {messages?.receiver?.fullName && (
            <div className="w-[75%] bg-secondary h-[80px] my-14 rounded-full flex items-center px-14 py-2">
              <div className="cursor-pointer">
                <img
                  src={Img1}
                  width={60}
                  height={60}
                  className="rounded-full"
                  alt="Receiver"
                />
              </div>
              <div className="ml-6 mr-auto">
                <h3 className="text-lg">{messages?.receiver?.fullName}</h3>
                <p className="text-sm font-light text-gray-600">
                  {messages?.receiver?.email}
                </p>
              </div>
              <div className="cursor-pointer">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="icon icon-tabler icon-tabler-phone-outgoing"
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="black"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <path d="M5 4h4l2 5l-2.5 1.5a11 11 0 0 0 5 5l1.5 -2.5l5 2v4a2 2 0 0 1 -2 2a16 16 0 0 1 -15 -15a2 2 0 0 1 2 -2" />
                  <line x1="15" y1="9" x2="20" y2="4" />
                  <polyline points="16 4 20 4 20 8" />
                </svg>
              </div>
            </div>
          )}
          <div className="h-[75%] w-full overflow-scroll shadow-sm">
            <div className="p-14">
              {messages?.messages?.length > 0 ? (
                messages.messages.map(
                  ({ message: msg, user: msgUser }, index) => {
                    return (
                      <div key={index}>
                        <div
                          className={`max-w-[40%] rounded-b-xl p-4 mb-6 ${
                            msgUser.id === user?.id
                              ? "bg-primary text-white rounded-tl-xl ml-auto"
                              : "bg-secondary rounded-tr-xl"
                          }`}
                        >
                          {msg}
                        </div>
                        <div ref={messageRef}></div>
                      </div>
                    );
                  }
                )
              ) : (
                <div className="text-center text-lg font-semibold mt-24">
                  No Messages or No Conversation Selected
                </div>
              )}
            </div>
          </div>
          {messages?.receiver?.fullName && (
            <div className="p-14 w-full flex items-center">
              <Input
                placeholder="Type a message..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-[75%]"
                inputClassName="p-4 border-0 shadow-md rounded-full bg-light focus:ring-0 focus:border-0 outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && message.trim()) {
                    sendMessage();
                  }
                }}
              />
              <div
                className={`ml-4 p-2 cursor-pointer bg-light rounded-full ${
                  !message && "pointer-events-none"
                }`}
                onClick={sendMessage}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="icon icon-tabler icon-tabler-send"
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="#2c3e50"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <line x1="10" y1="14" x2="21" y2="3" />
                  <path d="M21 3l-6.5 18a0.55 .55 0 0 1 -1 0l-3.5 -7l-7 -3.5a0.55 .55 0 0 1 0 -1l18 -6.5" />
                </svg>
              </div>
              <div
                className={`ml-4 p-2 cursor-pointer bg-light rounded-full ${
                  !message && "pointer-events-none"
                }`}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="icon icon-tabler icon-tabler-circle-plus"
                  width="30"
                  height="30"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="#2c3e50"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path stroke="none" d="M0 0h24v24H0z" fill="none" />
                  <circle cx="12" cy="12" r="9" />
                  <line x1="9" y1="12" x2="15" y2="12" />
                  <line x1="12" y1="9" x2="12" y2="15" />
                </svg>
              </div>
            </div>
          )}
        </div>
        <div className="w-[25%] h-screen bg-light px-8 py-16 overflow-scroll">
          <div className="text-primary text-lg">People</div>
          <div>
            {users.length > 0 ? (
              users.map(({ userId, user: userData }, index) => {
                if (!userData) return null;
                return (
                  <div
                    key={userId || index}
                    className="flex items-center py-8 border-b border-b-gray-300"
                  >
                    <div
                      className="cursor-pointer flex items-center"
                      onClick={() => fetchMessages("new", userData)}
                    >
                      <div>
                        <img
                          src={Img1}
                          className="w-[60px] h-[60px] rounded-full p-[2px] border border-primary"
                          alt="User"
                        />
                      </div>
                      <div className="ml-6">
                        <h3 className="text-lg font-semibold">
                          {userData?.fullName}
                        </h3>
                        <p className="text-sm font-light text-gray-600">
                          {userData?.email}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center text-lg font-semibold mt-24">
                No Users
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default Dashboard;
