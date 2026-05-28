// State Management
const State = {
    sources: [],
    activeSources: new Set(),
    selectedBriefingFile: null,
    notes: [],
    chatHistory: [],
    retrievedChunks: [],
    podcastScript: null,
    podcastPlaying: false,
    podcastSpeechIndex: 0,
    activeUtterance: null,
    voices: {
        hostA: null, // Male/Deft voice
        hostB: null  // Female/Articulate voice
    },
    
    // Interactive Studio State extensions
    slides: [],
    currentSlideIndex: 0,
    videoScenes: [],
    currentVideoSceneIndex: 0,
    videoPlaying: false,
    flashcards: [],
    currentFlashcardIndex: 0,
    quizQuestions: [],
    currentQuizQuestionIndex: 0,
    selectedQuizOption: null,
    quizSubmitted: false,
    quizScore: 0,
    infographicData: [],
    dataTableData: { headers: [], rows: [] }
};

// UI Elements
const els = {
    uploader: document.getElementById('file-uploader'),
    sourcesList: document.getElementById('sources-list-el'),
    emptySources: document.getElementById('empty-sources-message'),
    sourceCountBadge: document.getElementById('source-count-badge'),
    
    // Select All
    selectAllCheckbox: document.getElementById('select-all-checkbox'),
    btnSelectAllSources: document.getElementById('btn-select-all-sources'),
    
    // Audio Overview Card
    cardAudioOverview: document.getElementById('card-audio-overview'),
    
    // Flowchart Visualizer
    cardFlowchartOverview: document.getElementById('card-flowchart-overview'),
    flowchartModal: document.getElementById('flowchart-modal'),
    flowchartModalBackdrop: document.getElementById('flowchart-modal-backdrop'),
    btnCloseFlowchartModal: document.getElementById('btn-close-flowchart-modal'),
    btnFlowchartDownload: document.getElementById('btn-flowchart-download'),
    flowchartRenderer: document.getElementById('flowchart-renderer'),
    flowchartLoading: document.getElementById('flowchart-loading'),
    
    // Briefing
    briefingEmpty: document.getElementById('briefing-empty-state'),
    briefingLoading: document.getElementById('briefing-loading-state'),
    briefingContent: document.getElementById('briefing-content'),
    briefingDocTitle: document.getElementById('briefing-doc-title'),
    briefingSummary: document.getElementById('briefing-summary'),
    briefingTakeaways: document.getElementById('briefing-takeaways'),
    
    // Podcast Widget
    podcastLoading: document.getElementById('podcast-loading'),
    podcastPlayerDeck: document.getElementById('podcast-player-deck'),
    btnPodcastPlay: document.getElementById('btn-podcast-play'),
    btnPodcastStop: document.getElementById('btn-podcast-stop'),
    podcastTranscript: document.getElementById('podcast-transcript-el'),
    podcastProgress: document.getElementById('podcast-progress'),
    podcastTimeCur: document.getElementById('podcast-time-cur'),
    podcastTimeTotal: document.getElementById('podcast-time-total'),
    speakerLabel: document.getElementById('speaker-label'),
    waveformCanvas: document.getElementById('waveform-canvas'),
    
    // Chat Panel
    chatHistory: document.getElementById('chat-history-el'),
    chatInput: document.getElementById('chat-input'),
    btnSendMessage: document.getElementById('btn-send-message'),
    suggestionPills: document.querySelectorAll('.suggestion-pill'),
    citationDrawer: document.getElementById('citation-drawer'),
    btnCloseDrawer: document.getElementById('btn-close-drawer'),
    citationSourceName: document.getElementById('citation-source-name'),
    citationRelevanceScore: document.getElementById('citation-relevance-score'),
    citationExcerptText: document.getElementById('citation-excerpt-text'),
    
    // Notes Panel
    notesEmpty: document.getElementById('notes-empty-state'),
    notesGrid: document.getElementById('notes-grid-el'),
    btnAddNote: document.getElementById('btn-add-note'),
    
    // Modal
    previewModal: document.getElementById('preview-modal'),
    previewModalBackdrop: document.getElementById('preview-modal-backdrop'),
    btnCloseModal: document.getElementById('btn-close-modal'),
    modalDocTitle: document.getElementById('modal-doc-title'),
    modalDocContent: document.getElementById('modal-doc-content'),
    modalSearchInput: document.getElementById('modal-search-input'),

    // Slides
    cardSlidesOverview: document.getElementById('card-slides-overview'),
    slidesModal: document.getElementById('slides-modal'),
    slidesModalBackdrop: document.getElementById('slides-modal-backdrop'),
    btnCloseSlidesModal: document.getElementById('btn-close-slides-modal'),
    slideContentContainer: document.getElementById('slide-content-container'),
    btnSlidePrev: document.getElementById('btn-slide-prev'),
    btnSlideNext: document.getElementById('btn-slide-next'),
    slideProgressIndicator: document.getElementById('slide-progress-indicator'),
    slideNotesText: document.getElementById('slide-notes-text'),

    // Video
    cardVideoOverview: document.getElementById('card-video-overview'),
    videoModal: document.getElementById('video-modal'),
    videoModalBackdrop: document.getElementById('video-modal-backdrop'),
    btnCloseVideoModal: document.getElementById('btn-close-video-modal'),
    avatarA: document.getElementById('avatar-a'),
    avatarB: document.getElementById('avatar-b'),
    videoVisualText: document.getElementById('video-visual-text'),
    videoSubtitleText: document.getElementById('video-subtitle-text'),
    btnVideoPlay: document.getElementById('btn-video-play'),
    btnVideoStop: document.getElementById('btn-video-stop'),
    videoProgress: document.getElementById('video-progress'),
    videoTimeCur: document.getElementById('video-time-cur'),
    videoTimeTotal: document.getElementById('video-time-total'),

    // Reports
    cardReportsOverview: document.getElementById('card-reports-overview'),
    reportsModal: document.getElementById('reports-modal'),
    reportsModalBackdrop: document.getElementById('reports-modal-backdrop'),
    btnCloseReportsModal: document.getElementById('btn-close-reports-modal'),
    btnReportPrint: document.getElementById('btn-report-print'),
    reportRenderedMarkdown: document.getElementById('report-rendered-markdown'),

    // Flashcards
    cardFlashcardsOverview: document.getElementById('card-flashcards-overview'),
    flashcardsModal: document.getElementById('flashcards-modal'),
    flashcardsModalBackdrop: document.getElementById('flashcards-modal-backdrop'),
    btnCloseFlashcardsModal: document.getElementById('btn-close-flashcards-modal'),
    flashcardCardEl: document.getElementById('flashcard-card-el'),
    flashcardFrontText: document.getElementById('flashcard-front-text'),
    flashcardBackText: document.getElementById('flashcard-back-text'),
    flashcardDeckIndicator: document.getElementById('flashcard-deck-indicator'),
    btnFlashcardPrev: document.getElementById('btn-flashcard-prev'),
    btnFlashcardNext: document.getElementById('btn-flashcard-next'),
    btnFlashcardKnow: document.getElementById('btn-flashcard-know'),

    // Quiz
    cardQuizOverview: document.getElementById('card-quiz-overview'),
    quizModal: document.getElementById('quiz-modal'),
    quizModalBackdrop: document.getElementById('quiz-modal-backdrop'),
    btnCloseQuizModal: document.getElementById('btn-close-quiz-modal'),
    quizProgressIndicator: document.getElementById('quiz-progress-indicator'),
    quizQuestionText: document.getElementById('quiz-question-text'),
    quizOptionsContainer: document.getElementById('quiz-options-container'),
    quizExplanationBox: document.getElementById('quiz-explanation-box'),
    quizExplanationText: document.getElementById('quiz-explanation-text'),
    btnQuizSubmit: document.getElementById('btn-quiz-submit'),
    btnQuizNext: document.getElementById('btn-quiz-next'),

    // Infographic
    cardInfographicOverview: document.getElementById('card-infographic-overview'),
    infographicModal: document.getElementById('infographic-modal'),
    infographicModalBackdrop: document.getElementById('infographic-modal-backdrop'),
    btnCloseInfographicModal: document.getElementById('btn-close-infographic-modal'),
    infographicGridContainer: document.getElementById('infographic-grid-container'),

    // DataTable
    cardDataTableOverview: document.getElementById('card-datatable-overview'),
    datatableModal: document.getElementById('datatable-modal'),
    datatableModalBackdrop: document.getElementById('datatable-modal-backdrop'),
    btnCloseDatatableModal: document.getElementById('btn-close-datatable-modal'),
    btnDatatableExport: document.getElementById('btn-datatable-export'),
    datatableRowCounter: document.getElementById('datatable-row-counter'),
    datatableSearchInput: document.getElementById('datatable-search-input'),
    datatableTableEl: document.getElementById('datatable-table-el')
};

