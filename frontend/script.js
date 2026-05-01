
// toggle chat open/close
function toggleChat() {
    let chat = document.getElementById("chat-container");

    if (chat.style.display === "flex") {
        chat.style.display = "none";
    } else {
        chat.style.display = "flex";
    }
}


// send message
async function sendMessage() {
    let input = document.getElementById("user-input");
    let message = input.value.trim();

    if (!message) return;

    addMessage("user", message);
    input.value = "";

    showTyping();

    // small delay so UI updates instantly
    await new Promise(resolve => setTimeout(resolve, 300));

    try {
        let response = await fetch("http://127.0.0.1:8000/chat", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ text: message })
        });

        let data = await response.json();

        hideTyping();

        setTimeout(() => {
            addMessage("bot", data.response);
        }, 500);

    } catch (error) {
        hideTyping();
        addMessage("bot", "Error: Cannot connect to server.");
    }
}


// add message
function addMessage(sender, text) {
    let chatBox = document.getElementById("chat-box");

    let msg = document.createElement("div");
    msg.classList.add("message", sender);
    msg.innerText = text;

    chatBox.appendChild(msg);

    chatBox.scrollTop = chatBox.scrollHeight;
}


// typing functions
function showTyping() {
    document.getElementById("typing").classList.remove("hidden");
}

function hideTyping() {
    document.getElementById("typing").classList.add("hidden");
}


// enter key support
document.addEventListener("DOMContentLoaded", function () {
    document.getElementById("user-input")
        .addEventListener("keypress", function (e) {
            if (e.key === "Enter") {
                sendMessage();
            }
        });
});