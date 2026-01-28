// Inventory data storage
let inventory = [
    { id: 1, name: 'Milo', category: 'Beverages', quantity: 21, price: 15.00 },
    { id: 2, name: 'Birch Tree', category: 'Beverages', quantity: 152, price: 19.00 }
];

let nextId = 3;
let filteredInventory = [...inventory];

// DOM elements
const form = document.getElementById('add-stock-form');
const submitButton = document.querySelector('.btn-add');
const productNameInput = document.getElementById('product-name');
const categorySelect = document.getElementById('category');
const quantityInput = document.getElementById('quantity');
const priceInput = document.getElementById('price');
const searchInput = document.getElementById('search-input');
const categoryFilter = document.getElementById('category-filter');
const inventoryTbody = document.getElementById('inventory-tbody');
const totalProductsSpan = document.getElementById('total-products');

// Local Storage Keys
const INVENTORY_STORAGE_KEY = 'pantoja_inventory';
const NEXT_ID_STORAGE_KEY = 'pantoja_nextId';

// Load data from localStorage
function loadInventory() {
    const savedInventory = localStorage.getItem(INVENTORY_STORAGE_KEY);
    const savedNextId = localStorage.getItem(NEXT_ID_STORAGE_KEY);
    
    console.log('Loading from localStorage:', savedInventory);
    
    if (savedInventory) {
        try {
            inventory = JSON.parse(savedInventory);
            // Ensure prices are numbers
            inventory = inventory.map(item => ({
                ...item,
                price: typeof item.price === 'string' ? parseFloat(item.price) : item.price
            }));
            console.log('Loaded inventory from localStorage:', inventory);
        } catch (e) {
            console.error('Error parsing inventory:', e);
            // Keep default inventory
        }
    }
    
    if (savedNextId) {
        nextId = parseInt(savedNextId);
        console.log('Loaded nextId:', nextId);
    }
    
    console.log('Final inventory on load:', inventory);
    console.log('Final nextId on load:', nextId);
    filteredInventory = [...inventory];
}

// Save inventory to localStorage
function saveInventory() {
    localStorage.setItem(INVENTORY_STORAGE_KEY, JSON.stringify(inventory));
    localStorage.setItem(NEXT_ID_STORAGE_KEY, nextId.toString());
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    console.log('Page loaded, initializing...');
    loadInventory();
    console.log('Inventory after load:', inventory);
    applyFilters();
    updateTotalProducts();
    console.log('Initialization complete');
});

// Form submission - Add new product
form.addEventListener('submit', (e) => {
    e.preventDefault();
    console.log('Form submitted');
    
    // Validate inputs
    const productName = productNameInput.value.trim();
    const category = categorySelect.value;
    const qtyInput = quantityInput.value.trim();
    const priceInput2 = priceInput.value.trim();
    
    console.log('Form values:', { productName, category, qtyInput, priceInput2 });
    
    if (!productName) {
        alert('Please enter a product name');
        return;
    }
    
    if (!category) {
        alert('Please select a category');
        return;
    }
    
    // Check if product name already exists
    const productExists = inventory.some(item => 
        item.name.toLowerCase() === productName.toLowerCase()
    );
    
    if (productExists) {
        alert('Product "' + productName + '" already exists in inventory!');
        return;
    }
    
    // Use 0 as default if empty
    let qty = 0;
    let pr = 0;
    
    if (qtyInput !== '') {
        qty = parseInt(qtyInput);
        if (isNaN(qty) || qty < 0) {
            alert('Please enter a valid quantity');
            return;
        }
    }
    
    if (priceInput2 !== '') {
        pr = parseFloat(priceInput2);
        if (isNaN(pr) || pr < 0) {
            alert('Please enter a valid price');
            return;
        }
    }
    
    const newProduct = {
        id: nextId++,
        name: productName,
        category: category,
        quantity: qty,
        price: pr
    };
    
    console.log('Adding product:', newProduct);
    console.log('Inventory before push:', inventory);
    
    inventory.push(newProduct);
    filteredInventory = [...inventory];
    
    console.log('Inventory after push:', inventory);
    console.log('Filtered inventory:', filteredInventory);
    
    // Animate cart button
    if (submitButton) {
        submitButton.classList.add('cart-animate');
        setTimeout(() => {
            submitButton.classList.remove('cart-animate');
        }, 600);
    }
    
    // Reset form and filters
    form.reset();
    searchInput.value = '';
    categoryFilter.value = '';
    
    console.log('Inventory after add:', inventory);
    
    saveInventory();
    console.log('Data saved to localStorage');
    
    applyFilters();
    console.log('Filters applied');
    
    updateTotalProducts();
    console.log('Total products updated');
});

