   // DOM Elements
        const productNameInput = document.getElementById('productName');
        const productPriceInput = document.getElementById('productPrice');
        const productQuantityInput = document.getElementById('productQuantity');
        const addProductBtn = document.getElementById('addProductBtn');
        const cartItemsContainer = document.getElementById('cartItems');
        const emptyCartDiv = document.getElementById('emptyCart');
        const itemCountBadge = document.getElementById('itemCount');
        const clearCartBtn = document.getElementById('clearCartBtn');
        const discountCodeInput = document.getElementById('discountCode');
        const customDiscountInput = document.getElementById('customDiscount');
        const applyDiscountBtn = document.getElementById('applyDiscountBtn');
        const applyCustomDiscountBtn = document.getElementById('applyCustomDiscountBtn');
        const discountStatus = document.getElementById('discountStatus');
        const checkoutBtn = document.getElementById('checkoutBtn');

        // Total elements
        const subtotalElement = document.getElementById('subtotal');
        const discountAmountElement = document.getElementById('discountAmount');
        const taxAmountElement = document.getElementById('taxAmount');
        const shippingAmountElement = document.getElementById('shippingAmount');
        const totalAmountElement = document.getElementById('totalAmount');

        // State
        let cartItems = [];
        let currentDiscount = 0;
        let discountType = 'percentage'; // 'percentage' or 'fixed'
        const TAX_RATE = 0.085; // 8.5%
        const FREE_SHIPPING_THRESHOLD = 50;

        // Discount codes
        const discountCodes = {
            'SAVE10': { type: 'percentage', value: 10, description: '10% off your order' },
            'SAVE20': { type: 'percentage', value: 20, description: '20% off your order' },
            'FREESHIP': { type: 'shipping', value: 0, description: 'Free shipping' }
        };

        // Add product to cart
        function addProduct() {
            const name = productNameInput.value.trim();
            const price = parseFloat(productPriceInput.value);
            const quantity = parseInt(productQuantityInput.value);

            // Validation
            if (!name) {
                showAlert('Please enter a product name', 'danger');
                return;
            }
            if (!price || price <= 0) {
                showAlert('Please enter a valid price', 'danger');
                return;
            }
            if (!quantity || quantity <= 0) {
                showAlert('Please enter a valid quantity', 'danger');
                return;
            }

            // Check if product already exists
            const existingItem = cartItems.find(item => item.name.toLowerCase() === name.toLowerCase());
            if (existingItem) {
                existingItem.quantity += quantity;
                showAlert(`Updated ${name} quantity`, 'success');
            } else {
                const newItem = {
                    id: Date.now(),
                    name: name,
                    price: price,
                    quantity: quantity
                };
                cartItems.push(newItem);
                showAlert(`${name} added to cart`, 'success');
            }

            // Clear inputs
            productNameInput.value = '';
            productPriceInput.value = '';
            productQuantityInput.value = '1';

            updateCartDisplay();
        }

        // Update cart display
        function updateCartDisplay() {
            if (cartItems.length === 0) {
                cartItemsContainer.innerHTML = `
                    <div class="text-center py-5 empty-cart">
                        <i class="bi bi-cart-x display-1 text-muted"></i>
                        <p class="text-muted mt-3">Your cart is empty</p>
                    </div>
                `;
            } else {
                cartItemsContainer.innerHTML = cartItems.map(item => `
                    <div class="cart-item border-bottom p-3" data-id="${item.id}">
                        <div class="row align-items-center">
                            <div class="col-md-5">
                                <div class="d-flex align-items-center">
                                    <div class="bg-light rounded p-2 me-3">
                                        <i class="bi bi-box-seam text-primary"></i>
                                    </div>
                                    <div>
                                        <h6 class="mb-0">${item.name}</h6>
                                        <small class="text-muted">$${item.price.toFixed(2)} each</small>
                                    </div>
                                </div>
                            </div>
                            <div class="col-md-2">
                                <div class="input-group input-group-sm">
                                    <button class="btn btn-outline-secondary" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                                    <input type="number" class="form-control text-center quantity-input" value="${item.quantity}" min="1" 
                                           onchange="updateQuantity(${item.id}, this.value)">
                                    <button class="btn btn-outline-secondary" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                                </div>
                            </div>
                            <div class="col-md-3 text-center">
                                <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
                            </div>
                            <div class="col-md-2 text-end">
                                <button class="btn btn-outline-danger btn-sm" onclick="removeItem(${item.id})">
                                    <i class="bi bi-trash"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('');
            }

            updateItemCount();
            calculateTotals();
        }

        // Update item quantity
        function updateQuantity(id, newQuantity) {
            const quantity = parseInt(newQuantity);
            if (quantity <= 0) {
                removeItem(id);
                return;
            }

            const item = cartItems.find(item => item.id === id);
            if (item) {
                item.quantity = quantity;
                updateCartDisplay();
            }
        }

        // Remove item from cart
        function removeItem(id) {
            cartItems = cartItems.filter(item => item.id !== id);
            updateCartDisplay();
            showAlert('Item removed from cart', 'info');
        }

        // Clear entire cart
        function clearCart() {
            if (cartItems.length === 0) return;
            
            if (confirm('Are you sure you want to clear your cart?')) {
                cartItems = [];
                currentDiscount = 0;
                discountStatus.innerHTML = '';
                updateCartDisplay();
                showAlert('Cart cleared', 'warning');
            }
        }

        // Update item count
        function updateItemCount() {
            const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
            itemCountBadge.textContent = `${totalItems} item${totalItems !== 1 ? 's' : ''}`;
        }

        // Calculate totals
        function calculateTotals() {
            const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
            
            let discountAmount = 0;
            if (currentDiscount > 0) {
                if (discountType === 'percentage') {
                    discountAmount = subtotal * (currentDiscount / 100);
                } else {
                    discountAmount = Math.min(currentDiscount, subtotal);
                }
            }

            const afterDiscount = subtotal - discountAmount;
            const taxAmount = afterDiscount * TAX_RATE;
            
            let shippingAmount = 0;
            if (subtotal > 0 && afterDiscount < FREE_SHIPPING_THRESHOLD && currentDiscount !== 'FREESHIP') {
                shippingAmount = 10; // Standard shipping
            }

            const total = afterDiscount + taxAmount + shippingAmount;

            // Update display
            subtotalElement.textContent = subtotal.toFixed(2);
            discountAmountElement.textContent = discountAmount.toFixed(2);
            taxAmountElement.textContent = taxAmount.toFixed(2);
            shippingAmountElement.textContent = shippingAmount.toFixed(2);
            totalAmountElement.textContent = total.toFixed(2);

            // Enable/disable checkout button
            checkoutBtn.disabled = cartItems.length === 0;
        }

        // Apply discount code
        function applyDiscountCode() {
            const code = discountCodeInput.value.trim().toUpperCase();
            
            if (!code) {
                showAlert('Please enter a discount code', 'warning');
                return;
            }

            if (discountCodes[code]) {
                const discount = discountCodes[code];
                currentDiscount = discount.value;
                discountType = discount.type;
                
                if (discount.type === 'shipping') {
                    currentDiscount = 'FREESHIP';
                }

                discountStatus.innerHTML = `
                    <div class="alert alert-success alert-dismissible fade show discount-applied" role="alert">
                        <i class="bi bi-check-circle"></i> ${discount.description} applied!
                        <button type="button" class="btn-close" onclick="removeDiscount()"></button>
                    </div>
                `;
                
                discountCodeInput.value = '';
                calculateTotals();
                showAlert('Discount applied successfully!', 'success');
            } else {
                showAlert('Invalid discount code', 'danger');
            }
        }

        // Apply custom discount
        function applyCustomDiscount() {
            const discount = parseFloat(customDiscountInput.value);
            
            if (!discount || discount < 0 || discount > 100) {
                showAlert('Please enter a valid discount percentage (0-100)', 'warning');
                return;
            }

            currentDiscount = discount;
            discountType = 'percentage';

            discountStatus.innerHTML = `
                <div class="alert alert-info alert-dismissible fade show discount-applied" role="alert">
                    <i class="bi bi-percent"></i> ${discount}% discount applied!
                    <button type="button" class="btn-close" onclick="removeDiscount()"></button>
                </div>
            `;

            customDiscountInput.value = '';
            calculateTotals();
            showAlert('Custom discount applied!', 'success');
        }

        // Remove discount
        function removeDiscount() {
            currentDiscount = 0;
            discountType = 'percentage';
            discountStatus.innerHTML = '';
            calculateTotals();
            showAlert('Discount removed', 'info');
        }

        // Show alert
        function showAlert(message, type) {
            // Create alert element
            const alertDiv = document.createElement('div');
            alertDiv.className = `alert alert-${type} alert-dismissible fade show position-fixed`;
            alertDiv.style.top = '20px';
            alertDiv.style.right = '20px';
            alertDiv.style.zIndex = '9999';
            alertDiv.style.minWidth = '300px';
            alertDiv.innerHTML = `
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            `;

            document.body.appendChild(alertDiv);

            // Auto remove after 3 seconds
            setTimeout(() => {
                if (alertDiv.parentNode) {
                    alertDiv.remove();
                }
            }, 3000);
        }

        // Checkout function
        function checkout() {
            if (cartItems.length === 0) return;
            
            const total = totalAmountElement.textContent;
            showAlert(`Checkout successful! Total: $${total}`, 'success');
            
            // Simulate checkout process
            setTimeout(() => {
                cartItems = [];
                currentDiscount = 0;
                discountStatus.innerHTML = '';
                updateCartDisplay();
                showAlert('Thank you for your purchase!', 'success');
            }, 1500);
        }

        // Event Listeners
        addProductBtn.addEventListener('click', addProduct);
        clearCartBtn.addEventListener('click', clearCart);
        applyDiscountBtn.addEventListener('click', applyDiscountCode);
        applyCustomDiscountBtn.addEventListener('click', applyCustomDiscount);
        checkoutBtn.addEventListener('click', checkout);

        // Enter key support for inputs
        productNameInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') productPriceInput.focus();
        });

        productPriceInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') productQuantityInput.focus();
        });

        productQuantityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') addProduct();
        });

        discountCodeInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyDiscountCode();
        });

        customDiscountInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') applyCustomDiscount();
        });

        // Initialize
        updateCartDisplay();