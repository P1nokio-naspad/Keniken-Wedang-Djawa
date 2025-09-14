
// ===== Cart System =====
let cart = [];
let cartSidebar = null;
let cartToggle = null;

// Cart Storage Functions
const CART_STORAGE_KEY = 'keranjang_janganan_cart';

function saveCartToStorage() {
  try {
    const cartData = JSON.stringify(cart);
    localStorage.setItem(CART_STORAGE_KEY, cartData);
    console.log('Cart saved to localStorage:', cart);
    console.log('Storage size:', cartData.length, 'bytes');
  } catch (error) {
    console.error('Error saving cart to localStorage:', error);
  }
}

function loadCartFromStorage() {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (savedCart) {
      cart = JSON.parse(savedCart);
      console.log('Cart loaded from localStorage:', cart);
      console.log('Cart items count:', cart.length);
      console.log('Storage size:', savedCart.length, 'bytes');
      updateCartUI();
    } else {
      console.log('No cart data found in localStorage');
    }
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    cart = [];
  }
}

function clearCartStorage() {
  try {
    localStorage.removeItem(CART_STORAGE_KEY);
    cart = [];
    updateCartUI();
    console.log('Cart storage cleared');
    console.log('localStorage after clear:', localStorage.getItem(CART_STORAGE_KEY));
  } catch (error) {
    console.error('Error clearing cart storage:', error);
  }
}

function clearCart() {
  if (cart.length === 0) {
    alert('Keranjang sudah kosong!');
    return;
  }
  
  if (confirm('Apakah Anda yakin ingin mengosongkan keranjang?')) {
    console.log('=== Clearing Cart ===');
    console.log('Cart before clear:', cart);
    clearCartStorage();
    showCartNotification('Keranjang berhasil dikosongkan');
    console.log('Cart after clear:', cart);
  }
}

// Cart functions
function addToCart(productName, productImage, variant, productId) {
  const existingItem = cart.find(item => 
    item.productId === productId && item.variant === variant
  );
  
  if (existingItem) {
    existingItem.quantity += 1;
    console.log('Updated existing item quantity:', existingItem);
  } else {
    const newItem = {
      productId: productId,
      productName: productName,
      productImage: productImage,
      variant: variant,
      quantity: 1,
      addedAt: new Date().toISOString() // Add timestamp for sorting
    };
    cart.push(newItem);
    console.log('Added new item to cart:', newItem);
  }
  
  saveCartToStorage(); // Save to localStorage
  updateCartUI();
  closeProductModal();
  showCartNotification();
}

function removeFromCart(productId, variant) {
  const itemToRemove = cart.find(item => 
    item.productId === productId && item.variant === variant
  );
  
  cart = cart.filter(item => 
    !(item.productId === productId && item.variant === variant)
  );
  
  console.log('Removed item from cart:', itemToRemove);
  saveCartToStorage(); // Save to localStorage
  updateCartUI();
}

function updateQuantity(productId, variant, newQuantity) {
  const item = cart.find(item => 
    item.productId === productId && item.variant === variant
  );
  
  if (item) {
    if (newQuantity <= 0) {
      removeFromCart(productId, variant);
    } else {
      const oldQuantity = item.quantity;
      item.quantity = newQuantity;
      console.log(`Updated quantity for ${item.productName}: ${oldQuantity} → ${newQuantity}`);
      saveCartToStorage(); // Save to localStorage
      updateCartUI();
    }
  }
}

function updateCartUI() {
  if (!cartSidebar) return;
  
  const cartItems = cartSidebar.querySelector('.cart-items');
  const cartTotal = cartSidebar.querySelector('.cart-total');
  const cartCount = document.querySelector('.cart-count');
  
  // Update cart count in navbar
  if (cartCount) {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
    cartCount.style.display = totalItems > 0 ? 'block' : 'none';
  }
  
  // Update cart items
  if (cartItems) {
    if (cart.length === 0) {
      cartItems.innerHTML = '<div class="empty-cart">Keranjang kosong</div>';
    } else {
      // Sort cart items by addedAt (newest first)
      const sortedCart = [...cart].sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));
      
      cartItems.innerHTML = `
        <div class="cart-header-actions">
          <button class="clear-cart-btn" onclick="clearCart()">
            <i class="fas fa-trash-alt"></i> Kosongkan Keranjang
          </button>
        </div>
        ${sortedCart.map((item, index) => `
          <div class="cart-item">
            <div class="cart-item-image">
              <img src="${item.productImage}" alt="${item.productName}">
            </div>
            <div class="cart-item-details">
              <h4>${item.productName}</h4>
              <p class="variant">${item.variant}</p>
              <div class="quantity-controls">
                <button onclick="updateQuantity('${item.productId}', '${item.variant}', ${item.quantity - 1})">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQuantity('${item.productId}', '${item.variant}', ${item.quantity + 1})">+</button>
              </div>
            </div>
            <button class="remove-item" onclick="removeFromCart('${item.productId}', '${item.variant}')">
              <i class="fas fa-trash"></i>
            </button>
          </div>
        `).join('')}
      `;
    }
  }
}

