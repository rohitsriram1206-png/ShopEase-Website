
/* =========================================
   SHOP EASE - MAIN JAVASCRIPT
========================================= */


/* =========================================
   SAFE LOCAL STORAGE
========================================= */

function getStoredData(key, fallback = []) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return data ?? fallback;
    } catch (error) {
        console.error("Storage reading error:", key, error);
        return fallback;
    }
}


/* =========================================
   ADD TO CART
========================================= */

document.addEventListener("click", function (event) {

    if (!(event.target instanceof Element)) return;

    const button = event.target.closest(".add-cart");

    if (!button) return;

    const productCard =
        button.closest(".product-card") ||
        button.closest(".product") ||
        button.parentElement;

    const nameElement = productCard.querySelector("h3");
    const priceElement = productCard.querySelector(
        ".price, .product-price, strong"
    );

    const name = button.dataset.name ||
        (nameElement ? nameElement.innerText.trim() : "");

    const priceText = button.dataset.price ||
        (priceElement ? priceElement.innerText : "");

    const price = Number(
        priceText.replace(/[^\d.]/g, "")
    );

    if (!name || !Number.isFinite(price) || price <= 0) {
        alert("Product details could not be found!");
        return;
    }

    let cart = getStoredData("cart", []);

    const existingProduct = cart.find(
        item => item.name === name
    );

    if (existingProduct) {
        existingProduct.quantity += 1;
    } else {
        cart.push({
            name: name,
            price: price,
            quantity: 1
        });
    }

    localStorage.setItem("cart", JSON.stringify(cart));

    button.innerText = "✓ Added to Cart";

    updateCartCount();

    setTimeout(() => {
        button.innerText = "Add to Cart";
    }, 1000);

});


/* =========================================
   CART COUNT
========================================= */

function updateCartCount() {

    const cart = getStoredData("cart", []);

    const totalQuantity = cart.reduce(
        (total, item) => total + Number(item.quantity || 0),
        0
    );

    const cartButtons =
        document.querySelectorAll(".cart-button");

    cartButtons.forEach(button => {
        button.innerHTML =
            `🛒 Cart ${totalQuantity > 0 ? `(${totalQuantity})` : ""}`;
    });

    const cartCount =
        document.getElementById("cart-count");

    if (cartCount) {
        cartCount.innerText =
            totalQuantity === 1
                ? "1 item"
                : `${totalQuantity} items`;
    }

}


/* =========================================
   DISPLAY CART
========================================= */

function displayCart() {

    const cartItems = document.getElementById("cart-items");

    if (!cartItems) return;

    const cart = getStoredData("cart", []);

    const emptyCart = document.getElementById("empty-cart");

    if (cart.length === 0) {

        cartItems.innerHTML = "";

        if (emptyCart) {
            emptyCart.style.display = "block";
        }

        updateCartSummary();
        updateCartCount();

        return;
    }

    if (emptyCart) {
        emptyCart.style.display = "none";
    }

    cartItems.innerHTML = "";

    const productIcons = {
        "Smartphone": "📱",
        "Wireless Headphones": "🎧",
        "Smart Watch": "⌚",
        "Casual T-Shirt": "👕",
        "Travel Backpack": "🎒",
        "Sports Shoes": "👟",
        "Beauty Essentials": "💄",
        "Teddy Bear": "🧸"
    };

    cart.forEach((item, index) => {

        const cartItem = document.createElement("div");
        cartItem.className = "cart-item";

        const icon = productIcons[item.name] || "🛍️";

        cartItem.innerHTML = `
            <div class="cart-item-image">
                ${icon}
            </div>

            <div class="cart-item-info">
                <h3>${item.name}</h3>
                <p>ShopEase Product</p>
            </div>

            <div class="quantity-control">
                <button class="quantity-minus"
                    data-index="${index}">−</button>

                <span>${item.quantity}</span>

                <button class="quantity-plus"
                    data-index="${index}">+</button>
            </div>

            <div class="cart-item-price">
                ₹${(
                    item.price * item.quantity
                ).toLocaleString("en-IN")}
            </div>

            <button class="remove-item"
                data-index="${index}"
                title="Remove item">
                🗑️
            </button>
        `;

        cartItems.appendChild(cartItem);

    });

    document.querySelectorAll(".quantity-plus")
        .forEach(button => {

            button.addEventListener("click", () => {

                const index = Number(button.dataset.index);

                cart[index].quantity += 1;

                localStorage.setItem(
                    "cart",
                    JSON.stringify(cart)
                );

                displayCart();

            });

        });

    document.querySelectorAll(".quantity-minus")
        .forEach(button => {

            button.addEventListener("click", () => {

                const index = Number(button.dataset.index);

                if (cart[index].quantity > 1) {
                    cart[index].quantity -= 1;
                } else {
                    cart.splice(index, 1);
                }

                localStorage.setItem(
                    "cart",
                    JSON.stringify(cart)
                );

                displayCart();

            });

        });

    document.querySelectorAll(".remove-item")
        .forEach(button => {

            button.addEventListener("click", () => {

                const index = Number(button.dataset.index);

                cart.splice(index, 1);

                localStorage.setItem(
                    "cart",
                    JSON.stringify(cart)
                );

                displayCart();

            });

        });

    updateCartSummary();
    updateCartCount();

}