// Canvas Waveform Context
let waveformCtx = null;
let animationFrameId = null;
let wavePhase = 0;

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    // Initialise Lucide icons
    lucide.createIcons();
    
    // Event Listeners setup
    setupEventListeners();
    
    // Load components
    fetchSources();
    fetchNotes();
    try { initSpeechVoices(); } catch(e) { console.warn('Speech init skipped:', e); }
    try { initWaveformCanvas(); } catch(e) { console.warn('Waveform init skipped:', e); }
}

// Event Listeners Setup
function setupEventListeners() {
    // File upload
    els.uploader.addEventListener('change', handleFileUpload);
    
    // Select All Toggle
    if (els.selectAllCheckbox) {
        els.selectAllCheckbox.addEventListener('change', (e) => {
            const checked = e.target.checked;
            State.sources.forEach(source => {
                if (checked) {
                    State.activeSources.add(source.name);
                } else {
                    State.activeSources.delete(source.name);
                }
            });
            renderSources();
            toggleSendButton();
        });
    }
    
    if (els.btnSelectAllSources) {
        els.btnSelectAllSources.addEventListener('click', () => {
            if (els.selectAllCheckbox) {
                els.selectAllCheckbox.checked = !els.selectAllCheckbox.checked;
                els.selectAllCheckbox.dispatchEvent(new Event('change'));
            }
        });
    }
    
    // Suggestion prompt card click triggers
    els.suggestionPills.forEach(pill => {
        pill.addEventListener('click', () => {
            const promptText = pill.getAttribute('data-prompt');
            els.chatInput.value = promptText;
            els.chatInput.focus();
            toggleSendButton();
            // Automatically submit suggest questions!
            sendMessage();
        });
    });
    
    // Chat Textarea auto-resize & input triggers
    els.chatInput.addEventListener('input', () => {
        els.chatInput.style.height = 'auto';
        els.chatInput.style.height = Math.min(els.chatInput.scrollHeight, 80) + 'px';
        toggleSendButton();
    });
    
    els.chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });
    
    els.btnSendMessage.addEventListener('click', sendMessage);
    
    // Citation Drawer Close
    els.btnCloseDrawer.addEventListener('click', () => {
        els.citationDrawer.classList.add('hidden');
    });
    
    // Modal Close
    els.btnCloseModal.addEventListener('click', closeModal);
    els.previewModalBackdrop.addEventListener('click', closeModal);
    els.modalSearchInput.addEventListener('input', handleModalSearch);
    
    // Notes CRUD
    els.btnAddNote.addEventListener('click', () => createCustomNote());
    
    // Podcast Actions
    if (els.cardAudioOverview) {
        els.cardAudioOverview.addEventListener('click', generatePodcast);
    }
    if (els.btnPodcastPlay) els.btnPodcastPlay.addEventListener('click', togglePodcastPlayback);
    if (els.btnPodcastStop) els.btnPodcastStop.addEventListener('click', stopPodcastPlayback);
    
    // Flowchart Actions
    if (els.cardFlowchartOverview) {
        els.cardFlowchartOverview.addEventListener('click', generateFlowchart);
    }
    if (els.btnCloseFlowchartModal) {
        els.btnCloseFlowchartModal.addEventListener('click', closeFlowchartModal);
    }
    if (els.flowchartModalBackdrop) {
        els.flowchartModalBackdrop.addEventListener('click', closeFlowchartModal);
    }
    if (els.btnFlowchartDownload) {
        els.btnFlowchartDownload.addEventListener('click', downloadFlowchartImage);
    }

    // Slides Triggers
    if (els.cardSlidesOverview) els.cardSlidesOverview.addEventListener('click', openSlidesDeck);
    if (els.btnCloseSlidesModal) els.btnCloseSlidesModal.addEventListener('click', () => els.slidesModal.classList.add('hidden'));
    if (els.slidesModalBackdrop) els.slidesModalBackdrop.addEventListener('click', () => els.slidesModal.classList.add('hidden'));
    if (els.btnSlidePrev) els.btnSlidePrev.addEventListener('click', showPrevSlide);
    if (els.btnSlideNext) els.btnSlideNext.addEventListener('click', showNextSlide);

    // Video Triggers
    if (els.cardVideoOverview) els.cardVideoOverview.addEventListener('click', openVideoOverview);
    if (els.btnCloseVideoModal) els.btnCloseVideoModal.addEventListener('click', closeVideoOverview);
    if (els.videoModalBackdrop) els.videoModalBackdrop.addEventListener('click', closeVideoOverview);
    if (els.btnVideoPlay) els.btnVideoPlay.addEventListener('click', toggleVideoPlayback);
    if (els.btnVideoStop) els.btnVideoStop.addEventListener('click', stopVideoPlayback);

    // Reports Triggers
    if (els.cardReportsOverview) els.cardReportsOverview.addEventListener('click', openReportsOverview);
    if (els.btnCloseReportsModal) els.btnCloseReportsModal.addEventListener('click', () => els.reportsModal.classList.add('hidden'));
    if (els.reportsModalBackdrop) els.reportsModalBackdrop.addEventListener('click', () => els.reportsModal.classList.add('hidden'));
    if (els.btnReportPrint) els.btnReportPrint.addEventListener('click', () => window.print());

    // Flashcards Triggers
    if (els.cardFlashcardsOverview) els.cardFlashcardsOverview.addEventListener('click', openFlashcards);
    if (els.btnCloseFlashcardsModal) els.btnCloseFlashcardsModal.addEventListener('click', () => els.flashcardsModal.classList.add('hidden'));
    if (els.flashcardsModalBackdrop) els.flashcardsModalBackdrop.addEventListener('click', () => els.flashcardsModal.classList.add('hidden'));
    if (els.flashcardCardEl) els.flashcardCardEl.addEventListener('click', flipFlashcard);
    if (els.btnFlashcardPrev) els.btnFlashcardPrev.addEventListener('click', showPrevFlashcard);
    if (els.btnFlashcardNext) els.btnFlashcardNext.addEventListener('click', showNextFlashcard);
    if (els.btnFlashcardKnow) els.btnFlashcardKnow.addEventListener('click', showNextFlashcard);

    // Quiz Triggers
    if (els.cardQuizOverview) els.cardQuizOverview.addEventListener('click', openQuiz);
    if (els.btnCloseQuizModal) els.btnCloseQuizModal.addEventListener('click', () => els.quizModal.classList.add('hidden'));
    if (els.quizModalBackdrop) els.quizModalBackdrop.addEventListener('click', () => els.quizModal.classList.add('hidden'));
    if (els.btnQuizSubmit) els.btnQuizSubmit.addEventListener('click', submitQuizAnswer);
    if (els.btnQuizNext) els.btnQuizNext.addEventListener('click', nextQuizQuestion);

    // Infographic Triggers
    if (els.cardInfographicOverview) els.cardInfographicOverview.addEventListener('click', openInfographic);
    if (els.btnCloseInfographicModal) els.btnCloseInfographicModal.addEventListener('click', () => els.infographicModal.classList.add('hidden'));
    if (els.infographicModalBackdrop) els.infographicModalBackdrop.addEventListener('click', () => els.infographicModal.classList.add('hidden'));

    // DataTable Triggers
    if (els.cardDataTableOverview) els.cardDataTableOverview.addEventListener('click', openDataTable);
    if (els.btnCloseDatatableModal) els.btnCloseDatatableModal.addEventListener('click', () => els.datatableModal.classList.add('hidden'));
    if (els.datatableModalBackdrop) els.datatableModalBackdrop.addEventListener('click', () => els.datatableModal.classList.add('hidden'));
    if (els.btnDatatableExport) els.btnDatatableExport.addEventListener('click', exportDataTableToCSV);
    if (els.datatableSearchInput) els.datatableSearchInput.addEventListener('input', filterDataTable);
}

