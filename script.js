
const chatToggle = document.getElementById("chatToggle");
const chatBox = document.getElementById("chatBox");
const closeChat = document.getElementById("closeChat");
const chatForm = document.getElementById("chatForm");
const question = document.getElementById("question");
const chatMessages = document.getElementById("chatMessages");

chatToggle.addEventListener("click", () => {
  chatBox.classList.add("active");
});

closeChat.addEventListener("click", () => {
  chatBox.classList.remove("active");
});

function addMessage(text, className) {
  const message = document.createElement("div");
  message.className = className;
  message.textContent = text;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

chatForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const text = question.value.trim();

  if (!text) return;

  addMessage(text, "user-message");
  question.value = "";

  const loading = document.createElement("div");
  loading.className = "chat-loading";
  loading.textContent = "Maison AI sedang mengetik...";
  chatMessages.appendChild(loading);

  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        message: text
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