/* =========================================
   CART SUMMARY
========================================= */

function updateCartSummary() {

    const cart = getStoredData("cart", []);

    let subtotal = 0;

    cart.forEach(item => {
        subtotal += item.price * item.quantity;
    });

    let delivery = 0;

    if (subtotal > 0 && subtotal < 999) {
        delivery = 49;
    }

    const couponApplied =
        localStorage.getItem("couponApplied") === "true";

    let discount = 0;

    if (couponApplied) {
        discount = Math.round(subtotal * 0.10);
    }

    const total = subtotal + delivery - discount;

    const subtotalElement =
        document.getElementById("subtotal");

    if (subtotalElement) {
        subtotalElement.innerText =
            `₹${subtotal.toLocaleString("en-IN")}`;
    }

    const deliveryElement =
        document.getElementById("delivery");

    if (deliveryElement) {
        deliveryElement.innerText =
            delivery === 0 ? "FREE" : `₹${delivery}`;
    }

    const discountElement =
        document.querySelector(".discount-text");

    if (discountElement) {
        discountElement.innerText =
            `- ₹${discount.toLocaleString("en-IN")}`;
    }

    const totalElement =
        document.getElementById("cart-total");

    if (totalElement) {
        totalElement.innerText =
            `₹${total.toLocaleString("en-IN")}`;
    }

}


/* =========================================
   COUPON
========================================= */

const couponButton =
    document.getElementById("apply-coupon");

if (couponButton) {

    couponButton.addEventListener("click", () => {

        const couponInput =
            document.getElementById("coupon-input");

        if (!couponInput) return;

        const coupon = couponInput.value
            .trim()
            .toUpperCase();

        if (coupon === "SAVE10") {

            localStorage.setItem(
                "couponApplied",
                "true"
            );

            couponInput.value = "";

            alert("🎉 Coupon applied! You saved 10%.");

            updateCartSummary();

        } else {

            alert("Invalid coupon. Try SAVE10.");

        }

    });

}


/* =========================================
   PROCEED TO CHECKOUT
========================================= */

const checkoutButton =
    document.getElementById("checkout-btn");

if (checkoutButton) {

    checkoutButton.addEventListener("click", () => {

        const cart = getStoredData("cart", []);

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        window.location.href = "checkout.html";

    });

}


/* =========================================
   REGISTRATION
========================================= */

const registerForm =
    document.getElementById("register-form");

if (registerForm) {

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        const name =
            document.getElementById("name").value;

        const email =
            document.getElementById("email").value;

        const password =
            document.getElementById("password").value;

        try {

            const response = await fetch(
                "http://localhost:5000/api/register",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        name: name,
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            alert(data.message);

        } catch (error) {

            console.error(error);

            alert("Unable to connect to server.");

        }

    });

}


/* =========================================
   LOGIN
========================================= */

const loginForm =
    document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email =
            document.getElementById("login-email").value;

        const password =
            document.getElementById("login-password").value;

        try {

            const response = await fetch(
                "http://localhost:5000/api/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const data = await response.json();

            if (response.ok) {

                alert(
                    "Login successful! Welcome " + data.user.name
                );

                localStorage.setItem(
                    "loggedInUser",
                    JSON.stringify(data.user)
                );

                window.location.href = "index.html";

            } else {

                alert(data.message);

            }

        } catch (error) {

            console.error(error);

            alert("Cannot connect to server!");

        }

    });

}


/* =========================================
   AUTHENTICATION UI
========================================= */

function updateAuthUI() {

    const loginLinks =
        document.querySelectorAll(".login-link");

    const loggedInUser =
        getStoredData("loggedInUser", null);

    loginLinks.forEach(link => {

        if (loggedInUser) {

            link.innerHTML =
                `👤 Welcome, ${loggedInUser.name}`;

            link.href = "#";

            link.onclick = function(event) {

                event.preventDefault();

                const logout =
                    confirm("Do you want to logout?");

                if (logout) {

                    localStorage.removeItem("loggedInUser");

                    alert("You have been logged out!");

                    window.location.href = "index.html";

                }

            };

        } else {

            link.innerHTML = "👤 Login";
            link.href = "login.html";

        }

    });

}


/* =========================================
   CHECKOUT PAGE ELEMENTS
========================================= */

const checkoutItems =
    document.getElementById("checkout-items");

const checkoutForm =
    document.getElementById("checkout-form");


/* =========================================
   LOAD CHECKOUT DETAILS
========================================= */