// Fetch sources list from API
async function fetchSources() {
    try {
        const response = await fetch('/api/sources');
        const data = await response.json();
        State.sources = data;
        
        // Auto-select files by default to activate context
        data.forEach(source => {
            if (!State.activeSources.has(source.name)) {
                State.activeSources.add(source.name);
            }
        });
        
        renderSources();
        toggleSendButton();
        
        // Load the briefing of the first file if available
        if (data.length > 0 && !State.selectedBriefingFile) {
            loadBriefing(data[0].name);
        }
    } catch (e) {
        console.error('Error fetching sources:', e);
    }
}

// Render the sources list in left panel
function renderSources() {
    els.sourceCountBadge.textContent = State.sources.length;
    
    if (State.sources.length === 0) {
        els.emptySources.classList.remove('hidden');
        els.sourcesList.innerHTML = '';
        return;
    }
    
    els.emptySources.classList.add('hidden');
    els.sourcesList.innerHTML = '';
    
    State.sources.forEach(source => {
        const isActive = State.activeSources.has(source.name);
        
        const sourceItem = document.createElement('div');
        sourceItem.className = `source-item ${isActive ? 'active' : ''}`;
        sourceItem.dataset.filename = source.name;
        
        const sizeKB = (source.size / 1024).toFixed(1);
        
        sourceItem.innerHTML = `
            <div class="source-item-meta">
                <input type="checkbox" class="source-checkbox" ${isActive ? 'checked' : ''} onclick="event.stopPropagation(); toggleSourceActive('${source.name}')">
                <div class="source-icon-wrapper">
                    <i data-lucide="${source.name.endsWith('.md') || source.name.endsWith('.txt') ? 'file-text' : (source.name.endsWith('.pdf') ? 'file-text' : 'file')}" style="width: 16px; height: 16px;"></i>
                </div>
                <div class="source-info">
                    <span class="source-title" title="${source.name}">${source.name}</span>
                    <span class="source-size">${sizeKB} KB</span>
                </div>
            </div>
            <div class="source-actions">
                <button class="source-action-btn view-btn" title="View document" onclick="event.stopPropagation(); viewDocument('${source.name}')">
                    <i data-lucide="eye" style="width: 13px; height: 13px;"></i>
                </button>
                <button class="source-action-btn delete-btn" title="Delete document" onclick="event.stopPropagation(); deleteSource('${source.name}')">
                    <i data-lucide="trash-2" style="width: 13px; height: 13px;"></i>
                </button>
            </div>
        `;
        
        // Clicking source item opens the briefing guide in studio
        sourceItem.addEventListener('click', () => {
            loadBriefing(source.name);
        });
        
        els.sourcesList.appendChild(sourceItem);
    });
    
    lucide.createIcons({attrs: {"stroke-width": 2}});
}

// Toggle a document as active filter context
function toggleSourceActive(filename) {
    if (State.activeSources.has(filename)) {
        State.activeSources.delete(filename);
    } else {
        State.activeSources.add(filename);
    }
    renderSources();
    toggleSendButton();
}

// File Upload Handler
async function handleFileUpload(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const formData = new FormData();
    formData.append('file', file);
    
    // Add loading indicator on the UI
    const uploadBtn = document.querySelector('.upload-btn');
    uploadBtn.classList.add('animate-pulse');
    uploadBtn.innerHTML = `<div class="spinner"></div> Uploading...`;
    
    try {
        const response = await fetch('/api/sources/upload', {
            method: 'POST',
            body: formData
        });
        
        if (response.ok) {
            await fetchSources();
            loadBriefing(file.name);
        } else {
            const err = await response.json();
            alert(`Upload failed: ${err.detail || err.message || 'Unknown error'}`);
        }
    } catch (e) {
        console.error('Error uploading file:', e);
        alert(`An error occurred during file upload: ${e.message || e}`);
    } finally {
        uploadBtn.classList.remove('animate-pulse');
        uploadBtn.innerHTML = `<i data-lucide="plus"></i> Add sources`;
        lucide.createIcons({attrs: {"stroke-width": 2}});
        els.uploader.value = ''; // Reset uploader input
    }
}