function showCartNotification(message = 'Produk ditambahkan ke keranjang') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'cart-notification';
  notification.innerHTML = `<i class="fas fa-check"></i> ${message}`;
  document.body.appendChild(notification);
  
  // Show notification
  setTimeout(() => notification.classList.add('show'), 100);
  
  // Hide notification after 3 seconds
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

function openCartSidebar() {
  if (cartSidebar) {
    cartSidebar.classList.add('open');
    // Show storage info for debugging
    console.log('=== Cart Sidebar Opened ===');
    console.log('Current cart state:', cart);
    console.log('localStorage cart data:', localStorage.getItem(CART_STORAGE_KEY));
    console.log('Cart items count:', cart.length);
    console.log('Storage size:', JSON.stringify(cart).length, 'bytes');
  }
}

function closeCartSidebar() {
  if (cartSidebar) {
    cartSidebar.classList.remove('open');
  }
}

function sendWhatsAppMessage() {
  if (cart.length === 0) {
    alert('Keranjang kosong!');
    return;
  }
  
  const deliveryMethod = document.querySelector('input[name="delivery-cart"]:checked');
  const address = document.getElementById('address-cart')?.value || '';
  const landmark = document.getElementById('landmark-cart')?.value || '';
  
  let message = `Halo Keranjang Janganan Jogja, saya ingin memesan:\n\n`;
  
  cart.forEach((item, index) => {
    message += `${index + 1}. ${item.productName} x${item.quantity}\n`;
  });
  
  message += `\nMetode: ${deliveryMethod?.value === 'delivery' ? 'Antar ke Rumah' : 'Ambil di Tempat'}`;
  
  if (deliveryMethod?.value === 'delivery' && address) {
    message += `\n\nAlamat: ${address}`;
    if (landmark) {
      message += `\nPatokan: ${landmark}`;
    }
  }
  
  message += `\n\nTerima kasih!`;
  
  // Log cart data before sending
  console.log('=== Sending WhatsApp Message ===');
  console.log('Cart items:', cart);
  console.log('Message length:', message.length);
  console.log('Delivery method:', deliveryMethod?.value);
  
  const whatsappUrl = `https://wa.me/6285868619585?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, '_blank');
}

document.addEventListener('DOMContentLoaded', () => {
    const carousel = document.querySelector('.testimonial-carousel');
    const cards = document.querySelectorAll('.testimonial-card');
    const totalCards = cards.length;
    const cardsPerView = 3;
    let currentIndex = 0;

    function moveCarousel() {
      const cardWidth = 350 + 30; // card width + gap
      const maxIndex = 3; // For 6 cards showing 3 at a time, allows 4 positions (0, 1, 2, 3)

      currentIndex = (currentIndex + 1) % (maxIndex + 1);
      const offset = -(currentIndex * cardWidth);
      carousel.style.transform = `translateX(${offset}px)`;
    }

    setInterval(moveCarousel, 5000);

const slideContainer = document.querySelector(".slide-container");
console.log("Looking for slide-container:", slideContainer);
console.log("Swiper library available:", typeof Swiper !== 'undefined');
      if (slideContainer && typeof Swiper !== 'undefined') {
  console.log("Swiper container found, initializing...");
  try {
    var swiper = new Swiper(".slide-container", {
  slidesPerView: 3,
  spaceBetween: 25,
  loop: true,
  centerSlides: true,
  grabCursor: true,
  autoplay: {
    delay: 3000,
    disableOnInteraction: false,
  },
  pagination: {
    el: ".swiper-pagination",
    clickable: true,
  },
  navigation: {
    nextEl: ".swiper-button-next",
    prevEl: ".swiper-button-prev",
  },
  // Responsive breakpoints
  breakpoints: {
    320: {
      slidesPerView: 1,
      spaceBetween: 20
    },
    768: {
      slidesPerView: 2,
      spaceBetween: 25
    },
    1024: {
      slidesPerView: 3,
      spaceBetween: 25
    }
  }
      });

console.log("Swiper initialized successfully!");
  } catch (error) {
    console.error("Error initializing Swiper:", error);
  }
} else {
  if (!slideContainer) {
    console.log("Swiper container not found!");
  }
  if (typeof Swiper === 'undefined') {
    console.log("Swiper library not loaded!");
  }
}

  // Navbar background on scroll
  const navbar = document.querySelector('.navbar');
  function handleNavbarBackground() {
    if (!navbar) return;
    const threshold = 10;
    if (window.scrollY > threshold) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }
  handleNavbarBackground();
  window.addEventListener('scroll', handleNavbarBackground, { passive: true });

  // ===== Product order overlay =====
  const overlay = document.getElementById('product-modal-overlay');
  const modalContent = document.getElementById('product-modal-content');
  
  // Check if elements exist
  if (!overlay) {
    console.error('Overlay element not found!');
  }
  if (!modalContent) {
    console.error('Modal content element not found!');
  }

  // Product data for modal
  function getProductData(productId) {
    const productData = {
      '0': { 
        detail: 'Minuman hangat khas Yogyakarta berbahan jahe, gula jawa, dan rempah pilihan yang menyehatkan.',
        variants: ['-']
      },
      '1': { 
        detail: 'Wedang secang adalah minuman herbal tradisional Indonesia, khususnya dari Jawa, yang terbuat dari rebusan kayu secang dengan tambahan berbagai rempah seperti jahe, kayu manis, cengkeh, dan gula batu',
        variants: ['-']
      },
      '2': { 
        detail: 'Wedang uwuh adalah minuman tradisional khas Yogyakarta, Indonesia, yang terbuat dari campuran berbagai rempah alami seperti jahe, kayu manis, cengkeh, serai, dan kayu secang, serta gula batu',
        variants: ['-']
      },
      '3': { 
        detail: 'Wedang Seruni merupakan minuman herbal yang menjadikan batang serai dan buah jeruk nipis sebagai bahan dasarnya',
        variants: ['-']
      }
    };
    return productData[productId] || null;
  }

  function openOrderModal(fromCard) {
    if (!overlay) return;
    const imgEl = fromCard.querySelector('.card-img-top img');
    const titleEl = fromCard.querySelector('.card-title');
    const descEl = fromCard.querySelector('.card-text');

    // Generate modal content
    const productName = titleEl ? titleEl.textContent : 'Produk';
    const productImage = imgEl ? imgEl.getAttribute('src') : '';
    const productDesc = descEl ? descEl.textContent : 'Produk segar berkualitas tinggi';
    
    // WhatsApp message
    const whatsappText = encodeURIComponent(
      `Halo Keniken Wedang Djawa, saya tertarik dengan produk ${productName}.\n` +
      `Bisa info harga dan ketersediaan? Terima kasih!`
    );
    
    // Create modal HTML
    modalContent.innerHTML = `
      <div class="modal-scroll-container">
        <button class="modal-close-btn" onclick="closeProductModal()">&times;</button>
        <img src="${productImage}" alt="${productName}" class="product-main-image" id="product-main-image">
        <h2>${productName}</h2>
        <div class="product-detail">${productDesc}</div>
        <div class="order-actions">
          <a href="https://shopee.co.id/" class="order-btn order-btn--shopee" target="_blank">
            <i class="fab fa-shopee"></i> Beli di Shopee
          </a>
          <a href="https://wa.me/6285868619585?text=${whatsappText}" class="order-btn order-btn--wa" target="_blank">
            <i class="fab fa-whatsapp"></i> Pesan via WhatsApp
          </a>
        </div>
        <p class="order-note">Klik untuk memesan atau bertanya tentang produk ini</p>
      </div>
    `;
    
    overlay.style.display = 'flex';
    setTimeout(() => { overlay.style.opacity = 1; }, 10);
  }

  function closeOrderModal() {
    if (!overlay) return;
    overlay.style.opacity = 0;
    setTimeout(() => { overlay.style.display = 'none'; }, 200);
  }

  function openProductModal(fromCard) {
    if (!overlay || !modalContent) {
      console.error('Missing overlay or modalContent elements');
      return;
    }
    
    // Get product information from the card
    const imgEl = fromCard.querySelector('.product-image img');
    const titleEl = fromCard.querySelector('.product-name');
    const productId = fromCard.closest('.product-item').dataset.productId;
    
    // Get product data from productData array
    const productData = getProductData(productId);
    
    // Generate modal content
    const productName = titleEl ? titleEl.textContent : 'Produk';
    const productImage = imgEl ? imgEl.getAttribute('src') : '';
    const productDesc = productData ? productData.detail : 'Produk segar berkualitas tinggi dari Keranjang Janganan Jogja.';
    const productVariants = productData ? productData.variants : ['Kecil', 'Sedang', 'Besar'];
    
    // WhatsApp message
    const whatsappText = encodeURIComponent(
      `Halo Keniken Wedang Djawa, saya tertarik dengan produk ${productName}.\n` +
      `Bisa info harga dan ketersediaan? Terima kasih!`
    );
    
    // Function to get selected variant
    function getSelectedVariant() {
      const selectedRadio = modalContent.querySelector('input[name="variant"]:checked');
      return selectedRadio ? selectedRadio.value : productVariants[0];
    }
    
    // Function to update WhatsApp link with selected variant
    function updateWhatsAppLink() {
      const selectedVariant = getSelectedVariant();
      const updatedWhatsappText = encodeURIComponent(
        `Halo Keniken Wedang Djawa, saya tertarik dengan produk ${productName} (${selectedVariant}).\n` +
        `Bisa info harga dan ketersediaan? Terima kasih!`
      );
      const waLink = modalContent.querySelector('.order-btn--wa');
      if (waLink) {
        waLink.href = `https://wa.me/6285868619585?text=${updatedWhatsappText}`;
      }
    }
    
    // Create modal HTML
    modalContent.innerHTML = `
      <div class="modal-scroll-container">
        <button class="modal-close-btn" onclick="closeProductModal()">&times;</button>
        <img src="${productImage}" alt="${productName}" class="product-main-image" id="product-main-image">
        <h2>${productName}</h2>
        <div class="product-detail">${productDesc}</div>
        
        <div class="product-variants">
          <h4>Pilih Varian:</h4>
          <div class="variants-container">
            ${productVariants.map((variant, index) => 
              `<div class="variant-option ${index === 0 ? 'selected' : ''}" data-variant="${variant}">
                <input type="radio" name="variant" id="variant-${index}" value="${variant}" ${index === 0 ? 'checked' : ''}>
                <label for="variant-${index}">${variant}</label>
              </div>`
            ).join('')}
          </div>
        </div>
        
        <div class="order-actions">
          <button class="order-btn order-btn--cart" onclick="addToCart('${productName}', '${productImage}', '${getSelectedVariant()}', '${productId}')">
            <i class="fas fa-shopping-cart"></i> Add to Cart
          </button>
        </div>
        <p class="order-note">Klik untuk menambahkan produk ke keranjang</p>
      </div>
    `;
    
    overlay.style.display = 'flex';
    setTimeout(() => { 
      overlay.style.opacity = 1; 
      
      // Add event listeners for variant selection
      const variantOptions = modalContent.querySelectorAll('.variant-option');
      variantOptions.forEach(option => {
        option.addEventListener('click', () => {
          // Remove selected class from all options
          variantOptions.forEach(opt => opt.classList.remove('selected'));
          // Add selected class to clicked option
          option.classList.add('selected');
          // Check the radio button
          const radio = option.querySelector('input[type="radio"]');
          if (radio) radio.checked = true;
          // Update WhatsApp link with selected variant
          updateWhatsAppLink();
        });
      });
      
      // Add event listeners for delivery options
      const deliveryOptions = modalContent.querySelectorAll('input[name="delivery"]');
      const addressForm = modalContent.querySelector('#address-form');
      
      deliveryOptions.forEach(option => {
        option.addEventListener('change', () => {
          if (option.value === 'delivery') {
            addressForm.style.display = 'block';
          } else {
            addressForm.style.display = 'none';
          }
        });
      });
    }, 10);
  }

  function closeProductModal() {
    if (!overlay) return;
    overlay.style.opacity = 0;
    setTimeout(() => { overlay.style.display = 'none'; }, 200);
  }

  // Bind click on all product "Pesan" buttons
  document.querySelectorAll('#product .card').forEach(card => {
    const btn = card.querySelector('button');
    if (btn) {
      btn.addEventListener('click', () => openOrderModal(card));
    }
  });

  // Bind click on all product cards in product section
  const productCards = document.querySelectorAll('.product-section .product-grid-card');
  
  productCards.forEach((card, index) => {
    card.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      openProductModal(card);
    });
  });

  // Close modal when clicking outside
  if (overlay) {
    overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeOrderModal();
  });
  }

  // Initialize cart sidebar
  cartSidebar = document.getElementById('cart-sidebar');
  cartToggle = document.querySelector('.cart-toggle');
  
  // Load cart from localStorage on page load
  loadCartFromStorage();
  
  // Display storage info on page load
  console.log('=== Cart Storage Info ===');
  console.log('localStorage available:', typeof(Storage) !== "undefined");
  console.log('Current cart items:', cart.length);
  console.log('Storage key:', CART_STORAGE_KEY);
  console.log('Browser storage quota:', navigator.storage ? 'Available' : 'Not available');
  
  // Check storage usage
  if (typeof(Storage) !== "undefined") {
    try {
      const used = JSON.stringify(localStorage).length;
      console.log('localStorage usage:', used, 'bytes');
      console.log('localStorage usage (MB):', (used / 1024 / 1024).toFixed(2), 'MB');
      
      // Check if cart data exists
      const cartData = localStorage.getItem(CART_STORAGE_KEY);
      if (cartData) {
        console.log('Cart data size:', cartData.length, 'bytes');
        console.log('Cart data size (KB):', (cartData.length / 1024).toFixed(2), 'KB');
      }
    } catch (e) {
      console.log('Could not calculate localStorage usage');
    }
  }
  
  // Listen for storage changes (when cart is updated in another tab)
  window.addEventListener('storage', (e) => {
    if (e.key === CART_STORAGE_KEY) {
      console.log('=== Storage Event Detected ===');
      console.log('Storage key:', e.key);
      console.log('Old value:', e.oldValue);
      console.log('New value:', e.newValue);
      loadCartFromStorage();
    }
  });
  
  // Add event listeners for cart sidebar
  if (cartSidebar) {
    // Close cart when clicking outside
    cartSidebar.addEventListener('click', (e) => {
      if (e.target === cartSidebar) {
        closeCartSidebar();
      }
    });
    
    // Add event listeners for delivery options in cart
    const deliveryOptionsCart = cartSidebar.querySelectorAll('input[name="delivery-cart"]');
    const addressFormCart = cartSidebar.querySelector('#address-form-cart');
    
    deliveryOptionsCart.forEach(option => {
      option.addEventListener('change', () => {
        if (option.value === 'delivery') {
          addressFormCart.style.display = 'block';
        } else {
          addressFormCart.style.display = 'none';
        }
      });
    });
  }
});

