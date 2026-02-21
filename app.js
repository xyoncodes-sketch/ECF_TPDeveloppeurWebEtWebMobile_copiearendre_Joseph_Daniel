document.addEventListener('DOMContentLoaded', () => {
    const reviewsContainer = document.getElementById('reviewsList');
    const menusContainer = document.getElementById('menusList');
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');
    const forgotPwdBtn = document.getElementById('forgotPwdBtn');
    const adminTable = document.getElementById('adminMenusTable');
    const orderForm = document.getElementById('orderForm');
    const accountSection = document.getElementById('accountSection');
    const contactForm = document.getElementById('contactForm');
    
    let allMenusData = []; // Store menus for filtering
    
    // Common Footer Logic
    const footer = document.querySelector('footer');
    if (footer) {
        footer.innerHTML = `
            <div class="footer-info">
                <div class="hours">
                    <h4>Nos Horaires</h4>
                    <p>Lundi - Dimanche : 09h00 - 20h00</p>
                </div>
                <div class="legal">
                    <p>&copy; 2023 Vite & Gourmand.</p>
                    <p>
                        <a href="legal.html">Mentions Légales</a> | 
                        <a href="cgv.html">CGV</a> | 
                        <a href="privacy.html">Confidentialité</a>
                    </p>
                </div>
            </div>
        `;
    }

    // Page Router Logic
    if (reviewsContainer) fetchReviews();
    if (menusContainer) fetchMenus();
    if (registerForm) setupRegister();
    if (loginForm) setupLogin();
    if (adminTable) setupAdmin();
    if (orderForm) setupOrder();
    if (accountSection) setupAccount();
    if (contactForm) setupContact();

    async function fetchReviews() {
        try {
            const response = await fetch('/api/reviews');
            const result = await response.json();
            renderReviews(result.data);
        } catch (error) {
            console.error('Error fetching reviews:', error);
        }
    }

    async function fetchMenus() {
        try {
            const response = await fetch('/api/menus');
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const result = await response.json();
            allMenusData = result.data || [];
            renderMenus(allMenusData);
            setupFilters();
        } catch (error) {
            console.error('Error fetching menus:', error);
            menusContainer.innerHTML = '<p>Impossible de charger les menus.</p>';
        }
    }

    function renderReviews(reviews) {
        reviewsContainer.innerHTML = reviews.map(review => `
            <div class="review-card">
                <p class="review-content">"${review.content}"</p>
                <p class="review-author">- ${review.author} (${review.rating}/5)</p>
            </div>
        `).join('');
    }

    // --- Menus & Filtering ---

    function renderMenus(menus) {
        menusContainer.innerHTML = menus.map(menu => {
            // Global View: Simplified (Title, Desc, Min People, Price, Button)
            return `
            <div class="menu-card">
                <div class="menu-content">
                    <h3 class="menu-title">${menu.title}</h3>
                    <p class="menu-desc">${menu.description}</p>
                    
                    <div class="menu-specs">
                        <div class="spec-item"><strong>Prix:</strong> ${menu.price}€ <small>/ ${menu.min_people} pers.</small></div>
                        <div class="spec-item"><strong>Min:</strong> ${menu.min_people} personnes</div>
                    </div>

                    <div class="menu-footer-info">
                        <button class="btn-detail" data-id="${menu.id}">Voir le détail</button>
                    </div>
                </div>
            </div>
        `}).join('');

        // Attach event listeners to buttons
        document.querySelectorAll('.btn-detail').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const menu = allMenusData.find(m => m.id == e.target.dataset.id);
                openMenuModal(menu);
            });
        });
    }

    function setupFilters() {
        const inputs = ['filterPriceMin', 'filterPriceMax', 'filterMinPeople', 'filterTheme', 'filterDiet'];
        inputs.forEach(id => {
            document.getElementById(id)?.addEventListener('input', applyFilters);
        });
    }

    function applyFilters() {
        const priceMin = parseFloat(document.getElementById('filterPriceMin').value) || 0;
        const priceMax = parseFloat(document.getElementById('filterPriceMax').value) || Infinity;
        const minPeople = parseInt(document.getElementById('filterMinPeople').value) || 0;
        const theme = document.getElementById('filterTheme').value;
        const diet = document.getElementById('filterDiet').value;

        const filtered = allMenusData.filter(m => {
            return m.price >= priceMin &&
                   m.price <= priceMax &&
                   m.min_people >= minPeople &&
                   (theme === "" || m.theme === theme) &&
                   (diet === "" || m.diet === diet);
        });
        renderMenus(filtered);
    }

    // --- Modal Logic ---
    const modal = document.getElementById('menuModal');
    const closeModal = document.querySelector('.close-modal');
    
    if (closeModal) {
        closeModal.onclick = () => modal.style.display = "none";
        window.onclick = (event) => { if (event.target == modal) modal.style.display = "none"; };
    }

    function openMenuModal(menu) {
        const modalBody = document.getElementById('modalBody');
        
        // Image Gallery
        let imagesHtml = '';
        try {
            const images = JSON.parse(menu.images || '[]');
            if (images.length > 0) {
                imagesHtml = `<div class="menu-gallery">${images.map(img => `<img src="${img}" class="menu-img">`).join('')}</div>`;
            }
        } catch (e) {}

        // Sort Dishes
        const order = { 'Entrée': 1, 'Plat': 2, 'Dessert': 3 };
        const sortedDishes = (menu.dishes || []).sort((a, b) => (order[a.type] || 4) - (order[b.type] || 4));
        const dietClass = menu.diet ? menu.diet.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, '-') : '';

        // Auth Check for Order Button
        const user = localStorage.getItem('user');
        let actionButtons;
        if (user) {
            actionButtons = `<button class="btn-login" onclick="window.location.href='order.html?menuId=${menu.id}'">Commander ce menu</button>`;
        } else {
            actionButtons = `
                <div class="auth-warning">
                    <p>Veuillez vous connecter ou créer un compte pour commander.</p>
                    <div class="auth-buttons">
                        <button class="btn-login" onclick="window.location.href='login.html'">Se connecter</button>
                        <button class="btn-secondary" onclick="window.location.href='register.html'">Créer un compte</button>
                    </div>
                </div>
            `;
        }

        modalBody.innerHTML = `
            <h2>${menu.title}</h2>
            <div class="badges-overlay" style="position:static; margin-bottom:10px;">
                <span class="badge theme">${menu.theme}</span>
                <span class="badge diet ${dietClass}">${menu.diet}</span>
            </div>
            ${imagesHtml}
            <p><strong>Description:</strong> ${menu.description}</p>
            <div class="menu-specs">
                <div class="spec-item"><strong>Prix:</strong> ${menu.price}€</div>
                <div class="spec-item"><strong>Min Personnes:</strong> ${menu.min_people}</div>
                <div class="spec-item"><strong>Stock:</strong> <span class="${menu.stock < 5 ? 'low-stock' : ''}">${menu.stock}</span></div>
            </div>
            <div class="conditions-highlight">
                <strong>⚠️ CONDITIONS IMPORTANTES :</strong>
                <p>${menu.conditions}</p>
            </div>
            
            <h3>Composition</h3>
            <ul class="dish-list">
                ${sortedDishes.map(d => `
                    <li class="dish-item">
                        <span class="dish-type">${d.type}:</span> ${d.name}
                        ${d.allergens && d.allergens !== 'Aucun' ? `<span class="allergen">⚠️ ${d.allergens}</span>` : ''}
                    </li>
                `).join('')}
            </ul>
            
            <div style="margin-top:20px; text-align:center;">
                ${actionButtons}
            </div>
        `;
        modal.style.display = "block";
    }

    // --- Auth Logic ---

    function setupRegister() {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(registerForm);
            const data = Object.fromEntries(formData.entries());

            // Password Complexity Regex
            const pwdRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{10,}$/;
            if (!pwdRegex.test(data.password)) {
                alert("Le mot de passe doit contenir 10 caractères, 1 majuscule, 1 minuscule, 1 chiffre et 1 caractère spécial.");
                return;
            }

            const res = await fetch('/api/register', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            const json = await res.json();
            if (res.ok) {
                alert("Compte créé ! Vous pouvez vous connecter.");
                window.location.href = 'login.html';
            } else {
                alert("Erreur: " + json.error);
            }
        });
    }

    function setupLogin() {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(loginForm).entries());
            
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            const json = await res.json();
            if (res.ok) {
                alert("Connexion réussie !");
                localStorage.setItem('user', JSON.stringify(json.user));
                window.location.href = 'index.html';
            } else {
                alert("Erreur: " + json.error);
            }
        });

        if (forgotPwdBtn) {
            forgotPwdBtn.addEventListener('click', async () => {
                const email = prompt("Entrez votre adresse email pour réinitialiser le mot de passe :");
                if (email) {
                    await fetch('/api/forgot-password', {
                        method: 'POST',
                        headers: {'Content-Type': 'application/json'},
                        body: JSON.stringify({ email })
                    });
                    alert("Si l'email existe, un lien a été envoyé.");
                }
            });
        }
    }

    // --- Admin Logic ---
    function setupAdmin() {
        // 1. Check Auth
        const userStr = localStorage.getItem('user');
        if (!userStr) { window.location.href = 'login.html'; return; }
        const user = JSON.parse(userStr);
        if (user.role !== 'admin' && user.role !== 'employee') {
            alert("Accès refusé. Réservé aux administrateurs et employés.");
            window.location.href = 'index.html';
            return;
        }

        // 2. Logout
        document.getElementById('logoutBtn').addEventListener('click', () => {
            localStorage.removeItem('user');
            window.location.href = 'index.html';
        });

        // 3. Fetch Data
        fetchAdminMenus();
        fetchDishesForSelect();
        fetchEmployees();
        fetchStats();
        fetchTurnover();

        // Populate Turnover Menu Select
        fetch('/api/menus').then(r => r.json()).then(json => {
            const sel = document.getElementById('turnoverMenuSelect');
            if(sel) sel.innerHTML += json.data.map(m => `<option value="${m.id}">${m.title}</option>`).join('');
        });

        // 4. UI Logic
        document.getElementById('showAddMenuBtn').addEventListener('click', () => {
            document.getElementById('addMenuFormContainer').style.display = 'block';
        });

        // 5. Create Menu
        document.getElementById('addMenuForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const data = Object.fromEntries(formData.entries());
            
            // Handle multi-select dishes
            const dishSelect = document.getElementById('dishSelect');
            data.dish_ids = Array.from(dishSelect.selectedOptions).map(opt => opt.value);
            
            // Handle images string to array
            if (data.images) data.images = data.images.split(',').map(s => s.trim());

            const res = await fetch('/api/menus', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });

            if (res.ok) {
                alert("Menu ajouté !");
                location.reload();
            } else {
                alert("Erreur lors de l'ajout.");
            }
        });

        // 6. Create Employee
        document.getElementById('createEmpBtn')?.addEventListener('click', async () => {
            const email = document.getElementById('newEmpEmail').value;
            const password = document.getElementById('newEmpPwd').value;
            const res = await fetch('/api/admin/employees', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ email, password })
            });
            if (res.ok) {
                alert("Employé créé !");
                fetchEmployees();
            } else {
                alert("Erreur création employé");
            }
        });

        // 7. Filter Turnover
        document.getElementById('filterTurnoverBtn')?.addEventListener('click', fetchTurnover);

        // Tab Switching Helper
        window.showAdminTab = (tabName) => {
            document.querySelectorAll('.admin-section').forEach(el => el.style.display = 'none');
            document.getElementById(`tab-${tabName}`).style.display = 'block';
            if (tabName === 'stats') fetchStats(); // Refresh chart
        };
    }

    async function fetchAdminMenus() {
        const res = await fetch('/api/menus');
        const json = await res.json();
        const tbody = document.getElementById('adminMenusTable');
        tbody.innerHTML = json.data.map(m => `
            <tr>
                <td>${m.title}</td>
                <td>${m.theme}</td>
                <td>${m.price}€</td>
                <td>${m.stock}</td>
                <td><button onclick="deleteMenu(${m.id})" style="background:#c0392b; color:white; border:none; padding:5px 10px; border-radius:4px; cursor:pointer;">Supprimer</button></td>
            </tr>
        `).join('');
        
        window.deleteMenu = async (id) => {
            if(!confirm("Supprimer ce menu ?")) return;
            await fetch(`/api/menus/${id}`, { method: 'DELETE' });
            fetchAdminMenus();
        };
    }

    async function fetchDishesForSelect() {
        const res = await fetch('/api/dishes');
        const json = await res.json();
        const select = document.getElementById('dishSelect');
        select.innerHTML = json.data.map(d => `<option value="${d.id}">${d.name} (${d.type})</option>`).join('');
    }

    async function fetchEmployees() {
        const res = await fetch('/api/admin/employees');
        const json = await res.json();
        const tbody = document.getElementById('adminEmployeesTable');
        if (!tbody) return;
        
        tbody.innerHTML = json.data.map(e => `
            <tr>
                <td>${e.email}</td>
                <td>${e.is_active ? '<span style="color:green">Actif</span>' : '<span style="color:red">Inactif</span>'}</td>
                <td>
                    <button onclick="toggleEmployee(${e.id}, ${e.is_active})" class="btn-secondary">
                        ${e.is_active ? 'Désactiver' : 'Activer'}
                    </button>
                </td>
            </tr>
        `).join('');

        window.toggleEmployee = async (id, currentStatus) => {
            await fetch(`/api/admin/employees/${id}/status`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ is_active: currentStatus ? 0 : 1 })
            });
            fetchEmployees();
        };
    }

    async function fetchStats() {
        const ctx = document.getElementById('ordersChart');
        if (!ctx) return;

        const res = await fetch('/api/admin/stats');
        const json = await res.json();
        
        // Destroy existing chart if any (simple way: replace canvas)
        // For this exercise, we assume simple reload or check instance
        if (window.myChart) window.myChart.destroy();

        window.myChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: json.data.map(d => d.title),
                datasets: [{
                    label: 'Nombre de commandes',
                    data: json.data.map(d => d.count),
                    backgroundColor: '#e67e22'
                }]
            }
        });
    }

    async function fetchTurnover() {
        const menuId = document.getElementById('turnoverMenuSelect')?.value || '';
        const start = document.getElementById('turnoverStart')?.value || '';
        const end = document.getElementById('turnoverEnd')?.value || '';
        
        const query = new URLSearchParams({ menu_id: menuId, start_date: start, end_date: end });
        const res = await fetch(`/api/admin/turnover?${query}`);
        const json = await res.json();
        
        const tbody = document.getElementById('turnoverTable');
        if (!tbody) return;

        if (json.data.length === 0) {
            tbody.innerHTML = '<tr><td colspan="3">Aucune donnée</td></tr>';
            return;
        }

        tbody.innerHTML = json.data.map(row => `
            <tr>
                <td>${row.title}</td>
                <td>${row.count}</td>
                <td>${row.turnover.toFixed(2)}€</td>
            </tr>
        `).join('');
    }

    // --- Order Logic ---
    async function setupOrder() {
        const userStr = localStorage.getItem('user');
        if (!userStr) { window.location.href = 'login.html'; return; }
        const user = JSON.parse(userStr);

        // Auto-fill user info
        document.getElementById('customerName').value = `${user.firstname} ${user.lastname}`;
        document.getElementById('customerGsm').value = user.gsm;

        // Get Menu ID from URL
        const urlParams = new URLSearchParams(window.location.search);
        const menuIdParam = urlParams.get('menuId');
        const orderIdParam = urlParams.get('orderId');
        
        // Fetch Menus to populate select and get details
        const res = await fetch('/api/menus');
        const json = await res.json();
        const menus = json.data;
        
        const menuSelect = document.getElementById('menuSelect');
        menuSelect.innerHTML = menus.map(m => `<option value="${m.id}" data-price="${m.price}" data-min="${m.min_people}">${m.title}</option>`).join('');
        
        // Handle Edit Mode vs Create Mode
        if (orderIdParam) {
            // Fetch Order Details
            const orderRes = await fetch(`/api/orders/${orderIdParam}`);
            const orderJson = await orderRes.json();
            const order = orderJson.data;

            if (!order) { alert("Commande introuvable"); return; }

            // Fill form
            document.querySelector('input[name="address"]').value = order.address;
            document.getElementById('cityInput').value = order.city;
            document.getElementById('distanceInput').value = order.distance;
            document.querySelector('input[name="date"]').value = order.date;
            document.querySelector('input[name="time"]').value = order.time;
            document.getElementById('peopleInput').value = order.people;
            
            menuSelect.value = order.menu_id;
            menuSelect.disabled = true; // "everything is editable except the menu selection"
            document.querySelector('#orderForm button[type="submit"]').textContent = "Modifier la Commande";
        } else if (menuIdParam) {
            menuSelect.value = menuIdParam;
        }

        // Calculation Logic
        const inputs = ['menuSelect', 'peopleInput', 'cityInput', 'distanceInput'];
        inputs.forEach(id => document.getElementById(id).addEventListener('input', calculateTotal));

        function calculateTotal() {
            const selectedOption = menuSelect.options[menuSelect.selectedIndex];
            const menuPrice = parseFloat(selectedOption.dataset.price);
            const minPeople = parseInt(selectedOption.dataset.min);
            
            let people = parseInt(document.getElementById('peopleInput').value) || 0;
            
            // Enforce min people visually (validation on submit)
            if (people < minPeople) document.getElementById('peopleInput').setAttribute('min', minPeople);

            // Discount Logic: 10% if people >= min + 5
            let discount = 0;
            if (people >= minPeople + 5) {
                discount = 0.10;
            }

            // Delivery Cost
            const city = document.getElementById('cityInput').value.trim().toLowerCase();
            const distance = parseFloat(document.getElementById('distanceInput').value) || 0;
            const isOutside = city !== 'bordeaux' && city !== '';
            
            document.getElementById('distanceGroup').style.display = isOutside ? 'block' : 'none';
            
            let deliveryCost = 0;
            if (isOutside) {
                deliveryCost = 5 + (0.59 * distance);
            }

            const menuSubtotal = (menuPrice * people) * (1 - discount);
            const total = menuSubtotal + deliveryCost;

            // Update UI
            document.getElementById('summaryMenuPrice').textContent = `${(menuPrice * people).toFixed(2)}€`;
            document.getElementById('summaryDiscount').textContent = discount > 0 ? `- ${(menuPrice * people * discount).toFixed(2)}€ (10%)` : '0€';
            document.getElementById('summaryDelivery').textContent = `${deliveryCost.toFixed(2)}€`;
            document.getElementById('summaryTotal').textContent = `${total.toFixed(2)}€`;
        }

        // Initial Calc
        calculateTotal();

        // Submit Order
        orderForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(orderForm);
            const data = Object.fromEntries(formData.entries());
            
            // Validation
            const selectedOption = menuSelect.options[menuSelect.selectedIndex];
            const minPeople = parseInt(selectedOption.dataset.min);
            if (parseInt(data.people) < minPeople) {
                alert(`Le minimum de personnes pour ce menu est de ${minPeople}.`);
                return;
            }

            // Prepare payload
            const payload = {
                user_id: user.id,
                menu_id: menuSelect.value, // Get value even if disabled
                date: data.date,
                time: data.time,
                address: data.address,
                city: data.city,
                distance: data.distance || 0,
                people: data.people,
                total_price: parseFloat(document.getElementById('summaryTotal').textContent)
            };

            let apiRes;
            if (orderIdParam) {
                // Update existing order
                apiRes = await fetch(`/api/orders/${orderIdParam}`, {
                    method: 'PUT',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(payload)
                });
            } else {
                // Create new order
                apiRes = await fetch('/api/orders', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify(payload)
                });
            }

            if (apiRes.ok) {
                alert(orderIdParam ? "Commande modifiée avec succès." : "Commande confirmée ! Un email vous a été envoyé.");
                window.location.href = 'account.html';
            } else {
                alert("Erreur lors de la commande.");
            }
        });
    }

    // --- Account Logic ---
    async function setupAccount() {
        const userStr = localStorage.getItem('user');
        if (!userStr) { window.location.href = 'login.html'; return; }
        const user = JSON.parse(userStr);

        // Fill Profile Form
        document.querySelector('input[name="lastname"]').value = user.lastname;
        document.querySelector('input[name="firstname"]').value = user.firstname;
        document.querySelector('input[name="gsm"]').value = user.gsm;
        document.querySelector('input[name="address"]').value = user.address;

        // Update Profile
        document.getElementById('profileForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(e.target).entries());
            const res = await fetch(`/api/users/${user.id}`, {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            if (res.ok) {
                alert("Informations mises à jour.");
                // Update local storage
                const newUser = { ...user, ...data };
                localStorage.setItem('user', JSON.stringify(newUser));
            }
        });

        // Fetch Orders
        fetchOrders(user.id);
    }

    async function fetchOrders(userId) {
        const res = await fetch(`/api/orders?user_id=${userId}`);
        const json = await res.json();
        const container = document.getElementById('ordersList');
        
        if (json.data.length === 0) {
            container.innerHTML = '<p>Aucune commande passée.</p>';
            return;
        }

        container.innerHTML = json.data.map(o => `
            <div class="order-card">
                <div class="order-header">
                    <h3>Commande #${o.id} - ${o.menu_title}</h3>
                    <span class="order-status status-${o.status}">${o.status}</span>
                </div>
                <p>Date: ${o.date} à ${o.time}</p>
                <p>Total: ${o.total_price}€ (${o.people} pers.)</p>
                <div class="order-actions">
                    <button onclick="toggleLogs(${o.id})">Suivi</button>
                    ${o.status !== 'accepted' && o.status !== 'completed' && o.status !== 'cancelled' ? `
                        <button onclick="window.location.href='order.html?orderId=${o.id}'" class="btn-secondary">Modifier</button>
                        <button onclick="cancelOrder(${o.id})" class="btn-cancel">Annuler</button>
                    ` : ''}
                    ${o.status === 'completed' ? `<button onclick="openFeedback(${o.id})" class="btn-login">Laisser un avis</button>` : ''}
                </div>
                <div id="logs-${o.id}" class="order-logs" style="display:none;">Chargement...</div>
            </div>
        `).join('');

        // Global handlers for buttons
        window.toggleLogs = async (id) => {
            const logDiv = document.getElementById(`logs-${id}`);
            if (logDiv.style.display === 'none') {
                logDiv.style.display = 'block';
                const res = await fetch(`/api/orders/${id}/logs`);
                const json = await res.json();
                logDiv.innerHTML = '<h4>Historique:</h4>' + json.data.map(l => `
                    <div class="log-entry">
                        <small>${new Date(l.timestamp).toLocaleString()}</small>: <strong>${l.status}</strong>
                    </div>
                `).join('');
            } else {
                logDiv.style.display = 'none';
            }
        };

        window.cancelOrder = async (id) => {
            if (!confirm("Voulez-vous vraiment annuler cette commande ?")) return;
            const res = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
            if (res.ok) {
                alert("Commande annulée.");
                fetchOrders(userId);
            } else {
                alert("Impossible d'annuler (peut-être déjà acceptée).");
            }
        };

        window.openFeedback = (id) => {
            const rating = prompt("Note (1-5) :");
            const content = prompt("Commentaire :");
            if (rating && content) {
                const user = JSON.parse(localStorage.getItem('user'));
                fetch('/api/reviews', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({
                        author: `${user.firstname} ${user.lastname}`,
                        content: content,
                        rating: parseInt(rating)
                    })
                }).then(res => {
                    if(res.ok) alert("Merci pour votre avis !");
                });
            }
        };
    }

    // --- Contact Logic ---
    function setupContact() {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const data = Object.fromEntries(new FormData(contactForm).entries());
            const res = await fetch('/api/contact', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(data)
            });
            if (res.ok) alert("Votre message a été envoyé !");
            else alert("Erreur lors de l'envoi.");
        });
    }
});