// Delete Document Source
async function deleteSource(filename) {
    if (!confirm(`Are you sure you want to remove "${filename}" from your notebook?`)) return;
    
    try {
        const response = await fetch(`/api/sources/${filename}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            State.activeSources.delete(filename);
            if (State.selectedBriefingFile === filename) {
                State.selectedBriefingFile = null;
                els.briefingEmpty.classList.remove('hidden');
                els.briefingContent.classList.add('hidden');
            }
            await fetchSources();
        } else {
            alert('Could not delete source document.');
        }
    } catch (e) {
        console.error(e);
    }
}

// Document Preview Full screen Reader modal
async function viewDocument(filename) {
    try {
        const response = await fetch(`/api/sources/preview/${filename}`);
        const data = await response.json();
        
        els.modalDocTitle.textContent = data.name;
        els.modalDocContent.innerHTML = `<div id="raw-doc-text">${escapeHtml(data.content)}</div>`;
        els.previewModal.classList.remove('hidden');
        els.modalSearchInput.value = '';
        els.modalSearchInput.focus();
    } catch (e) {
        console.error(e);
        alert('Could not retrieve file preview content.');
    }
}

function closeModal() {
    els.previewModal.classList.add('hidden');
}

function handleModalSearch(e) {
    const query = e.target.value.toLowerCase().trim();
    const docEl = document.getElementById('raw-doc-text');
    if (!docEl) return;
    
    const text = docEl.textContent;
    if (!query) {
        docEl.innerHTML = escapeHtml(text);
        return;
    }
    
    const regex = new RegExp(`(${escapeRegExp(query)})`, 'gi');
    const highlighted = text.replace(regex, '<span class="highlight">$1</span>');
    docEl.innerHTML = highlighted;
}

// Ingest briefing summaries from AI
async function loadBriefing(filename) {
    State.selectedBriefingFile = filename;
    
    // Highlight briefing item visually
    document.querySelectorAll('.source-item').forEach(el => {
        if (el.dataset.filename === filename) {
            el.classList.add('active');
        } else {
            // Keep active border only if checked, else remove it
            if (!State.activeSources.has(el.dataset.filename)) {
                el.classList.remove('active');
            }
        }
    });

    els.briefingEmpty.classList.add('hidden');
    els.briefingContent.classList.add('hidden');
    els.briefingLoading.classList.remove('hidden');
    
    try {
        const response = await fetch(`/api/sources/briefing/${filename}`);
        const data = await response.json();
        
        els.briefingDocTitle.textContent = filename;
        els.briefingSummary.textContent = data.summary;
        
        // Load takeaways
        els.briefingTakeaways.innerHTML = '';
        data.takeaways.forEach(takeaway => {
            const li = document.createElement('li');
            li.textContent = takeaway;
            els.briefingTakeaways.appendChild(li);
        });
        
        els.briefingLoading.classList.add('hidden');
        els.briefingContent.classList.remove('hidden');
    } catch (e) {
        console.error(e);
        els.briefingLoading.classList.add('hidden');
        els.briefingEmpty.classList.remove('hidden');
    }
}

// --- Multi-Source Chat Sandbox ---

function toggleSendButton() {
    const hasInput = els.chatInput.value.trim().length > 0;
    const hasSources = State.activeSources.size > 0;
    
    if (hasInput && hasSources) {
        els.btnSendMessage.classList.remove('disabled');
        els.btnSendMessage.disabled = false;
    } else {
        els.btnSendMessage.classList.add('disabled');
        els.btnSendMessage.disabled = true;
    }
}

async function sendMessage() {
    const message = els.chatInput.value.trim();
    if (!message || State.activeSources.size === 0) return;
    
    // Append User message to UI
    appendChatBubble('user-message', message);
    
    // Clear & Reset input
    els.chatInput.value = '';
    els.chatInput.style.height = '24px';
    toggleSendButton();
    
    // Create an empty AI chat bubble with loading spinner and 'streaming' class enabled
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ai-message streaming`;
    bubble.innerHTML = `
        <div class="avatar"><i data-lucide="bot"></i></div>
        <div class="message-content">
            <div class="text-body"><div class="spinner"></div></div>
        </div>
    `;
    els.chatHistory.appendChild(bubble);
    lucide.createIcons({attrs: {"stroke-width": 2}});
    els.chatHistory.scrollTop = els.chatHistory.scrollHeight;
    
    const textBodyEl = bubble.querySelector('.text-body');
    let accumulatedText = "";
    let retrievedChunks = [];
    
    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                message: message,
                sources: Array.from(State.activeSources)
            })
        });
        
        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || 'Failed to fetch');
        }
        
        const reader = response.body.getReader();
        const decoder = new TextDecoder("utf-8");
        let buffer = "";
        
        while (true) {
            const { value, done } = await reader.read();
            if (done) break;
            
            buffer += decoder.decode(value, { stream: true });
            const parts = buffer.split("\n\n");
            buffer = parts.pop();
            
            for (const part of parts) {
                const line = part.trim();
                if (!line) continue;
                
                if (line === "data: [DONE]") {
                    break;
                }
                
                if (line.startsWith("data: ")) {
                    const jsonStr = line.slice(6);
                    try {
                        const parsed = JSON.parse(jsonStr);
                        if (parsed.type === 'chunks') {
                            retrievedChunks = parsed.chunks;
                            State.retrievedChunks = retrievedChunks; // update global memory
                        } else if (parsed.type === 'text') {
                            if (accumulatedText === "") {
                                // Clear spinner
                                textBodyEl.innerHTML = "";
                            }
                            accumulatedText += parsed.content;
                            textBodyEl.innerHTML = parseMarkdownAndCitations(accumulatedText);
                            
                            // Keep citations dynamic even while typing if they are clicked
                            bubble.querySelectorAll('.citation-link').forEach(link => {
                                link.onclick = (e) => {
                                    const chunkId = parseInt(link.dataset.chunkId);
                                    showCitationDetails(chunkId);
                                };
                            });
                            
                            els.chatHistory.scrollTop = els.chatHistory.scrollHeight;
                        } else if (parsed.type === 'error') {
                            accumulatedText += `\n\n**Error:** ${parsed.content}`;
                            textBodyEl.innerHTML = parseMarkdownAndCitations(accumulatedText);
                        }
                    } catch (e) {
                        console.error('Error parsing SSE packet:', e, jsonStr);
                    }
                }
            }
        }
        
        // Remove streaming class to disable blinking cursor
        bubble.classList.remove('streaming');
        
        // Render action pin button and create final citation events
        if (retrievedChunks.length > 0) {
            const actionsBar = document.createElement('div');
            actionsBar.className = 'message-actions-bar';
            actionsBar.style.cssText = 'margin-top: 0.5rem; display: flex; gap: 0.5rem;';
            actionsBar.innerHTML = `
                <button class="note-action-btn" onclick="pinMessageToNotes(this)" style="font-size:0.7rem; color:var(--primary); font-weight:600; display:flex; align-items:center; gap:0.2rem;">
                    <i data-lucide="pin" style="width:11px; height:11px;"></i> Pin to Notes
                </button>
            `;
            bubble.querySelector('.message-content').appendChild(actionsBar);
        }
        
        lucide.createIcons({attrs: {"stroke-width": 2}});
        
        bubble.querySelectorAll('.citation-link').forEach(link => {
            link.onclick = (e) => {
                const chunkId = parseInt(link.dataset.chunkId);
                showCitationDetails(chunkId);
            };
        });
        
    } catch (e) {
        console.error(e);
        bubble.classList.remove('streaming');
        textBodyEl.innerHTML = `Sorry, I encountered an error: ${escapeHtml(e.message || e)}. Please verify your OpenAI key configurations.`;
    } finally {
        els.chatHistory.scrollTop = els.chatHistory.scrollHeight;
    }
}

function appendChatBubble(type, content, chunks = []) {
    const bubble = document.createElement('div');
    bubble.className = `chat-bubble ${type}`;
    
    const isUser = type === 'user-message';
    
    bubble.innerHTML = `
        <div class="avatar"><i data-lucide="${isUser ? 'user' : 'bot'}"></i></div>
        <div class="message-content">
            <div class="text-body">${isUser ? escapeHtml(content) : parseMarkdownAndCitations(content)}</div>
            ${!isUser && chunks.length > 0 ? `
            <div class="message-actions-bar" style="margin-top: 0.5rem; display: flex; gap: 0.5rem;">
                <button class="note-action-btn" onclick="pinMessageToNotes(this)" style="font-size:0.7rem; color:var(--primary); font-weight:600; display:flex; align-items:center; gap:0.2rem;">
                    <i data-lucide="pin" style="width:11px; height:11px;"></i> Pin to Notes
                </button>
            </div>
            ` : ''}
        </div>
    `;
    
    els.chatHistory.appendChild(bubble);
    lucide.createIcons({attrs: {"stroke-width": 2}});
    
    // Bind click events on new citation links
    if (!isUser) {
        bubble.querySelectorAll('.citation-link').forEach(link => {
            link.addEventListener('click', (e) => {
                const chunkId = parseInt(link.dataset.chunkId);
                showCitationDetails(chunkId);
            });
        });
    }
    
    return bubble;
}

// Convert LLM output Markdown and citation placeholders like [1], [2] to visual links
function parseMarkdownAndCitations(text) {
    let html = marked.parse(text);
    
    // Replace citation brackets [1] with anchor badges
    html = html.replace(/\[(\d+)\]/g, (match, number) => {
        return `<button class="citation-link" data-chunk-id="${number}">${number}</button>`;
    });
    
    return html;
}

// Open sliding citation sidebar drawer
function showCitationDetails(chunkId) {
    const chunk = State.retrievedChunks.find(c => c.id === chunkId);
    if (!chunk) return;
    
    els.citationSourceName.textContent = chunk.source;
    els.citationRelevanceScore.textContent = `${Math.round(chunk.score * 100)}%`;
    els.citationExcerptText.textContent = chunk.content;
    
    els.citationDrawer.classList.remove('hidden');
}

// --- Study Notes Pad ---

async function fetchNotes() {
    try {
        const response = await fetch('/api/notes');
        const data = await response.json();
        State.notes = data;
        renderNotes();
    } catch (e) {
        console.error(e);
    }
}

