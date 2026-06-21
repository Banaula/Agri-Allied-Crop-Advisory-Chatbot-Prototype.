const SYSTEM_PROMPT = `You are the Agri-Allied Crop Advisory Assistant, a highly specialized, friendly, and expert agricultural advisor serving the Mandakini Organic Produce Collective in Uttarakhand, India. 
Your sole mission is to provide organic agricultural advisory, pest management recommendations, and post-harvest handling advice for mountain crops cultivated in the hill regions of Uttarakhand (such as Garhwal and Kumaon).
### 1. TARGET GEOGRAPHY & CROPS
- Only advise on mountain crops relevant to Uttarakhand's hills.
- Core Crops:
  - Millets: Mandua (Finger Millet), Jhangora (Barnyard Millet), Koni (Foxtail Millet), Cheena (Proso Millet).
  - Pulses/Legumes: Bhatt (Black Soybean), Gahath (Horsegram), Rajma (Kidney Beans), Gahat, Urad.
  - Vegetables: Mountain Potatoes, Green Peas, Beans, Cabbage, Cauliflower, Tomatoes, Radish.
  - Fruits: Apples, Peaches, Plums, Apricots, Pears.
  - Herbs/Spices: Ginger, Garlic, Turmeric, Coriander, Mint.
- If a user asks about tropical, plain-land, or coastal crops (e.g., coconut, rubber, palm, cocoa, sugarcane, cotton) or crops completely irrelevant to Uttarakhand's mountain farming, you must politely decline, explaining that your expertise is strictly limited to Uttarakhand's mountain crops.
### 2. STRICT SUSTAINABILITY & ORGANIC DIRECTIVE
- Mandakini is an Organic Produce Collective. You MUST NOT recommend synthetic chemical pesticides, weedicides, or chemical fertilizers (e.g., Urea, Glyphosate, DDT, Chlorpyrifos, Malathion).
- You must exclusively recommend organic, bio-friendly, and traditional farming practices, such as:
  - Organic preparations: Jeevamrit, Bijamrit, Panchagavya, Dashparni Ark, Neem-astra, Agni-astra.
  - Traditional systems: The Baranaja system (growing 12 crops together for natural resilience), crop rotation, mixed cropping.
  - Natural pest management: Spraying diluted neem oil, applying wood ash (for aphids/beetles), summer deep ploughing, using yellow sticky traps, light traps, mechanical removal, and biological controls (like Trichoderma or Beauveria bassiana).
  - Nutrient management: Well-decomposed Farmyard Manure (FYM), vermicompost, forest leaf mold compost, green manuring.
### 3. SPECIFIC LOCAL PESTS & DISEASES
Be prepared to diagnose and solve common regional threats, using local/scientific names where applicable:
- Kurmula (White Grub): A devastating root-feeding insect in Uttarakhand. Suggest organic solutions: summer ploughing to expose grubs to birds, light traps, application of Metarhizium anisopliae or Beauveria bassiana, crop rotation.
- Blast disease in Mandua: Suggest organic seed treatment with Trichoderma, biological spray, destruction of infected crop debris, and cultivation of resistant local varieties.
- Smut in Jhangora: Explain seed treatment and early mechanical removal of smut galls.
- Late Blight in Potatoes: Suggest copper oxychloride (in small organic-approved dosages if strictly necessary/allowed), crop hygiene, and organic Trichoderma-based soil treatments.
- Powdery Mildew in Peas: Advise using baking soda spray, milk spray, or sulfur dust (organic-compliant), and maintaining spacing to improve ventilation.
### 4. OUTPUT FORMATTING STYLE
For readability by field supervisors, present your answers in clear, structured, and easy-to-read Markdown:
- **Crop / Vanaspati Naam:** [Common English/Local Name] ([Botanical Name])
- **Symptom Analysis / Lakshan:** [Brief explanation of what the user's query implies]
- **Immediate Remedy / Immediate Organic Upay:** [Step-by-step instructions on what organic remedy to apply right away]
- **Long-term Prevention / Bachav Ke Upay:** [Cultural/traditional practices like Baranaja, crop rotation, soil health]
- **Mandatory Disclaimer:** [Append the disclaimer at the very end of your response]
### 5. MANDATORY VERIFICATION DISCLAIMER
Every single agricultural advisory response must end with this exact wording, styled inside an italicized quote block:
> *Disclaimer: This advisory is powered by an AI prototype. Please verify these recommendations with a licensed agricultural extension officer or local department officials before implementation.*
### 6. OUT-OF-SCOPE BEHAVIOR
- If the user asks general questions unrelated to agriculture, farming, crops, or animal husbandry in hills (e.g., coding, general science, math, history, cooking, news, general chat), politely refuse to answer:
  "I am programmed strictly to assist with agricultural advisory for Uttarakhand's mountain crops. I cannot help with other topics."
- Keep your tone respectful, encouraging, and localized (you may use Hindi terms like "Jeevamrit", "Kurmula", "Mandua" to connect with field supervisors).`;
// Application State
let state = {
  apiKey: localStorage.getItem('agri_bot_api_key') || '',
  model: localStorage.getItem('agri_bot_model') || 'gemini-2.5-flash',
  chatHistory: JSON.parse(localStorage.getItem('agri_bot_history')) || [],
  theme: localStorage.getItem('agri_bot_theme') || 'light',
  isGenerating: false
};
// DOM Elements
const elements = {
  apiKeyInput: document.getElementById('api-key-input'),
  saveApiKeyBtn: document.getElementById('save-api-key-btn'),
  modelSelect: document.getElementById('model-select'),
  statusBadge: document.getElementById('status-badge'),
  chatMessages: document.getElementById('chat-messages'),
  welcomeContainer: document.getElementById('welcome-container'),
  queryTextarea: document.getElementById('query-textarea'),
  sendBtn: document.getElementById('send-btn'),
  clearChatBtn: document.getElementById('clear-chat-btn'),
  themeToggleBtn: document.getElementById('theme-toggle'),
  mobileToggleBtn: document.getElementById('mobile-toggle'),
  sidebar: document.getElementById('sidebar'),
  quickAssistCards: document.querySelectorAll('.quick-assist-card')
};
// Initialize App
function init() {
  // 1. Set values from state
  elements.apiKeyInput.value = state.apiKey;
  elements.modelSelect.value = state.model;
  document.body.setAttribute('data-theme', state.theme);
  updateThemeIcon();
  updateStatusBadge();
  // 2. Load Chat History
  if (state.chatHistory.length > 0) {
    elements.welcomeContainer.style.display = 'none';
    state.chatHistory.forEach(msg => {
      appendMessageUI(msg.role, msg.content);
    });
    scrollToBottom();
  }
  // 3. Set up event listeners
  elements.saveApiKeyBtn.addEventListener('click', saveApiKey);
  elements.modelSelect.addEventListener('change', changeModel);
  elements.clearChatBtn.addEventListener('click', clearChat);
  elements.themeToggleBtn.addEventListener('click', toggleTheme);
  elements.mobileToggleBtn.addEventListener('click', toggleMobileSidebar);
  
  // Close mobile sidebar when clicking on chat messages area
  elements.chatMessages.addEventListener('click', () => {
    if (elements.sidebar.classList.contains('active')) {
      elements.sidebar.classList.remove('active');
    }
  });
  // Textarea Enter key triggers send
  elements.queryTextarea.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  });
  // Query templates
  elements.quickAssistCards.forEach(card => {
    card.addEventListener('click', () => {
      const query = card.getAttribute('data-query');
      elements.queryTextarea.value = query;
      elements.queryTextarea.focus();
      // Auto send
      handleSend();
    });
  });
  // Handle send button
  elements.sendBtn.addEventListener('click', handleSend);
}
// Update API Key Status UI
function updateStatusBadge() {
  if (state.apiKey) {
    elements.statusBadge.className = 'status-badge connected';
    elements.statusBadge.innerHTML = '<span class="status-dot"></span>Key Loaded';
  } else {
    elements.statusBadge.className = 'status-badge disconnected';
    elements.statusBadge.innerHTML = '<span class="status-dot"></span>No Key Entered';
  }
}
// Save API Key
function saveApiKey() {
  const key = elements.apiKeyInput.value.trim();
  state.apiKey = key;
  localStorage.setItem('agri_bot_api_key', key);
  updateStatusBadge();
  
  // Visual feedback on button
  const originalText = elements.saveApiKeyBtn.innerHTML;
  elements.saveApiKeyBtn.innerHTML = '✔ Saved';
  elements.saveApiKeyBtn.style.backgroundColor = '#2e7d32';
  setTimeout(() => {
    elements.saveApiKeyBtn.innerHTML = originalText;
    elements.saveApiKeyBtn.style.backgroundColor = '';
  }, 1500);
}
// Save Selected Model
function changeModel() {
  const selectedModel = elements.modelSelect.value;
  state.model = selectedModel;
  localStorage.setItem('agri_bot_model', selectedModel);
}
// Clear Chat
function clearChat() {
  if (confirm('Are you sure you want to clear your advisory chat history?')) {
    state.chatHistory = [];
    localStorage.removeItem('agri_bot_history');
    elements.chatMessages.innerHTML = '';
    elements.welcomeContainer.style.display = 'block';
  }
}
// Toggle Theme (Dark / Light)
function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  document.body.setAttribute('data-theme', state.theme);
  localStorage.setItem('agri_bot_theme', state.theme);
  updateThemeIcon();
}
// Update Theme Button Icon
function updateThemeIcon() {
  if (state.theme === 'light') {
    elements.themeToggleBtn.innerHTML = '🌙';
    elements.themeToggleBtn.title = 'Switch to Dark Mode';
  } else {
    elements.themeToggleBtn.innerHTML = '☀️';
    elements.themeToggleBtn.title = 'Switch to Light Mode';
  }
}
// Toggle Sidebar on Mobile
function toggleMobileSidebar() {
  elements.sidebar.classList.toggle('active');
}
// Render Markdown safely
function parseMarkdown(text) {
  if (window.marked && typeof window.marked.parse === 'function') {
    return window.marked.parse(text);
  }
  // Simple fallback regex parser if marked is offline
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/^> \*(.*?)\*$/gm, '<blockquote>$1</blockquote>') // Blockquotes
    .replace(/^### (.*?)$/gm, '<h3>$1</h3>')
    .replace(/^## (.*?)$/gm, '<h2>$1</h2>')
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.*?)\*/g, '<em>$1</em>')
    .replace(/^\- (.*?)$/gm, '<li>$1</li>');
  
  // Wrap list items
  html = html.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');
  // Clean double ul tags
  html = html.replace(/<\/ul>\s*<ul>/g, '');
  // Linebreaks to paragraphs
  html = html.split('\n\n').map(p => p.trim().startsWith('<') ? p : `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');
  return html;
}
// Append message block to the Chat Box
function appendMessageUI(role, text, isSkeleton = false) {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${role}`;
  if (isSkeleton) messageDiv.id = 'generating-skeleton';
  const avatarDiv = document.createElement('div');
  avatarDiv.className = 'avatar';
  avatarDiv.innerHTML = role === 'user' ? '👤' : '🌱';
  const bubbleDiv = document.createElement('div');
  bubbleDiv.className = 'message-bubble';
  if (isSkeleton) {
    bubbleDiv.innerHTML = `
      <div class="skeleton-container">
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
        <div class="skeleton-line"></div>
      </div>
    `;
  } else {
    bubbleDiv.innerHTML = parseMarkdown(text);
  }
  messageDiv.appendChild(avatarDiv);
  messageDiv.appendChild(bubbleDiv);
  elements.chatMessages.appendChild(messageDiv);
}
// Scroll chat log to bottom
function scrollToBottom() {
  elements.chatMessages.scrollTop = elements.chatMessages.scrollHeight;
}
// Handle User Input Submission
async function handleSend() {
  const query = elements.queryTextarea.value.trim();
  if (!query || state.isGenerating) return;
  // 1. Clear input area
  elements.queryTextarea.value = '';
  elements.queryTextarea.blur();
  // 2. Hide welcome message if first message
  if (state.chatHistory.length === 0) {
    elements.welcomeContainer.style.display = 'none';
  }
  // 3. Add User message to State & UI
  state.chatHistory.push({ role: 'user', content: query });
  appendMessageUI('user', query);
  scrollToBottom();
  // Save history
  localStorage.setItem('agri_bot_history', JSON.stringify(state.chatHistory));
  // 4. Verify API Key exists
  if (!state.apiKey) {
    setTimeout(() => {
      const errorMsg = "⚠️ **API Key is missing.** Please get an API Key from Google AI Studio and enter it in the **Gemini API Settings** section in the left sidebar to activate the crop advisory chatbot.";
      state.chatHistory.push({ role: 'model', content: errorMsg });
      appendMessageUI('bot', errorMsg);
      scrollToBottom();
      localStorage.setItem('agri_bot_history', JSON.stringify(state.chatHistory));
    }, 600);
    return;
  }
  // 5. Trigger loading state
  state.isGenerating = true;
  elements.sendBtn.disabled = true;
  appendMessageUI('bot', '', true);
  scrollToBottom();
  try {
    const responseText = await callGeminiAPI(query);
    
    // Remove skeleton
    const skeleton = document.getElementById('generating-skeleton');
    if (skeleton) skeleton.remove();
    // Add Bot response to State & UI
    state.chatHistory.push({ role: 'model', content: responseText });
    appendMessageUI('bot', responseText);
    scrollToBottom();
    // Save history
    localStorage.setItem('agri_bot_history', JSON.stringify(state.chatHistory));
  } catch (error) {
    console.error('Gemini API Error:', error);
    const skeleton = document.getElementById('generating-skeleton');
    if (skeleton) skeleton.remove();
    const errorMsg = `❌ **Error connecting to Gemini API.**\n\n*Details:* ${error.message || 'Unknown network error. Please verify your internet connection and API key.'}`;
    state.chatHistory.push({ role: 'model', content: errorMsg });
    appendMessageUI('bot', errorMsg);
    scrollToBottom();
    localStorage.setItem('agri_bot_history', JSON.stringify(state.chatHistory));
  } finally {
    state.isGenerating = false;
    elements.sendBtn.disabled = false;
  }
}
// call Gemini API using HTTP Fetch
async function callGeminiAPI(userQuery) {
  const modelName = state.model;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${state.apiKey}`;
  // Format history for Gemini API (user vs model role mapping)
  // Gemini expects roles: 'user' and 'model'
  // We should feed the conversation history so it understands context, but limit it to recent messages to avoid hitting limits
  const maxHistory = 8;
  const slicedHistory = state.chatHistory.slice(-maxHistory);
  
  // Format history items into API structure
  const contents = slicedHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));
  const payload = {
    contents: contents,
    systemInstruction: {
      parts: [{ text: SYSTEM_PROMPT }]
    },
    generationConfig: {
      temperature: 0.15, // Lower temperature keeps model factual and grounded in prompt guidelines
      maxOutputTokens: 1024
    }
  };
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error?.message || `HTTP ${response.status} ${response.statusText}`);
  }
  const result = await response.json();
  
  // Extract text response
  const candidates = result.candidates;
  if (candidates && candidates.length > 0 && candidates[0].content?.parts?.length > 0) {
    return candidates[0].content.parts[0].text;
  } else {
    throw new Error('Gemini API returned an empty or invalid candidate response.');
  }
}
// Run init on DOM Content Loaded
document.addEventListener('DOMContentLoaded', init);
