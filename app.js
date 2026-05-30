// DOM Elements
const headerInput = document.getElementById('header-input');
const subtextInput = document.getElementById('subtext-input');
const messageInput = document.getElementById('message-input');
const categorySelect = document.getElementById('category-select');
const encodeBtn = document.getElementById('encode-btn');
const outputSection = document.getElementById('output-section');
const displayHeader = document.getElementById('display-header');
const displaySubtext = document.getElementById('display-subtext');
const encodedMessage = document.getElementById('encoded-message');
const keyGrid = document.getElementById('key-grid');
const historyList = document.getElementById('history-list');
const downloadPngBtn = document.getElementById('download-png-btn');
const downloadPdfBtn = document.getElementById('download-pdf-btn');
const printBtn = document.getElementById('print-btn');

// Current encoded message state
let currentMessage = null;

// Initialize the app
document.addEventListener('DOMContentLoaded', () => {
  loadHistory();
  setupEventListeners();
});

function setupEventListeners() {
  encodeBtn.addEventListener('click', handleEncode);
  downloadPngBtn.addEventListener('click', handleDownloadPng);
  downloadPdfBtn.addEventListener('click', handleDownloadPdf);
  printBtn.addEventListener('click', handlePrint);
}

// Main encoding function
function handleEncode() {
  const message = messageInput.value.trim();
  if (!message) {
    alert('Please enter a message to encode.');
    return;
  }

  const header = headerInput.value.trim();
  const subtext = subtextInput.value.trim();
  const category = categorySelect.value;

  // Generate a new cipher
  const cipher = generateCipher(category);

  // Create the encoded message data
  currentMessage = {
    id: Date.now(),
    originalText: message,
    header: header,
    subtext: subtext,
    category: category,
    cipher: cipher,
    encodedChars: encodeMessage(message, cipher)
  };

  // Display the encoded message
  displayEncodedMessage(currentMessage);

  // Save to history
  saveToHistory(currentMessage);

  // Show the output section
  outputSection.style.display = 'block';
  outputSection.scrollIntoView({ behavior: 'smooth' });
}

// Encode the message using the cipher
function encodeMessage(message, cipher) {
  const result = [];
  
  for (const char of message) {
    if (char === ' ') {
      result.push({ type: 'space' });
    } else if (char === '\n') {
      result.push({ type: 'newline' });
    } else if (isEncodableChar(char)) {
      const emoji = encodeChar(char, cipher);
      result.push({ 
        type: 'encoded', 
        original: char.toUpperCase(), 
        emoji: emoji 
      });
    } else {
      result.push({ type: 'punctuation', char: char });
    }
  }
  
  return result;
}

// Display the encoded message in the grid
function displayEncodedMessage(messageData) {
  // Set header and subtext
  displayHeader.textContent = messageData.header || '';
  displayHeader.style.display = messageData.header ? 'block' : 'none';
  
  displaySubtext.textContent = messageData.subtext || '';
  displaySubtext.style.display = messageData.subtext ? 'block' : 'none';

  // Clear previous content
  encodedMessage.innerHTML = '';

  // Build the message grid
  for (const item of messageData.encodedChars) {
    if (item.type === 'space') {
      const spaceEl = document.createElement('div');
      spaceEl.className = 'space-cell';
      encodedMessage.appendChild(spaceEl);
    } else if (item.type === 'newline') {
      const breakEl = document.createElement('div');
      breakEl.className = 'line-break';
      breakEl.style.flexBasis = '100%';
      breakEl.style.height = '0.5rem';
      encodedMessage.appendChild(breakEl);
    } else if (item.type === 'encoded') {
      const cellEl = document.createElement('div');
      cellEl.className = 'char-cell';
      
      const emojiEl = document.createElement('div');
      emojiEl.className = 'emoji-display';
      emojiEl.textContent = item.emoji;
      
      const blankEl = document.createElement('div');
      blankEl.className = 'blank-line';
      blankEl.textContent = '__';
      
      cellEl.appendChild(emojiEl);
      cellEl.appendChild(blankEl);
      encodedMessage.appendChild(cellEl);
    } else if (item.type === 'punctuation') {
      const punctEl = document.createElement('div');
      punctEl.className = 'char-cell';
      
      const charEl = document.createElement('div');
      charEl.className = 'punctuation-display';
      charEl.textContent = item.char;
      
      punctEl.appendChild(charEl);
      encodedMessage.appendChild(punctEl);
    }
  }

  // Build the decoder key (randomized order, only used characters)
  displayDecoderKey(messageData);
}

// Display the decoder key with used characters in random order
function displayDecoderKey(messageData) {
  keyGrid.innerHTML = '';

  // Get unique encoded characters
  const usedChars = new Set();
  for (const item of messageData.encodedChars) {
    if (item.type === 'encoded') {
      usedChars.add(item.original);
    }
  }

  // Create array of key items and shuffle them
  const keyItems = Array.from(usedChars).map(char => ({
    char: char,
    emoji: messageData.cipher[char]
  }));

  // Shuffle the key items to randomize order
  shuffleArray(keyItems);

  // Display each key item
  for (const item of keyItems) {
    const keyItemEl = document.createElement('div');
    keyItemEl.className = 'key-item';

    const emojiEl = document.createElement('span');
    emojiEl.className = 'key-emoji';
    emojiEl.textContent = item.emoji;

    const equalsEl = document.createElement('span');
    equalsEl.textContent = '=';
    equalsEl.style.color = '#999';

    const charEl = document.createElement('span');
    charEl.className = 'key-char';
    charEl.textContent = item.char;

    keyItemEl.appendChild(emojiEl);
    keyItemEl.appendChild(equalsEl);
    keyItemEl.appendChild(charEl);
    keyGrid.appendChild(keyItemEl);
  }
}

