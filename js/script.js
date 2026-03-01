/**
 * Ydhya - Main JavaScript
 * Handling Sessions, Auth, Toasts, and Modals
 */

// Toast System
function showToast(message, type = 'success', duration = 3000) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;

    // Icon mapping
    const icon = type === 'success' ? '✅' : (type === 'error' ? '❌' : '🔔');

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        setTimeout(() => toast.remove(), 300);
    }, duration);
}

// Authentication Logic
async function handleAuth(event, type) {
    event.preventDefault();

    const API_URL = '/api';

    if (type === 'login') {
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            showToast('Please fill in all fields.', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showToast(`Welcome back, ${data.user.name}!`, 'success');
                localStorage.setItem('ydhya_user', JSON.stringify(data.user));
                setTimeout(() => {
                    window.location.href = 'intro.html';
                }, 1500);
            } else {
                showToast(data.error || 'Login failed', 'error');
            }
        } catch (error) {
            showToast('Server connection failed. Is the backend running?', 'error');
        }

    } else if (type === 'signup') {
        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirm = document.getElementById('confirm-password').value;

        if (!name || !email || !password || !confirm) {
            showToast('Please complete all fields.', 'error');
            return;
        }

        if (password !== confirm) {
            showToast('Passwords do not match.', 'error');
            return;
        }

        try {
            const response = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                showToast('Account created successfully!', 'success');
                localStorage.setItem('ydhya_user', JSON.stringify(data));
                setTimeout(() => {
                    window.location.href = 'intro.html';
                }, 1500);
            } else {
                showToast(data.error || 'Signup failed', 'error');
            }
        } catch (error) {
            showToast('Server connection failed. Is the backend running?', 'error');
        }
    }
}

// Modal System
function toggleModal(id, show = true) {
    const modal = document.getElementById(id);
    if (!modal) return;

    if (show) {
        modal.classList.add('active');
    } else {
        modal.classList.remove('active');
    }
}

// Navigation Helpers (for intro/popup)
function goTo(page) {
    if (page === 'medication') {
        window.location.href = 'medication.html';
    } else if (page === 'education') {
        window.location.href = 'education.html';
    } else if (page === 'home') {
        window.location.href = 'index.html';
    }
}

// Check Session on Protected Pages
function checkSession() {
    const user = localStorage.getItem('ydhya_user');
    const path = window.location.pathname;

    // Allow access to login/index without session
    const isLoginPath = path === '/' || path.endsWith('index.html') || path.endsWith('index');

    if (!user && !isLoginPath) {
        window.location.href = 'index.html';
    }
}

// Chatbot Logic
function toggleChat() {
    const chatWindow = document.getElementById('chat-window');
    if (chatWindow) {
        chatWindow.classList.toggle('active');
    }
}