function loadCheckout() {

    if (!checkoutItems) return;
    if (sessionStorage.getItem("orderJustPlaced") === "true") {
    sessionStorage.removeItem("orderJustPlaced");
    return;
}
    const cart = getStoredData("cart", []);

    if (cart.length === 0) {

        alert("Your cart is empty!");

        window.location.href = "cart.html";

        return;
    }

    let subtotal = 0;

    checkoutItems.innerHTML = "";

    cart.forEach(item => {

        const itemTotal =
            item.price * item.quantity;

        subtotal += itemTotal;

        const itemElement =
            document.createElement("div");

        itemElement.className = "checkout-item";

        itemElement.innerHTML = `
            <span>
                ${item.name} × ${item.quantity}
            </span>

            <strong>
                ₹${itemTotal.toLocaleString("en-IN")}
            </strong>
        `;

        checkoutItems.appendChild(itemElement);

    });

    const delivery =
        subtotal > 0 && subtotal < 999 ? 49 : 0;

    const couponApplied =
        localStorage.getItem("couponApplied") === "true";

    const discount = couponApplied
        ? Math.round(subtotal * 0.10)
        : 0;

    const total =
        subtotal + delivery - discount;

    document.getElementById("checkout-subtotal").innerText =
        `₹${subtotal.toLocaleString("en-IN")}`;

    document.getElementById("checkout-delivery").innerText =
        delivery === 0 ? "FREE" : `₹${delivery}`;

    document.getElementById("checkout-discount").innerText =
        `- ₹${discount.toLocaleString("en-IN")}`;

    document.getElementById("checkout-total").innerText =
        `₹${total.toLocaleString("en-IN")}`;

}


/* =========================================
   CUSTOMER DETAILS AUTOFILL
========================================= */

const savedUser =
    getStoredData("loggedInUser", null);

if (savedUser) {

    const nameField =
        document.getElementById("customer-name");

    const emailField =
        document.getElementById("customer-email");

    if (nameField && savedUser.name) {
        nameField.value = savedUser.name;
    }

    if (emailField && savedUser.email) {
        emailField.value = savedUser.email;
    }

}


/* =========================================
   PLACE ORDER - SAVE TO EXCEL BACKEND
========================================= */

if (checkoutForm) {

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const cart = getStoredData("cart", []);

        if (cart.length === 0) {

            alert("Your cart is empty!");

            window.location.href = "cart.html";

            return;
        }

        const subtotal = cart.reduce(
            (sum, item) =>
                sum + item.price * item.quantity,
            0
        );

        const delivery =
            subtotal > 0 && subtotal < 999 ? 49 : 0;

        const couponApplied =
            localStorage.getItem("couponApplied") === "true";

        const discount = couponApplied
            ? Math.round(subtotal * 0.10)
            : 0;

        const total =
            subtotal + delivery - discount;

        const selectedPayment =
            document.querySelector(
                'input[name="payment"]:checked'
            );

        if (!selectedPayment) {

            alert("Please select a payment method.");

            return;
        }

        const order = {

            customer: {
                name: document.getElementById("customer-name").value.trim(),
                email: document.getElementById("customer-email").value.trim(),
                phone: document.getElementById("customer-phone").value.trim(),
                address: document.getElementById("customer-address").value.trim(),
                city: document.getElementById("customer-city").value.trim(),
                pincode: document.getElementById("customer-pincode").value.trim()
            },

            items: cart,
            subtotal: subtotal,
            delivery: delivery,
            discount: discount,
            total: total,
            paymentMethod: selectedPayment.value

        };

        const placeOrderButton =
            checkoutForm.querySelector('button[type="submit"]');

        if (placeOrderButton) {
            placeOrderButton.disabled = true;
            placeOrderButton.innerText = "Processing Order...";
        }

        try {

            const response = await fetch(
                "http://localhost:5000/api/orders",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(order)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Order could not be saved."
                );
            }

            // Clear cart only after Excel save succeeds
            sessionStorage.setItem("orderJustPlaced", "true");
            localStorage.removeItem("cart");
            localStorage.removeItem("couponApplied");

            const checkoutLayout =
                document.querySelector(".checkout-layout");

            if (checkoutLayout) {

                checkoutLayout.innerHTML = `

                    <div style="
                        grid-column: 1 / -1;
                        text-align: center;
                        padding: 60px 20px;
                        background: white;
                        border-radius: 16px;
                    ">

                        <div style="font-size: 65px;">🎉</div>

                        <h1 style="color: #16a66a;">
                            Order Placed Successfully!
                        </h1>

                        <p>
                            Thank you for shopping with ShopEase!
                        </p>

                        <h3>
                            Order ID: ${result.orderId}
                        </h3>

                        <h2>
                            Total: ₹${total.toLocaleString("en-IN")}
                        </h2>

                        <p>
                            Payment Method: ${order.paymentMethod}
                        </p>

                        <p>
                            Order saved successfully in Excel!
                        </p>

                        <button
                            onclick="window.location.href='index.html'"
                            class="checkout-place-btn"
                            style="max-width: 300px; margin-top: 25px;"
                        >
                            Continue Shopping
                        </button>

                    </div>

                `;

            }

            updateCartCount();

        } catch (error) {

            console.error("Checkout error:", error);

            alert(
                "Could not save your order. Please check whether the backend is running.\n" +
                error.message
            );

            if (placeOrderButton) {
                placeOrderButton.disabled = false;
                placeOrderButton.innerText = "Place Order →";
            }

        }

    });

}


/* =========================================
   RUN PAGE FUNCTIONS
========================================= */

displayCart();

updateCartCount();

updateAuthUI();

loadCheckout();