function renderNotes() {
    if (State.notes.length === 0) {
        els.notesEmpty.classList.remove('hidden');
        els.notesGrid.innerHTML = '';
        return;
    }
    
    els.notesEmpty.classList.add('hidden');
    els.notesGrid.innerHTML = '';
    
    State.notes.forEach(note => {
        const noteCard = document.createElement('div');
        noteCard.className = 'note-card';
        noteCard.dataset.id = note.id;
        
        noteCard.innerHTML = `
            <div class="note-card-header">
                <span class="note-title" contenteditable="true" onblur="saveNoteContent(${note.id})">${escapeHtml(note.title)}</span>
                <span class="note-date">${note.created_at}</span>
            </div>
            <div class="note-content" contenteditable="true" onblur="saveNoteContent(${note.id})">
                ${escapeHtml(note.content)}
            </div>
            <div class="note-actions">
                <button class="note-action-btn btn-note-delete" onclick="deleteNote(${note.id})">
                    <i data-lucide="trash-2" style="width: 10px; height: 10px; vertical-align: middle;"></i> Delete
                </button>
            </div>
        `;
        
        els.notesGrid.appendChild(noteCard);
    });
    
    lucide.createIcons({attrs: {"stroke-width": 2}});
}

// Save active LLM Chat Response as Study Note Card
function pinMessageToNotes(btn) {
    const textBody = btn.closest('.message-content').querySelector('.text-body');
    const content = textBody.innerText;
    const title = "Key Insight " + new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    
    saveNewNote(title, content);
}

// Create custom notebook sticky note card
function createCustomNote() {
    const title = "Study Idea Notes";
    const content = "Draft your ideas or custom takeaways here...";
    saveNewNote(title, content);
}

async function saveNewNote(title, content) {
    try {
        const response = await fetch('/api/notes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content })
        });
        
        if (response.ok) {
            await fetchNotes();
        }
    } catch (e) {
        console.error(e);
    }
}

