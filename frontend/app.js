// CONFIGURATION
// Config is loaded from .env via Vite
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

// Initialize Supabase (Read Only for Client)
const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Utility: Navigation
function scrollToSection(id) {
    document.getElementById(id).scrollIntoView({ behavior: 'smooth' });
}

// -------------------------------------------------------------
// DAILY ENCOURAGEMENT
// -------------------------------------------------------------
const messages = [
    "You are capable of amazing things.",
    "Your feelings are valid.",
    "Breathe. You have got this.",
    "One step at a time.",
    "Kindness starts with being kind to yourself.",
    "You light up the world just by being in it."
];

const encouragementBtn = document.getElementById('get-encouragement-btn');
encouragementBtn.addEventListener('click', () => {
    // Prevent Spam
    encouragementBtn.disabled = true;
    setTimeout(() => encouragementBtn.disabled = false, 1000);

    const display = document.getElementById('encouragement-display');
    const randomMsg = messages[Math.floor(Math.random() * messages.length)];
    display.textContent = `"${randomMsg}"`;
    display.style.display = 'block';
    display.classList.remove('fade-in'); // Reset animation
    void display.offsetWidth; // Trigger reflow
    display.classList.add('fade-in');
});

// -------------------------------------------------------------
// PRIVATE MOOD JOURNAL (LOCAL STORAGE)
// -------------------------------------------------------------
const journalArea = document.getElementById('private-journal');

// Load saved draft
const savedJournal = localStorage.getItem('my_journal_draft');
if (savedJournal) {
    journalArea.value = savedJournal;
}

// Auto-save logic
journalArea.addEventListener('input', (e) => {
    localStorage.setItem('my_journal_draft', e.target.value);
});

// Mood Tracking (Visual Only)
document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        // Reset scale
        document.querySelectorAll('.mood-btn').forEach(b => b.style.transform = 'scale(1)');
        // Animate selection
        btn.style.transform = 'scale(1.2)';
    });
});

// -------------------------------------------------------------
// ADVICE BOX (Read: Supabase, Write: Backend)
// -------------------------------------------------------------

// Fetch Advice
// Fetch Advice & Comments
async function loadAdvice() {
    const feed = document.getElementById('advice-feed');

    // 1. Fetch Posts
    const { data: posts, error: postError } = await sbClient
        .from('advice_posts')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .limit(20);

    if (postError) {
        console.error('Error fetching advice:', postError);
        feed.innerHTML = `<p class="tiny-note" style="color:red">Error: ${postError.message} (Check Supabase Config/RLS)</p>`;
        return;
    }

    feed.innerHTML = ''; // Clear spinner

    if (posts.length === 0) {
        feed.innerHTML = '<p class="tiny-note">No posts yet. Be the first!</p>';
        return;
    }

    // 2. Fetch Comments for these posts
    const postIds = posts.map(p => p.id);
    let commentsByPost = {};

    // Only fetch if we have posts
    if (postIds.length > 0) {
        const { data: comments, error: commentError } = await sbClient
            .from('advice_comments')
            .select('*')
            .in('post_id', postIds)
            .eq('approved', true) // Only approved comments
            .order('created_at', { ascending: true });

        if (commentError) {
            console.error("Error fetching comments", commentError);
        } else {
            // Group by post_id
            comments.forEach(c => {
                if (!commentsByPost[c.post_id]) commentsByPost[c.post_id] = [];
                commentsByPost[c.post_id].push(c);
            });
        }
    }

    // 3. Render
    posts.forEach(post => {
        const card = document.createElement('div');
        card.className = 'advice-card fade-in';

        const postComments = commentsByPost[post.id] || [];
        const commentCount = postComments.length;

        card.innerHTML = `
            <div class="post-content">
                <p>${escapeHtml(post.content)}</p>
                <div class="timestamp" style="text-align: right; margin-top:5px;">${new Date(post.created_at).toLocaleDateString()}</div>
            </div>
            
            <div class="advice-actions">
                <button class="comment-btn" onclick="window.toggleComments(${post.id})">
                    💬 Give Advice ${commentCount > 0 ? `(${commentCount})` : ''}
                </button>
            </div>

            <!-- Comment Section -->
            <div id="comments-${post.id}" class="comment-section">
                <div class="comment-list" id="list-${post.id}">
                    ${postComments.map(c => `
                        <div class="comment-item">
                            ${escapeHtml(c.content)}
                        </div>
                    `).join('')}
                </div>
                
                <div class="comment-input-area">
                    <input type="text" id="input-${post.id}" placeholder="Share kind advice..." />
                    <button class="comment-submit-btn" onclick="window.submitComment(${post.id})">Post</button>
                </div>
                <p class="tiny-note" style="margin-top: 5px;">Comments are anonymous and moderated.</p>
            </div>
        `;
        feed.appendChild(card);
    });
}

