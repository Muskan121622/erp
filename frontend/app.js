const API_URL = "http://localhost:8000";

let products = [];
let vendors = [];

function mockLogin() {
    localStorage.setItem("erp_token", "mock_jwt_token_123");
    document.getElementById("login-section").classList.add("hidden");
    document.getElementById("app-section").classList.remove("hidden");
    document.getElementById("user-display").innerText = "Logged in as User";
    initData();
    showSection('dashboard');
}

function logout() {
    localStorage.removeItem("erp_token");
    document.getElementById("login-section").classList.remove("hidden");
    document.getElementById("app-section").classList.add("hidden");
}

window.onload = () => {
    if (localStorage.getItem("erp_token")) {
        mockLogin();
    }
};

function showSection(sectionId) {
    const sections = ['dashboard', 'vendors', 'products', 'create-po'];
    sections.forEach(s => {
        document.getElementById(s).classList.add("d-none");
    });
    document.getElementById(sectionId).classList.remove("d-none");
    if (sectionId === 'dashboard') loadPOs();
    if (sectionId === 'vendors') loadVendors();
    if (sectionId === 'products') loadProducts();
    if (sectionId === 'create-po') initCreatePO();
}

async function initData() {
    await fetchVendors();
    await fetchProducts();
}

async function fetchVendors() {
    try {
        const res = await fetch(`${API_URL}/vendors/`);
        vendors = await res.json();
    } catch(e) { console.error(e); }
}

async function fetchProducts() {
    try {
        const res = await fetch(`${API_URL}/products/`);
        products = await res.json();
    } catch(e) { console.error(e); }
}

async function loadPOs() {
    try {
        const res = await fetch(`${API_URL}/purchase_orders/`);
        const pos = await res.json();
        const tbody = document.getElementById('po-table').querySelector('tbody');
        tbody.innerHTML = '';
        pos.forEach(po => {
            tbody.innerHTML += `<tr>
                <td>${po.reference_no}</td>
                <td>${po.vendor_id}</td>
                <td>$${po.total_amount.toFixed(2)}</td>
                <td>${po.status}</td>
                <td>${new Date(po.created_at).toLocaleString()}</td>
            </tr>`;
        });
    } catch(e) { console.error(e); }
}

function showVendorForm() { document.getElementById('vendor-form').classList.remove('d-none'); }
function showProductForm() { document.getElementById('product-form').classList.remove('d-none'); }
function hideForm(id) { document.getElementById(id).classList.add('d-none'); }

async function submitVendor(e) {
    e.preventDefault();
    const payload = {
        name: document.getElementById('v-name').value,
        contact: document.getElementById('v-contact').value,
        rating: 0.0
    };
    await fetch(`${API_URL}/vendors/`, {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
    });
    hideForm('vendor-form');
    loadVendors();
}

async function loadVendors() {
    await fetchVendors();
    const tbody = document.getElementById('vendor-table').querySelector('tbody');
    tbody.innerHTML = '';
    vendors.forEach(v => {
        tbody.innerHTML += `<tr><td>${v.id}</td><td>${v.name}</td><td>${v.contact}</td><td>${v.rating}</td></tr>`;
    });
}

async function submitProduct(e) {
    e.preventDefault();
    const payload = {
        name: document.getElementById('p-name').value,
        sku: document.getElementById('p-sku').value,
        unit_price: parseFloat(document.getElementById('p-price').value),
        stock_level: parseInt(document.getElementById('p-stock').value || 0),
        category: document.getElementById('p-category').value,
        description: document.getElementById('p-desc').value
    };
    await fetch(`${API_URL}/products/`, {
        method: 'POST', headers: {'Content-Type': 'application/json'},
        body: JSON.stringify(payload)
    });
    hideForm('product-form');
    loadProducts();
}

async function loadProducts() {
    await fetchProducts();
    const tbody = document.getElementById('product-table').querySelector('tbody');
    tbody.innerHTML = '';
    products.forEach(p => {
        tbody.innerHTML += `<tr><td>${p.id}</td><td>${p.sku}</td><td>${p.name}</td><td>$${p.unit_price}</td><td>${p.stock_level}</td></tr>`;
    });
}

async function generateDescription() {
    const name = document.getElementById('p-name').value;
    const cat = document.getElementById('p-category').value;
    if (!name || !cat) return alert("Enter Name and Category first");
    
    try {
        const res = await fetch(`${API_URL}/generate_description/?product_name=${encodeURIComponent(name)}&category=${encodeURIComponent(cat)}`);
        const data = await res.json();
        document.getElementById('p-desc').value = data.description;
    } catch(e) { console.error(e); }
}

function initCreatePO() {
    const vSelect = document.getElementById('po-vendor-select');
    vSelect.innerHTML = '<option value="">Select Vendor...</option>' + 
        vendors.map(v => `<option value="${v.id}">${v.name}</option>`).join('');
    
    document.getElementById('po-items-body').innerHTML = '';
    addPORow();
}

function addPORow() {
    const tbody = document.getElementById('po-items-body');
    const tr = document.createElement('tr');
    const prodOptions = products.map(p => `<option value="${p.id}">${p.name} ($${p.unit_price})</option>`).join('');
    
    tr.innerHTML = `
        <td><select class="form-select po-product-select" required><option value="">Select Product...</option>${prodOptions}</select></td>
        <td><input type="number" class="form-control po-quantity" min="1" value="1" required></td>
        <td><button type="button" class="btn btn-sm btn-danger" onclick="this.closest('tr').remove()">X</button></td>
    `;
    tbody.appendChild(tr);
}

async function submitPO(e) {
    e.preventDefault();
    const vendor_id = parseInt(document.getElementById('po-vendor-select').value);
    const rows = document.querySelectorAll('#po-items-body tr');
    const items = [];
    rows.forEach(r => {
        const prod = parseInt(r.querySelector('.po-product-select').value);
        const qty = parseInt(r.querySelector('.po-quantity').value);
        if (prod && qty) items.push({ product_id: prod, quantity: qty });
    });
    
    if (items.length === 0) return alert("Add at least one item.");
    
    try {
        const res = await fetch(`${API_URL}/purchase_orders/`, {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ vendor_id, items })
        });
        if (res.ok) {
            alert('PO Created successfully!');
            showSection('dashboard');
        } else {
            const err = await res.json();
            alert('Error: ' + err.detail);
        }
    } catch(e) { console.error(e); }
}
