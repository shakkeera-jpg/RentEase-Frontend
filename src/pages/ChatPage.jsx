import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getMessages, sendMessage } from "../api/chatApi";

function ChatPage() {

  const { conversationId } = useParams();

  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");

  const currentUser = localStorage.getItem("username");

  const loadMessages = async () => {
    try {
      const res = await getMessages(conversationId);
      setMessages(res.data);
    } catch (err) {
      console.error("Failed to load messages", err);
    }
  };

  useEffect(() => {
    loadMessages();
  }, [conversationId]);

  const handleSend = async () => {

    if (!text.trim()) return;

    try {

      await sendMessage(conversationId, text);

      setText("");

      loadMessages();

    } catch (error) {

      console.error("Send message error:", error);

    }

  };

  return (

    <div style={{ padding: "20px", maxWidth: "800px", margin: "auto" }}>

      <h2>Chat</h2>

      <div
        style={{
          border: "1px solid #ddd",
          padding: "15px",
          height: "400px",
          overflowY: "auto",
          background: "#f5f5f5",
          borderRadius: "10px"
        }}
      >

        {messages.map((msg) => {

          const isMine = msg.sender === currentUser;

          return (
            <div
              key={msg.id}
              style={{
                display: "flex",
                justifyContent: isMine ? "flex-end" : "flex-start",
                marginBottom: "10px"
              }}
            >

              <div
                style={{
                  background: isMine ? "#dcf8c6" : "#ffffff",
                  padding: "10px 14px",
                  borderRadius: "12px",
                  maxWidth: "60%",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
                }}
              >

                {!isMine && (
                  <div style={{ fontSize: "12px", fontWeight: "bold", marginBottom: "3px" }}>
                    {msg.sender}
                  </div>
                )}

                {msg.text}

              </div>

            </div>
          );
        })}

      </div>

      <div style={{ marginTop: "12px", display: "flex" }}>

        <input
          type="text"
          placeholder="Type message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          style={{
            padding: "10px",
            flex: 1,
            borderRadius: "8px",
            border: "1px solid #ccc"
          }}
        />

        <button
          onClick={handleSend}
          style={{
            marginLeft: "10px",
            padding: "10px 18px",
            borderRadius: "8px",
            background: "#25D366",
            color: "white",
            border: "none",
            cursor: "pointer"
          }}
        >
          Send
        </button>

      </div>

    </div>

  );
}

export default ChatPage;