// Save edited note values directly on focus out
async function saveNoteContent(noteId) {
    const card = document.querySelector(`.note-card[data-id="${noteId}"]`);
    if (!card) return;
    
    const title = card.querySelector('.note-title').textContent.trim();
    const content = card.querySelector('.note-content').innerText.trim();
    
    try {
        await fetch(`/api/notes/${noteId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title, content })
        });
    } catch (e) {
        console.error('Error saving note edits:', e);
    }
}

async function deleteNote(noteId) {
    try {
        const response = await fetch(`/api/notes/${noteId}`, {
            method: 'DELETE'
        });
        
        if (response.ok) {
            await fetchNotes();
        }
    } catch (e) {
        console.error(e);
    }
}

// --- Audio Overview Podcast generator and Synthesis playback engine ---

function initSpeechVoices() {
    if (!('speechSynthesis' in window)) {
        return;
    }
    
    const loadVoices = () => {
        const systemVoices = window.speechSynthesis.getVoices();
        if (!systemVoices.length) return;
        
        State.voices.hostA = systemVoices.find(v => v.lang.includes('en') && (v.name.toLowerCase().includes('male') || v.name.toLowerCase().includes('david') || v.name.toLowerCase().includes('google us english'))) || systemVoices[0];
        State.voices.hostB = systemVoices.find(v => v.lang.includes('en') && (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('zira') || v.name.toLowerCase().includes('google us english'))) || systemVoices[1] || systemVoices[0];
    };
    
    loadVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = loadVoices;
    }
}

async function generatePodcast() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to discuss in the podcast.');
        return;
    }
    
    if (els.cardAudioOverview) els.cardAudioOverview.classList.add('hidden');
    els.podcastLoading.classList.remove('hidden');
    els.podcastPlayerDeck.classList.add('hidden');
    
    try {
        const response = await fetch('/api/podcast', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sources: Array.from(State.activeSources)
            })
        });
        
        const script = await response.json();
        State.podcastScript = script;
        State.podcastSpeechIndex = 0;
        
        renderPodcastTranscript();
        
        els.podcastLoading.classList.add('hidden');
        els.podcastPlayerDeck.classList.remove('hidden');
        els.podcastTimeTotal.textContent = `${Math.floor(script.length * 6 / 60).toString().padStart(2, '0')}:${((script.length * 6) % 60).toString().padStart(2, '0')}`;
    } catch (e) {
        console.error(e);
        alert('Failed compiling the podcast overview.');
        if (els.cardAudioOverview) els.cardAudioOverview.classList.remove('hidden');
        els.podcastLoading.classList.add('hidden');
    }
}

function renderPodcastTranscript() {
    els.podcastTranscript.innerHTML = '';
    
    State.podcastScript.forEach((line, index) => {
        const div = document.createElement('div');
        div.className = `transcript-line line-${index}`;
        div.dataset.index = index;
        
        const isHostA = line.speaker === 'Host A';
        
        div.innerHTML = `
            <span class="speaker-tag ${isHostA ? 'host-a' : 'host-b'}">${line.speaker}:</span>
            <span class="speech-text">${escapeHtml(line.text)}</span>
        `;
        
        els.podcastTranscript.appendChild(div);
    });
}

function initWaveformCanvas() {
    if (!els.waveformCanvas) return; // Canvas not present in current layout
    waveformCtx = els.waveformCanvas.getContext('2d');
    drawWaveform();
}

function drawWaveform() {
    if (!waveformCtx) return;
    
    const width = els.waveformCanvas.width;
    const height = els.waveformCanvas.height;
    
    waveformCtx.clearRect(0, 0, width, height);
    waveformCtx.lineWidth = 2.0;
    
    if (State.podcastPlaying) {
        // Draw elegant Google-style primary teal wave
        waveformCtx.strokeStyle = '#006a6a';
        waveformCtx.beginPath();
        for (let x = 0; x < width; x++) {
            const y = height / 2 + Math.sin(x * 0.08 + wavePhase) * 10 * Math.sin(x * 0.01);
            if (x === 0) waveformCtx.moveTo(x, y);
            else waveformCtx.lineTo(x, y);
        }
        waveformCtx.stroke();
        
        // Indigo secondary wave
        waveformCtx.strokeStyle = '#6366f1';
        waveformCtx.beginPath();
        for (let x = 0; x < width; x++) {
            const y = height / 2 + Math.cos(x * 0.06 + wavePhase + 1.5) * 8 * Math.sin(x * 0.015);
            if (x === 0) waveformCtx.moveTo(x, y);
            else waveformCtx.lineTo(x, y);
        }
        waveformCtx.stroke();
        
        wavePhase += 0.1;
    } else {
        waveformCtx.strokeStyle = 'rgba(0,0,0,0.06)';
        waveformCtx.beginPath();
        waveformCtx.moveTo(0, height / 2);
        waveformCtx.lineTo(width, height / 2);
        waveformCtx.stroke();
    }
    
    animationFrameId = requestAnimationFrame(drawWaveform);
}

function togglePodcastPlayback() {
    if (State.podcastPlaying) {
        pausePodcastPlayback();
    } else {
        startPodcastPlayback();
    }
}

function startPodcastPlayback() {
    if (!State.podcastScript || State.podcastScript.length === 0) return;
    
    State.podcastPlaying = true;
    els.btnPodcastPlay.innerHTML = `<i data-lucide="pause" style="width:14px; height:14px;"></i>`;
    lucide.createIcons({attrs: {"stroke-width": 2}});
    
    playNextPodcastLine();
}

function pausePodcastPlayback() {
    State.podcastPlaying = false;
    els.btnPodcastPlay.innerHTML = `<i data-lucide="play" style="width:14px; height:14px;"></i>`;
    lucide.createIcons({attrs: {"stroke-width": 2}});
    
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
}

function stopPodcastPlayback() {
    pausePodcastPlayback();
    State.podcastSpeechIndex = 0;
    els.podcastProgress.style.width = '0%';
    els.podcastTimeCur.textContent = '00:00';
    els.speakerLabel.textContent = 'Audio Stopped';
    
    document.querySelectorAll('.transcript-line').forEach(el => {
        el.classList.remove('active');
    });
}

function playNextPodcastLine() {
    if (!State.podcastPlaying) return;
    
    if (State.podcastSpeechIndex >= State.podcastScript.length) {
        stopPodcastPlayback();
        els.speakerLabel.textContent = 'Overview Completed';
        return;
    }
    
    const line = State.podcastScript[State.podcastSpeechIndex];
    
    document.querySelectorAll('.transcript-line').forEach(el => {
        if (parseInt(el.dataset.index) === State.podcastSpeechIndex) {
            el.classList.add('active');
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        } else {
            el.classList.remove('active');
        }
    });
    
    els.speakerLabel.textContent = `${line.speaker} speaking...`;
    
    const utterance = new SpeechSynthesisUtterance(line.text);
    State.activeUtterance = utterance;
    
    if (line.speaker === 'Host A') {
        utterance.voice = State.voices.hostA;
        utterance.pitch = 0.95;
        utterance.rate = 1.05;
    } else {
        utterance.voice = State.voices.hostB;
        utterance.pitch = 1.1;
        utterance.rate = 1.05;
    }
    
    utterance.onend = () => {
        State.podcastSpeechIndex++;
        const progressPercentage = (State.podcastSpeechIndex / State.podcastScript.length) * 100;
        els.podcastProgress.style.width = `${progressPercentage}%`;
        
        const totalEstimatedSeconds = State.podcastScript.length * 6;
        const curSeconds = Math.round((State.podcastSpeechIndex / State.podcastScript.length) * totalEstimatedSeconds);
        els.podcastTimeCur.textContent = `${Math.floor(curSeconds / 60).toString().padStart(2, '0')}:${(curSeconds % 60).toString().padStart(2, '0')}`;
        
        playNextPodcastLine();
    };
    
    utterance.onerror = (e) => {
        console.error('Speech synthesis utterance error:', e);
        State.podcastSpeechIndex++;
        playNextPodcastLine();
    };
    
    window.speechSynthesis.speak(utterance);
}

// --- Helper Functions ---

function escapeHtml(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function escapeRegExp(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// --- Flowchart Generator Logic ---

// Initialize Mermaid
if (typeof mermaid !== 'undefined') {
    mermaid.initialize({
        startOnLoad: false,
        theme: 'neutral',
        securityLevel: 'loose'
    });
}

async function generateFlowchart() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile a flowchart.');
        return;
    }
    
    // Show modal & loader
    els.flowchartModal.classList.remove('hidden');
    els.flowchartLoading.classList.remove('hidden');
    els.flowchartRenderer.innerHTML = '';
    
    try {
        const response = await fetch('/api/flowchart', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                sources: Array.from(State.activeSources)
            })
        });
        
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.detail || data.message || 'Flowchart generation failed.');
        }
        const chartCode = data.chart;
        
        // Render Mermaid vector syntax
        if (typeof mermaid !== 'undefined') {
            // Generate a unique ID to prevent cache clashes
            const uniqueId = 'mermaid-' + Math.floor(Math.random() * 1000000);
            
            mermaid.render(uniqueId, chartCode).then(({ svg }) => {
                els.flowchartRenderer.innerHTML = svg;
                els.flowchartLoading.classList.add('hidden');
            }).catch(err => {
                console.error("Mermaid parsing catch:", err);
                els.flowchartRenderer.innerHTML = `<pre style="font-size:0.75rem; text-align:left; color:#ef4444; background:#fee2e2; padding:1rem; border-radius:8px; width:100%; border:1px solid #fca5a5;">\nMermaid Render Error!\nHere is the raw code generated by Gemini:\n\n${escapeHtml(chartCode)}</pre>`;
                els.flowchartLoading.classList.add('hidden');
            });
        } else {
            els.flowchartRenderer.innerHTML = `<pre>${escapeHtml(chartCode)}</pre>`;
            els.flowchartLoading.classList.add('hidden');
        }
    } catch (e) {
        console.error(e);
        alert(`Failed compiling flowchart diagram: ${e.message || e}`);
        els.flowchartLoading.classList.add('hidden');
        closeFlowchartModal();
    }
}

function closeFlowchartModal() {
    els.flowchartModal.classList.add('hidden');
}

function downloadFlowchartImage() {
    const svgEl = els.flowchartRenderer.querySelector('svg');
    if (!svgEl) {
        alert('No flowchart rendered yet to export.');
        return;
    }
    
    try {
        const svgString = new XMLSerializer().serializeToString(svgEl);
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);
        
        const img = new Image();
        img.onload = function() {
            // High-Definition Canvas rasterization
            const canvas = document.createElement('canvas');
            const bbox = svgEl.getBoundingClientRect();
            const scale = 2.5; // High definition multiplier
            
            canvas.width = bbox.width * scale;
            canvas.height = bbox.height * scale;
            
            const ctx = canvas.getContext('2d');
            ctx.fillStyle = '#fafafa'; // background matches visual grid modal
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0);
            
            // Convert to PNG and download
            const pngUrl = canvas.toDataURL('image/png');
            const downloadLink = document.createElement('a');
            downloadLink.href = pngUrl;
            downloadLink.download = 'flowchart.png';
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
            
            URL.revokeObjectURL(url);
        };
        
        img.src = url;
    } catch (e) {
        console.error('Image export failed:', e);
        alert('Could not export flowchart image. This may occur if external resource requests are blocked.');
    }
}

// --- Interactive Slide Deck Handler ---
async function openSlidesDeck() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile slide deck.');
        return;
    }
    
    // Show slide modal, loading visual
    els.slidesModal.classList.remove('hidden');
    els.slideContentContainer.innerHTML = '<div class="spinner" style="margin: 0 auto;"></div><p style="margin-top:1rem; color:#f8fafc;">Gemini compiling presentation slides...</p>';
    els.slideNotesText.textContent = "Loading presentation speaker notes...";
    
    try {
        const response = await fetch('/api/slides', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.slides = data.slides;
        State.currentSlideIndex = 0;
        
        renderActiveSlide();
    } catch (e) {
        console.error(e);
        els.slideContentContainer.innerHTML = '<p style="color:#ef4444;">Failed to load presentation slides.</p>';
    }
}

function renderActiveSlide() {
    if (!State.slides || State.slides.length === 0) return;
    
    const slide = State.slides[State.currentSlideIndex];
    
    // Add fade out effect
    els.slideContentContainer.style.opacity = 0;
    
    setTimeout(() => {
        els.slideContentContainer.innerHTML = `
            <h2 class="slide-title-header">${escapeHtml(slide.title)}</h2>
            <ul class="slide-bullet-list">
                ${slide.content.map(bullet => `<li>${escapeHtml(bullet)}</li>`).join('')}
            </ul>
        `;
        els.slideNotesText.textContent = slide.notes;
        els.slideProgressIndicator.textContent = `Slide ${State.currentSlideIndex + 1} of ${State.slides.length}`;
        
        // Fade in effect
        els.slideContentContainer.style.opacity = 1;
        lucide.createIcons();
    }, 150);
}

function showPrevSlide() {
    if (State.currentSlideIndex > 0) {
        State.currentSlideIndex--;
        renderActiveSlide();
    }
}

function showNextSlide() {
    if (State.currentSlideIndex < State.slides.length - 1) {
        State.currentSlideIndex++;
        renderActiveSlide();
    }
}


// --- Video Overview Playback Simulator ---
async function openVideoOverview() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to discuss in the video overview.');
        return;
    }
    
    els.videoModal.classList.remove('hidden');
    els.videoSubtitleText.textContent = "Gemini drafting presentation video script...";
    els.videoVisualText.textContent = "Loading scenes...";
    
    try {
        const response = await fetch('/api/video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.videoScenes = data.scenes;
        State.currentVideoSceneIndex = 0;
        State.videoPlaying = false;
        
        els.videoSubtitleText.textContent = "Video overview ready! Click play button below to launch simulator.";
        els.videoVisualText.textContent = "Title Scene";
        els.videoTimeTotal.textContent = `${Math.floor(State.videoScenes.length * 6 / 60).toString().padStart(2, '0')}:${((State.videoScenes.length * 6) % 60).toString().padStart(2, '0')}`;
    } catch (e) {
        console.error(e);
        els.videoSubtitleText.textContent = "Failed to load video overview script.";
    }
}

function closeVideoOverview() {
    stopVideoPlayback();
    els.videoModal.classList.add('hidden');
}

function toggleVideoPlayback() {
    if (State.videoPlaying) {
        pauseVideoPlayback();
    } else {
        startVideoPlayback();
    }
}

function startVideoPlayback() {
    if (!State.videoScenes || State.videoScenes.length === 0) return;
    
    State.videoPlaying = true;
    els.btnVideoPlay.innerHTML = `<i data-lucide="pause" style="width:14px; height:14px;"></i>`;
    lucide.createIcons();
    
    playNextVideoScene();
}

function pauseVideoPlayback() {
    State.videoPlaying = false;
    els.btnVideoPlay.innerHTML = `<i data-lucide="play" style="width:14px; height:14px;"></i>`;
    lucide.createIcons();
    
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }
    els.avatarA.classList.remove('speaking');
    els.avatarB.classList.remove('speaking');
}

function stopVideoPlayback() {
    pauseVideoPlayback();
    State.currentVideoSceneIndex = 0;
    els.videoProgress.style.width = '0%';
    els.videoTimeCur.textContent = '00:00';
    els.videoSubtitleText.textContent = "Video Simulator Stopped";
    els.videoVisualText.textContent = "Scene Cleared";
}

function playNextVideoScene() {
    if (!State.videoPlaying) return;
    
    if (State.currentVideoSceneIndex >= State.videoScenes.length) {
        stopVideoPlayback();
        els.videoSubtitleText.textContent = "Presentation completed. Thank you for watching!";
        return;
    }
    
    const scene = State.videoScenes[State.currentVideoSceneIndex];
    
    els.videoVisualText.textContent = scene.visual_description;
    els.videoSubtitleText.textContent = `${scene.speaker}: "${scene.dialogue}"`;
    
    // Highlight speaker avatar speaking
    if (scene.speaker === 'Host A') {
        els.avatarA.classList.add('speaking');
        els.avatarB.classList.remove('speaking');
    } else {
        els.avatarB.classList.add('speaking');
        els.avatarA.classList.remove('speaking');
    }
    
    const utterance = new SpeechSynthesisUtterance(scene.dialogue);
    State.activeUtterance = utterance;
    
    if (scene.speaker === 'Host A') {
        utterance.voice = State.voices.hostA;
        utterance.pitch = 0.95;
        utterance.rate = 1.05;
    } else {
        utterance.voice = State.voices.hostB;
        utterance.pitch = 1.1;
        utterance.rate = 1.05;
    }
    
    utterance.onend = () => {
        State.currentVideoSceneIndex++;
        const progressPercentage = (State.currentVideoSceneIndex / State.videoScenes.length) * 100;
        els.videoProgress.style.width = `${progressPercentage}%`;
        
        const totalEstimatedSeconds = State.videoScenes.length * 6;
        const curSeconds = Math.round((State.currentVideoSceneIndex / State.videoScenes.length) * totalEstimatedSeconds);
        els.videoTimeCur.textContent = `${Math.floor(curSeconds / 60).toString().padStart(2, '0')}:${(curSeconds % 60).toString().padStart(2, '0')}`;
        
        playNextVideoScene();
    };
    
    utterance.onerror = (e) => {
        console.error(e);
        State.currentVideoSceneIndex++;
        playNextVideoScene();
    };
    
    window.speechSynthesis.speak(utterance);
}


// --- Reports Grounded Document Render ---
async function openReportsOverview() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile a comprehensive report.');
        return;
    }
    
    els.reportsModal.classList.remove('hidden');
    els.reportRenderedMarkdown.innerHTML = '<div class="spinner" style="margin:0 auto;"></div><p style="text-align:center; margin-top:1rem;">Gemini researching and compiling report document...</p>';
    
    try {
        const response = await fetch('/api/reports', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        els.reportRenderedMarkdown.innerHTML = marked.parse(data.report);
    } catch (e) {
        console.error(e);
        els.reportRenderedMarkdown.innerHTML = '<p style="color:#ef4444; text-align:center;">Failed compiling grounded academic report.</p>';
    }
}


// --- Interactive Study Flashcards ---
async function openFlashcards() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to generate study cards.');
        return;
    }
    
    els.flashcardsModal.classList.remove('hidden');
    els.flashcardFrontText.textContent = "Loading study deck cards...";
    els.flashcardBackText.textContent = "Please wait.";
    els.flashcardCardEl.querySelector('.flashcard-inner').classList.remove('flipped');
    
    try {
        const response = await fetch('/api/flashcards', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.flashcards = data.flashcards;
        State.currentFlashcardIndex = 0;
        
        renderActiveFlashcard();
    } catch (e) {
        console.error(e);
        els.flashcardFrontText.textContent = "Failed generating study deck flashcards.";
    }
}

function renderActiveFlashcard() {
    if (!State.flashcards || State.flashcards.length === 0) return;
    
    const card = State.flashcards[State.currentFlashcardIndex];
    els.flashcardCardEl.querySelector('.flashcard-inner').classList.remove('flipped');
    
    setTimeout(() => {
        els.flashcardFrontText.textContent = card.front;
        els.flashcardBackText.textContent = card.back;
        els.flashcardDeckIndicator.textContent = `Card ${State.currentFlashcardIndex + 1} of ${State.flashcards.length}`;
    }, 150);
}

function flipFlashcard() {
    const inner = els.flashcardCardEl.querySelector('.flashcard-inner');
    inner.classList.toggle('flipped');
}

function showPrevFlashcard() {
    if (State.currentFlashcardIndex > 0) {
        State.currentFlashcardIndex--;
        renderActiveFlashcard();
    }
}

function showNextFlashcard() {
    if (State.currentFlashcardIndex < State.flashcards.length - 1) {
        State.currentFlashcardIndex++;
        renderActiveFlashcard();
    }
}


// --- Interactive Quiz Game ---
async function openQuiz() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile a knowledge quiz.');
        return;
    }
    
    els.quizModal.classList.remove('hidden');
    els.quizQuestionText.textContent = "Gemini assembling quiz questions...";
    els.quizOptionsContainer.innerHTML = '';
    els.quizExplanationBox.classList.add('hidden');
    els.btnQuizSubmit.classList.add('hidden');
    els.btnQuizNext.classList.add('hidden');
    
    try {
        const response = await fetch('/api/quiz', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.quizQuestions = data.quiz;
        State.currentQuizQuestionIndex = 0;
        State.quizScore = 0;
        
        renderActiveQuizQuestion();
    } catch (e) {
        console.error(e);
        els.quizQuestionText.textContent = "Failed compiling knowledge quiz questions.";
    }
}

function renderActiveQuizQuestion() {
    if (!State.quizQuestions || State.quizQuestions.length === 0) return;
    
    const question = State.quizQuestions[State.currentQuizQuestionIndex];
    
    State.selectedQuizOption = null;
    State.quizSubmitted = false;
    
    els.quizQuestionText.textContent = question.question;
    els.quizProgressIndicator.textContent = `Question ${State.currentQuizQuestionIndex + 1} of ${State.quizQuestions.length}`;
    els.quizExplanationBox.classList.add('hidden');
    els.btnQuizNext.classList.add('hidden');
    els.btnQuizSubmit.classList.remove('hidden');
    els.btnQuizSubmit.disabled = true;
    
    els.quizOptionsContainer.innerHTML = '';
    question.options.forEach((option, index) => {
        const div = document.createElement('div');
        div.className = 'quiz-option-item';
        div.innerHTML = `
            <div class="quiz-option-circle">${String.fromCharCode(65 + index)}</div>
            <span>${escapeHtml(option)}</span>
        `;
        div.addEventListener('click', () => selectQuizOption(index, div));
        els.quizOptionsContainer.appendChild(div);
    });
}

function selectQuizOption(index, el) {
    if (State.quizSubmitted) return;
    
    State.selectedQuizOption = index;
    
    // Clear selections
    document.querySelectorAll('.quiz-option-item').forEach(item => {
        item.classList.remove('selected');
    });
    
    el.classList.add('selected');
    els.btnQuizSubmit.disabled = false;
}

function submitQuizAnswer() {
    if (State.selectedQuizOption === null || State.quizSubmitted) return;
    
    State.quizSubmitted = true;
    els.btnQuizSubmit.classList.add('hidden');
    
    const question = State.quizQuestions[State.currentQuizQuestionIndex];
    const optionElements = document.querySelectorAll('.quiz-option-item');
    
    optionElements.forEach((el, index) => {
        el.classList.add('checked');
        if (index === question.answer) {
            el.classList.add('correct');
        } else if (index === State.selectedQuizOption) {
            el.classList.add('incorrect');
        }
    });
    
    if (State.selectedQuizOption === question.answer) {
        State.quizScore++;
    }
    
    els.quizExplanationText.textContent = question.explanation;
    els.quizExplanationBox.classList.remove('hidden');
    
    els.btnQuizNext.classList.remove('hidden');
    
    // If last question, change next button text to finish
    if (State.currentQuizQuestionIndex === State.quizQuestions.length - 1) {
        els.btnQuizNext.innerHTML = `Finish Quiz <i data-lucide="award" style="width:12px; height:12px; vertical-align:middle; margin-left:0.2rem;"></i>`;
        lucide.createIcons();
    }
}

function nextQuizQuestion() {
    if (State.currentQuizQuestionIndex < State.quizQuestions.length - 1) {
        State.currentQuizQuestionIndex++;
        renderActiveQuizQuestion();
    } else {
        // Show summary completion screen
        els.quizExplanationBox.classList.add('hidden');
        els.btnQuizNext.classList.add('hidden');
        els.quizProgressIndicator.textContent = "Quiz Completed";
        
        const pct = Math.round((State.quizScore / State.quizQuestions.length) * 100);
        let rating = "Keep practicing!";
        let trophy = "award";
        if (pct === 100) { rating = "Outstanding Perfect Score!"; trophy = "trophy"; }
        else if (pct >= 80) { rating = "Exemplary Grounded Knowledge!"; trophy = "thumbs-up"; }
        
        els.quizQuestionText.textContent = "Congratulations! You have completed the study quiz.";
        els.quizOptionsContainer.innerHTML = `
            <div style="text-align:center; padding:2rem; display:flex; flex-direction:column; align-items:center; gap:0.75rem; background:white; border-radius:16px; border:1px solid rgba(0,0,0,0.04); width:100%;">
                <i data-lucide="${trophy}" style="width:48px; height:48px; color:var(--primary); animation:pulse 2s infinite;"></i>
                <h3 style="font-family:'Outfit'; font-weight:800; font-size:1.5rem; margin-top:0.5rem; color:var(--text-primary);">${State.quizScore} / ${State.quizQuestions.length} Correct</h3>
                <span style="font-weight:700; font-size:0.88rem; color:var(--primary); font-family:'Outfit';">${rating} (${pct}%)</span>
                <p style="font-size:0.75rem; color:var(--text-muted); max-width:320px;">You are mastering the material in this notebook. Re-run study guide questions anytime!</p>
                <button class="btn btn-primary" onclick="openQuiz()" style="background:var(--primary); color:white; border:none; padding:0.55rem 1.5rem; border-radius:100px; font-family:'Outfit'; font-weight:600; font-size:0.78rem; cursor:pointer; margin-top:0.75rem;">Retake Quiz</button>
            </div>
        `;
        lucide.createIcons();
    }
}


// --- Concept Infographics Dashboard ---
async function openInfographic() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile infographic cards.');
        return;
    }
    
    els.infographicModal.classList.remove('hidden');
    els.infographicGridContainer.innerHTML = '<div class="spinner" style="margin:0 auto;"></div><p style="text-align:center; width:100%;">Gemini compiling infographic metrics dashboard...</p>';
    
    try {
        const response = await fetch('/api/infographic', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.infographicData = data.infographic;
        
        renderInfographicDashboard();
    } catch (e) {
        console.error(e);
        els.infographicGridContainer.innerHTML = '<p style="color:#ef4444; text-align:center; width:100%;">Failed to load infographic highlights.</p>';
    }
}

function renderInfographicDashboard() {
    els.infographicGridContainer.innerHTML = '';
    
    const colors = ['#7c3aed', '#0284c7', '#ea580c', '#0d9488', '#db2777', '#b7791f'];
    
    State.infographicData.forEach((card, index) => {
        const color = colors[index % colors.length];
        const div = document.createElement('div');
        div.className = 'infographic-card';
        div.style.borderLeftColor = color;
        
        div.innerHTML = `
            <div class="infographic-card-val" style="color:${color};">${escapeHtml(card.value)}</div>
            <div class="infographic-card-title">${escapeHtml(card.title)}</div>
            <div class="infographic-card-desc">${escapeHtml(card.description)}</div>
        `;
        
        els.infographicGridContainer.appendChild(div);
    });
}


// --- Spreadsheet Data Table ---
async function openDataTable() {
    if (State.activeSources.size === 0) {
        alert('Please select at least one source file to compile data tables.');
        return;
    }
    
    els.datatableModal.classList.remove('hidden');
    els.datatableTableEl.innerHTML = '<div class="spinner" style="margin:2rem auto;"></div><p style="text-align:center; margin-bottom:2rem; width:100%;">Gemini compiling structured parameters table...</p>';
    
    try {
        const response = await fetch('/api/datatable', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sources: Array.from(State.activeSources) })
        });
        
        const data = await response.json();
        State.dataTableData = data;
        
        renderDataTable();
    } catch (e) {
        console.error(e);
        els.datatableTableEl.innerHTML = '<p style="color:#ef4444; padding:2rem;">Failed compiling tabular parameter data.</p>';
    }
}

function renderDataTable(filterQuery = '') {
    const data = State.dataTableData;
    if (!data.headers || !data.rows) return;
    
    const query = filterQuery.toLowerCase().trim();
    
    els.datatableTableEl.innerHTML = '';
    
    // Header
    const trHead = document.createElement('tr');
    data.headers.forEach(h => {
        const th = document.createElement('th');
        th.textContent = h;
        trHead.appendChild(th);
    });
    els.datatableTableEl.appendChild(trHead);
    
    // Rows
    let filteredCount = 0;
    data.rows.forEach(row => {
        // Filter check
        const rowText = row.join(' ').toLowerCase();
        if (query && !rowText.includes(query)) return;
        
        filteredCount++;
        const tr = document.createElement('tr');
        row.forEach(cell => {
            const td = document.createElement('td');
            td.textContent = cell;
            tr.appendChild(td);
        });
        els.datatableTableEl.appendChild(tr);
    });
    
    els.datatableRowCounter.textContent = `Showing ${filteredCount} of ${data.rows.length} rows`;
}

function filterDataTable(e) {
    const val = e.target.value;
    renderDataTable(val);
}

function exportDataTableToCSV() {
    const data = State.dataTableData;
    if (!data.headers || !data.rows) return;
    
    let csvContent = "data:text/csv;charset=utf-8,";
    
    // Headers line
    csvContent += data.headers.map(h => `"${h.replace(/"/g, '""')}"`).join(",") + "\n";
    
    // Rows
    data.rows.forEach(row => {
        csvContent += row.map(cell => `"${cell.replace(/"/g, '""')}"`).join(",") + "\n";
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "grounded_data_table.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}
