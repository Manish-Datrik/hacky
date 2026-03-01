/**
 * Ydhya Universal Translator Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    const micBtn = document.getElementById('mic-btn');
    const speakerBtn = document.getElementById('speaker-btn');
    const translateBtn = document.getElementById('translate-btn');
    const swapBtn = document.getElementById('swap-btn');
    const sourceText = document.getElementById('src-text');
    const resultText = document.getElementById('res-text');
    const sourceLang = document.getElementById('source-lang');
    const targetLang = document.getElementById('target-lang');

    // --- 1. Speech Recognition Setup (Voice to Text) ---
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    let recognition;
    let isRecording = false;

    if (SpeechRecognition) {
        recognition = new SpeechRecognition();
        recognition.continuous = false;
        recognition.interimResults = false;

        recognition.onstart = () => {
            isRecording = true;
            micBtn.classList.add('speaking');
            micBtn.textContent = '❌';
            showToast('Listening...', 'info');
        };

        recognition.onend = () => {
            isRecording = false;
            micBtn.classList.remove('speaking');
            micBtn.textContent = '🎙';
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            sourceText.value = transcript;
            showToast('Voice captured!', 'success');
            // Auto-translate after voice input if possible
            handleTranslation();
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            showToast('Speech error: ' + event.error, 'error');
            micBtn.classList.remove('speaking');
            micBtn.textContent = '🎙';
        };
    } else {
        micBtn.style.display = 'none'; // Not supported in this browser
        console.warn('Speech Recognition not supported');
    }

    micBtn.addEventListener('click', () => {
        if (!recognition) return;
        if (isRecording) {
            recognition.stop();
        } else {
            // Set recognition language based on source selection
            recognition.lang = sourceLang.value === 'auto' ? 'en-US' : (sourceLang.value + '-IN');
            recognition.start();
        }
    });

    // --- 2. Speech Synthesis Setup (Text to Speech) ---
    const synth = window.speechSynthesis;

    speakerBtn.addEventListener('click', () => {
        if (!resultText.value) return;
        if (synth.speaking) {
            synth.cancel();
            return;
        }

        const utterance = new SpeechSynthesisUtterance(resultText.value);
        // Map target language code to available voices
        const targetCode = targetLang.value;
        const voices = synth.getVoices();

        // Try to find a matching voice
        const matchingVoice = voices.find(v => v.lang.startsWith(targetCode));
        if (matchingVoice) utterance.voice = matchingVoice;

        utterance.onstart = () => speakerBtn.classList.add('speaking');
        utterance.onend = () => speakerBtn.classList.remove('speaking');

        synth.speak(utterance);
    });

    // --- 3. Translation Logic ---
    const handleTranslation = async () => {
        const textToTranslate = sourceText.value.trim();
        if (!textToTranslate) return;

        translateBtn.textContent = 'Translating...';
        translateBtn.disabled = true;

        try {
            const src = sourceLang.value;
            const target = targetLang.value;

            // MyMemory API: /get?q=TEXT&langpair=SRC|TARGET
            // Using a free, public end-point for the demo
            const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(textToTranslate)}&langpair=${src === 'auto' ? 'autodetect' : src}|${target}`;

            const response = await fetch(url);
            const data = await response.json();

            if (data.responseData) {
                const result = data.responseData.translatedText;
                resultText.value = result;
                showToast('Translation successful!', 'success');

                // Save to History
                saveToHistory({
                    src: textToTranslate,
                    res: result,
                    sl: src,
                    tl: target,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                });
            } else {
                throw new Error('No translation found');
            }
        } catch (error) {
            console.error('Translation error:', error);
            showToast('Failed to translate. Try again.', 'error');
        } finally {
            translateBtn.innerHTML = 'Translate Now';
            translateBtn.disabled = false;
        }
    };

    // --- 4. History Management ---
    const historyList = document.getElementById('history-list');
    const clearBtn = document.getElementById('clear-history');

    const saveToHistory = (item) => {
        let history = JSON.parse(localStorage.getItem('ydhya_trans_history') || '[]');
        // Don't save duplicates
        if (history.find(h => h.src === item.src && h.res === item.res)) return;

        history.unshift(item); // Add to top
        history = history.slice(0, 5); // Keep last 5
        localStorage.setItem('ydhya_trans_history', JSON.stringify(history));
        renderHistory();
    };

    const renderHistory = () => {
        const history = JSON.parse(localStorage.getItem('ydhya_trans_history') || '[]');
        if (history.length === 0) {
            historyList.innerHTML = `<p style="color: var(--text-muted); text-align: center;" data-i18n="no_history">Your translation history is empty.</p>`;
            if (window.applyLanguage) applyLanguage(localStorage.getItem('ydhya_lang') || 'en');
            return;
        }

        historyList.innerHTML = history.map((item, idx) => `
            <div class="history-item glass" onclick="restoreTranslation(${idx})" style="padding: 15px; cursor: pointer; transition: all 0.2s ease; margin-bottom: 10px;">
                <div class="flex" style="justify-content: space-between; font-size: 0.8rem; margin-bottom: 5px; color: var(--primary);">
                    <span>${item.sl.toUpperCase()} ➔ ${item.tl.toUpperCase()}</span>
                    <span>${item.time}</span>
                </div>
                <div style="font-weight: 500;">${item.src}</div>
                <div style="color: var(--text-muted); font-style: italic;">${item.res}</div>
            </div>
        `).join('');
    };

    window.restoreTranslation = (idx) => {
        const history = JSON.parse(localStorage.getItem('ydhya_trans_history') || '[]');
        const item = history[idx];
        if (item) {
            sourceText.value = item.src;
            resultText.value = item.res;
            sourceLang.value = item.sl;
            targetLang.value = item.tl;
            showToast('Restored from history', 'info');
        }
    };

    clearBtn.addEventListener('click', () => {
        localStorage.removeItem('ydhya_trans_history');
        renderHistory();
        showToast('History cleared', 'info');
    });

    // Initial render
    renderHistory();

    translateBtn.addEventListener('click', handleTranslation);

    // Swap functionality
    swapBtn.addEventListener('click', () => {
        if (sourceLang.value === 'auto') {
            showToast('Cannot swap auto-detect. Select a language first.', 'info');
            return;
        }
        const tempLang = sourceLang.value;
        sourceLang.value = targetLang.value;
        targetLang.value = tempLang;

        const tempText = sourceText.value;
        sourceText.value = resultText.value;
        resultText.value = tempText;

        showToast('Languages swapped', 'info');
    });

    // Handle Enter key for translation
    sourceText.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleTranslation();
        }
    });
});