function addMessage(text, sender = 'bot') {
    const chatMessages = document.getElementById('chat-messages');
    if (!chatMessages) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${sender} animate-fade-in`;

    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    msgDiv.innerHTML = `${text}<div class="message-meta">${time}</div>`;

    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function getBotResponse(input) {
    const text = input.toLowerCase();

    // 1. FEVER & INFECTIONS
    if (text.includes('fever') || text.includes('temperature') || text.includes('shivering')) {
        return `
            <strong>🌡️ Fever Management:</strong><br>
            • <strong>Hydration:</strong> Drink 8-10 glasses of clean water or coconut water daily.<br>
            • <strong>Cooling:</strong> Use room-temperature water for sponging. Do not use ice water.<br>
            • <strong>Medicine:</strong> Paracetamol (500mg) for adults can help, but consult a doctor for children.<br>
            • <strong>🚨 Hospital Visit:</strong> If fever lasts >3 days, if there's a stiff neck, or if temperature exceeds 103°F.
        `;
    }

    // 2. RESPIRATORY (COLD/COUGH)
    else if (text.includes('cold') || text.includes('cough') || text.includes('flu') || text.includes('throat')) {
        return `
            <strong>🤧 Respiratory Care:</strong><br>
            • <strong>Home Remedies:</strong> Honey with ginger juice or Tulsi tea twice a day.<br>
            • <strong>Gargle:</strong> Warm saltwater gargles for throat pain.<br>
            • <strong>Steam:</strong> Inhale steam from boiled water (carefully).<br>
            • <strong>🚨 Hospital Visit:</strong> If you see blood in cough, have chest pain, or rapid breathing.
        `;
    }

    // 3. PREGNANCY & MATERNITY
    else if (text.includes('pregnancy') || text.includes('pregnant') || text.includes('mother') || text.includes('delivery')) {
        return `
            <strong>🤰 Pregnancy Support:</strong><br>
            • <strong>Nutrition:</strong> Eat iron-rich foods (Jaggery, Spinach, Pomegranate).<br>
            • <strong>Checkups:</strong> Visit your local ANM/ASHA worker regularly for weight check.<br>
            • <strong>Immunization:</strong> Ensure Tetanus (TT) injections are taken on time.<br>
            • <strong>🚨 Hospital Visit:</strong> Immediate checkup if you feel less baby movement or have sudden bleeding.
        `;
    }

    // 4. DIGESTIVE (STOMACH/DIARRHEA)
    else if (text.includes('stomach') || text.includes('diarrhea') || text.includes('vomit') || text.includes('pain')) {
        return `
            <strong>🤢 Digestive Health:</strong><br>
            • <strong>ORS Solution:</strong> If having loose motions, start ORS immediately to prevent dehydration.<br>
            • <strong>Food:</strong> Eat light foods like Khichdi, Bananas, or Curd rice.<br>
            • <strong>Clean Water:</strong> Only drink boiled and cooled water.<br>
            • <strong>🚨 Hospital Visit:</strong> If there is blood in stool, severe stomach tightening, or inability to drink.
        `;
    }

    // 5. HYGIENE & SANITATION
    else if (text.includes('wash') || text.includes('hygiene') || text.includes('clean') || text.includes('toilet')) {
        return `
            <strong>🧼 Hygiene Practices:</strong><br>
            • <strong>Hand Washing:</strong> Wash with soap after using toilet and before eating (6 steps).<br>
            • <strong>Environment:</strong> Keep your surroundings dry to prevent mosquitoes (Malaria/Dengue).<br>
            • <strong>Personal:</strong> Trim nails and bathe daily to avoid skin infections.
        `;
    }

    // 6. NUTRITION
    else if (text.includes('food') || text.includes('eat') || text.includes('weakness') || text.includes('nutrition')) {
        return `
            <strong>🍎 Nutrition Guidance:</strong><br>
            • <strong>Balanced Plate:</strong> Include grains, pulses, and seasonally available green vegetables.<br>
            • <strong>Iron/Protein:</strong> Use Jaggery (Gur) instead of sugar. Eat eggs or sprouts if available.<br>
            • <strong>For Kids:</strong> Give Vitamin-A rich foods (Papaya, Carrot, Yellow fruits).
        `;
    }

    // 7. MENTAL HEALTH & SUPPORT
    else if (text.includes('sad') || text.includes('stress') || text.includes('sleep') || text.includes('worried')) {
        return `
            <strong>🧠 Emotional Support:</strong><br>
            • <strong>Talk:</strong> Share your feelings with a trusted friend or family member.<br>
            • <strong>Routine:</strong> Try to sleep and wake up at the same time.<br>
            • <strong>Activity:</strong> Light walking or working in the field can help reduce stress.<br>
            • <strong>Note:</strong> Your health is important. Don't hesitate to talk to your village health worker.
        `;
    }

    // 8. EMERGENCY
    else if (text.includes('emergency') || text.includes('ambulance') || text.includes('accident') || text.includes('blood')) {
        return "<strong>🚨 EMERGENCY ALERT:</strong><br>Stop everything and go to the nearest hospital. Call <strong>108</strong> for an ambulance immediately. Stay calm, help is always available at your PHC/CHC.";
    }

    return "I am here to help you stay healthy. You can ask me about <strong>fever, cold, stomach pain, pregnancy, food habits, or hygiene</strong>. Please describe your problem in 1-2 words so I can guide you better. (Remember: I am an assistant, always visit a doctor for serious illness).";
}

async function handleChatSubmit(e, type = 'health') {
    e.preventDefault();
    const input = document.getElementById('chat-input');
    const message = input.value.trim();

    if (!message) return;

    // Add user message
    addMessage(message, 'user');
    input.value = '';

    // Show "Thinking..." indicator
    const typingId = 'typing-' + Date.now();
    const chatMessages = document.getElementById('chat-messages');
    const msgDiv = document.createElement('div');
    msgDiv.id = typingId;
    msgDiv.className = 'message bot animate-fade-in';
    msgDiv.innerHTML = `<em>${type === 'education' ? 'Guru is thinking...' : 'Assistant is thinking...'}</em>`;
    chatMessages.appendChild(msgDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    // Get selected language
    const lang = localStorage.getItem('ydhya_lang') || 'en';

    try {
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message, type, lang })
        });

        const data = await response.json();

        // Remove thinking indicator
        const indicator = document.getElementById(typingId);
        if (indicator) indicator.remove();

        if (response.ok) {
            addMessage(data.reply, 'bot');
        } else {
            addMessage(data.error || "Sorry, I'm having trouble connecting.", 'bot');
        }
    } catch (error) {
        console.error('Chat Error:', error);
        const indicator = document.getElementById(typingId);
        if (indicator) indicator.remove();
        addMessage("I'm having some trouble connecting right now. Please try again later.", 'bot');
    }
}

function sendQuickMessage(text, type = 'health') {
    const input = document.getElementById('chat-input');
    if (input) {
        input.value = text;
        handleChatSubmit({ preventDefault: () => { } }, type);
    }
}

const medData = {
    'fever': { catKey: 'common_illness', titleKey: 'fever_title', bodyKey: 'fever_body', category: 'Common Illness', title: 'Fever & Infections' },
    'cold': { catKey: 'common_illness', titleKey: 'cold_title', bodyKey: 'cold_body', category: 'Common Illness', title: 'Cold, Cough & Flu' },
    'pregnancy': { catKey: 'common_illness', titleKey: 'pregnancy_title', bodyKey: 'pregnancy_body', category: 'Pregnancy Care', title: 'Safe Pregnancy' },
    'hygiene': { catKey: 'daily_preventive', titleKey: 'hygiene_title', bodyKey: 'hygiene_body', category: 'Preventive Care', title: 'Hygiene Basics' },
    'nutrition': { catKey: 'daily_preventive', titleKey: 'nutrition_title', bodyKey: 'nutrition_body', category: 'Preventive Care', title: 'Balanced Nutrition' },
    'medicine_safety': { catKey: 'medicine_awareness', titleKey: 'medicine_wisely', bodyKey: 'medicine_safety_body', category: 'Medicine Safety', title: 'Wise Use' },
    'storage': { catKey: 'medicine_awareness', titleKey: 'storage_title', bodyKey: 'storage_body', category: 'Medicine Safety', title: 'Proper Storage' }
};

function showMedDetail(btn, id) {
    const lang = localStorage.getItem('ydhya_lang') || 'en';
    const data = medData[id];
    if (!data) return;

    const card = btn.closest('.med-card');
    const detailArea = card.querySelector('.detail-content');

    // Get translated category, title, and body
    const category = translations[lang] && translations[lang][data.catKey] ? translations[lang][data.catKey] : data.category;
    const title = translations[lang] && translations[lang][data.titleKey] ? translations[lang][data.titleKey] : data.title;
    const body = translations[lang] && translations[lang][data.bodyKey] ? translations[lang][data.bodyKey] : data.body;

    detailArea.innerHTML = `
        <div style="color: var(--secondary); font-weight: 700; text-transform: uppercase; font-size: 0.7rem; margin-bottom: 5px;">${category}</div>
        <h4 style="margin-bottom: 10px;">${title}</h4>
        ${body}
    `;

    card.classList.add('expanded');
}

function hideMedDetail(btn) {
    const card = btn.closest('.med-card');
    card.classList.remove('expanded');
}

const eduData = {
    'math_l1_c1': { catKey: 'math_subject', titleKey: 'math_chapter_1', bodyKey: 'math_c1_body', category: 'Mathematics', title: 'Knowing Our Numbers' },
    'math_l1_c2': { catKey: 'math_subject', titleKey: 'math_chapter_2', bodyKey: 'math_c2_body', category: 'Mathematics', title: 'Whole Numbers' },
    'math_l1_c3': { catKey: 'math_subject', titleKey: 'math_chapter_3', bodyKey: 'math_c3_body', category: 'Mathematics', title: 'Playing with Numbers' },
    'math_l1_c4': { catKey: 'math_subject', titleKey: 'math_chapter_4', bodyKey: 'math_c4_body', category: 'Mathematics', title: 'Basic Geometrical Ideas' },
    'math_l1_c5': { catKey: 'math_subject', titleKey: 'math_chapter_5', bodyKey: 'math_c5_body', category: 'Mathematics', title: 'Elementary Shapes' },
    'science_l1_c1': { catKey: 'science_subject', titleKey: 'science_chapter_1', bodyKey: 'science_c1_body', category: 'Science', title: 'Food Sources' },
    'science_l1_c2': { catKey: 'science_subject', titleKey: 'science_chapter_2', bodyKey: 'science_c2_body', category: 'Science', title: 'Components of Food' },
    'science_l1_c3': { catKey: 'science_subject', titleKey: 'science_chapter_3', bodyKey: 'science_c3_body', category: 'Science', title: 'Fibre to Fabric' },
    'science_l1_c4': { catKey: 'science_subject', titleKey: 'science_chapter_4', bodyKey: 'science_c4_body', category: 'Science', title: 'Sorting Materials' },
    'science_l1_c5': { catKey: 'science_subject', titleKey: 'science_chapter_5', bodyKey: 'science_c5_body', category: 'Science', title: 'Separation of Substances' },
    'coding_l1': { catKey: 'coding_subject', titleKey: 'html_title', bodyKey: 'coding_l1_body', category: 'Coding', title: 'HTML Basics' },
    'coding_l2': { catKey: 'coding_subject', titleKey: 'css_title', bodyKey: 'coding_l2_body', category: 'Coding', title: 'CSS Design' },
    'coding_l3': { catKey: 'coding_subject', titleKey: 'js_title', bodyKey: 'coding_l3_body', category: 'Coding', title: 'JavaScript' },
    'coding_l4': { catKey: 'coding_subject', titleKey: 'ui_ux_title', bodyKey: 'coding_l4_body', category: 'Coding', title: 'UI/UX Design' },
    'coding_l5': { catKey: 'coding_subject', titleKey: 'launch_title', bodyKey: 'coding_l5_body', category: 'Coding', title: 'Launching Sites' }
};

const notesData = {
    'math_l1_c1': { catKey: 'math_category_full', titleKey: 'math_chapter_1', contentKey: 'math_l1_c1_content' },
    'math_l1_c2': { catKey: 'math_category_full', titleKey: 'math_chapter_2', contentKey: 'math_l1_c2_content' },
    'math_l1_c3': { catKey: 'math_category_full', titleKey: 'math_chapter_3', contentKey: 'math_l1_c3_content' },
    'math_l1_c4': { catKey: 'math_category_full', titleKey: 'math_chapter_4', contentKey: 'math_l1_c4_content' },
    'math_l1_c5': { catKey: 'math_category_full', titleKey: 'math_chapter_5', contentKey: 'math_l1_c5_content' },
    'science_l1_c1': { catKey: 'science_category_full', titleKey: 'science_chapter_1', contentKey: 'science_l1_c1_content' },
    'science_l1_c2': { catKey: 'science_category_full', titleKey: 'science_chapter_2', contentKey: 'science_l1_c2_content' },
    'science_l1_c3': { catKey: 'science_category_full', titleKey: 'science_chapter_3', contentKey: 'science_l1_c3_content' },
    'science_l1_c4': { catKey: 'science_category_full', titleKey: 'science_chapter_4', contentKey: 'science_l1_c4_content' },
    'science_l1_c5': { catKey: 'science_category_full', titleKey: 'science_chapter_5', contentKey: 'science_l1_c5_content' },
    'coding_l1': { catKey: 'coding_category_full', titleKey: 'html_title', contentKey: 'coding_l1_content' },
    'coding_l2': { catKey: 'coding_category_full', titleKey: 'css_title', contentKey: 'coding_l2_content' },
    'coding_l3': { catKey: 'coding_category_full', titleKey: 'js_title', contentKey: 'coding_l3_content' },
    'coding_l4': { catKey: 'coding_category_full', titleKey: 'ui_ux_title', contentKey: 'coding_l4_content' },
    'coding_l5': { catKey: 'coding_category_full', titleKey: 'launch_title', contentKey: 'coding_l5_content' }
};

function getNoteContent(id, lang) {
    const data = notesData[id];
    if (!data) return null;
    return {
        category: (translations[lang] && translations[lang][data.catKey]) || data.category || 'Notes',
        title: (translations[lang] && translations[lang][data.titleKey]) || data.title || 'Untitled',
        content: (translations[lang] && translations[lang][data.contentKey]) || '<p>Content coming soon...</p>'
    };
}


function showEduDetail(btn, id) {
    const lang = localStorage.getItem('ydhya_lang') || 'en';
    const data = eduData[id];
    if (!data) return;

    const card = btn.closest('.edu-card');
    const detailArea = card.querySelector('.detail-content');

    // Get translated category, title, and body
    const category = translations[lang] && translations[lang][data.catKey] ? translations[lang][data.catKey] : data.category;
    const title = translations[lang] && translations[lang][data.titleKey] ? translations[lang][data.titleKey] : data.title;
    const body = translations[lang] && translations[lang][data.bodyKey] ? translations[lang][data.bodyKey] : data.body;

    // Inject the content into the local card expansion area
    detailArea.innerHTML = `
        <div style="color: var(--primary); font-weight: 700; text-transform: uppercase; font-size: 0.7rem; margin-bottom: 5px;">${category}</div>
        <h4 style="margin-bottom: 10px;">${title}</h4>
        ${body}
    `;

    // Trigger the expansion animation
    card.classList.add('expanded');
}

function hideEduDetail(btn) {
    const card = btn.closest('.edu-card');
    card.classList.remove('expanded');
}

function showNotes(topicId) {
    window.location.href = `notes.html?topic=${topicId}`;
}


// Language Translation System
const translations = {
    'en': {
        'brand': 'Ydhya',
        'tagline': 'Bridging the Rural Gap',
        'login': 'Login',
        'signup': 'Signup',
        'email_label': 'Email Address',
        'email_placeholder': 'Enter your email',
        'password_label': 'Password',
        'password_placeholder': 'Enter your password',
        'login_btn': 'Login to Account',
        'signup_name_label': 'Full Name',
        'signup_name_placeholder': 'Enter your full name',
        'signup_password_label': 'Create Password',
        'signup_password_placeholder': 'Create a password',
        'signup_confirm_label': 'Confirm Password',
        'signup_confirm_placeholder': 'Repeat your password',
        'signup_btn': 'Create Free Account',
        'footer_text': 'Simplifying healthcare and education for all.',
        'intro_title': 'Bridging Education and Healthcare for Rural Communities',
        'intro_p': 'Many rural areas lack medical awareness and quality education. Ydhya provides trusted guidance and learning support in one easy platform.',
        'welcome_title': 'Welcome to Ydhya',
        'welcome_p': 'Ydhya helps you learn better and stay healthy by providing education support and healthcare awareness designed especially for rural communities.',
        'med_help': 'Medication Help',
        'edu_help': 'Education Help',
        'back_selection': '⬅ Back to Selection',
        'edu_title': 'Structured Learning Support',
        'edu_tagline': 'Your journey from basic foundation to specialized knowledge.',
        'math': 'Mathematics',
        'science': 'Science',
        'coding': 'Coding Language',
        'math_badge': 'Class 6',
        'math_sec_title': 'Mathematics: Number Mastery',
        'start_chapter': 'Start Chapter',
        'show_notes': 'Show Notes',
        'close': 'Close',
        'interactive_learning': 'Interactive Learning',
        'guru_title': 'Talk to Knowledge Guru',
        'guru_p': 'Have questions about math, science, or digital safety? Our AI Knowledge Guru is here to explain everything in a fun and simple way!',
        'start_chat': 'Start Chatting Now',
        'guru_name': '🎓 Knowledge Guru',
        'guru_welcome': 'Namaste! I am your Knowledge Guru. I can help you learn anything—from Math and Science to the logic of Coding. What\'s on your mind today?',
        'ask_question': 'Ask a question...',
        'med_title': 'Healthcare Awareness & Medication Support',
        'med_tagline': 'Providing reliable health tips and awareness for rural communities.',
        'health_assistant_name': '🏥 Health Assistant',
        'health_assistant_welcome': 'Namaste! I am your Ydhya Health Assistant. How can I help you with your health today?',
        'search_health': 'Search health topics...',
        'common_illness': 'Common Illness',
        'view_details': 'View Details',
        'close_info': 'Close Info',
        'symptoms': 'Symptoms',
        'essentials': 'Essentials',
        'safety_check': 'Safety Check',
        'emergency_title': 'Emergency: Visit a Hospital Immediately If:',
        'emergency_note': 'Note: Ydhya is for awareness. For any health emergency, call 108 or visit the Primary Health Centre (PHC).',
        'math_topic': 'Mathematics: Number Mastery',
        'science_topic': 'Science: Wonders of Discovery',
        'math_l1_c2_title': 'Chapter 2: Whole Numbers',
        'math_l1_c2_desc': 'Explore the family of numbers starting with zero and their properties.',
        'math_l1_c3_title': 'Chapter 3: Playing with Numbers',
        'math_l1_c3_desc': 'Discover the magic of factors, multiples, and prime numbers.',
        'math_l1_c4_title': 'Chapter 4: Basic Geometrical Ideas',
        'math_l1_c4_desc': 'Understanding points, lines, and shapes in our world.',
        'math_l1_c5_title': 'Chapter 5: Understanding Elementary Shapes',
        'math_l1_c5_desc': 'Learning about triangles, quadrilaterals, and polygons.',
        'science_l1_c1_title': 'Chapter 1: Food Sources',
        'science_l1_c1_desc': 'Every living thing needs food. Let\'s explore where our delicious food comes from.',
        'science_l1_c2_title': 'Chapter 2: Components of Food',
        'science_l1_c2_desc': 'What makes food healthy? Learn about nutrients that help our body grow and stay strong.',
        'science_l1_c3_title': 'Chapter 3: Fibre to Fabric',
        'science_l1_c3_desc': 'How different clothes are made from natural and synthetic fibres.',
        'science_l1_c4_title': 'Chapter 4: Sorting Materials',
        'science_l1_c4_desc': 'Observing properties like luster, hardness, and transparency.',
        'science_l1_c5_title': 'Chapter 5: Separation of Substances',
        'science_l1_c5_desc': 'Methods like handpicking, winnowing, and filtration.',
        'coding_topic': 'Coding Language: Modern Logic',
        'coding_badge': 'Level 1',
        'html_title': 'Chapter 1: The Main HTML',
        'html_desc': 'Learn how to build the skeleton of a website using simple tags and structure.',
        'css_title': 'Chapter 2: CSS',
        'css_desc': 'Learn how to make your website look beautiful with colors, fonts, and designs.',
        'js_title': 'Chapter 3: Interactivity',
        'js_desc': 'Making your website come alive with buttons that do things using JavaScript.',
        'ui_ux_title': 'Chapter 4: UI/UX Masterclass',
        'ui_ux_desc': 'Learn the secrets of professional design and premium user experience.',
        'launch_title': 'Chapter 5: Launching Your Site',
        'launch_desc': 'How to share your creation with the whole world on the internet.',
        'fever_title': 'Fever & Common Infections',
        'fever_short_desc': 'Symptoms: Body temperature above 99°F, shivering, headache, and body aches.',
        'cold_title': 'Cold, Cough & Flu',
        'cold_short_desc': 'Symptoms: Blocked or runny nose, constant sneezing, sore throat, and cough.',
        'pregnancy_title': 'Safe Pregnancy Guidance',
        'pregnancy_short_desc': 'Essentials: Every pregnant woman needs at least 4 health checkups. Detailed care inside.',
        'daily_preventive': 'Daily Preventive Practices',
        'hygiene_title': 'Hygiene & Cleanliness',
        'hygiene_short_desc': 'Water Safety: Always drink filtered or boiled water. Proper handwashing steps inside.',
        'nutrition_title': 'Nutrition & Immunity',
        'nutrition_short_desc': 'Balanced Diet: Learn about \'Pancharatna\' Foods - Cereals, Pulses, and more.',
        'medicine_awareness': 'Medicine Awareness',
        'medicine_wisely': 'Using Medicines Wisely',
        'medicine_wisely_short_desc': 'Safety Check: Knowledge on antibiotics, expiry dates, and safe consumption.',
        'storage_title': 'Storage Tips',
        'storage_short_desc': 'How to keep medicines safe from heat and curious children.',
        'warning_signs': 'Serious Warning Signs',
        'back_to_edu': '⬅ Back to Education',
        'loading_notes': 'Loading your notes...',
        'notes_not_found': 'Oops! Notes not found.',
        'select_valid_chapter': 'Please go back and select a valid chapter.',
        'go_back_btn': 'Go Back',
        'math_subject': 'Mathematics - Class 6',
        'science_subject': 'Science - Class 6',
        'coding_subject': 'Coding - Level 1',
        'math_chapter_1': 'Chapter 1: Knowing Our Numbers',
        'math_chapter_2': 'Chapter 2: Whole Numbers',
        'math_chapter_3': 'Chapter 3: Playing with Numbers',
        'math_chapter_4': 'Chapter 4: Basic Geometrical Ideas',
        'math_chapter_5': 'Chapter 5: Elementary Shapes',
        'science_chapter_1': 'Chapter 1: Food Sources',
        'science_chapter_2': 'Chapter 2: Components of Food',
        'science_chapter_3': 'Chapter 3: Fibre to Fabric',
        'science_chapter_4': 'Chapter 4: Sorting Materials',
        'science_chapter_5': 'Chapter 5: Separation of Substances',
        'math_c1_body': `
            <p>Welcome to the world of numbers! In this chapter, we explore how numbers help us quantify our world.</p>
            <ul>
                <li><strong>Indian System:</strong> Crores and Lakhs.</li>
                <li><strong>International System:</strong> Millions and Billions.</li>
                <li><strong>Estimation:</strong> Rounding numbers for quick calculation.</li>
            </ul>
        `,
        'math_c2_body': `
            <p>Whole numbers start from zero. Let's learn about their unique properties.</p>
            <ul>
                <li><strong>Number Line:</strong> Representing whole numbers visually.</li>
                <li><strong>Calculations:</strong> Addition and Subtraction on line.</li>
            <li><strong>Properties:</strong> How numbers behave during operations.</li>
            </ul>
        `,
        'math_c3_body': `
            <p>Numbers are full of patterns! Discover factors, multiples, and more.</p>
            <ul>
                <li><strong>Factors & Multiples:</strong> The building blocks of numbers.</li>
                <li><strong>Prime Numbers:</strong> Numbers that only have two factors.</li>
                <li><strong>HCF & LCM:</strong> Finding common ground between numbers.</li>
            </ul>
        `,
        'math_c4_body': `
            <p>Geometry is all around us. Learn about the basic points and lines.</p>
            <ul>
                <li><strong>Points & Lines:</strong> The simplest elements of geometry.</li>
                <li><strong>Polygons:</strong> Closed shapes made of line segments.</li>
                <li><strong>Circles:</strong> Understanding centers, radii, and diameters.</li>
            </ul>
        `,
        'math_c5_body': `
            <p>Dive deeper into shapes! Categorize triangles and quadrilaterals.</p>
            <ul>
                <li><strong>Triangles:</strong> Based on sides and angles.</li>
                <li><strong>Quadrilaterals:</strong> Squares, rectangles, and parallelograms.</li>
                <li><strong>3D Shapes:</strong> Introduction to cubes, spheres, and cones.</li>
            </ul>
        `,
        'science_c1_body': `
            <p>Food is the fuel for life. Where does your meal come from?</p>
            <ul>
                <li><strong>Producers:</strong> Plants that make their own food.</li>
                <li><strong>Consumers:</strong> Animals and humans who eat producers.</li>
                <li><strong>Habitats:</strong> How food varies by location.</li>
            </ul>
        `,
        'science_c2_body': `
            <p>Staying healthy starts with what we eat. Learn about nutrients.</p>
            <ul>
                <li><strong>Balanced Diet:</strong> Getting the right mix of everything.</li>
                <li><strong>Deficiency Diseases:</strong> What happens when nutrients are missing.</li>
                <li><strong>Testing:</strong> Simple tests to find starch or protein.</li>
            </ul>
        `,
        'science_c3_body': `
            <p>From plants to your clothes! The journey of fabric.</p>
            <ul>
                <li><strong>Natural Fibres:</strong> Cotton, Jute, Silk, Wool.</li>
                <li><strong>Synthetic Fibres:</strong> Nylon, Polyester.</li>
                <li><strong>Process:</strong> Spinning and Weaving.</li>
            </ul>
        `,
        'science_c4_body': `
            <p>Everything is made of something. How do we group materials?</p>
            <ul>
                <li><strong>Appearance:</strong> Luster (shine) vs. Dull.</li>
                <li><strong>Hardness:</strong> Hard vs. Soft materials.</li>
                <li><strong>Solubility:</strong> What dissolves in water?</li>
            </ul>
        `,
        'science_c5_body': `
            <p>How do we get clean water or pick stones from rice?</p>
            <ul>
                <li><strong>Handpicking:</strong> Manual separation.</li>
                <li><strong>Sieving:</strong> Using a mesh to filter.</li>
                <li><strong>Sedimentation:</strong> Letting dust settle at bottom.</li>
            </ul>
        `,
        'coding_l1_body': `
            <p>HTML is the skeleton of every website. Learn the basic tags.</p>
            <ul>
                <li><strong>Headers:</strong> H1 to H6 for titles.</li>
                <li><strong>Paragraphs:</strong> Using P tags for text.</li>
                <li><strong>Links:</strong> Connecting pages with A tags.</li>
            </ul>
        `,
        'coding_l2_body': `
            <p>Make it look professional! CSS adds color and style.</p>
            <ul>
                <li><strong>Colors:</strong> Backgrounds and text colors.</li>
                <li><strong>Spacing:</strong> Margin and Padding basics.</li>
                <li><strong>Fonts:</strong> Changing the look of your text.</li>
            </ul>
        `,
        'coding_l3_body': `
            <p>Interactivity is key! JavaScript makes buttons work.</p>
            <ul>
                <li><strong>Variables:</strong> Storing information.</li>
                <li><strong>Functions:</strong> Grouping instructions.</li>
                <li><strong>Events:</strong> Responding to user clicks.</li>
            </ul>
        `,
        'coding_l4_body': `
            <p>Design a great experience! Learn the principles of UI/UX.</p>
            <ul>
                <li><strong>User Interface:</strong> How the app looks.</li>
                <li><strong>User Experience:</strong> How easy the app is to use.</li>
                <li><strong>Colors & Contrast:</strong> Making things readable.</li>
            </ul>
        `,
        'coding_l5_body': `
            <p>Share your work! How to host your site on the web.</p>
            <ul>
                <li><strong>Hosting:</strong> Where your files live online.</li>
                <li><strong>Domains:</strong> Your website's address (URL).</li>
                <li><strong>Deployment:</strong> Pushing your code to production.</li>
            </ul>
        `,
        'math_category_full': 'Mathematics - Class 6',
        'science_category_full': 'Science - Class 6',
        'coding_category_full': 'Coding - Level 1',
        'math_l1_c1_content': `
            <div class="note-section">
                <h3>1. Introduction</h3>
                <p>Numbers help us count objects in large collections. They also help us in stating which collection is bigger and arrange them in order.</p>
            </div>
            <div class="note-section">
                <h3>2. Comparing Numbers</h3>
                <p>To compare two numbers, we look at the number of digits. If the digits are equal, we compare the digits at the highest place value.</p>
            </div>
            <div class="note-section">
                <h3>3. Place Value Systems</h3>
                <p>Indian System: Crores, Lakhs, Thousands. International System: Billions, Millions, Thousands.</p>
            </div>
        `,
        'math_l1_c2_content': `
            <div class="note-section">
                <h3>1. Natural & Whole Numbers</h3>
                <p>The numbers 1, 2, 3... are Natural Numbers. Adding 0 makes them Whole Numbers.</p>
            </div>
            <div class="note-section">
                <h3>2. Properties</h3>
                <p>Commutative: a + b = b + a. Associative: (a + b) + c = a + (b + c).</p>
            </div>
        `,
        'math_l1_c3_content': `
    < div class="note-section" >
        <p>A factor of a number is an exact divisor of that number. A multiple is a number that can be divided by another number without a remainder.</p>
            </div >
    <div class="note-section">
        <h3>2. Prime & Composite</h3>
        <p>Numbers having only 1 and itself as factors are Prime. Others are Composite.</p>
    </div>
`,
        'math_l1_c4_content': `
    < div class="note-section" >
                <h3>1. Basic Elements</h3>
                <p>Points, Lines, Rays, and Line Segments are the foundation of geometry.</p>
            </div >
    <div class="note-section">
        <h3>2. Curves & Polygons</h3>
        <p>Simple curves do not cross themselves. Polygons are closed figures made of segments.</p>
    </div>
`,
        'math_l1_c5_content': `
    < div class="note-section" >
                <h3>1. Measuring Angles</h3>
                <p>Right angle (90°), Straight angle (180°), and Complete angle (360°).</p>
            </div >
    <div class="note-section">
        <h3>2. Triangles & Quadrilaterals</h3>
        <p>Classification based on sides (Equilateral, Isosceles) and angles (Acute, Obtuse).</p>
    </div>
`,
        'science_l1_c1_content': `
    < div class="note-section" >
                <h3>1. Sources of Food</h3>
                <p>Plants provide grains, vegetables, and fruits. Animals provide milk, eggs, and meat.</p>
            </div >
    <div class="note-section">
        <h3>2. Plant Parts as Food</h3>
        <p>We eat roots (carrots), stems (potato), leaves (spinach), and flowers (cauliflower).</p>
    </div>
`,
        'science_l1_c2_content': `
    < div class="note-section" >
                <h3>1. Nutrients</h3>
                <p>Carbohydrates and fats give energy. Proteins help in growth. Vitamins protect against diseases.</p>
            </div >
    <div class="note-section">
        <h3>2. Balanced Diet</h3>
        <p>A diet containing all nutrients in right quantities with roughage and water.</p>
    </div>
`,
        'science_l1_c3_content': `
    < div class="note-section" >
                <h3>1. Fibres</h3>
                <p>Fibres are thin strands. Natural fibres like cotton and jute come from plants. Silk and wool come from animals.</p>
            </div >
    <div class="note-section">
        <h3>2. Yarn to Fabric</h3>
        <p>Fibres are made into yarn by spinning. Yarn is made into fabric by weaving or knitting.</p>
    </div>
`,
        'science_l1_c4_content': `
    < div class="note-section" >
                <h3>1. Material Properties</h3>
                <p>Appearance (shiny/dull), Hardness (hard/soft), and Solubility (mixes with water or not).</p>
            </div >
    <div class="note-section">
        <h3>2. Transparency</h3>
        <p>Transparent (see through), Opaque (cannot see through), and Translucent (partially see through).</p>
    </div>
`,
        'science_l1_c5_content': `
    < div class="note-section" >
                <h3>1. Separation Methods</h3>
                <p>Winnowing (using wind), Sieving (using a mesh), and Decantation (pouring out liquid).</p>
            </div >
    <div class="note-section">
        <h3>2. Evaporation</h3>
        <p>The process of converting water into its vapor, used to separate salt from sea water.</p>
    </div>
`,
        'coding_l1_content': `
    < div class="note-section" >
                <h3>1. HTML Overview</h3>
                <p>HTML stands for HyperText Markup Language. It creates the structure of a webpage using tags like &lt;h1&gt;, &lt;p&gt;, and &lt;div&gt;.</p>
            </div >
    <div class="note-section">
        <h3>2. Elements & Attributes</h3>
        <p>Elements are the tags, and attributes provide extra info like 'src' for images or 'href' for links.</p>
    </div>
`,
        'coding_l2_content': `
    < div class="note-section" >
                <h3>1. Intro to CSS</h3>
                <p>Cascading Style Sheets (CSS) is used to style HTML. You can change colors, fonts, and layouts.</p>
            </div >
    <div class="note-section">
        <h3>2. Selectors & Box Model</h3>
        <p>Selectors target HTML elements. The Box Model includes Content, Padding, Border, and Margin.</p>
    </div>
`,
        'coding_l3_content': `
    < div class="note-section" >
                <h3>1. JavaScript Logic</h3>
                <p>JavaScript is a programming language that makes websites interactive. You can create alerts, change content, and handle clicks.</p>
            </div >
    <div class="note-section">
        <h3>2. Variables & Functions</h3>
        <p>Variables store data. Functions are blocks of code designed to perform a particular task.</p>
    </div>
`,
        'coding_l4_content': `
    < div class="note-section" >
                <h3>1. UI vs UX</h3>
                <p>User Interface (UI) is the visual part. User Experience (UX) is how the user interacts and feels about the product.</p>
            </div >
    <div class="note-section">
        <h3>2. Design Principles</h3>
        <p>Consistency, Hierarchy, and Accessibility. Good design should be usable by everyone.</p>
    </div>
`,
        'coding_l5_content': `
    < div class="note-section" >
                <h3>1. Hosting & Domains</h3>
                <p>Hosting is renting space on a server. A domain is your unique web address (e.g., ydhya.com).</p>
            </div >
    <div class="note-section">
        <h3>2. Publishing</h3>
        <p>Once your site is ready, you 'deploy' it to a server so anyone can visit it via the internet.</p>
    </div>
`,
        'fever_body': `
    < div class="note-section" >
                <h3>1. Hydration</h3>
                <p>Drink 8-10 glasses of clean water or coconut water daily to prevent dehydration.</p>
            </div >
    <div class="note-section">
        <h3>2. Medicine</h3>
        <p>Paracetamol (500mg) for adults can help, but always consult a doctor for children.</p>
    </div>
`,
        'cold_body': `
    < div class="note-section" >
                <h3>1. Home Remedies</h3>
                <p>Honey with ginger juice or Tulsi tea twice a day can soothe your throat.</p>
            </div >
    <div class="note-section">
        <h3>2. Gargle</h3>
        <p>Warm saltwater gargles are very effective for throat pain.</p>
    </div>
`,
        'pregnancy_body': `
    < div class="note-section" >
                <h3>1. Nutrition</h3>
                <p>Eat iron-rich foods like Jaggery, Spinach, and Pomegranate.</p>
            </div >
    <div class="note-section">
        <h3>2. Checkups</h3>
        <p>Regular weight checks and Tetanus injections are vital.</p>
    </div>
`,
        'hygiene_body': `
    < div class="note-section" >
                <h3>1. Hand Washing</h3>
                <p>Wash hands with soap after using the toilet and before eating.</p>
            </div >
    <div class="note-section">
        <h3>2. Surroundings</h3>
        <p>Keep your surroundings dry to prevent mosquitoes and diseases like Malaria.</p>
    </div>
`,
        'nutrition_body': `
    < div class="note-section" >
                <h3>1. Balanced Plate</h3>
                <p>Include grains, pulses, and green vegetables in every meal.</p>
            </div >
    <div class="note-section">
        <h3>2. For Kids</h3>
        <p>Give Vitamin-A rich foods like Papaya and Carrot to growing children.</p>
    </div>
`,
        'medicine_safety_body': `
    < div class="note-section" >
                <h3>1. Safety Check</h3>
                <p>Always check expiry dates and follow the doctor's dosage exactly.</p>
            </div >
    `,
        'storage_body': `
    < div class="note-section" >
                <h3>1. Proper Storage</h3>
                <p>Keep medicines in a cool, dry place away from direct sunlight and children.</p>
            </div >
    `,
        'translator': 'Translator',
        'translator_title': 'Universal Translator',
        'translator_tagline': 'Voice, Text, and Speech translation for all your needs.',
        'trans_input_placeholder': 'Type text or click microphone...',
        'trans_output_placeholder': 'Translation will appear here...',
        'translate_now': 'Translate Now',
        'how_it_works': 'How it Works?',
        'translator_desc': 'Our translator uses advanced AI to bridge communication gaps in rural areas. You can type in your local language or use the microphone to speak. The tool will convert it to the desired language and can even read it out loud for you.',
        'safe_communication': 'Safe Communication',
        'translator_privacy': 'Your privacy matters. All voice processing is done securely, and we help you communicate with doctors and teachers easily.',
        'recent_translations': 'Recent Translations',
        'clear': 'Clear',
        'no_history': 'Your translation history is empty.'
    },
    'hi': {
        'brand': 'यध्या (Ydhya)',
        'tagline': 'ग्रामीण अंतर को पाटना',
        'login': 'लॉगिन',
        'signup': 'साइनअप',
        'email_label': 'ईमेल पता',
        'email_placeholder': 'अपना ईमेल दर्ज करें',
        'password_label': 'पासवर्ड',
        'password_placeholder': 'अपना पासवर्ड दर्ज करें',
        'login_btn': 'खाते में लॉगिन करें',
        'signup_name_label': 'पूरा नाम',
        'signup_name_placeholder': 'अपना पूरा नाम दर्ज करें',
        'signup_password_label': 'पासवर्ड बनाएं',
        'signup_password_placeholder': 'एक पासवर्ड बनाएं',
        'signup_confirm_label': 'पासवर्ड की पुष्टि करें',
        'signup_confirm_placeholder': 'अपना पासवर्ड दोहराएं',
        'signup_btn': 'मुफ्त खाता बनाएं',
        'footer_text': 'सभी के लिए स्वास्थ्य सेवा और शिक्षा को सरल बनाना।',
        'intro_title': 'ग्रामीण समुदायों के लिए शिक्षा और स्वास्थ्य सेवा को जोड़ना',
        'intro_p': 'कई ग्रामीण क्षेत्रों में चिकित्सा जागरूकता और गुणवत्तापूर्ण शिक्षा की कमी है। यध्या एक आसान मंच में विश्वसनीय मार्गदर्शन और सीखने की सहायता प्रदान करता है।',
        'welcome_title': 'यध्या में आपका स्वागत है',
        'welcome_p': 'यध्या आपको बेहतर सीखने और स्वस्थ रहने में मदद करता है, विशेष रूप से ग्रामीण समुदायों के लिए डिज़ाइन की गई शिक्षा सहायता और स्वास्थ्य जागरूकता प्रदान करके।',
        'med_help': 'दवा सहायता',
        'edu_help': 'शिक्षा सहायता',
        'back_selection': '⬅ चयन पर वापस जाएं',
        'edu_title': 'संरचित शिक्षण सहायता',
        'edu_tagline': 'बुनियादी नींव से विशेष ज्ञान तक की आपकी यात्रा।',
        'math': 'गणित',
        'science': 'विज्ञान',
        'coding': 'कोडिंग भाषा',
        'math_badge': 'कक्षा 6',
        'math_sec_title': 'गणित: संख्या महारत',
        'start_chapter': 'अध्याय शुरू करें',
        'show_notes': 'नोट्स दिखाएं',
        'close': 'बंद करें',
        'interactive_learning': 'इंटरैक्टिव लर्निंग',
        'guru_title': 'ज्ञान गुरु से बात करें',
        'guru_p': 'गणित, विज्ञान या डिजिटल सुरक्षा के बारे में प्रश्न हैं? हमारा AI ज्ञान गुरु सब कुछ मजेदार और सरल तरीके से समझाने के लिए यहाँ है!',
        'start_chat': 'अभी चैट शुरू करें',
        'guru_name': '🎓 ज्ञान गुरु',
        'guru_welcome': 'नमस्ते! मैं आपका ज्ञान गुरु हूँ। मैं आपको गणित और विज्ञान से लेकर कोडिंग के तर्क तक कुछ भी सीखने में मदद कर सकता हूँ। आज आपके मन में क्या है?',
        'ask_question': 'एक प्रश्न पूछें...',
        'med_title': 'स्वास्थ्य जागरूकता और दवा सहायता',
        'med_tagline': 'ग्रामीण समुदायों के लिए विश्वसनीय स्वास्थ्य सुझाव और जागरूकता प्रदान करना।',
        'health_assistant_name': '🏥 स्वास्थ्य सहायक',
        'health_assistant_welcome': 'नमस्ते! मैं आपका यध्या स्वास्थ्य सहायक हूँ। आज मैं आपके स्वास्थ्य में आपकी मदद कैसे कर सकता हूँ?',
        'search_health': 'स्वास्थ्य विषय खोजें...',
        'common_illness': 'सामान्य बीमारी',
        'view_details': 'विवरण देखें',
        'close_info': 'जानकारी बंद करें',
        'symptoms': 'लक्षण',
        'essentials': 'जरूरी बातें',
        'safety_check': 'सुरक्षा जांच',
        'emergency_title': 'आपातकालीन: तुरंत अस्पताल जाएं यदि:',
        'emergency_note': 'नोट: यध्या जागरूकता के लिए है। किसी भी स्वास्थ्य आपातकाल के लिए, 108 पर कॉल करें या प्राथमिक स्वास्थ्य केंद्र (PHC) पर जाएं।',
        'math_topic': 'गणित: संख्या महारत',
        'science_topic': 'विज्ञान: खोज के चमत्कार',
        'math_l1_c2_title': 'अध्याय 2: पूर्ण संख्याएँ',
        'math_l1_c2_desc': 'शून्य से शुरू होने वाली संख्याओं के परिवार और उनके गुणों के बारे में जानें।',
        'math_l1_c3_title': 'अध्याय 3: संख्याओं के साथ खेलना',
        'math_l1_c3_desc': 'गुणनखंडों, गुणजों और अभाज्य संख्याओं के जादू की खोज करें।',
        'math_l1_c4_title': 'अध्याय 4: बुनियादी ज्यामितीय विचार',
        'math_l1_c4_desc': 'हमारी दुनिया में बिंदुओं, रेखाओं और आकृतियों को समझना।',
        'math_l1_c5_title': 'अध्याय 5: प्रारंभिक आकृतियों को समझना',
        'math_l1_c5_desc': 'त्रिभुजों, चतुर्भुजों और बहुभुजों के बारे में सीखना।',
        'science_l1_c1_title': 'अध्याय 1: भोजन के स्रोत',
        'science_l1_c1_desc': 'प्रत्येक जीवित चीज़ को भोजन की आवश्यकता होती है। आइए जानें कि हमारा स्वादिष्ट भोजन कहाँ से आता है।',
        'science_l1_c2_title': 'अध्याय 2: भोजन के घटक',
        'science_l1_c2_desc': 'भोजन को स्वस्थ क्या बनाता है? उन पोषक तत्वों के बारे में जानें जो हमारे शरीर को बढ़ने और मजबूत रहने में मदद करते हैं।',
        'science_l1_c3_title': 'अध्याय 3: फाइबर से कपड़े तक',
        'science_l1_c3_desc': 'विभिन्न कपड़े प्राकृतिक और सिंथेटिक रेशों से कैसे बनते हैं।',
        'science_l1_c4_title': 'अध्याय 4: सामग्रियों का छँटाई',
        'science_l1_c4_desc': 'चमक, कठोरता और पारदर्शिता जैसे गुणों का अवलोकन करना।',
        'science_l1_c5_title': 'अध्याय 5: पदार्थों का पृथक्करण',
        'science_l1_c5_desc': 'हाथ से चुनना, ओसाना और निस्पंदन जैसी विधियाँ।',
        'coding_topic': 'कोडिंग भाषा: आधुनिक तर्क',
        'coding_badge': 'स्तर 1',
        'html_title': 'अध्याय 1: मुख्य HTML',
        'html_desc': 'सरल टैग और संरचना का उपयोग करके वेबसाइट का ढांचा बनाना सीखें।',
        'css_title': 'अध्याय 2: CSS',
        'css_desc': 'रंगों, फोंट और डिजाइनों के साथ अपनी वेबसाइट को सुंदर बनाना सीखें।',
        'js_title': 'अध्याय 3: अन्तरक्रियाशीलता',
        'js_desc': 'जावास्क्रिप्ट का उपयोग करके अपनी वेबसाइट को बटन के साथ जीवंत बनाएं।',
        'ui_ux_title': 'अध्याय 4: UI/UX मास्टरक्लास',
        'ui_ux_desc': 'पेशेवर डिज़ाइन और प्रीमियम उपयोगकर्ता अनुभव के रहस्य जानें।',
        'launch_title': 'अध्याय 5: अपनी साइट लॉन्च करना',
        'launch_desc': 'इंटरनेट पर पूरी दुनिया के साथ अपनी रचना साझा कैसे करें।',
        'fever_title': 'बुखार और सामान्य संक्रमण',
        'fever_short_desc': 'लक्षण: 99°F से ऊपर शरीर का तापमान, कपकपी, सिरदर्द और बदन दर्द।',
        'cold_title': 'जुकाम, खांसी और फ्लू',
        'cold_short_desc': 'लक्षण: बंद या बहती नाक, लगातार छींक आना, गले में खराश और खांसी।',
        'pregnancy_title': 'सुरक्षित गर्भावस्था मार्गदर्शन',
        'pregnancy_short_desc': 'जरूरी बातें: प्रत्येक गर्भवती महिला को कम से कम 4 स्वास्थ्य जांच की आवश्यकता होती है। विस्तृत जानकारी अंदर।',
        'daily_preventive': 'दैनिक निवारक अभ्यास',
        'hygiene_title': 'स्वच्छता और साफ-सफाई',
        'hygiene_short_desc': 'पानी की सुरक्षा: हमेशा छाना हुआ या उबला हुआ पानी पिएं। हाथ धोने के चरण अंदर।',
        'nutrition_title': 'पोषण और रोग प्रतिरोधक क्षमता',
        'nutrition_short_desc': 'संतुलित आहार: \'पंचरत्न\' खाद्य पदार्थों के बारे में जानें - अनाज, दालें और बहुत कुछ।',
        'medicine_awareness': 'दवा जागरूकता',
        'medicine_wisely': 'दवाओं का समझदारी से उपयोग',
        'medicine_wisely_short_desc': 'सुरक्षा जांच: एंटीबायोटिक्स, समाप्ति तिथियों और सुरक्षित खपत पर ज्ञान।',
        'storage_title': 'भंडारण के उपाय',
        'storage_short_desc': 'दवाओं को गर्मी और जिज्ञासु बच्चों से सुरक्षित कैसे रखें।',
        'warning_signs': 'गंभीर चेतावनी के संकेत',
        'back_to_edu': '⬅ शिक्षा पर वापस जाएं',
        'loading_notes': 'आपके नोट्स लोड हो रहे हैं...',
        'notes_not_found': 'ओह! नोट्स नहीं मिले।',
        'select_valid_chapter': 'कृपया वापस जाएं और एक मान्य अध्याय चुनें।',
        'go_back_btn': 'वापस जाएं',
        'math_subject': 'गणित - कक्षा 6',
        'science_subject': 'विज्ञान - कक्षा 6',
        'coding_subject': 'कोडिंग - स्तर 1',
        'math_chapter_1': 'अध्याय 1: अपनी संख्याओं की जानकारी',
        'math_chapter_2': 'अध्याय 2: पूर्ण संख्याएँ',
        'math_chapter_3': 'अध्याय 3: संख्याओं के साथ खेलना',
        'math_chapter_4': 'अध्याय 4: आधारभूत ज्यामितीय अवधारणाएँ',
        'math_chapter_5': 'अध्याय 5: प्रारंभिक आकारों को समझना',
        'science_chapter_1': 'अध्याय 1: भोजन के स्रोत',
        'science_chapter_2': 'अध्याय 2: भोजन के घटक',
        'science_chapter_3': 'अध्याय 3: तंतु से वस्त्र तक',
        'science_chapter_4': 'अध्याय 4: वस्तुओं के समूह बनाना',
        'science_chapter_5': 'अध्याय 5: पदार्थों का पृथक्करण',
        'math_c1_body': `
    < p > संख्याओं की दुनिया में आपका स्वागत है! इस अध्याय में, हम खोजते हैं कि संख्याएँ हमारी दुनिया को गिनने में कैसे मदद करती हैं।</p >
        <ul>
            <li><strong>भारतीय प्रणाली:</strong> करोड़ और लाख।</li>
            <li><strong>अंतर्राष्ट्रीय प्रणाली:</strong> मिलियन और बिलियन।</li>
            <li><strong>आकलन:</strong> त्वरित गणना के लिए संख्याओं का सन्निकटन।</li>
        </ul>
`,
        'math_c2_body': `
    < p > पूर्ण संख्याएँ शून्य से शुरू होती हैं। आइए उनके अद्वितीय गुणों के बारे में जानें।</p >
        <ul>
            <li><strong>संख्या रेखा:</strong> पूर्ण संख्याओं को दृश्य रूप में प्रस्तुत करना।</li>
            <li><strong>गणना:</strong> रेखा पर जोड़ और घटाव।</li>
            <li><strong>विशेषताएँ:</strong> संवृत, क्रमविनिमेय और साहचर्य गुण।</li>
        </ul>
`,
        'math_c3_body': `
    < p > संख्याएँ पैटर्न से भरी हैं! गुणनखंडों, गुणजों और बहुत कुछ की खोज करें।</p >
        <ul>
            <li><strong>गुणनखंड और गुणज:</strong> संख्याओं के निर्माण खंड।</li>
            <li><strong>अभाज्य संख्याएँ:</strong> वे संख्याएँ जिनके केवल दो गुणनखंड होते हैं।</li>
            <li><strong>HCF और LCM:</strong> संख्याओं के बीच समान आधार ढूँढना।</li>
        </ul>
`,
        'math_c4_body': `
    < p > ज्यामिति हमारे चारों ओर है। बुनियादी बिंदुओं और रेखाओं के बारे में जानें।</p >
        <ul>
            <li><strong>बिंदु और रेखाएँ:</strong> ज्यामिति के सबसे सरल तत्व।</li>
            <li><strong>बहुभुज:</strong> रेखा खंडों से बनी बंद आकृतियाँ।</li>
            <li><strong>वृत्त:</strong> केंद्र, त्रिज्या और व्यास को समझना।</li>
        </ul>
`,
        'math_c5_body': `
    < p > आकृतियों की गहराई में उतरें! त्रिभुजों और चतुर्भुजों को वर्गीकृत करें।</p >
        <ul>
            <li><strong>त्रिभुज:</strong> भुजाओं और कोणों के आधार पर।</li>
            <li><strong>चतुर्भुज:</strong> वर्ग, आयत और समांतर चतुर्भुज।</li>
            <li><strong>3D आकृतियाँ:</strong> घन, गोले और शंकु का परिचय।</li>
        </ul>
`,
        'science_c1_body': `
    < p > भोजन जीवन का ईंधन है। आपका भोजन कहाँ से आता है ?</p >
        <ul>
            <li><strong>उत्पादक:</strong> पौधे जो अपना भोजन स्वयं बनाते हैं।</li>
            <li><strong>उपभोक्ता:</strong> जानवर और मनुष्य जो उत्पादकों को खाते हैं।</li>
            <li><strong>आवास:</strong> स्थान के अनुसार भोजन कैसे बदलता है।</li>
        </ul>
`,
        'science_c2_body': `
    < p > स्वस्थ रहना हमारे खाने से शुरू होता है। पोषक तत्वों के बारे में जानें।</p >
        <ul>
            <li><strong>संतुलित आहार:</strong> हर चीज़ का सही मिश्रण प्राप्त करना।</li>
            <li><strong>अभाबजन्य रोग:</strong> पोषक तत्वों की कमी होने पर क्या होता है।</li>
            <li><strong>परीक्षण:</strong> स्टार्च या प्रोटीन खोजने के लिए सरल परीक्षण।</li>
        </ul>
`,
        'science_c3_body': `
    < p > पौधों से आपके कपड़ों तक! कपड़े की यात्रा।</p >
        <ul>
            <li><strong>प्राकृतिक रेशे:</strong> कपास, जूट, रेशम, ऊन।</li>
            <li><strong>सिंथेटिक रेशे:</strong> नायलॉन, पॉलिएस्टर।</li>
            <li><strong>प्रक्रिया:</strong> कताई और बुनाई।</li>
        </ul>
`,
        'science_c4_body': `
    < p > हर चीज़ किसी न किसी चीज़ से बनी है। हम सामग्रियों को कैसे समूहबद्ध करते हैं ?</p >
        <ul>
            <li><strong>दिखावट:</strong> चमक बनाम फीकापन।</li>
            <li><strong>कठोरता:</strong> कठोर बनाम कोमल सामग्री।</li>
            <li><strong>घुलनशीलता:</strong> पानी में क्या घुलता है?</li>
        </ul>
`,
        'science_c5_body': `
    < p > हमें साफ पानी कैसे मिलता है या चावल से पत्थर कैसे निकालते हैं ?</p >
        <ul>
            <li><strong>हस्त-चयन:</strong> हाथ से अलग करना।</li>
            <li><strong>छानना:</strong> जाली का उपयोग करके फ़िल्टर करना।</li>
            <li><strong>अवसादन:</strong> धूल को नीचे बैठने देना।</li>
        </ul>
`,
        'coding_l1_body': `
    < p > HTML हर वेबसाइट का ढांचा है। बुनियादी टैग सीखें।</p >
        <ul>
            <li><strong>हेडर्स:</strong> शीर्षकों के लिए H1 से H6।</li>
            <li><strong>पैराग्राफ:</strong> टेक्स्ट के लिए P टैग का उपयोग करना।</li>
            <li><strong>लिंक:</strong> A टैग के साथ पेजों को जोड़ना।</li>
        </ul>
`,
        'coding_l2_body': `
    < p > इसे पेशेवर बनाएं! CSS रंग और स्टाइल जोड़ता है।</p >
        <ul>
            <li><strong>रंग:</strong> बैकग्राउंड और टेक्स्ट का रंग।</li>
            <li><strong>स्पेसिंग:</strong> मार्जिन और पैडिंग की बुनियादी बातें।</li>
            <li><strong>फोंट:</strong> अपने टेक्स्ट के लुक को बदलना।</li>
        </ul>
`,
        'coding_l3_body': `
    < p > अन्तरक्रियाशीलता महत्वपूर्ण है! जावास्क्रिप्ट बटनों को काम करने योग्य बनाता है।</p >
        <ul>
            <li><strong>वेरिएबल्स:</strong> जानकारी संग्रहीत करना।</li>
            <li><strong>फंक्शंस:</strong> निर्देशों को समूहबद्ध करना।</li>
            <li><strong>इवेंट्स:</strong> उपयोगकर्ता के क्लिक का जवाब देना।</li>
        </ul>
`,
        'coding_l4_body': `
    < p > एक शानदार अनुभव डिज़ाइन करें! UI / UX के सिद्धांत जानें।</p >
        <ul>
            <li><strong>यूजर इंटरफेस:</strong> ऐप कैसा दिखता है।</li>
            <li><strong>यूजर एक्सपीरियंस:</strong> ऐप का उपयोग करना कितना आसान है।</li>
            <li><strong>रंग और कंट्रास्ट:</strong> चीजों को पठनीय बनाना।</li>
        </ul>
`,
        'coding_l5_body': `
    < p > अपना काम साझा करें! वेब पर अपनी साइट को कैसे होस्ट करें।</p >
        <ul>
            <li><strong>होस्टिंग:</strong> आपकी फाइलें ऑनलाइन कहाँ रहती हैं।</li>
            <li><strong>डोमेन:</strong> आपकी वेबसाइट का पता (URL)।</li>
            <li><strong>डिप्लॉयमेंट:</strong> अपने कोड को लाइव करना।</li>
        </ul>
`,
        'math_category_full': 'गणित - कक्षा 6',
        'science_category_full': 'विज्ञान - कक्षा 6',
        'coding_category_full': 'कोडिंग - स्तर 1',
        'math_l1_c1_content': `
    < div class="note-section" >
                <h3>1. परिचय</h3>
                <p>संख्याएँ हमें बड़ी वस्तुओं के संग्रह को गिनने में मदद करती हैं। वे यह बताने में भी मदद करती हैं कि कौन सा संग्रह बड़ा है और उन्हें व्यवस्थित करती हैं।</p>
            </div >
            <div class="note-section">
                <h3>2. संख्याओं की तुलना</h3>
                <p>दो संख्याओं की तुलना करने के लिए, हम अंकों की संख्या देखते हैं। यदि अंक बराबर हैं, तो हम उच्चतम स्थान मान पर अंकों की तुलना करते हैं।</p>
            </div>
            <div class="note-section">
                <h3>3. स्थानीय मान प्रणालियाँ</h3>
                <p>भारतीय प्रणाली: करोड़, लाख, हजार। अंतर्राष्ट्रीय प्रणाली: बिलियन, मिलियन, हजार।</p>
            </div>
`,
        'math_l1_c2_content': `
    < div class="note-section" >
                <h3>1. प्राकृतिक और पूर्ण संख्याएँ</h3>
                <p>संख्याएँ 1, 2, 3... प्राकृतिक संख्याएँ हैं। इनमें 0 जोड़ने से ये पूर्ण संख्याएँ बन जाती हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. विशेषताएँ</h3>
        <p>क्रमविमेय: a + b = b + a. साहचर्य: (a + b) + c = a + (b + c)।</p>
    </div>
`,
        'math_l1_c3_content': `
    < div class="note-section" >
                <h3>1. गुणनखंड और गुणज</h3>
                <p>किसी संख्या का गुणनखंड उस संख्या का सटीक विभाजक होता है। गुणज वह संख्या है जिसे बिना शेषफल के दूसरी संख्या से विभाजित किया जा सकता है।</p>
            </div >
    <div class="note-section">
        <h3>2. अभाज्य और भाज्य</h3>
        <p>जिन संख्याओं के गुणनखंड केवल 1 और वह स्वयं हों, वे अभाज्य हैं। अन्य भाज्य हैं।</p>
    </div>
`,
        'math_l1_c4_content': `
    < div class="note-section" >
                <h3>1. बुनियादी तत्व</h3>
                <p>बिंदु, रेखाएं, किरणें और रेखा खंड ज्यामिति की नींव हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. वक्र और बहुभुज</h3>
        <p>साधारण वक्र स्वयं को नहीं काटते। बहुभुज रेखा खंडों से बनी बंद आकृतियाँ हैं।</p>
    </div>
`,
        'math_l1_c5_content': `
    < div class="note-section" >
                <h3>1. कोण मापना</h3>
                <p>समकोण (90°), ऋजु कोण (180°), और संपूर्ण कोण (360°)।</p>
            </div >
    <div class="note-section">
        <h3>2. त्रिभुज और चतुर्भुज</h3>
        <p>भुजाओं (समबाहु, समद्विబాहु) और कोणों (न्यूनकोण, अधिककोण) के आधार पर वर्गीकरण।</p>
    </div>
`,
        'science_l1_c1_content': `
    < div class="note-section" >
                <h3>1. भोजन के स्रोत</h3>
                <p>पौधे अनाज, सब्जियां और फल प्रदान करते हैं। जानवर दूध, अंडे और मांस प्रदान करते हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. भोजन के रूप में पौधों के भाग</h3>
        <p>हम जड़ें (गाजर), तना (आलू), पत्तियां (पालక) और फूल (फूलगोभी) खाते हैं।</p>
    </div>
`,
        'science_l1_c2_content': `
    < div class="note-section" >
                <h3>1. पोषक तत्व</h3>
                <p>कार्बोहाइड्रेट और वसा ऊर्जा देते हैं। प्रोटीन विकास में मदद करते हैं। विटामिन बीमारियों से रक्षा करते हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. संतुलित आहार</h3>
        <p>वह आहार जिसमें रूक्षांश और पानी के साथ सभी पोषक तत्व सही मात्रा में हों।</p>
    </div>
`,
        'science_l1_c3_content': `
    < div class="note-section" >
                <h3>1. रेशे</h3>
                <p>रेशे पतले धागे होते हैं। कपास और जूट जैसे प्राकृतिक रेशे पौधों से आते हैं। रेशम और ऊन जानवरों से आते हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. तागे से वस्त्र</h3>
        <p>कताई द्वारा रेशों से तागा बनाया जाता है। बुनाई द्वारा तागे से वस्त्र बनाया जाता है।</p>
    </div>
`,
        'science_l1_c4_content': `
    < div class="note-section" >
                <h3>1. सामग्रियों के गुण</h3>
                <p>दिखावट (चमकदार/फीका), कठोरता (कठोर/कोमल), और घुलनशीलता (पानी में घुलता है या नहीं)।</p>
            </div >
    <div class="note-section">
        <h3>2. पारदर्शिता</h3>
        <p>पारदर्शी (आर-पार देख सकते हैं), अपारदर्शी (आर-पार नहीं देख सकते), और अल्प-पारभाषी (आंशिक रूप से देख सकते हैं)।</p>
    </div>
`,
        'science_l1_c5_content': `
    < div class="note-section" >
                <h3>1. पृथक्करण विधियाँ</h3>
                <p>ओसाना (हवा का उपयोग), छानना (जाली का उपयोग), और निस्तारण (तरल को बाहर निकालना)।</p>
            </div >
    <div class="note-section">
        <h3>2. वाष्पीकरण</h3>
        <p>पानी को वाष्प में बदलने की प्रक्रिया, जिसका उपयोग समुद्र के पानी से नमक अलग करने के लिए किया जाता है।</p>
    </div>
`,
        'coding_l1_content': `
    < div class="note-section" >
                <h3>1. HTML अवलोकन</h3>
                <p>HTML का अर्थ है हाइपरटेक्स्ट मार्कअप लैंग्वेज। यह &lt;h1&gt;, &lt;p&gt;, और &lt;div&gt; जैसे टैग का उपयोग करके वेबपेज का ढांचा बनाता है।</p>
            </div >
    <div class="note-section">
        <h3>2. तत्व और विशेषताएँ</h3>
        <p>एलिमेंट्स टैग होते हैं, और एट्रिब्यूट्स इमेज के लिए 'src' या लिंक के लिए 'href' जैसी अतिरिक्त जानकारी प्रदान करते हैं।</p>
    </div>
`,
        'coding_l2_content': `
    < div class="note-section" >
                <h3>1. CSS का परिचय</h3>
                <p>कैस्केडिंग स्टाइल शीट्स (CSS) का उपयोग HTML को स्टाइल करने के लिए किया जाता है। आप रंग, फोंट और लेआउट बदल सकते हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. चयनकर्ता और बॉक्स मॉडल</h3>
        <p>सिलेक्टर्स HTML तत्वों को लक्षित करते हैं। बॉक्स मॉडल में कंटेंट, पैडिंग, बॉर्डर और मार्जिन शामिल हैं।</p>
    </div>
`,
        'coding_l3_content': `
    < div class="note-section" >
                <h3>1. जावास्क्रिप्ट तर्क</h3>
                <p>जावास्क्रिप्ट एक प्रोग्रामिंग भाषा है जो वेबसाइटों को इंटरैक्टिव बनाती है। आप अलर्ट बना सकते हैं, कंटेंट बदल सकते हैं और क्लिक संभाल सकते हैं।</p>
            </div >
    <div class="note-section">
        <h3>2. वेरिएबल्स और फंक्शंस</h3>
        <p>वेरिएबल्स डेटा स्टोर करते हैं। फंक्शंस कोड के ब्लॉक होते हैं जिन्हें एक विशेष कार्य करने के लिए डिज़ाइन किया गया है।</p>
    </div>
`,
        'coding_l4_content': `
    < div class="note-section" >
                <h3>1. UI बनाम UX</h3>
                <p>यूजर इंटरफेस (UI) विजुअल हिस्सा है। यूजर एक्सपीरियंस (UX) यह है कि उपयोगकर्ता उत्पाद के साथ कैसे बातचीत और महसूस करता है।</p>
            </div >
    <div class="note-section">
        <h3>2. डिज़ाइन सिद्धांत</h3>
        <p>निरंतरता, पदानुक्रम और सुलभता। अच्छा डिज़ाइन हर किसी के लिए उपयोग योग्य होना चाहिए।</p>
    </div>
`,
        'coding_l5_content': `
    < div class="note-section" >
                <h3>1. होस्टिंग और डोमेन</h3>
                <p>होస్టिंग सर्वर पर जगह किराए पर लेना है। डोमेन आपका विशिष्ट वेब पता है (जैसे, ydhya.com)।</p>
            </div >
    <div class="note-section">
        <h3>2. प्रकाशन</h3>
        <p>एक बार जब आपकी साइट तैयार हो जाती है, तो आप इसे सर्वर पर 'डिप्लॉय' करते हैं ताकि कोई भी इंटरनेट के माध्यम से इसे देख सके।</p>
    </div>
`,
        'fever_body': `
    < div class="note-section" >
                <h3>1. जल योजन</h3>
                <p>निर्जलीकरण को रोकने के लिए रोजाना 8-10 गिलास साफ पानी पिएं।</p>
            </div >
    `,
        'cold_body': `
    < div class="note-section" >
                <h3>1. घरेलू उपचार</h3>
                <p>अदरक के रस के साथ शहद गले के लिए बहुत अच्छा होता है।</p>
            </div >
    `,
        'pregnancy_body': `
    < div class="note-section" >
                <h3>1. पोषण</h3>
                <p>गुड़ और पालक जैसे आयरन से भरपूर खाद्य पदार्थ खाएं।</p>
            </div >
    `,
        'hygiene_body': `
    < div class="note-section" >
                <h3>1. हाथ धोना</h3>
                <p>साबुन से हाथ धोना बीमारियों से बचने का सबसे आसान तरीका है।</p>
            </div >
    `,
        'nutrition_body': `
    < div class="note-section" >
                <h3>1. संतुलित आहार</h3>
                <p>भोजन में अनाज और दालें शामिल करना सुनिश्चित करें।</p>
            </div >
    `,
        'medicine_safety_body': `
    < div class="note-section" >
                <h3>1. सुरक्षा</h3>
                <p>हमेशा डॉक्टर की सलाह के अनुसार ही दवा लें।</p>
            </div >
    `,
        'storage_body': `
    < div class="note-section" >
                <h3>1. भंडारण</h3>
                <p>दवाओं को बच्चों की पहुंच से दूर रखें।</p>
            </div >
    `,
        'translator': 'अनुवादक',
        'translator_title': 'यूनिवर्सल अनुवादक',
        'translator_tagline': 'आपकी सभी जरूरतों के लिए आवाज, टेक्स्ट और स्पीच अनुवाद।',
        'trans_input_placeholder': 'टेक्स्ट टाइप करें या माइक्रोफ़ोन पर क्लिक करें...',
        'trans_output_placeholder': 'अनुवाद यहाँ दिखाई देगा...',
        'translate_now': 'अभी अनुवाद करें',
        'how_it_works': 'यह कैसे काम करता है?',
        'translator_desc': 'हमारा अनुवादक ग्रामीण क्षेत्रों में संचार के अंतर को पाटने के लिए उन्नत एआई का उपयोग करता है। आप अपनी स्थानीय भाषा में टाइप कर सकते हैं या बोलने के लिए माइक का उपयोग कर सकते हैं। टूल इसे वांछित भाषा में बदल देगा और इसे आपके लिए जोर से पढ़ भी सकता है।',
        'safe_communication': 'सुरक्षित संचार',
        'translator_privacy': 'आपकी निजता मायने रखती है। सभी वॉयस प्रोसेसिंग सुरक्षित रूप से की जाती है, और हम आपको डॉक्टरों और शिक्षकों के साथ आसानी से संवाद करने में मदद करते हैं।',
        'recent_translations': 'हाल के अनुवाद',
        'clear': 'साफ़ करें',
        'no_history': 'आपका अनुवाद इतिहास खाली है।'
    },
    'te': {
        'brand': 'యధ్య (Ydhya)',
        'tagline': 'గ్రామీణ అంతరాన్ని తగ్గించడం',
        'login': 'లాగిన్',
        'signup': 'సైన్అప్',
        'email_label': 'ఈమెయిల్ చిరునామా',
        'email_placeholder': 'మీ ఈమెయిల్ నమోదు చేయండి',
        'password_label': 'పాస్‌వర్డ్',
        'password_placeholder': 'మీ పాస్‌వర్డ్ నమోదు చేయండి',
        'login_btn': 'ఖాతాలోకి లాగిన్ అవ్వండి',
        'signup_name_label': 'పూర్తి పేరు',
        'signup_name_placeholder': 'మీ పూర్తి పేరు నమోదు చేయండి',
        'signup_password_label': 'పాస్‌వర్డ్ సృష్టించండి',
        'signup_password_placeholder': 'ఒక పాస్‌వర్డ్ సృష్టించండి',
        'signup_confirm_label': 'పాస్‌వర్డ్ నిర్ధారించండి',
        'signup_confirm_placeholder': 'మీ పాస్‌వర్డ్‌ను మళ్ళీ నమోదు చేయండి',
        'signup_btn': 'ఉచిత ఖాతాను సృష్టించండి',
        'footer_text': 'అందరికీ ఆరోగ్య సంరక్షణ మరియు విద్యను సులభతరం చేయడం.',
        'intro_title': 'గ్రామీణ వర్గాల కోసం విద్య మరియు ఆరోగ్య సంరక్షణను అనుసంధానించడం',
        'intro_p': 'చాలా గ్రామీణ ప్రాంతాల్లో వైద్య అవగాహన మరియు నాణ్యమైన విద్య కొరత ఉంది. యధ్య ఒక సులభమైన వేదికలో విశ్వసనీయ మార్గదర్శకత్వం మరియు అభ్యాస మద్దతును అందిస్తుంది.',
        'welcome_title': 'యధ్యకు స్వాగతం',
        'welcome_p': 'గ్రామీణ వర్గాల కోసం ప్రత్యేకంగా రూపొందించిన విద్యా మద్దతు మరియు ఆరోగ్య అవగాహనను అందించడం ద్వారా యధ్య మీరు మెరుగ్గా నేర్చుకోవడానికి మరియు ఆరోగ్యంగా ఉండటానికి సహాయపడుతుంది.',
        'med_help': 'మందుల సహాయం',
        'edu_help': 'విద్యా సహాయం',
        'back_selection': '⬅ ఎంపికకు తిరిగి వెళ్ళండి',
        'edu_title': 'నిర్మాణాత్మక అభ్యాస మద్దతు',
        'edu_tagline': 'ప్రాథమిక పునాది నుండి ప్రత్యేక జ్ఞానం వరకు మీ ప్రయాణం.',
        'math': 'గణితం',
        'science': 'సైన్స్',
        'coding': 'కోడింగ్ లాంగ్వేజ్',
        'math_badge': 'తరగతి 6',
        'math_sec_title': 'గణితం: సంఖ్యలపై పట్టు',
        'start_chapter': 'అధ్యాయం ప్రారంభించండి',
        'show_notes': 'నోట్స్ చూపండి',
        'close': 'మూసివేయి',
        'interactive_learning': 'ఇంటరాక్టివ్ లెర్నింగ్',
        'guru_title': 'జ్ఞాన గురువుతో మాట్లాడండి',
        'guru_p': 'గణితం, సైన్స్ లేదా డిజిటల్ భద్రత గురించి ప్రశ్నలు ఉన్నాయా? మా AI జ్ఞాన గురువు ప్రతిదీ సరదాగా మరియు సరళంగా వివరించడానికి ఇక్కడ ఉన్నారు!',
        'start_chat': 'ఇప్పుడే చాటింగ్ ప్రారంభించండి',
        'guru_name': '🎓 జ్ఞాన గురువు',
        'guru_welcome': 'నమస్తే! నేను మీ జ్ఞాన గురువును. గణితం మరియు సైన్స్ నుండి కోడింగ్ తర్కం వరకు ఏదైనా నేర్చుకోవడంలో నేను మీకు సహాయపడగలను. ఈ రోజు మీ మనస్సులో ఏముంది?',
        'ask_question': 'ఒక ప్రశ్న అడగండి...',
        'med_title': 'ఆరోగ్య అవగాహన మరియు మందుల మద్దతు',
        'med_tagline': 'గ్రామీణ వర్గాల కోసం నమ్మకమైన ఆరోగ్య చిట్కాలు మరియు అవగాహన కల్పించడం.',
        'health_assistant_name': '🏥 ఆరోగ్య సహాయకుడు',
        'health_assistant_welcome': 'నమస్తే! నేను మీ యధ్య ఆరోగ్య సహాయకుడిని. ఈ రోజు మీ ఆరోగ్యంలో నేను మీకు ఎలా సహాయపడగలను?',
        'search_health': 'ఆరోగ్య అంశాలను శోధించండి...',
        'common_illness': 'సాధారణ అనారోగ్యం',
        'view_details': 'వివరాలు చూడండి',
        'close_info': 'సమాచారాన్ని మూసివేయి',
        'symptoms': 'లక్షణాలు',
        'essentials': 'ముఖ్యమైన అంశాలు',
        'safety_check': 'భద్రతా తనిఖీ',
        'emergency_title': 'అవసర పరిస్థితి: వెంటనే ఆసుపత్రికి వెళ్ళండి, ఒకవేళ:',
        'emergency_note': 'గమనిక: యధ్య అవగాహన కోసం మాత్రమే. ఏదైనా ఆరోగ్య అత్యవసర పరిస్థితి కోసం, 108 కి కాల్ చేయండి లేదా ప్రాథమిక ఆరోగ్య కేంద్రాన్ని (PHC) సందర్శించండి.',
        'math_topic': 'గణితం: సంఖ్యలపై పట్టు',
        'science_topic': 'సైన్స్: ఆవిష్కరణల అద్భుతాలు',
        'math_l1_c2_title': 'అధ్యాయం 2: పూర్ణ సంఖ్యలు',
        'math_l1_c2_desc': 'సున్నా నుండి ప్రారంభమయ్యే సంఖ్యలు మరియు వాటి లక్షణాలను అన్వేషించండి.',
        'math_l1_c3_title': 'అధ్యాయం 3: సంఖ్యలతో ఆటలు',
        'math_l1_c3_desc': 'కారణాంకాలు, గుణిజాలు మరియు ప్రధాన సంఖ్యల మ్యాజిక్‌ను కనుగొనండి.',
        'math_l1_c4_title': 'అధ్యాయం 4: ప్రాథమిక రేఖాగణిత ఆలోచనలు',
        'math_l1_c4_desc': 'మన ప్రపంచంలోని బిందువులు, సరళరేఖలు మరియు ఆకారాలను అర్థం చేసుకోవడం.',
        'math_l1_c5_title': 'అధ్యాయం 5: ప్రాథమిక ఆకృతులను అవగాహన చేసుకోవడం',
        'math_l1_c5_desc': 'త్రిభుజాలు, చతుర్భుజాలు మరియు బహుభుజాల గురించి నేర్చుకోవడం.',
        'science_l1_c1_title': 'అధ్యాయం 1: ఆహార వనరులు',
        'science_l1_c1_desc': 'ప్రతి జీవికి ఆహారం అవసరం. మన రుచికరమైన ఆహారం ఎక్కడ నుండి వస్తుందో అన్వేషిద్దాం.',
        'science_l1_c2_title': 'అధ్యాయం 2: ఆహారంలోని అంశాలు',
        'science_l1_c2_desc': 'ఆహారాన్ని ఆరోగ్యకరంగా మార్చేది ఏమిటి? మన శరీరం పెరగడానికి మరియు బలంగా ఉండటానికి సహాయపడే పోషకాల గురించి నేర్చుకోండి.',
        'science_l1_c3_title': 'అధ్యాయం 3:繊維 నుండి వస్త్రం వరకు',
        'science_l1_c3_desc': 'సహజ మరియు కృత్రిమ పోగుల నుండి వివిధ దుస్తులు ఎలా తయారవుతాయో తెలుసుకోండి.',
        'science_l1_c4_title': 'అధ్యాయం 4: పదార్థాలను సమూహాలుగా వర్గీకరించడం',
        'science_l1_c4_desc': 'మెరుపు, కాఠిన్యం మరియు పారదర్శకత వంటి లక్షణాలను గమనించడం.',
        'science_l1_c5_title': 'అధ్యాయం 5: పదార్థాల వేరుచేయడం',
        'science_l1_c5_desc': 'చేత్తో ఏరడం, తూర్పారబట్టడం మరియు వడపోత వంటి పద్ధతులు.',
        'coding_topic': 'కోడింగ్ లాంగ్వేజ్: ఆధునిక తర్కం',
        'coding_badge': 'స్థాయి 1',
        'html_title': 'అధ్యాయం 1: ప్రధాన HTML',
        'html_desc': 'సాధారణ ట్యాగ్‌లు మరియు నిర్మాణాన్ని ఉపయోగించి వెబ్‌సైట్ అస్థిపంజరాన్ని ఎలా నిర్మించాలో నేర్చుకోండి.',
        'css_title': 'అధ్యాయం 2: CSS',
        'css_desc': 'రంగులు, ఫాంట్‌లు మరియు డిజైన్‌లతో మీ వెబ్‌సైట్‌ను అందంగా ఎలా తయారు చేయాలో నేర్చుకోండి.',
        'js_title': 'అధ్యాయం 3: ఇంటరాక్టివిటీ',
        'js_desc': 'జావాస్క్రిప్ట్ ఉపయోగించి మీ వెబ్‌సైట్‌ను బటన్‌లతో సజీవంగా మార్చండి.',
        'ui_ux_title': 'అధ్యాయం 4: UI/UX మాస్టర్‌క్లాస్',
        'ui_ux_desc': 'ప్రొఫెషనల్ డిజైన్ మరియు ప్రీమియం యూజర్ ఎక్స్‌పీరియన్స్ రహస్యాలను నేర్చుకోండి.',
        'launch_title': 'అధ్యాయం 5: మీ సైట్‌ను ప్రారంభించడం',
        'launch_desc': 'ఇంటర్నెట్‌లో ప్రపంచం మొత్తంతో మీ సృష్టిని ఎలా పంచుకోవాలో తెలుసుకోండి।',
        'fever_title': 'జ్వరం మరియు సాధారణ ఇన్ఫెక్షన్లు',
        'fever_short_desc': 'లక్షణాలు: శరీర ఉష్ణోగ్రత 99°F కంటే ఎక్కువ ఉండటం, వణుకు, తలనొప్పి మరియు ఒంటి నొప్పులు.',
        'cold_title': 'జలుబు, దగ్గు మరియు ఫ్లూ',
        'cold_short_desc': 'లక్షణాలు: ముక్కు దిబ్బడ లేదా కారడం, నిరంతర తుమ్ములు, గొంతు నొప్పి మరియు దగ్గు.',
        'pregnancy_title': 'సురక్షిత గర్భధారణ మార్గదర్శకత్వం',
        'pregnancy_short_desc': 'ముఖ్యమైనవి: ప్రతి గర్భిణీ స్త్రీకి కనీసం 4 ఆరోగ్య పరీక్షలు అవసరం. లోపల వివరాలు ఉన్నాయి.',
        'daily_preventive': 'రోజువారీ నివారణ చర్యలు',
        'hygiene_title': 'పరిశుభ్రత మరియు పరిశుభ్రత',
        'hygiene_short_desc': 'నీటి భద్రత: ఎల్లప్పుడూ వడపోసిన లేదా కాచిన నీటిని త్రాగాలి. చేతులు కడిగే పద్ధతులు లోపల ఉన్నాయి.',
        'nutrition_title': 'పోషణ మరియు రోగనిరోధక శక్తి',
        'nutrition_short_desc': 'సమతుల్య ఆహారం: \'పంచరత్న\' ఆహారాల గురించి తెలుసుకోండి - తృణధాన్యాలు, పప్పులు మరియు మరిన్ని.',
        'medicine_awareness': 'మందుల అవగాహన',
        'medicine_wisely': 'మందులను తెలివిగా వాడటం',
        'medicine_wisely_short_desc': 'భద్రత తనిఖీ: యాంటీబయోటిక్స్, గడువు తేదీలు మరియు సురక్షిత వినియోగంపై జ్ఞానం.',
        'storage_title': 'నిల్వ చిట్కాలు',
        'storage_short_desc': 'మందులను వేడి మరియు పిల్లల నుండి ఎలా సురక్షితంగా ఉంచాలి.',
        'warning_signs': 'తీవ్రమైన హెచ్చరిక సంకేతాలు',
        'back_to_edu': '⬅ విద్యకు తిరిగి వెళ్ళండి',
        'loading_notes': 'మీ నోట్స్ లోడ్ అవుతున్నాయి...',
        'notes_not_found': 'అయ్యో! నోట్స్ కనుగొనబడలేదు.',
        'select_valid_chapter': 'తిరిగి వెళ్ళి సరైన అధ్యాయాన్ని ఎంచుకోండి.',
        'go_back_btn': 'తిరిగి వెళ్ళండి',
        'math_subject': 'గణితశాస్త్రం - తరగతి 6',
        'science_subject': 'సైన్స్ - తరగతి 6',
        'coding_subject': 'కోడింగ్ - స్థాయి 1',
        'math_chapter_1': 'అధ్యాయం 1: మన సంఖ్యలను తెలుసుకోవడం',
        'math_chapter_2': 'అధ్యాయం 2: పూర్ణ సంఖ్యలు',
        'science_chapter_1': 'అధ్యాయం 1: ఆహార వనరులు',
        'science_chapter_2': 'అధ్యాయం 2: ఆహారంలోని అంశాలు',
        'math_c1_body': `
    < p > పెద్ద సేకరణలలోని వస్తువులను లెక్కించడానికి సంఖ్యలు మనకు సహాయపడతాయి.</p >
        <ul>
            <li><strong>భారతీయ వ్యవస్థ:</strong> లక్షలు, కోట్లు.</li>
            <li><strong>అంతర్జాతీయ వ్యవస్థ:</strong> మిలియన్లు, బిలియన్లు.</li>
        </ul>
`,
        'math_c2_body': `
    < p > సున్నా నుండి ప్రారంభమయ్యే సంఖ్యలు మరియు వాటి లక్షణాలను అన్వేషించండి.</p >
        <ul>
            <li><strong>తరువాతి సంఖ్య:</strong> సంఖ్య + 1.</li>
            <li><strong>మునుపటి సంఖ్య:</strong> సంఖ్య - 1.</li>
        </ul>
`,
        'science_c1_body': `
    < p > ప్రతి జీవికి ఆహారం అవసరం.మన ఆహారం ఎక్కడ నుండి వస్తుందో అన్వేషిద్దాం.</p >
        <ul>
            <li><strong>మొక్కల వనరులు:</strong> వేర్లు, కాండం, పువ్వులు, విత్తనాలు.</li>
            <li><strong>జంతు వనరులు:</strong> పాలు, మాంసం, గుడ్లు, తేనె.</li>
        </ul>
`,
        'science_c2_body': `
    < p > మన శరీరం పెరగడానికి మరియు బలంగా ఉండటానికి సహాయపడే పోషకాల గురించి నేర్చుకోండి.</p >
        <ul>
            <li><strong>కార్బోహైడ్రేట్లు & కొవ్వులు:</strong> శక్తినిచ్చే ఆహారాలు.</li>
            <li><strong>ప్రోటీన్లు:</strong> శరీర నిర్మాణ ఆహారాలు.</li>
        </ul>
`,
        'coding_l1_body': `
    < p > HTML ప్రతి వెబ్‌సైట్ యొక్క అస్థిపంజరం.ఇది ఎలా పనిచేస్తుందో నేర్చుకోండి.</p >
        `,
        'math_category_full': 'గణితశాస్త్రం - తరగతి 6',
        'science_category_full': 'సైన్స్ - తరగతి 6',
        'coding_category_full': 'కోడింగ్ - స్థాయి 1',
        'math_l1_c1_content': `
        < div class="note-section" >
                <h3>1. పరిచయం</h3>
                <p>పెద్ద సేకరణలలోని వస్తువులను లెక్కించడానికి సంఖ్యలు మనకు సహాయపడతాయి.</p>
            </div >
    `,
        'math_l1_c2_content': `
    < div class="note-section" >
                <h3>1. సహజ & పూర్ణ సంఖ్యలు</h3>
                <p>1, 2, 3... సహజ సంఖ్యలు. 0 చేర్చినప్పుడు అవి పూర్ణ సంఖ్యలుగా మారుతాయి.</p>
            </div >
    `,
        'fever_body': `
    < div class="note-section" >
                <h3>1. హైడ్రేషన్</h3>
                <p>డీహైడ్రేషన్‌ను నివారించడానికి రోజూ 8-10 గ్లాసుల శుభ్రమైన నీరు త్రాగాలి.</p>
            </div >
    `,
        'cold_body': `
    < div class="note-section" >
                <h3>1. ఇంటి చిట్కాలు</h3>
                <p>అల్లం రసంతో తేనె గొంతుకు చాలా మంచిది.</p>
            </div >
    `,
        'pregnancy_body': `
    < div class="note-section" >
                <h3>1. పోషణ</h3>
                <p>బెల్లం మరియు పాలకూర వంటి ఇనుము అధికంగా ఉండే ఆహారాలను తీసుకోండి.</p>
            </div >
    `,
        'hygiene_body': `
    < div class="note-section" >
                <h3>1. చేతులు కడగడం</h3>
                <p>సబ్బుతో చేతులు కడుక్కోవడం వ్యాధులను నివారించడానికి సులభమైన మార్గం.</p>
            </div >
    `,
        'nutrition_body': `
    < div class="note-section" >
                <h3>1. సమతుల్య ఆహారం</h3>
                <p>ప్రతి భోజనంలో ధాన్యాలు మరియు పప్పులు ఉండేలా చూసుకోండి.</p>
            </div >
    `,
        'medicine_safety_body': `
    < div class="note-section" >
                <h3>1. భద్రత</h3>
                <p>ఎల్లప్పుడూ డాక్టర్ సలహా మేరకు మాత్రమే మందులు వాడండి.</p>
            </div >
    `,
        'storage_body': `
    < div class="note-section" >
                <h3>1. నిల్వ</h3>
                <p>మందులను పిల్లలకు అందుబాటులో లేని చోట ఉంచండి.</p>
            </div >
    `,
        'translator': 'అనువాదకుడు',
        'translator_title': 'యూనివర్సల్ అనువాదకుడు',
        'translator_tagline': 'మీ అన్ని అవసరాల కోసం వాయిస్, టెక్స్ట్ మరియు స్పీచ్ అనువాదం.',
        'trans_input_placeholder': 'టెక్స్ట్ టైప్ చేయండి లేదా మైక్రోఫోన్‌పై క్లిక్ చేయండి...',
        'trans_output_placeholder': 'అనువాదం ఇక్కడ కనిపిస్తుంది...',
        'translate_now': 'ఇప్పుడే అనువదించు',
        'how_it_works': 'ఇది ఎలా పనిచేస్తుంది?',
        'translator_desc': 'గ్రామీణ ప్రాంతాల్లో కమ్యూనికేషన్ గ్యాప్‌లను తగ్గించడానికి మా అనువాదకుడు అధునాతన AIని ఉపయోగిస్తాడు. మీరు మీ స్థానిక భాషలో టైప్ చేయవచ్చు లేదా మాట్లాడటానికి మైక్ ఉపయోగించవచ్చు. సాధనం దానిని కావలసిన భాషలోకి మారుస్తుంది మరియు మీ కోసం దానిని బిగ్గరగా చదవగలదు.',
        'translator_privacy': 'మీ గోప్యత మాకు ముఖ్యం. అన్ని వాయిస్ ప్రాసెసింగ్ సురక్షితంగా చేయబడుతుంది మరియు వైద్యులు మరియు ఉపాధ్యాయులతో సులభంగా కమ్యూనికేట్ చేయడానికి మేము మీకు సహాయం చేస్తాము.',
        'recent_translations': 'ఇటీవలి అనువాదాలు',
        'clear': 'తొలగించు',
        'no_history': 'మీ అనువాద చరిత్ర ఖాళీగా ఉంది.'
    }
};

function changeLanguage(lang) {
    localStorage.setItem('ydhya_lang', lang);
    applyLanguage(lang);
}

function applyLanguage(lang) {
    const elements = document.querySelectorAll('[data-i18n]');
    elements.forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (translations[lang] && translations[lang][key]) {
            if (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA') {
                el.placeholder = translations[lang][key];
            } else {
                el.innerHTML = translations[lang][key];
            }
        }
    });

    // Update language direction if needed (not needed for these)
    document.documentElement.lang = lang;

    // Update the dropdown value to match if it exists
    const picker = document.getElementById('lang-picker');
    if (picker) picker.value = lang;
}

// Inject Header Tools (Translator button + Language Picker)
function injectHeaderTools() {
    if (document.getElementById('header-tools-container')) return;

    // Check if we are on a page where these tools are needed (anything but intro or translator itself maybe?)
    // Actually, user wants them on top right, let's keep it global for consistency.
    const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
    const isIntroPage = window.location.pathname.endsWith('intro.html');

    const container = document.createElement('div');
    container.id = 'header-tools-container';
    container.className = 'header-tools-container';

    let translatorButton = '';
    // Don't show translator button ON the translator page or login page
    if (!window.location.pathname.endsWith('translator.html') && !isLoginPage) {
        translatorButton = `
            <a href="translator.html" class="translator-nav-btn glass animate-fade-in" title="Universal Translator">
                <span>🌍</span>
                <span data-i18n="translator">Translator</span>
            </a>
        `;
    }

    container.innerHTML = `
        ${translatorButton}
<div class="lang-selector-container">
    <select id="lang-picker" class="lang-select" onchange="changeLanguage(this.value)">
        <option value="en">English</option>
        <option value="hi">हिन्दी (Hindi)</option>
        <option value="te">తెలుగు (Telugu)</option>
    </select>
</div>
`;

    document.body.appendChild(container);

    // Set initial value from storage
    const savedLang = localStorage.getItem('ydhya_lang') || 'en';
    const picker = document.getElementById('lang-picker');
    if (picker) picker.value = savedLang;
}

// Initialize on Load
window.addEventListener('DOMContentLoaded', () => {
    injectHeaderTools();
    const savedLang = localStorage.getItem('ydhya_lang') || 'en';
    applyLanguage(savedLang);
});
