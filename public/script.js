document.addEventListener('DOMContentLoaded', () => {
  const chatForm = document.getElementById('chat-form');
  const userInput = document.getElementById('user-input');
  const chatBox = document.getElementById('chat-box');

  chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const userMessage = userInput.value.trim();
    if (!userMessage) {
      return;
    }

    // Add user's message to the chat box
    addMessageToChatBox('user', userMessage);

    // Show a temporary "Thinking..." bot message
    const thinkingMessageElement = addMessageToChatBox(
      'bot',
      'Thinking...',
      'thinking-message'
    );

    // Clear the input field
    userInput.value = '';

    try {
      // Send the user's message to the backend
      const response = await fetch('/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          conversation: [{ role: 'user', message: userMessage }],
        }),
      });

      // Replace the "Thinking..." message with the AI's reply or an error
      if (!response.ok) {
        thinkingMessageElement.textContent =
          'Failed to get response from server.';
        return;
      }

      const data = await response.json();

      if (data && data.data) {
        thinkingMessageElement.textContent = data.data;
      } else {
        thinkingMessageElement.textContent = 'Sorry, no response received.';
      }
    } catch (error) {
      console.error('Error fetching chat response:', error);
      thinkingMessageElement.textContent =
        'Failed to get response from server.';
    } finally {
      // Clean up the temporary ID
      thinkingMessageElement.id = '';
    }
  });

  /**
   * Adds a message to the chat box.
   * @param {string} role - The role of the message sender ('user' or 'bot').
   * @param {string} message - The message content.
   * @param {string} [id] - An optional ID for the message element.
   * @returns {HTMLElement} The created message element.
   */
  function addMessageToChatBox(role, message, id) {
    const messageElement = document.createElement('div');
    messageElement.classList.add(`message`, `${role}`);
    messageElement.textContent = message;
    if (id) {
      messageElement.id = id;
    }
    chatBox.appendChild(messageElement);
    // Scroll to the bottom of the chat box
    chatBox.scrollTop = chatBox.scrollHeight;
    return messageElement;
  }
});