const categoryButtons = document.querySelectorAll('.category-btn');
  const productItems = document.querySelectorAll('.product-item');

  function filterProducts(category) {
    productItems.forEach(item => {
      const itemCategory = item.getAttribute('data-category');
      
      if (category === 'all' || itemCategory === category) {
        item.classList.remove('hidden');
      } else {
        item.classList.add('hidden');
      }
    });
  }

  function setActiveButton(activeButton) {
    categoryButtons.forEach(btn => {
      btn.classList.remove('active');
    });
    activeButton.classList.add('active');
  }

  categoryButtons.forEach(button => {
    button.addEventListener('click', () => {
      const category = button.getAttribute('data-category');
      filterProducts(category);
      setActiveButton(button);
    });
  });


const productData = [
  {
    id: 0,
    name: 'Hijab Hampers',
    image: 'asset/15_20250228_110459_0014-edited-1.jpg',
    detail: `Material: Voal Paris Premium<br>Finishing: Jahit Tepi/Lasercut<br>Size: 120 x 120 cm<br>Handfeel: Tidak terawang, tegak, sejuk`,
    variants: [
      { name: 'Hijab Hampers Premium', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Hijab Hampers Deluxe', image: 'asset/MukenaHampers.jpg' },
      { name: 'Hijab Hampers Exclusive', image: 'asset/SarungHampers.jpg' },
      { name: 'Hijab Hamp', image: 'asset/PlainHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 1,
    name: 'Mukena Hampers',
    image: 'asset/MukenaHampers.jpg',
    detail: `Material: Premium Gift Box<br>Isi: Hijab Premium + Aksesoris<br>Size: 25 x 25 x 10 cm<br>Perfect untuk hadiah spesial`,
    variants: [
      { name: 'Mukena Hampers Premium', image: 'asset/MukenaHampers.jpg' },
      { name: 'Mukena Hampers Deluxe', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Mukena Hampers Exclusive', image: 'asset/SarungHampers.jpg' },
      { name: 'Mukena Hampers VIP', image: 'asset/PlainHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 2,
    name: 'Sarung Hampers',
    image: 'asset/SarungHampers.jpg',
    detail: `Material: Casual Gift Box<br>Isi: Hijab Casual + Pin<br>Size: 20 x 20 x 8 cm<br>Ideal untuk penggunaan sehari-hari`,
    variants: [
      { name: 'Sarung Hampers Premium', image: 'asset/SarungHampers.jpg' },
      { name: 'Sarung Hampers Deluxe', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Sarung Hampers Exclusive', image: 'asset/MukenaHampers.jpg' },
      { name: 'Sarung Hampers VIP', image: 'asset/PlainHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 3,
    name: 'Plain Hijab',
    image: 'asset/PlainHijab.jpg',
    detail: `Material: Elegant Gift Box<br>Isi: Hijab Formal + Brooch<br>Size: 30 x 30 x 12 cm<br>Perfect untuk acara formal`,
    variants: [
      { name: 'Voal Basic', image: 'asset/PlainHijab.jpg' },
      { name: 'Paris Premium', image: 'asset/PrintedHijab.jpg' },
      { name: 'Polycotton Premium', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Woolpeach', image: 'asset/KidsHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 4,
    name: 'Printed Hijab',
    image: 'asset/PrintedHijab.jpg',
    detail: `Material: Silk Premium<br>Finishing: Jahit Tepi<br>Size: 115 x 115 cm<br>Handfeel: Lembut, mengkilap, jatuh`,
    variants: [
      { name: 'Ultra Voile ', image: 'asset/PrintedHijab.jpg' },
      { name: 'Premium Voile', image: 'asset/PlainHijab.jpg' },
      { name: 'Velvet Voile', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Reguler Voile', image: 'asset/KidsHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 5,
    name: 'Shawl/Pashmina',
    image: 'asset/ShawlPashmina.jpg',
    detail: `Material: Voal Casual<br>Finishing: Jahit Tepi<br>Size: 120 x 120 cm<br>Handfeel: Ringan, adem, mudah dibentuk`,
    variants: [
      { name: 'Premium Arabian Voile', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Cradenza Silk', image: 'asset/PlainHijab.jpg' },
      { name: 'Velvet Silk', image: 'asset/PrintedHijab.jpg' },
      { name: 'Ceruty Import', image: 'asset/KidsHijab.jpg' },
      { name: 'Jersey Import', image: 'asset/InnerAndAccessories.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 6,
    name: 'Kids Hijab',
    image: 'asset/KidsHijab.jpg',
    detail: `Material: Satin Premium<br>Finishing: Jahit Tepi<br>Size: 115 x 115 cm<br>Handfeel: Lembut, mengkilap, jatuh`,
    variants: [
      { name: 'Bergo', image: 'asset/KidsHijab.jpg' },
      { name: 'Instant Hijab', image: 'asset/PlainHijab.jpg' },
      { name: 'Pashmina Kids', image: 'asset/PrintedHijab.jpg' },
      { name: 'Voal Printed Hijab', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Jersey Premium', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'School Hijab', image: 'asset/15_20250228_110459_0014-edited-1.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 7,
    name: 'Prayer Set',
    image: 'asset/PrintedHijab.jpg',
    detail: `Material: Voal Motif<br>Finishing: Jahit Tepi<br>Size: 120 x 120 cm<br>Handfeel: Ringan, adem, mudah dibentuk`,
    variants: [
      { name: 'Plain & Patterned Mukena ', image: 'asset/PrintedHijab.jpg' },
      { name: 'Maxmara Silk', image: 'asset/PlainHijab.jpg' },
      { name: 'Crinkle Airflow Premium', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Arnamy Silk', image: 'asset/KidsHijab.jpg' },
      { name: 'Travel Size', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'Sarung & Sajadah', image: 'asset/15_20250228_110459_0014-edited-1.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 8,
    name: 'Inner & Accessories',
    image: 'asset/InnerAndAccessories.jpg',
    detail: `Material: Cotton Classic<br>Finishing: Jahit Tepi<br>Size: 110 x 110 cm<br>Handfeel: Nyaman, natural, timeless`,
    variants: [
      { name: 'Rayon Premium', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'Jersey, Knit', image: 'asset/PlainHijab.jpg' },
      { name: 'Metal Brooch', image: 'asset/PrintedHijab.jpg' },
      { name: 'Character Brooch', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Scrunchie', image: 'asset/KidsHijab.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 9,
    name: 'Nazeefa Square (Voal Paris Premium)',
    image: 'asset/VoalParis',
    detail: `Material: Sport Fabric<br>Finishing: Jahit Tepi<br>Size: 125 x 125 cm<br>Handfeel: Ringan, breathable, anti-slip`,
    variants: [
      { name: 'Black', image: 'asset/VoalParis' },
      { name: 'Navy', image: 'asset/PlainHijab.jpg' },
      { name: 'Elcyan', image: 'asset/PrintedHijab.jpg' },
      { name: 'Shellver', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Alwhrite', image: 'asset/KidsHijab.jpg' },
      { name: 'Icewash', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'Applemint', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Spinaarmy', image: 'asset/MukenaHampers.jpg' },
      { name: 'Pastawhite', image: 'asset/SarungHampers.jpg' },
      { name: 'Wazaitun', image: 'asset/VoalParis' },
      { name: 'Soft Cookie', image: 'asset/PlainHijab.jpg' },
      { name: 'Silkhaki', image: 'asset/PrintedHijab.jpg' },
      { name: 'Carolina', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Butternut', image: 'asset/KidsHijab.jpg' },
      { name: 'Oaknut', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'Wallern', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Le Bronze', image: 'asset/MukenaHampers.jpg' },
      { name: 'Downtan', image: 'asset/SarungHampers.jpg' },
      { name: 'Goldfish', image: 'asset/VoalParis' },
      { name: 'Ladynude', image: 'asset/PlainHijab.jpg' },
      { name: 'Wiselac', image: 'asset/PrintedHijab.jpg' },
      { name: 'Deeplum', image: 'asset/ShawlPashmina.jpg' },
      { name: 'Crocus', image: 'asset/KidsHijab.jpg' },
      { name: 'Oddusty', image: 'asset/InnerAndAccessories.jpg' },
      { name: 'Maroon', image: 'asset/15_20250228_110459_0014-edited-1.jpg' }

    ],
    orderLink: '#',
  },
  {
    id: 10,
    name: 'Nazwa Pashmina Rayon',
    image: 'asset/VoalParis',
    detail: `Material: Premium Metal<br>Finishing: Gold Plated<br>Size: 3 x 2 cm<br>Perfect untuk aksen hijab`,
    variants: [
      { name: 'Nazla Inner Rayon Premiun', image: 'asset/VoalParis' },
      { name: 'Nazla Inner Rayon Deluxe', image: 'asset/PlainHijab.jpg' },
      { name: 'Nazla Inner Rayon Exclusive', image: 'asset/PrintedHijab.jpg' },
      { name: 'Nazla Inner Rayon VIP', image: 'asset/ShawlPashmina.jpg' }
    ],
    orderLink: '#',
  },
  {
    id: 11,
    name: '',
    image: 'asset/VoalParis',
    detail: `Material: Sterling Silver<br>Finishing: Polished<br>Size: 2.5 x 1.5 cm<br>Elegant dan timeless`,
    variants: [
      { name: 'Silver', image: 'asset/VoalParis' },
      { name: 'White Gold', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Platinum', image: 'asset/9_image_9_watermark_thu_27022025_113730.webp' },
      { name: 'Pearl', image: 'asset/0_image_0_watermark_thu_27022025_114430-1.webp' }
    ],
    orderLink: '#',
  },
  {
    id: 12,
    name: 'Scarf Ring Crystal',
    image: 'asset/0_image_0_watermark_thu_27022025_114430-1.webp',
    detail: `Material: Crystal + Metal<br>Finishing: Crystal Embedded<br>Size: 2 x 2 cm<br>Sparkling dan eye-catching`,
    variants: [
      { name: 'Clear Crystal', image: 'asset/0_image_0_watermark_thu_27022025_114430-1.webp' },
      { name: 'Pink Crystal', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Blue Crystal', image: 'asset/9_image_9_watermark_thu_27022025_113730.webp' },
      { name: 'Purple Crystal', image: 'asset/VoalParis' }
    ],
    orderLink: '#',
  },
  {
    id: 13,
    name: 'Hair Clip Pearl',
    image: 'asset/15_20250228_110459_0014-edited-1.jpg',
    detail: `Material: Pearl + Metal<br>Finishing: Pearl Coated<br>Size: 4 x 1.5 cm<br>Elegant dan feminine`,
    variants: [
      { name: 'White Pearl', image: 'asset/15_20250228_110459_0014-edited-1.jpg' },
      { name: 'Pink Pearl', image: 'asset/9_image_9_watermark_thu_27022025_113730.webp' },
      { name: 'Black Pearl', image: 'asset/0_image_0_watermark_thu_27022025_114430-1.webp' },
      { name: 'Gold Pearl', image: 'asset/VoalParis' }
    ],
    orderLink: '#',
  }
];

// Ambil semua tombol "Lihat Produk" di section produk
const productButtons = document.querySelectorAll('.product-section .btn.btn-primary');
const mobileButtons = document.querySelectorAll('.product-section .mobile-view-btn');
const rekomendasiButtons = document.querySelectorAll('.rekomendasi .btn-view-product');
const modalOverlay = document.getElementById('product-modal-overlay');
const modalContent = document.getElementById('product-modal-content');

productButtons.forEach((btn) => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    const productId = parseInt(this.closest('.product-item').dataset.productId);
    showProductModal(productId);
  });
});

// Add event listeners for mobile buttons
mobileButtons.forEach((btn) => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    const productId = parseInt(this.closest('.product-item').dataset.productId);
    showProductModal(productId);
  });
});

// Add event listeners for rekomendasi buttons
rekomendasiButtons.forEach((btn) => {
  btn.addEventListener('click', function(e) {
    e.preventDefault();
    const productName = this.closest('.card-overlay').querySelector('.product-title').textContent;
    showRekomendasiModal(productName);
  });
});

function showProductModal(productId) {
  const data = productData.find(p => p.id === productId);
  if (!data) return;
  
  // Filter variants to exclude those with the same image as main product image
  const filteredVariants = data.variants.filter(variant => variant.image !== data.image);
  
  // Generate HTML konten popup dengan scroll
  modalContent.innerHTML = `
    <div class="modal-scroll-container">
      <button class="modal-close-btn" onclick="closeProductModal()">&times;</button>
      <img src="${data.image}" alt="${data.name}" class="product-main-image" id="product-main-image">
      <h2>${data.name}</h2>
      <div class="product-detail">${data.detail}</div>
      <div class="variant-label"><b>Varian :</b></div>
      <div class="variant-list">
        ${filteredVariants.map((v, index) => `<span class='variant-item ${index === 0 ? 'active' : ''}' data-image="${v.image}" data-variant="${v.name}">${v.name}</span>`).join('')}
      </div>
      <button class="order-btn" onclick="sendWhatsAppMessage('${data.name}', '${filteredVariants[0]?.name || ''}')">Pesan Sekarang</button>
    </div>
  `;
  
  modalOverlay.style.display = 'flex';
  setTimeout(() => { modalOverlay.style.opacity = 1; }, 10);
  
  // Add event listeners for variant items
  const variantItems = modalContent.querySelectorAll('.variant-item');
  const mainImage = modalContent.querySelector('#product-main-image');
  
  variantItems.forEach(item => {
    item.addEventListener('click', function() {
      // Remove active class from all variants
      variantItems.forEach(v => v.classList.remove('active'));
      // Add active class to clicked variant
      this.classList.add('active');
      // Change main image
      mainImage.src = this.dataset.image;
      mainImage.alt = `${data.name} - ${this.dataset.variant}`;
      
      // Update the WhatsApp button with the selected variant
      const orderBtn = modalContent.querySelector('.order-btn');
      orderBtn.onclick = () => sendWhatsAppMessage(data.name, this.dataset.variant);
    });
  });
}

function closeProductModal() {
  modalOverlay.style.opacity = 0;
  setTimeout(() => { modalOverlay.style.display = 'none'; }, 200);
}

// Tutup popup jika klik di luar modal
modalOverlay.addEventListener('mousedown', function(e) {
  if (e.target === modalOverlay) {
    modalOverlay.style.opacity = 0;
    setTimeout(() => { modalOverlay.style.display = 'none'; }, 200);
  }
});

document.addEventListener('keydown', function(e) {
  if (e.key === 'Escape' && modalOverlay.style.display === 'flex') {
    closeProductModal();
  }
}); 
