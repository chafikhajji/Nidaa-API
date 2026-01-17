document.addEventListener('DOMContentLoaded', () => {
    const navBtns = document.querySelectorAll('.nav-btn');
    const contentArea = document.getElementById('content-area');

    // Navigation Logic
    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const tab = btn.dataset.tab;
            loadContent(tab);
        });
    });


    const placeholders = {
        'mosques': 'Search mosques by name or region...',
        'adhan': 'Search recordings by maqam or imam...',
        'intangible': 'Search traditions...',
        'tours': 'Search tours...'
    };

    // Global state
    let currentMap = null;
    let lastRequestId = 0;

    // Auth State
    // Auth State
    let auth = { token: null, user: null };
    try {
        auth.token = localStorage.getItem('access_token');
        const storedUser = localStorage.getItem('user_info');
        if (storedUser && storedUser !== "undefined") {
            auth.user = JSON.parse(storedUser);
        }
    } catch (e) {
        console.warn("Resetting invalid auth state", e);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
    }

    function safeRemoveMap() {
        if (currentMap) {
            try {
                // Leaflet safeguard: prevents error if container is already gone
                currentMap.off();
                currentMap.remove();
            } catch (e) {
                console.warn("Map remove failed (harmless):", e);
            }
            currentMap = null;
        }
    }

    // Dynamic Asset Loading
    function loadResource(url, type) {
        return new Promise((resolve, reject) => {
            if (type === 'css') {
                if (document.querySelector(`link[href="${url}"]`)) return resolve();
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = url;
                link.onload = resolve;
                link.onerror = reject;
                document.head.appendChild(link);
            } else {
                if (document.querySelector(`script[src="${url}"]`)) return resolve();
                const script = document.createElement('script');
                script.src = url;
                script.onload = resolve;
                script.onerror = reject;
                script.defer = true;
                document.body.appendChild(script);
            }
        });
    }

    function loadResource(url, type) {
        return new Promise((resolve, reject) => {
            if (type === 'css') {
                if (document.querySelector(`link[href="${url}"]`)) return resolve();
                const link = document.createElement('link');
                link.rel = 'stylesheet';
                link.href = url;
                link.onload = resolve;
                link.onerror = reject;
                document.head.appendChild(link);
            } else {
                if (document.querySelector(`script[src="${url}"]`)) return resolve();
                const script = document.createElement('script');
                script.src = url;
                script.onload = resolve;
                script.onerror = reject;
                script.defer = true;
                document.body.appendChild(script);
            }
        });
    }

    async function authenticatedFetch(url, options = {}) {
        const headers = options.headers || {};
        if (auth.token) {
            headers['Authorization'] = `Bearer ${auth.token}`;
        }
        const response = await fetch(url, { ...options, headers });
        if (response.status === 401) {
            logout(); // Auto logout on invalid token
            throw new Error("Session expired. Please login again.");
        }
        return response;
    }

    function checkAuth() {
        updateAuthUI();
        // Toggle curator tab
        const curatorBtn = document.querySelector('.nav-btn[data-tab="curator"]');
        if (curatorBtn) {
            curatorBtn.style.display = (auth.user && (auth.user.role === 'curator' || auth.user.role === 'admin')) ? 'inline-block' : 'none';
        }

        // Toggle research tab
        const researchBtn = document.querySelector('.nav-btn[data-tab="research"]');
        if (researchBtn) {
            researchBtn.style.display = (auth.user && (auth.user.role === 'researcher' || auth.user.role === 'curator' || auth.user.role === 'admin')) ? 'inline-block' : 'none';
        }
    }

    function updateAuthUI() {
        const navControls = document.querySelector('.nav-controls');
        let authBtn = document.getElementById('authBtn');

        if (!authBtn) {
            authBtn = document.createElement('button');
            authBtn.id = 'authBtn';
            authBtn.className = 'icon-btn';
            authBtn.style.marginLeft = '5px';
            navControls.prepend(authBtn); // Add before language toggle
        }

        if (auth.token) {
            authBtn.textContent = 'Logout';
            authBtn.onclick = logout;
            authBtn.title = `Logged in as ${auth.user ? auth.user.username : 'User'}`;
        } else {
            authBtn.textContent = 'Login';
            authBtn.onclick = renderLoginModal;
        }

        // Add Contribute Button if not exists
        let contribBtn = document.getElementById('contribBtn');
        if (!contribBtn) {
            contribBtn = document.createElement('button');
            contribBtn.id = 'contribBtn';
            contribBtn.className = 'nav-btn';
            contribBtn.style.background = 'var(--accent)';
            contribBtn.style.color = 'white';
            contribBtn.style.border = 'none';
            contribBtn.textContent = '+ Contribute';
            contribBtn.onclick = renderContributionModal;
            navControls.prepend(contribBtn);
        }

        // Only show contribute for curator or tourist
        contribBtn.style.display = (auth.user && (auth.user.role === 'curator' || auth.user.role === 'tourist')) ? 'inline-block' : 'none';
    }

    async function login(username, password) {
        const formData = new URLSearchParams();
        formData.append('username', username);
        formData.append('password', password);

        try {
            const res = await fetch('/v1/auth/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: formData
            });

            if (!res.ok) throw new Error('Invalid credentials');

            const data = await res.json();

            // Simple JWT decode to get role (in production use a library or backend should return user info)
            // For now assuming role is encoded or we assume based on username for demo
            // But wait, the Token schema might not have role. verification needed.
            // Let's store the token first.
            auth.token = data.access_token;
            localStorage.setItem('access_token', data.access_token);

            // Hack for demo purposes if backend doesn't return user info on login
            // We can infer or fetch /me if it exists. 
            // Checking backend: auth.py returns only access_token and token_type.
            // But we know the roles: tourist_tom, curator_sarah.
            let role = 'tourist';
            if (username.includes('curator')) role = 'curator';
            if (username.includes('researcher')) role = 'researcher';

            auth.user = { username, role };
            localStorage.setItem('user_info', JSON.stringify(auth.user));

            checkAuth();
            document.getElementById('modalOverlay').style.display = 'none';
            alert(`Welcome back, ${username}!`);
            loadContent('mosques'); // Refresh
        } catch (e) {
            alert(e.message);
        }
    }

    function logout() {
        auth.token = null;
        auth.user = null;
        localStorage.removeItem('access_token');
        localStorage.removeItem('user_info');
        checkAuth();
        loadContent('mosques');
        alert("Logged out successfully.");
    }

    function renderLoginModal() {
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2 style="text-align:center; color:var(--primary);">Member Login</h2>
            <form id="loginForm" onsubmit="event.preventDefault();">
                <div class="form-group">
                    <label class="form-label">Username</label>
                    <input type="text" id="username" class="form-input" placeholder="e.g. curator_sarah" required>
                </div>
                <div class="form-group">
                    <label class="form-label">Password</label>
                    <input type="password" id="password" class="form-input" placeholder="Enter password" required>
                </div>
                <button type="submit" class="primary-btn">Sign In</button>
                <div style="margin-top:1rem; text-align:center; font-size:0.9rem; color:#888;">
                    <p>Demo Credentials:</p>
                    <small>Tourist: tourist_tom / secret</small><br>
                    <small>Researcher: researcher_jane / secret</small><br>
                    <small>Curator: curator_sarah / secret</small>
                </div>
            </form>
        `;

        document.getElementById('modalOverlay').style.display = 'flex';

        document.getElementById('loginForm').addEventListener('submit', () => {
            const u = document.getElementById('username').value;
            const p = document.getElementById('password').value;
            login(u, p);
        });
    }

    // Modal Close Logic
    document.querySelector('.close-modal').addEventListener('click', () => {
        document.getElementById('modalOverlay').style.display = 'none';
    });
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
        if (e.target === document.getElementById('modalOverlay')) {
            document.getElementById('modalOverlay').style.display = 'none';
        }
    });

    async function loadLeafletResources() {
        if (typeof L !== 'undefined') return;
        contentArea.innerHTML = '<div class="loading">Loading Map Engine...</div>';
        try {
            await Promise.all([
                loadResource('https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'css'),
                loadResource('https://unpkg.com/leaflet-routing-machine@latest/dist/leaflet-routing-machine.css', 'css')
            ]);
            await loadResource('https://unpkg.com/leaflet@1.9.4/dist/leaflet.js', 'js');
            await loadResource('https://unpkg.com/leaflet-routing-machine@latest/dist/leaflet-routing-machine.js', 'js');
            await loadResource('https://unpkg.com/leaflet.heat@0.2.0/dist/leaflet-heat.js', 'js');
        } catch (e) {
            throw new Error("Failed to load map libraries.");
        }
    }

    // --- Detail Loaders (Phase 2) ---
    // --- Write Actions (Phase 3) ---
    function renderContributionModal() {
        const modalBody = document.getElementById('modalBody');
        modalBody.innerHTML = `
            <h2 style="text-align:center; color:var(--accent);">Contribute Heritage</h2>
            <p style="text-align:center; color:#666; margin-bottom:1.5rem;">Help us preserve history by submitting new data.</p>
            
            <form id="contribForm" onsubmit="event.preventDefault();">
                <div class="form-group">
                    <label class="form-label">Type</label>
                    <select id="contribType" class="form-input">
                        <option value="mosque">Mosque</option>
                        <option value="adhan">Adhan Recording</option>
                    </select>
                </div>
                
                <div class="form-group">
                    <label class="form-label">Description / Data (JSON)</label>
                    <textarea id="contribData" class="form-input" rows="6" placeholder='{"name": "New Mosque", "region": "Tunis"}' required></textarea>
                    <small style="color:#888;">For demo purposes, please enter raw JSON data.</small>
                </div>

                <div class="form-group">
                   <label class="form-label">Contributor Name</label>
                   <input type="text" id="contribName" class="form-input" value="${auth.user ? auth.user.username : 'Anonymous'}" disabled>
                </div>

                <button type="submit" class="primary-btn">Submit Contribution</button>
            </form>
        `;
        document.getElementById('modalOverlay').style.display = 'flex';

        document.getElementById('contribForm').addEventListener('submit', async () => {
            const type = document.getElementById('contribType').value;
            const rawData = document.getElementById('contribData').value;

            try {
                // Validate JSON
                const parsedData = JSON.parse(rawData);

                // Construct Payload
                const payload = {
                    resource_type: type,
                    data: parsedData,
                    contributor_id: auth.user ? auth.user.username : "guest"
                };

                const res = await fetch('/v1/contributions/', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload)
                });

                if (!res.ok) throw new Error("Submission failed");
                const result = await res.json();

                document.getElementById('modalOverlay').style.display = 'none';
                alert(`Thank you! Contribution ID: ${result.id} submitted for review.`);
            } catch (e) {
                alert("Error: " + e.message + " (Check your JSON format)");
            }
        });
    }

    window.reviewContribution = async (id, status) => {
        if (!confirm(`Are you sure you want to ${status.toUpperCase()} this contribution?`)) return;

        try {
            const res = await authenticatedFetch(`/v1/contributions/${id}/review?status=${status}`, {
                method: 'POST'
            });

            if (!res.ok) throw new Error("Review action failed");

            alert(`Contribution ${status} successfully.`);
            loadContent('curator'); // Refresh list
        } catch (e) {
            alert(e.message);
        }
    };

    window.loadMosqueDetail = async (id) => {
        try {
            const res = await fetch(`/v1/mosques/${id}`);
            if (!res.ok) throw new Error("Could not fetch details");
            const m = await res.json();

            const modalBody = document.getElementById('modalBody');
            modalBody.innerHTML = `
                <div style="text-align:center;">
                    <div class="label">${m.region}</div>
                    <h2 style="color:var(--primary); margin:0.5rem 0;">${m.name}</h2>
                    <h1 class="arabic-title" style="font-size:3rem; margin:0;">${m.name_ar}</h1>
                </div>
                
                <div style="margin:2rem 0; padding:1.5rem; background:#f9f9f9; border-radius:12px;">
                    <h3>📖 History & Architecture</h3>
                    <p>${m.description.en}</p>
                    <div style="display:grid; grid-template-columns:1fr 1fr; gap:1rem; margin-top:1rem;">
                        <div><strong>Style:</strong> ${m.architectural_style}</div>
                        <div><strong>Capacity:</strong> ${m.capacity}</div>
                        <div><strong>Era:</strong> ${m.era}</div>
                    </div>
                </div>

                <div style="margin:2rem 0;">
                    <h3>🕒 Visiting Info</h3>
                    <p>${m.visiting_info.notes}</p>
                    <ul>
                       <li><strong>Hours:</strong> ${m.visiting_info.opening_hours}</li>
                       <li><strong>Dress Code:</strong> ${m.visiting_info.clothing_restriction}</li>
                    </ul>
                </div>
            `;
            document.getElementById('modalOverlay').style.display = 'flex';
        } catch (e) {
            alert(e.message);
        }
    };

    window.loadAdhanDetail = async (id) => {
        try {
            const res = await fetch(`/v1/adhan/${id}`);
            if (!res.ok) throw new Error("Could not fetch details");
            const a = await res.json();

            const modalBody = document.getElementById('modalBody');
            modalBody.innerHTML = `
                <div style="text-align:center;">
                    <div class="label">${a.prayer_time}</div>
                    <h2 style="color:var(--primary);">Adhan Record</h2>
                </div>

                <div style="padding:1rem; background:var(--bg-card); border:1px solid #ddd; border-radius:8px; margin:1rem 0;">
                    <h3>🎧 Audio Analysis</h3>
                    <p><strong>Imam:</strong> ${a.imam_name}</p>
                    <p><strong>Maqam (Musical Mode):</strong> ${a.cultural_metadata.tabaa}</p>
                    <p><strong>Historical Context:</strong> This recording represents the ${a.cultural_metadata.school} school of recitation.</p>
                    <audio controls style="width:100%; margin-top:1rem;">
                        <source src="${a.audio_url}" type="audio/mpeg">
                    </audio>
                </div>
                
                 <div>
                    <h4>Transcription</h4>
                    <p style="font-family:'Aref Ruqaa'; font-size:1.5rem; text-align:right;">${a.transcription}</p>
                    <p style="font-style:italic;">"${a.translation}"</p>
                </div>
            `;
            document.getElementById('modalOverlay').style.display = 'flex';
        } catch (e) {
            alert(e.message);
        }
    };

    window.openTour = async (tourId) => {
        try {
            const res = await fetch(`/v1/tours/${tourId}`);
            if (!res.ok) throw new Error("Could not fetch tour details");
            const t = await res.json();

            const modalBody = document.getElementById('modalBody');
            modalBody.innerHTML = `
                <div style="text-align:center; padding-bottom: 1rem; border-bottom: 1px solid #eee;">
                    <div class="label" style="background:var(--primary); color:white; display:inline-block; padding: 2px 8px; border-radius: 4px; font-size: 0.7rem; margin-bottom: 0.5rem;">${t.difficulty.toUpperCase()} • ${t.duration_minutes} MIN</div>
                    <h2 style="color:var(--primary); margin:0.5rem 0;">${t.title}</h2>
                </div>
                
                <div style="margin:1.5rem 0; padding:1.2rem; background:#f5faff; border-radius:12px; border-left:4px solid var(--primary);">
                    <p style="margin:0; font-size:1.1rem; line-height:1.5;">${t.description}</p>
                </div>

                <h3 style="color:var(--accent); display:flex; align-items:center; gap:8px;">
                    <span style="font-size:1.4rem;">📍</span> Tour Stops (${t.stops.length})
                </h3>
                <div class="tour-stops" style="margin-top:1rem; max-height: 300px; overflow-y: auto; padding-right: 10px;">
                    ${t.stops.map((stop, index) => `
                        <div class="tour-stop-item" style="display:flex; gap:1rem; margin-bottom:1.5rem; align-items:flex-start;">
                            <div style="background:var(--primary); color:white; width:28px; height:28px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; font-weight:bold; font-size:0.9rem; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">${index + 1}</div>
                            <div style="flex-grow: 1;">
                                <h4 style="margin:0; color:var(--primary); font-size:1.1rem;">${stop.name || stop.mosque_id.replace('mosque_', '').split('_').join(' ').toUpperCase()}</h4>
                                <p style="margin:6px 0 0 0; color:#555; font-size:0.95rem; line-height:1.4;">${stop.highlight || 'Visit this historic location to learn more about its significance.'}</p>
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <div style="margin-top: 2rem; display: flex; gap: 1rem;">
                    <button class="primary-btn" style="flex: 2;" onclick="document.getElementById('modalOverlay').style.display='none'; window.location.hash='#map'; loadContent('map');">
                        View Route on Map 🗺️
                    </button>
                    <button class="btn-secondary" style="flex: 1;" onclick="document.getElementById('modalOverlay').style.display='none';">
                        Close
                    </button>
                </div>
            `;
            document.getElementById('modalOverlay').style.display = 'flex';
        } catch (e) {
            console.error("OpenTour Error:", e);
            alert("Error loading tour: " + e.message);
        }
    };

    async function loadContent(tab) {
        const requestId = ++lastRequestId;

        // Cleanup existing map if valid
        safeRemoveMap();

        // Reset Search
        if (searchInput) {
            searchInput.value = '';
            searchInput.placeholder = placeholders[tab] || 'Search heritage...';
        }
        if (filterSelect) filterSelect.value = 'all';

        contentArea.innerHTML = '<div class="loading">Loading...</div>';
        try {
            let data;
            if (tab === 'mosques') {
                const res = await fetch('/v1/mosques');
                if (requestId !== lastRequestId) return;
                if (!res.ok) throw new Error(`API Error ${res.status}`);
                const response = await res.json();
                console.log('Mosques Data:', response); // Debug
                // Handle StandardResponse format { data: [...], meta: ... }
                const items = response.data || response; // Fallback if format differs

                if (!Array.isArray(items)) throw new Error('Received invalid data format (not an array)');
                renderMosques(items);
            } else if (tab === 'adhan') {
                const res = await fetch('/v1/adhan');
                if (requestId !== lastRequestId) return;
                const response = await res.json();
                const items = response.data || response;
                renderAdhan(items);
            } else if (tab === 'intangible') {
                const res = await fetch('/v1/intangible');
                if (requestId !== lastRequestId) return;
                const response = await res.json();
                const items = response.data || response;
                renderIntangible(items);
            } else if (tab === 'tours') {
                const res = await fetch('/v1/tours');
                if (requestId !== lastRequestId) return;
                const response = await res.json();
                const items = response.data || response;
                renderTours(items);
            } else if (tab === 'map') {
                // Ensure leaflet is loaded dynamically
                try {
                    await loadLeafletResources();
                } catch (e) {
                    contentArea.innerHTML = `<div class="error">${e.message} Check internet connection.</div>`;
                    return;
                }
                if (requestId !== lastRequestId) return;
                renderMap(requestId);
            } else if (tab === 'curator') {
                // Protect Route
                if (!auth.token || auth.user.role !== 'curator') {
                    alert("Access Restricted: Curators Only");
                    return loadContent('mosques');
                }
                const res = await authenticatedFetch('/v1/contributions/');
                if (requestId !== lastRequestId) return;
                if (!res.ok) throw new Error(`API Error ${res.status}`);
                const response = await res.json();
                const items = Array.isArray(response) ? response : (response.data || []);
                renderCuratorDashboard(items);
            } else if (tab === 'research') {
                // Protect Route
                if (!auth.token || (auth.user.role !== 'researcher' && auth.user.role !== 'curator')) {
                    alert("Access Restricted: Research Access Required");
                    return loadContent('mosques');
                }
                const res = await authenticatedFetch('/v1/reports/analysis');
                if (requestId !== lastRequestId) return;
                if (!res.ok) throw new Error(`API Error ${res.status}`);
                const data = await res.json();
                renderResearcherDashboard(data);
            }
        } catch (err) {
            console.error(err); // Log full error
            contentArea.innerHTML = `<div class="error">Error loading data: ${err.message}</div>`;
        }
    }

    function renderMosques(items) {
        const grid = document.createElement('div');
        grid.className = 'grid';

        const imageMap = {
            'mosque_zitouna_001': 'img/zitouna.jpg',
            'mosque_sidi_mahrez_002': 'img/sidi_mahrez.jpg',
            'mosque_kairouan_003': 'img/kairouan.jpg',
            'mosque_sousse_004': 'img/sousse.jpg',
            'mosque_monastir_005': 'img/monastir.jpg',
            'mosque_djerba_006': 'img/djerba.jpg'
        };

        items.forEach((m, i) => {
            // Use local image if available, else fallback
            const imgUrl = imageMap[m.id] || `https://source.unsplash.com/400x300/?mosque,islamic,architecture&sig=${i}`;

            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <img src="${imgUrl}" class="card-image" alt="${m.name.en}" loading="lazy">
                ${m.data_source === 'live_api' ? '<div class="live-badge">Live Prayer Times</div>' : ''}
                <div class="card-content">
                    <div class="label">${m.region.replace('_', ' ').toUpperCase()}</div>
                    <h3>${m.name}</h3>
                    <p class="arabic" style="margin-top: -10px; color: gold;">${m.name_ar || ''}</p>
                    <p>${m.description.en.substring(0, 100)}...</p>
                    ${m.visiting_info.opening_hours ? `<small>🕒 ${m.visiting_info.opening_hours}</small>` : ''}
                    <button class="primary-btn" style="margin-top:1rem; padding:0.5rem 1rem; font-size:0.9rem;" onclick="loadMosqueDetail('${m.id}')">View Details</button>
                </div>
            `;
            // Make whole card clickable or just button? Let's rely on button for now to avoid conflicts

            grid.appendChild(card);
        });
        contentArea.innerHTML = '';
        contentArea.appendChild(grid);
    }

    function renderAdhan(items) {
        const grid = document.createElement('div');
        grid.className = 'grid';

        items.forEach(a => {
            const card = document.createElement('div');
            card.className = 'card adhan-card';
            card.innerHTML = `
                <div class="card-content">
                    <div class="adhan-header">
                        <img src="img/muezzin_portrait.jpg" class="adhan-icon" style="object-fit:cover;" alt="Muezzin">
                        <div class="label">${a.prayer_time}</div>
                    </div>
                   <!-- ... -->
                    <h3>${a.prayer_time} Call to Prayer</h3>
                    <p style="color: #666; font-style: italic;">Recited by ${a.imam_name}</p>
                    
                    <div style="margin: 1rem 0; padding: 1rem; background: rgba(0,0,0,0.03); border-radius: 8px;">
                        <div><strong>Maqam:</strong> ${a.cultural_metadata.tabaa}</div>
                        <div><strong>Tempo:</strong> ${a.cultural_metadata.tempo}</div>
                    </div>
                    
                    <div class="player-controls">
                        <button class="play-btn" onclick="alert('Playing audio for ${a.id}...')">▶</button>
                        <div style="flex-grow: 1; height: 4px; background: #ddd; border-radius: 2px; margin: 0 10px;">
                            <div style="width: 30%; height: 100%; background: var(--primary);"></div>
                        </div>
                        <span style="font-size: 0.8rem;">00:00</span>
                    </div>
                    <button class="btn-secondary" style="width:100%; margin-top:10px; font-size:0.8rem;" onclick="loadAdhanDetail('${a.id}')">View Info</button>
                </div>
            `;
            grid.appendChild(card);
        });
        contentArea.innerHTML = '';
        contentArea.appendChild(grid);
    }

    function renderIntangible(items) {
        const grid = document.createElement('div');
        grid.className = 'grid';

        items.forEach(i => {
            const urgencyClass = i.status === 'endangered' ? 'danger' : 'warning';
            const card = document.createElement('div');
            card.className = 'card';
            card.innerHTML = `
                <div class="card-content">
                    <h3>${i.name}</h3>
                    <div class="label ${urgencyClass}">${i.status.toUpperCase()}</div>
                    <p>${i.description.en}</p>
                    <p><strong>Practitioners remaining:</strong> ${i.practitioner_count}</p>
                </div>
            `;
            grid.appendChild(card);
        });
        contentArea.innerHTML = '';
        loadAnalytics().then(dashboard => {
            if (dashboard) contentArea.insertBefore(dashboard, contentArea.firstChild);
        });
        contentArea.appendChild(grid);
    }
    function renderTours(items) {
        const grid = document.createElement('div');
        grid.className = 'grid tours-container';

        const tourImages = {
            'tour_hidden_courtyards': 'img/tour_hidden_courtyards.jpg',
            'tour_spiritual_sounds': 'img/muezzin_portrait.jpg'
        };

        items.forEach(t => {
            const card = document.createElement('div');
            card.className = 'card tour-card';
            // Use specific tour image or fallback
            const tourImg = tourImages[t.id] || `https://source.unsplash.com/400x300/?travel,tunisia,ancient&sig=${t.id}`;
            card.innerHTML = `
                <img src="${tourImg}" class="card-image" alt="${t.title}" loading="lazy">
                <div class="card-content">
                    <h3>${t.title}</h3>
                    <div class="tour-meta">
                        <span>⏱️ ${t.duration_minutes} min</span>
                        <span>🧩 ${t.difficulty}</span>
                    </div>
                    <p>${t.description}</p>
                    <div class="label">${t.stops.length} Stops</div>
                    <button class="nav-btn active start-tour" onclick="openTour('${t.id}')" style="width: 100%; margin: 0; border-radius: 8px;">Start Tour</button>
                </div>
            `;
            grid.appendChild(card);
        });

        contentArea.innerHTML = '';
        contentArea.appendChild(grid);
    }

    function renderCuratorDashboard(items) {
        if (items.length === 0) {
            contentArea.innerHTML = '<div class="empty-state"><h3>No pending contributions</h3><p>Good job! Queue is empty.</p></div>';
            return;
        }

        const table = document.createElement('table');
        table.className = 'dashboard-table';
        table.innerHTML = `
            <thead>
                <tr>
                   <th>ID</th>
                   <th>Type</th>
                   <th>Status</th>
                   <th>Timestamp</th>
                   <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                ${items.map(i => `
                    <tr>
                        <td>${i.id.substring(0, 8)}...</td>
                        <td>${i.resource_type}</td>
                        <td><span class="label ${i.status === 'submitted' ? 'warning' : 'safe'}">${i.status}</span></td>
                        <td>${new Date(i.submitted_at).toLocaleDateString()}</td>
                        <td>
                            ${i.status === 'submitted' ?
                `<button class="nav-btn" style="margin:0; padding:0.2rem 0.5rem; font-size:0.8rem; background:var(--primary); color:white;" onclick="reviewContribution('${i.id}', 'approved')">Approve</button>
                             <button class="nav-btn" style="margin:0; padding:0.2rem 0.5rem; font-size:0.8rem; background:var(--danger, #e74c3c); color:white;" onclick="reviewContribution('${i.id}', 'rejected')">Reject</button>`
                : '<span>-</span>'}
                        </td>
                    </tr>
                `).join('')}
            </tbody>
        `;

        const header = document.createElement('h2');
        header.textContent = "🛡️ Curator Dashboard";
        header.style.textAlign = 'center';

        contentArea.innerHTML = '';
        contentArea.appendChild(header);
        contentArea.appendChild(table);
    }

    async function renderMap(requestId) {
        safeRemoveMap();

        contentArea.innerHTML = `
            <div class="map-page-container">
                <div class="map-toolbar">
                    <select id="mapCityFilter">
                        <option value="all">Loading Cities...</option>
                    </select>
                    <select id="mapMaqamFilter">
                        <option value="all">All Maqams</option>
                        <option value="saba">Saba</option>
                        <option value="rast">Rast</option>
                        <option value="hijaz">Hijaz</option>
                    </select>
                    <select id="mapRiskFilter">
                        <option value="all">Any Risk Level</option>
                        <option value="safe">Safe Only</option>
                        <option value="vulnerable">Vulnerable</option>
                        <option value="endangered">Endangered</option>
                        <option value="critical">Critical</option>
                    </select>
                    <button class="sound-walk-btn" id="startSoundWalk">🚶 Start Sound Walk</button>
                    <div style="margin-left:auto; display:flex; align-items:center; gap:10px;">
                        <label title="Shows density of heritage recordings. Brighter areas indicate more documentation."><input type="checkbox" id="heatmapToggle"> 🌡️ Recording Density</label>
                    </div>
                </div>
                <div class="map-layout">
                    <div id="map-container"></div>
                    
                    <!-- NEW SIDEBAR LAYOUT -->
                    <div class="map-sidebar">
                        <div id="prayerWidgetContainer" class="sidebar-section">
                             <div id="prayerWidget" class="prayer-widget">
                                <h4 style="margin-top:0; color:var(--accent);">Today's Prayer Times</h4>
                                <div id="prayerTimesList">Loading...</div>
                                <div class="countdown-box">
                                    <small>Next Prayer In</small>
                                    <div id="nextPrayerTime" class="countdown-timer">--:--:--</div>
                                </div>
                            </div>
                        </div>
                        
                        <div id="sidePanelContent" class="sidebar-section">
                            <h3 style="color:#888; text-align:center; margin-top:20px;">Select a Mosque</h3>
                            <p style="text-align:center; color:#aaa;">Click on any colored pin on the map to view heritage details and listen to recordings.</p>
                            <div style="text-align:center; font-size:3rem; opacity:0.1; margin-top:20px;">🕌</div>
                        </div>
                    </div>

                     <!-- LEGEND -->
                    <div class="map-legend">
                        <div class="legend-item"><div class="legend-color" style="background:#2ecc71"></div>Safe</div>
                        <div class="legend-item"><div class="legend-color" style="background:#f1c40f"></div>Vulnerable</div>
                        <div class="legend-item"><div class="legend-color" style="background:#e67e22"></div>Endangered</div>
                        <div class="legend-item"><div class="legend-color" style="background:#e74c3c"></div>Critical</div>
                    </div>
                </div>
            </div>
        `;

        try {
            // Fetch soundscape data
            const res = await fetch('/v1/analytics/soundscape');
            if (requestId !== lastRequestId) return; // Stale

            if (!res.ok) throw new Error("Could not load map data");
            const geojson = await res.json();

            // Double check existence before init
            if (!document.getElementById('map-container')) {
                console.warn("Map container missing, aborting map init");
                return;
            }

            // Declare layers in scope reachable by updateMarkers/filters
            let markersLayer = null;
            let heatLayer = null;

            // Dynamic Filter Population
            let cityFilter = document.getElementById('mapCityFilter');
            if (cityFilter && geojson && geojson.features) {
                const regions = [...new Set(geojson.features.map(f => f.properties.region || f.properties.city).filter(r => r))];
                cityFilter.innerHTML = '<option value="all">All Regions</option>' +
                    regions.map(r => `<option value="${r}">${(r || '').replace('_', ' ').replace(/\b\w/g, c => c.toUpperCase())}</option>`).join('');
            }

            // Defer initialization to ensure DOM paint is complete and layout is stable
            setTimeout(() => {
                let step = "Start";
                try {
                    if (requestId !== lastRequestId) return; // Re-check staleness

                    // Final safety check
                    const container = document.getElementById('map-container');
                    if (!container) return;

                    step = "Cleanup";
                    safeRemoveMap();

                    // Manually clean container if needed
                    if (container._leaflet_id) {
                        container._leaflet_id = null;
                    }

                    step = "Init Map";
                    // Initialize Map
                    const map = L.map(container, {
                        zoomAnimation: false,
                        fadeAnimation: false,
                        markerZoomAnimation: false,
                        zoomControl: false // Move zoom control if needed, but default top-left is fine
                    }).setView([33.8869, 9.5375], 6);

                    // Add zoom control back if desired, or keep default
                    L.control.zoom({
                        position: 'topleft'
                    }).addTo(map);

                    currentMap = map;

                    step = "Tile Layer";
                    L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
                        attribution: '© OpenStreetMap contributors'
                    }).addTo(map);

                    step = "Layers";
                    markersLayer = L.layerGroup().addTo(map);
                    heatLayer = L.heatLayer([], { radius: 25, blur: 15, max: 0.5 });
                    // Only add if checked (default off for performance)
                    if (document.getElementById('heatmapToggle').checked) heatLayer.addTo(map);

                    step = "Update Markers";
                    updateMarkers(geojson);

                    // Force resize check
                    setTimeout(() => map.invalidateSize(), 200);

                } catch (e) {
                    console.error("Deferred map init failed at " + step + ":", e);
                    const el = document.getElementById('map-container');
                    if (el) el.innerHTML = `<div class="error" style="padding:2rem;">Map error (${step}): ${e.message}</div>`;
                }
            }, 100);

            function updateMarkers(data) {
                // Guard: if map/markersLayer not ready yet, do nothing (initial call handles it)
                if (!currentMap || !markersLayer) return;

                markersLayer.clearLayers();
                const heatPoints = [];

                L.geoJSON(data, {
                    pointToLayer: function (feature, latlng) {
                        const p = feature.properties;
                        // Robust color mapping
                        const risk = (p.risk_level || 'safe').toLowerCase();
                        const colors = {
                            "safe": "#2ecc71",
                            "vulnerable": "#f1c40f",
                            "endangered": "#e67e22",
                            "critical": "#e74c3c"
                        };
                        const color = colors[risk] || "#999";

                        heatPoints.push([latlng.lat, latlng.lng, p.recordings_count / 10]);

                        const icon = L.divIcon({
                            className: 'custom-div-icon',
                            html: `<div style="background-color:${color}; width:16px; height:16px; border-radius:50%; border:3px solid white; box-shadow:0 2px 4px rgba(0,0,0,0.3); position:relative; box-sizing:border-box;">
                                    ${p.recordings_count > 0 ? `<div class="marker-badge" style="right:-8px; top:-8px;">${p.recordings_count}</div>` : ''}
                                   </div>`,
                            iconSize: [16, 16],
                            iconAnchor: [8, 8]
                        });
                        return L.marker(latlng, { icon: icon });
                    },
                    onEachFeature: function (feature, layer) {
                        const p = feature.properties;
                        layer.on('click', () => {
                            showSidePanel(p);
                        });
                    }
                }).addTo(markersLayer);

                // Only update heatLayer if it exists
                if (heatLayer) {
                    heatLayer.setLatLngs(heatPoints);
                }
            }

            // Initial call (will likely return early if RAF hasn't run, which is fine as RAF calls it too)
            updateMarkers(geojson);

            // Side Panel Logic
            function showSidePanel(p) {
                // No longer separate panel, just update the sidebar content area
                const content = document.getElementById('sidePanelContent');
                if (!content) return;

                content.innerHTML = `
                    <div class="label" style="background:rgba(0,0,0,0.05); display:inline-block; margin-bottom:10px;">${(p.region || p.city || 'Unknown').replace('_', ' ')}</div>
                    <button style="float:right; border:none; background:none; cursor:pointer;" onclick="loadContent('map')">✕</button>
                    <h2 style="margin-top:0; color:var(--accent);">${p.name}</h2>
                    <p class="arabic" style="color:var(--primary); font-size:1.5rem; margin-top:-10px;">${p.name_ar}</p>
                    
                    <div style="margin:1rem 0; padding:1rem; background:#f9f9f9; border-radius:8px; font-size:0.9rem;">
                        <div style="margin-bottom:5px;"><strong>Style:</strong> ${p.style || 'N/A'}</div>
                        <div style="margin-bottom:5px;"><strong>Era:</strong> ${p.era || 'Unknown'}</div>
                        <div style="margin-bottom:5px;"><strong>Recordings:</strong> ${p.recordings_count}</div>
                        <div class="label ${p.risk_level === 'critical' ? 'danger' : p.risk_level === 'vulnerable' ? 'warning' : 'safe'}" style="margin-top:10px;">${(p.risk_level || 'SAFE').toUpperCase()}</div>
                    </div>
                    
                    <h4>Listen to Latest Adhan</h4>
                    <div class="player-container" style="background:#f0f0f0; padding:15px; border-radius:12px; margin-top:10px;">
                        ${p.audio_url ? `
                            <audio controls style="width:100%; height:40px;">
                                <source src="${p.audio_url}" type="audio/mpeg">
                                Your browser does not support the audio element.
                            </audio>
                        ` : '<p style="color:#888; font-size:0.9rem;">No recordings available for this mosque yet.</p>'}
                    </div>
                    
                    <button class="nav-btn" style="width:100%; margin-top:20px; text-align:center;" onclick="window.location.hash='#mosques'; loadContent('mosques');">View Full Profile</button>
                `;
            }

            // Filters
            cityFilter = document.getElementById('mapCityFilter');
            const maqamFilter = document.getElementById('mapMaqamFilter');
            const riskFilter = document.getElementById('mapRiskFilter');
            const heatmapToggle = document.getElementById('heatmapToggle');

            function applyMapFilters() {
                const city = cityFilter.value;
                const risk = riskFilter.value;

                const filtered = {
                    ...geojson,
                    features: geojson.features.filter(f => {
                        const r = f.properties.region || f.properties.city;
                        const cityMatch = city === 'all' || r === city;
                        const riskMatch = risk === 'all' || (f.properties.risk_level === risk || (risk === 'all' && !f.properties.risk_level));
                        return cityMatch && riskMatch;
                    })
                };
                updateMarkers(filtered);

                // Auto FitBounds
                if (city !== 'all' && currentMap && filtered.features.length > 0) {
                    // Calculate bounds from filtered features
                    const bounds = L.latLngBounds(filtered.features.map(f => [f.geometry.coordinates[1], f.geometry.coordinates[0]]));
                    currentMap.fitBounds(bounds, { padding: [50, 50], maxZoom: 15 });
                } else if (city === 'all' && currentMap) {
                    currentMap.setView([33.8869, 9.5375], 6);
                }
            }

            cityFilter.addEventListener('change', applyMapFilters);
            riskFilter.addEventListener('change', applyMapFilters);
            heatmapToggle.addEventListener('change', (e) => {
                // Safe access
                if (currentMap && heatLayer) {
                    if (e.target.checked) currentMap.addLayer(heatLayer);
                    else currentMap.removeLayer(heatLayer);
                }
            });

            // Prayer Times Widget
            async function updatePrayerTimes() {
                try {
                    const lat = 36.81;
                    const lng = 10.17;
                    const prayerRes = await fetch(`/v1/external/prayertimes?lat=${lat}&lng=${lng}`);

                    if (!prayerRes.ok) {
                        throw new Error(`API Error ${prayerRes.status}`);
                    }

                    const data = await prayerRes.json();

                    // New structure: { city:..., date:..., timings: {...} }
                    // Fallback if old structure: data (but we changed backend, so expectation is matched)
                    const timings = data.timings || data;

                    const list = document.getElementById('prayerTimesList');
                    list.innerHTML = Object.entries(timings)
                        .filter(([name]) => ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(name))
                        .map(([name, time]) => `<div class="prayer-time-row"><span>${name}</span><span>${time}</span></div>`)
                        .join('');

                    // Countdown Logic
                    const now = new Date();
                    const times = Object.entries(timings)
                        .filter(([name]) => ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'].includes(name))
                        .map(([name, time]) => {
                            const [h, m] = time.split(':');
                            const d = new Date();
                            d.setHours(parseInt(h), parseInt(m), 0);
                            if (d < now) d.setDate(d.getDate() + 1);
                            return { name, time: d };
                        })
                        .sort((a, b) => a.time - b.time);

                    if (times.length > 0) {
                        const next = times[0];
                        function updateCountdown() {
                            const diff = next.time - new Date();
                            if (diff <= 0) {
                                updatePrayerTimes();
                                return;
                            }
                            const hrs = Math.floor(diff / 3600000);
                            const mins = Math.floor((diff % 3600000) / 60000);
                            const secs = Math.floor((diff % 60000) / 1000);
                            const timerEl = document.getElementById('nextPrayerTime');
                            if (timerEl) {
                                timerEl.textContent =
                                    `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
                            }
                            const labelEl = document.querySelector('.countdown-box small');
                            if (labelEl) labelEl.textContent = `Next: ${next.name}`;
                        }

                        if (window.prayerInterval) clearInterval(window.prayerInterval);
                        window.prayerInterval = setInterval(updateCountdown, 1000);
                        updateCountdown();
                    } else {
                        document.getElementById('nextPrayerTime').textContent = "--:--:--";
                    }

                } catch (e) {
                    console.error("Prayer times error:", e);
                    const list = document.getElementById('prayerTimesList');
                    if (list) list.innerHTML = `<div class="error" style="font-size:0.8rem; padding:0.5rem; color:var(--danger);">Prayer times unavailable (Offline/API Limit)</div>`;
                    const timer = document.getElementById('nextPrayerTime');
                    if (timer) timer.textContent = "--:--:--";
                }
            }
            updatePrayerTimes();


            // Sound Walk (OSRM)
            document.getElementById('startSoundWalk').addEventListener('click', async () => {
                const endangered = geojson.features.filter(f => f.properties.risk_level === 'critical' || f.properties.risk_level === 'endangered');
                if (endangered.length < 2) {
                    alert("Not enough endangered sites to draw a walk route.");
                    return;
                }

                const p1 = endangered[0].geometry.coordinates;
                const p2 = endangered[1].geometry.coordinates;

                const routeRes = await fetch(`/v1/external/route?from_loc=${p1[0]},${p1[1]}&to_loc=${p2[0]},${p2[1]}`);
                const routeData = await routeRes.json();

                if (routeData.geometry) {
                    L.geoJSON(routeData.geometry, { style: { color: 'blue', weight: 5, opacity: 0.6 } }).addTo(map);
                    alert("Sound Walk Started: Connecting Tunis Medina heritage points.");
                }
            });

        } catch (err) {
            console.error(err);
            document.getElementById('map-container').innerHTML = `<div class="error" style="padding:2rem;">Failed to initialize map: ${err.message}</div>`;
        }
    }

    // RTL Toggle
    const rtlBtn = document.getElementById('rtlToggle');
    if (rtlBtn) {
        rtlBtn.addEventListener('click', () => {
            const isRTL = document.body.getAttribute('dir') === 'rtl';
            if (isRTL) {
                document.body.setAttribute('dir', 'ltr');
                rtlBtn.textContent = '🌐 العربية';
            } else {
                document.body.setAttribute('dir', 'rtl');
                rtlBtn.textContent = '🌐 English';
            }
        });
    }

    // --- SEARCH LOGIC ---
    const searchInput = document.getElementById('searchInput');
    const filterSelect = document.getElementById('filterSelect');

    function applyFilters() {
        const query = searchInput.value ? searchInput.value.toLowerCase() : '';
        const status = filterSelect.value;

        const cards = document.querySelectorAll('.card');
        let visibleCount = 0;

        cards.forEach(card => {
            const text = card.textContent.toLowerCase();
            const cardStatus = card.querySelector('.label') ? card.querySelector('.label').textContent.toLowerCase() : 'safe';

            const matchesSearch = text.includes(query);
            const matchesStatus = status === 'all' || cardStatus.includes(status);

            if (matchesSearch && matchesStatus) {
                card.style.display = 'block';
                visibleCount++;
            } else {
                card.style.display = 'none';
            }
        });

        // Handle Empty State
        const existingEmpty = document.querySelector('.empty-state');
        if (visibleCount === 0 && cards.length > 0) {
            if (!existingEmpty) {
                const empty = document.createElement('div');
                empty.className = 'empty-state';
                empty.innerHTML = `
                    <div style="font-size: 3rem; margin-bottom: 1rem;">🔍</div>
                    <h3>No results found</h3>
                    <p>Try adjusting your search or filters.</p>
                `;
                contentArea.appendChild(empty);
            }
        } else {
            if (existingEmpty) existingEmpty.remove();
        }
    }

    if (searchInput) searchInput.addEventListener('input', applyFilters);
    if (filterSelect) filterSelect.addEventListener('change', applyFilters);

    function renderResearcherDashboard(data) {
        contentArea.innerHTML = `
            <div style="padding: 2rem; background: var(--bg-card); border-radius: 20px; box-shadow: var(--card-shadow);">
                <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:2rem;">
                    <h2 style="color:var(--accent); margin:0;">📊 Research Analytics</h2>
                    <div class="label" style="background:var(--accent); color:white;">Researcher Access</div>
                </div>

                <div class="analytics-dashboard" style="margin: 0 0 2rem 0; width: 100%; box-sizing: border-box;">
                    <div class="stat-item">
                        <span class="stat-value">${data.stats.total_mosques_surveyed}</span>
                        <span class="stat-label">Total Surveyed</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value">${data.stats.endangered_practices}</span>
                        <span class="stat-label">Endangered</span>
                    </div>
                    <div class="stat-item">
                        <span class="stat-value" style="color:${data.stats.preservation_index === 'critical' ? '#e74c3c' : '#2ecc71'}">
                            ${data.stats.preservation_index.toUpperCase()}
                        </span>
                        <span class="stat-label">System Status</span>
                    </div>
                </div>

                <div style="background:#f9f9f9; padding:1.5rem; border-radius:12px; border:1px solid #eee;">
                    <h3>📈 Longitudinal Practitioner Data</h3>
                    <table class="dashboard-table">
                        <thead>
                            <tr>
                                <th>Year</th>
                                <th>Active Practitioners</th>
                                <th>Trend</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${data.longitudinal_data.map((d, i, arr) => {
            const prev = arr[i - 1];
            const change = prev ? d.practitioners - prev.practitioners : 0;
            const trendIcon = change < 0 ? '📉' : (change > 0 ? '📈' : '➖');
            return `
                                    <tr>
                                        <td>${d.year}</td>
                                        <td>${d.practitioners}</td>
                                        <td>${trendIcon} ${change !== 0 ? change : ''}</td>
                                    </tr>
                                `;
        }).join('')}
                        </tbody>
                    </table>
                    <p style="margin-top:1rem; color: #666; font-size:0.9rem;">
                        <span style="color:#e74c3c; font-weight:bold;">Warning:</span> Data indicates a significant decline in active cultural practitioners. Heritage preservation intervention recommended.
                    </p>
                </div>
                
                <div style="margin-top: 2rem; text-align:right;">
                    <button class="btn-secondary" onclick="window.print()">🖨️ Export Report</button>
                    <button class="primary-btn" style="width:auto; padding: 0.8rem 2rem; margin-left:1rem;" onclick="loadContent('intangible')">View Specific Assets</button>
                </div>
            </div>
        `;
    }

    // --- ANALYTICS ---
    async function loadAnalytics() {
        try {
            const res = await fetch('/v1/analytics/endangerment');
            const data = await res.json();

            // Only show on Heritage tab
            const dashboard = document.createElement('div');
            dashboard.className = 'analytics-dashboard';
            dashboard.innerHTML = `
                <div class="stat-item">
                    <span class="stat-value">${data.endangerment_percentage}%</span>
                    <span class="stat-label">Endangered</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${data.risk_breakdown.critical + data.risk_breakdown.endangered}</span>
                    <span class="stat-label">At Risk Traditions</span>
                </div>
                <div class="stat-item">
                    <span class="stat-value">${data.total_recordings}</span>
                    <span class="stat-label">Archived Recordings</span>
                </div>
            `;

            const lastUpdate = document.createElement('div');
            lastUpdate.style.textAlign = 'center';
            lastUpdate.style.fontSize = '0.8rem';
            lastUpdate.style.color = '#888';
            lastUpdate.style.marginTop = '0.5rem';
            lastUpdate.style.marginBottom = '1rem';
            lastUpdate.innerHTML = `<em>Last system update: ${new Date().toLocaleDateString()}</em>`;

            dashboard.appendChild(lastUpdate);

            // Insert at top of content area
            return dashboard;
        } catch (e) {
            console.error("Analytics failed", e);
            return null;
        }
    }
    // Initial Load - Must be after definitions
    try {
        checkAuth();
        loadContent('mosques');
    } catch (e) {
        console.error("Startup error:", e);
        contentArea.innerHTML = `<div class="error">App failed to start: ${e.message}</div>`;
    }
});