// Search and filter functionality
searchInput.addEventListener('input', applyFilters);
categoryFilter.addEventListener('change', applyFilters);

function applyFilters() {
    const searchTerm = searchInput.value.toLowerCase();
    const selectedCategory = categoryFilter.value;
    
    filteredInventory = inventory.filter(item => {
        const matchesSearch = item.name.toLowerCase().includes(searchTerm);
        const matchesCategory = selectedCategory === '' || item.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    
    renderInventory();
}

// Render inventory table
function renderInventory() {
    inventoryTbody.innerHTML = '';
    
    if (filteredInventory.length === 0) {
        inventoryTbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 20px;">No products found</td></tr>';
        return;
    }
    
    filteredInventory.forEach(item => {
        const status = item.quantity < 10 ? 'Low on Stock' : 'Sufficient';
        const statusClass = item.quantity < 10 ? 'status-low-stock' : 'status-sufficient';
        
        // Ensure price is a number
        const price = typeof item.price === 'string' ? parseFloat(item.price) : item.price;
        
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.id}</td>
            <td><a href="#" class="product-link">${item.name}</a></td>
            <td>${item.category}</td>
            <td class="quantity-cell" id="qty-${item.id}">${item.quantity}</td>
            <td class="stock-control">
                <button class="btn-stock btn-decrease" onclick="decreaseStock(${item.id})">−</button>
                <button class="btn-stock btn-increase" onclick="increaseStock(${item.id})">+</button>
            </td>
            <td>₱${price.toFixed(2)}</td>
            <td><span class="status ${statusClass}">${status}</span></td>
            <td><button class="btn-delete" onclick="deleteProduct(${item.id})"><span class="btn-text">Remove</span><span class="btn-icon">✕</span></button></td>
        `;
        inventoryTbody.appendChild(row);
    });
}

// Delete product
function deleteProduct(id) {
    if (confirm('Are you sure you want to delete this product?')) {
        // Find the delete button and add animation
        const deleteButton = event.target;
        deleteButton.classList.add('deleted');
        
        // Wait 3 seconds to show success state, then remove
        setTimeout(() => {
            inventory = inventory.filter(item => item.id !== id);
            filteredInventory = filteredInventory.filter(item => item.id !== id);
            saveInventory();
            renderInventory();
            updateTotalProducts();
        }, 3000);
    }
}

// Increase stock (sales/usage decrease)
function increaseStock(id) {
    const product = inventory.find(item => item.id === id);
    if (product) {
        product.quantity++;
        saveInventory();
        renderInventory();
    }
}

// Decrease stock (sales decrease)
function decreaseStock(id) {
    const product = inventory.find(item => item.id === id);
    if (product) {
        if (product.quantity > 0) {
            product.quantity--;
            saveInventory();
            renderInventory();
        } else {
            alert('Cannot decrease stock below 0');
        }
    }
}

// Update total products count
function updateTotalProducts() {
    const count = inventory.length;
    console.log('updateTotalProducts called. Inventory length:', count, 'Inventory:', inventory);
    if (totalProductsSpan) {
        totalProductsSpan.textContent = count;
        console.log('Updated span to:', count);
    } else {
        console.error('totalProductsSpan element not found!');
    }
}