// Global Handlers for Comments
window.toggleComments = (postId) => {
    const sec = document.getElementById(`comments-${postId}`);
    if (sec) sec.classList.toggle('open');
};

window.submitComment = async (postId) => {
    const input = document.getElementById(`input-${postId}`);
    const content = input.value.trim();
    if (!content) return alert("Please write some advice first.");

    const btn = input.nextElementSibling; // The button
    const list = document.getElementById(`list-${postId}`);

    // UI Loading State
    const originalText = btn.textContent;
    btn.textContent = "...";
    btn.disabled = true;
    input.disabled = true;

    try {
        const response = await fetch(`${BACKEND_URL}/api/comment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ post_id: postId, content: content })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || "Submission failed");
        }

        // Success - Optimistically Update UI
        // Note: Backend sets approved=True for safe content, so we show it immediately.
        const newComment = document.createElement('div');
        newComment.className = 'comment-item fade-in';
        newComment.textContent = content;
        list.appendChild(newComment);

        input.value = "";
        alert("Advice posted! Thank you for being kind.");

    } catch (error) {
        alert("Could not post: " + error.message);
        input.focus();
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
        input.disabled = false;
    }
};

// Post Advice
document.getElementById('post-advice-btn').addEventListener('click', async () => {
    const input = document.getElementById('advice-input');
    const content = input.value.trim();
    if (!content) return alert("Please write something first.");

    const btn = document.getElementById('post-advice-btn');
    const originalText = btn.textContent;
    btn.textContent = "Moderating...";
    btn.disabled = true;

    try {
        const response = await fetch(`${BACKEND_URL}/api/advice`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content })
        });

        if (!response.ok) {
            const err = await response.json();
            throw new Error(err.detail || "Submission failed");
        }

        alert("Post submitted! It will appear once approved (usually instantly if safe).");
        input.value = "";
        loadAdvice(); // Refresh feed
    } catch (error) {
        alert("Couldn't post: " + error.message + "\n(Did you use kind words?)");
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
});

// -------------------------------------------------------------
// COMPLIMENT BOARD (Read: Supabase, Write: Backend)
// -------------------------------------------------------------

// Fetch Compliments
async function loadCompliments() {
    const feed = document.getElementById('compliment-feed');

    const { data, error } = await sbClient
        .from('compliments')
        .select('*')
        .eq('approved', true)
        .order('created_at', { ascending: false })
        .limit(20);

    if (error) {
        console.error('Error fetching compliments:', error);
        return;
    }

    feed.innerHTML = '';

    if (data.length === 0) {
        feed.innerHTML = '<p class="tiny-note">No compliments yet. Spread some joy!</p>';
        return;
    }

    data.forEach(comp => {
        const card = document.createElement('div');
        card.className = 'compliment-card fade-in';
        card.innerHTML = `<p>✨ ${escapeHtml(comp.content)}</p>`;
        feed.appendChild(card);
    });
}

// Post Compliment
document.getElementById('post-compliment-btn').addEventListener('click', async () => {
    const input = document.getElementById('compliment-input');
    const content = input.value.trim();
    if (!content) return alert("Please write a compliment.");

    const btn = document.getElementById('post-compliment-btn');
    const originalText = btn.textContent;
    btn.textContent = "Sending...";
    btn.disabled = true;

    try {
        const response = await fetch(`${BACKEND_URL}/api/compliment`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content })
        });

        if (!response.ok) throw new Error("Unsafe content detected");

        alert("Compliment sent! 💖");
        input.value = "";
        loadCompliments();
    } catch (error) {
        alert("Please ensure your message is kind and safe.");
    } finally {
        btn.textContent = originalText;
        btn.disabled = false;
    }
});

// Utility: Prevent XSS
function escapeHtml(text) {
    if (!text) return text;
    return text
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Initial Load
window.addEventListener('DOMContentLoaded', () => {
    loadAdvice();
    loadCompliments();
});
