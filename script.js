const chatToggle = document.getElementById("chatToggle");
const chatBox = document.getElementById("chatBox");
const closeChat = document.getElementById("closeChat");
const chatForm = document.getElementById("chatForm");
const question = document.getElementById("question");
const chatMessages = document.getElementById("chatMessages");

if (chatToggle && chatBox) {
  chatToggle.addEventListener("click", () => {
    chatBox.classList.add("active");
  });
}

if (closeChat && chatBox) {
  closeChat.addEventListener("click", () => {
    chatBox.classList.remove("active");
  });
}

function addMessage(text, className) {
  if (!chatMessages) return;
  const message = document.createElement("div");
  message.className = className;
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

if (chatForm && question) {
  chatForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const text = question.value.trim();
    if (!text) return;

    addMessage(text, "user-message");
    question.value = "";

    const loading = document.createElement("div");
    loading.className = "chat-loading";
    loading.textContent = "Maison AI sedang mengetik...";
    if (chatMessages) {
      chatMessages.appendChild(loading);
      chatMessages.scrollTop = chatMessages.scrollHeight;
    }

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          sessionId: "maison-cafe-web"
        })
      });

      const data = await response.json();
      loading.remove();

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan.");
      }

      addMessage(data.reply, "bot-message");
    } catch (error) {
      loading.remove();
      addMessage(
        "Maaf, chatbot sedang mengalami gangguan. Silakan coba lagi.",
        "bot-message"
      );
      console.error("Chat error:", error);
    }
  });
}