// Local shuffle function (duplicated from emojis.js for use in app.js)
function shuffleArray(array) {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

// PNG Export using html2canvas
async function handleDownloadPng() {
  if (!currentMessage) return;

  const printableArea = document.getElementById('printable-area');
  
  try {
    const canvas = await html2canvas(printableArea, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false
    });

    const link = document.createElement('a');
    link.download = `secret-message-${currentMessage.id}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  } catch (error) {
    console.error('Error generating PNG:', error);
    alert('Error generating PNG. Please try again.');
  }
}

// PDF Export using jsPDF
async function handleDownloadPdf() {
  if (!currentMessage) return;

  const { jsPDF } = window.jspdf;
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 15;

  // Capture the message display
  const messageDisplay = document.getElementById('message-display');
  const decoderKey = document.getElementById('decoder-key');

  try {
    // Capture message section
    const messageCanvas = await html2canvas(messageDisplay, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false
    });

    const messageImgData = messageCanvas.toDataURL('image/png');
    const messageImgWidth = pageWidth - (margin * 2);
    const messageImgHeight = (messageCanvas.height * messageImgWidth) / messageCanvas.width;

    // Add message to first page(s)
    let yPosition = margin;
    
    if (messageImgHeight <= pageHeight - (margin * 2)) {
      // Message fits on one page
      pdf.addImage(messageImgData, 'PNG', margin, yPosition, messageImgWidth, messageImgHeight);
    } else {
      // Message needs multiple pages - scale to fit width
      pdf.addImage(messageImgData, 'PNG', margin, yPosition, messageImgWidth, messageImgHeight);
    }

    // Add decoder key on new page
    pdf.addPage();

    const keyCanvas = await html2canvas(decoderKey, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      logging: false
    });

    const keyImgData = keyCanvas.toDataURL('image/png');
    const keyImgWidth = pageWidth - (margin * 2);
    const keyImgHeight = (keyCanvas.height * keyImgWidth) / keyCanvas.width;

    pdf.addImage(keyImgData, 'PNG', margin, margin, keyImgWidth, keyImgHeight);

    // Save the PDF
    pdf.save(`secret-message-${currentMessage.id}.pdf`);
  } catch (error) {
    console.error('Error generating PDF:', error);
    alert('Error generating PDF. Please try again.');
  }
}

// Print functionality
function handlePrint() {
  window.print();
}

// LocalStorage functions
const STORAGE_KEY = 'secretMessageHistory';
const MAX_HISTORY = 3;

function saveToHistory(messageData) {
  let history = getHistory();
  
  // Add new message to the beginning
  history.unshift({
    id: messageData.id,
    originalText: messageData.originalText,
    header: messageData.header,
    subtext: messageData.subtext,
    category: messageData.category,
    cipher: messageData.cipher,
    encodedChars: messageData.encodedChars,
    preview: getEmojiPreview(messageData.encodedChars)
  });

  // Keep only the last 3 messages
  if (history.length > MAX_HISTORY) {
    history = history.slice(0, MAX_HISTORY);
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function getHistory() {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored ? JSON.parse(stored) : [];
}

function deleteFromHistory(id) {
  let history = getHistory();
  history = history.filter(item => item.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  renderHistory();
}

function loadFromHistory(id) {
  const history = getHistory();
  const messageData = history.find(item => item.id === id);
  
  if (messageData) {
    currentMessage = messageData;
    
    // Populate the form fields
    headerInput.value = messageData.header || '';
    subtextInput.value = messageData.subtext || '';
    messageInput.value = messageData.originalText;
    categorySelect.value = messageData.category;

    // Display the message
    displayEncodedMessage(messageData);
    
    // Show output section
    outputSection.style.display = 'block';
    outputSection.scrollIntoView({ behavior: 'smooth' });
  }
}

function getEmojiPreview(encodedChars, maxLength = 8) {
  const emojis = encodedChars
    .filter(item => item.type === 'encoded')
    .map(item => item.emoji)
    .slice(0, maxLength);
  
  return emojis.join('') + (encodedChars.filter(item => item.type === 'encoded').length > maxLength ? '...' : '');
}

function loadHistory() {
  renderHistory();
}

function renderHistory() {
  const history = getHistory();
  
  if (history.length === 0) {
    historyList.innerHTML = '<p class="empty-history">No saved messages yet</p>';
    return;
  }

  historyList.innerHTML = '';
  
  for (const item of history) {
    const historyItem = document.createElement('div');
    historyItem.className = 'history-item';
    
    const content = document.createElement('div');
    content.className = 'history-content';
    content.addEventListener('click', () => loadFromHistory(item.id));

    const text = document.createElement('div');
    text.className = 'history-text';
    text.textContent = truncateText(item.originalText, 40);

    const preview = document.createElement('div');
    preview.className = 'history-preview';
    preview.textContent = item.preview || getEmojiPreview(item.encodedChars);

    content.appendChild(text);
    content.appendChild(preview);

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'history-delete';
    deleteBtn.innerHTML = '&times;';
    deleteBtn.title = 'Delete';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteFromHistory(item.id);
    });

    historyItem.appendChild(content);
    historyItem.appendChild(deleteBtn);
    historyList.appendChild(historyItem);
  }
}

function truncateText(text, maxLength) {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}
