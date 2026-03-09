let socket = null;

export const connectSocket = (userId) => {

  socket = new WebSocket(
    `wss://w9f7rq37bl.execute-api.eu-north-1.amazonaws.com/dev?user_id=${userId}`
  );

  socket.onopen = () => {
    console.log("Connected to WebSocket");
  };

  socket.onmessage = (event) => {
    const data = JSON.parse(event.data);
    console.log("Realtime message:", data);

    if (data.type === "notification") {
      alert(data.message);
    }

    if (data.type === "chat") {
      console.log("Chat message:", data.message);
    }
  };

  socket.onerror = (error) => {
    console.error("WebSocket error:", error);
  };

  socket.onclose = () => {
    console.log("WebSocket closed");
  };

};

export const sendChatMessage = (message, receiver_id) => {
  socket.send(
    JSON.stringify({
      action: "sendMessage",
      message: message,
      receiver_id: receiver_id,
    })
  );
};