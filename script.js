document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('capsule-form');
    const timeline = document.getElementById('timeline');
    const STORAGE_KEY = 'digital_time_capsules';

    // Set minimum date to now for the input
    const unlockDateInput = document.getElementById('unlock-date');
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    unlockDateInput.min = now.toISOString().slice(0, 16);

    let capsules = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

    // Form submission handler
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const title = document.getElementById('title').value;
        const category = document.getElementById('category').value;
        const message = document.getElementById('message').value;
        const unlockDate = new Date(document.getElementById('unlock-date').value).getTime();

        if (unlockDate <= Date.now()) {
            alert("Please select a future date and time.");
            return;
        }

        const newCapsule = {
            id: Date.now().toString(),
            title,
            category,
            message,
            unlockDate,
            createdAt: Date.now()
        };

        capsules.push(newCapsule);
        saveCapsules();
        renderTimeline();
        form.reset();
    });

    function saveCapsules() {
        // Sort capsules: unlocked ones first, then nearest locked ones
        capsules.sort((a, b) => a.unlockDate - b.unlockDate);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(capsules));
    }

    function renderTimeline() {
        timeline.innerHTML = '';
        
        if (capsules.length === 0) {
            timeline.innerHTML = '<p style="text-align:center; color: var(--text-muted);">No capsules yet. Create your first memory above!</p>';
            return;
        }

        capsules.forEach((capsule, index) => {
            const isUnlocked = Date.now() >= capsule.unlockDate;
            
            const capsuleItem = document.createElement('div');
            capsuleItem.className = `capsule-item`;
            capsuleItem.style.animationDelay = `${index * 0.1}s`;
            
            capsuleItem.innerHTML = `
                <div class="capsule-card ${isUnlocked ? 'capsule-unlocked' : ''}" id="capsule-${capsule.id}">
                    <div class="capsule-header">
                        <h3 class="capsule-title">${escapeHTML(capsule.title)}</h3>
                        <span class="capsule-category">${escapeHTML(capsule.category)}</span>
                    </div>
                    
                    <div class="capsule-status ${isUnlocked ? 'status-unlocked' : 'status-locked'}">
                        <div class="status-dot"></div>
                        <span>${isUnlocked ? 'UNLOCKED' : 'LOCKED'}</span>
                    </div>

                    <div class="capsule-countdown" id="countdown-${capsule.id}">
                        <!-- Countdown goes here -->
                    </div>

                    <div class="capsule-message">
                        ${escapeHTML(capsule.message)}
                    </div>
                </div>
            `;
            
            timeline.appendChild(capsuleItem);
        });

        updateCountdowns();
    }

    function updateCountdowns() {
        const now = Date.now();
        let needsReRender = false;

        capsules.forEach(capsule => {
            const isUnlocked = now >= capsule.unlockDate;
            const card = document.getElementById(`capsule-${capsule.id}`);
            const countdownEl = document.getElementById(`countdown-${capsule.id}`);

            if (!card || !countdownEl) return;

            if (isUnlocked) {
                if (!card.classList.contains('capsule-unlocked')) {
                    // State changed from locked to unlocked
                    card.classList.add('capsule-unlocked');
                    const statusEl = card.querySelector('.capsule-status');
                    statusEl.className = 'capsule-status status-unlocked';
                    statusEl.innerHTML = '<div class="status-dot"></div><span>UNLOCKED</span>';
                    needsReRender = true;
                }
            } else {
                // Update countdown text
                const distance = capsule.unlockDate - now;
                const days = Math.floor(distance / (1000 * 60 * 60 * 24));
                const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((distance % (1000 * 60)) / 1000);

                let timeString = '';
                if (days > 0) timeString += `${days}d `;
                if (hours > 0 || days > 0) timeString += `${hours.toString().padStart(2, '0')}h `;
                timeString += `${minutes.toString().padStart(2, '0')}m `;
                timeString += `${seconds.toString().padStart(2, '0')}s`;

                countdownEl.innerText = timeString;
            }
        });
    }

    // Escape HTML to prevent XSS
    function escapeHTML(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    }

    // Initial render
    renderTimeline();

    // Update countdowns every second
    setInterval(updateCountdowns, 1000);
});
