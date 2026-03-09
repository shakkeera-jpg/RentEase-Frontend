import api from "./axios";

// start chat
export const startChat = (assetId) =>
  api.post(`start/${assetId}/`);

// send message
export const sendMessage = (conversationId, text) =>
  api.post("send/", {
    conversation_id: conversationId,
    text: text,
  });

// get messages
export const getMessages = (conversationId) =>
  api.get(`messages/${conversationId}/`);

// get user conversations
export const getConversations = () =>
  api.get("conversations/");