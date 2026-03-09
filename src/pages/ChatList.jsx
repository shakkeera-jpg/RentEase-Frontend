import React, { useEffect, useState } from "react";
import { getConversations } from "../api/chatApi";
import { useNavigate } from "react-router-dom";

const ChatList = () => {

  const [conversations, setConversations] = useState([]);
  const navigate = useNavigate();

  const loadChats = async () => {
    try {
      const res = await getConversations();
      setConversations(res.data);
    } catch (err) {
      console.error("Failed to load chats", err);
    }
  };

  useEffect(() => {
    loadChats();
  }, []);

  return (

    <div className="max-w-3xl mx-auto p-6">

      <h1 className="text-2xl font-bold mb-6">Messages</h1>

      <div className="bg-white rounded-xl shadow divide-y">

        {conversations.map((chat) => (

          <div
            key={chat.id}
            onClick={() => navigate(`/chat/${chat.id}`)}
            className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50"
          >

            <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
              {chat.other_user_name?.charAt(0).toUpperCase()}
            </div>

            <div className="flex-1">

              <p className="font-semibold">{chat.other_user_name}</p>

              <p className="text-sm text-gray-500 truncate">
                {chat.last_message || "No messages yet"}
              </p>

            </div>

          </div>

        ))}

      </div>

    </div>

  );

};

export default ChatList;