<!-- src/components/CartSidebar.vue -->
<script setup>
import { useCartStore } from '../stores/cart';
const cartStore = useCartStore();
</script>

<template>
  <!-- The sidebar visibility is controlled by cartStore.isSidebarOpen -->
  <div
    class="cartPanel"
    :style="{ right: cartStore.isSidebarOpen ? '0' : '-350px' }"
  >
    <h3>Shopping Cart</h3>
    
    <!-- EMPTY STATE -->
    <div v-if="cartStore.cart.length === 0" class="cartItems">
      Votre panier est vide.
    </div>
    
    <!-- CART ITEMS LIST -->
    <div v-else class="cartItems">
      <div v-for="(item, index) in cartStore.cart" :key="item.id" class="cart-item">
        
        <!-- PRODUCT NAME -->
        <strong>{{ item.name }}</strong>

        <!-- ====================================================== -->
        <!-- ============ PRODUCT DETAILS LOGIC =================== -->
        <!-- ====================================================== -->

        <!-- 1. STICKERS -->
        <div v-if="item.type === 'sticker'" class="item-details">
          <span class="file-label truncate">Fichier: {{ item.fileName }}</span>
          {{ item.cutType }} ({{ item.dimensions }})<br />
          Qté: {{ item.quantity }} {{ item.quantityUnit }}
        </div>

        <!-- 2. PHOTOS (Handles multiple files) -->
        <div v-else-if="item.type === 'photo'" class="item-details">
          <div class="file-list" v-if="item.fileNames && item.fileNames.length > 0">
            <span class="file-label">Fichiers:</span>
            <ul>
              <!-- Show only the first 2 files -->
              <li v-for="(file, fIndex) in item.fileNames.slice(0, 2)" :key="fIndex" class="truncate">
                {{ file }}
              </li>
              <!-- Show "..." if there are more -->
              <li v-if="item.fileNames.length > 2" class="more-indicator">
                ... (+{{ item.fileNames.length - 2 }})
              </li>
            </ul>
          </div>
          Format: {{ item.size }} ({{ item.paper }})<br />
          {{ item.margins }}
        </div>

        <!-- 3. POSTERS (Standard & Photo) -->
        <div v-else-if="item.type === 'poster' || item.type === 'regular_poster'" class="item-details">
          <span class="file-label truncate">Fichier: {{ item.fileName }}</span>
          Format: {{ item.size }}<br />
          Qté: {{ item.quantity }}
        </div>

        <!-- 4. DOCUMENTS (Admin / Bound - Handles multiple files) -->
        <div v-else-if="item.type === 'document' || item.type === 'bound_document'" class="item-details">
          <div class="file-list" v-if="item.pdfFiles && item.pdfFiles.length > 0">
             <span class="file-label">Fichiers:</span>
             <ul>
               <li v-for="(file, fIndex) in item.pdfFiles.slice(0, 2)" :key="fIndex" class="truncate">
                 {{ file }}
               </li>
               <li v-if="item.pdfFiles.length > 2" class="more-indicator">
                 ... (+{{ item.pdfFiles.length - 2 }})
               </li>
             </ul>
          </div>
          <!-- Fallback if single file name is stored differently -->
          <div v-else-if="item.fileName">
             <span class="file-label truncate">Fichier: {{ item.fileName }}</span>
          </div>
          
          {{ item.size }} - {{ item.colorMode }} - {{ item.side }}<br />
          {{ item.totalPages }} pages x {{ item.copies }} copies
        </div>

        <!-- 5. BUSINESS CARDS -->
        <div v-else-if="item.type === 'business_card'" class="item-details">
          <span class="file-label truncate">Fichier: {{ item.fileName }}</span>
          Impression: {{ item.printSide }}<br />
          Quantité: {{ item.quantity }}
        </div>

        <!-- Default Fallback -->
        <div v-else class="item-details">
           {{ item.quantity }} x {{ item.name }}
        </div>

        <!-- ====================================================== -->
        
        <!-- PRICE & REMOVE -->
        <div class="price-row">
          Total: <strong>{{ item.totalPrice }} €</strong>
        </div>
        
        <button @click="cartStore.removeFromCart(index)" class="removeBtn">Remove</button>
      </div>
    </div>

    <!-- ACTIONS -->
    <router-link to="/cart" class="checkoutBtn">Voir le Panier</router-link>
    <button @click="cartStore.closeSidebar" class="closeCartBtn">Fermer</button>
  </div>
</template>

<style scoped>
/* Main Panel Style */
.cartPanel { 
  position: fixed; 
  top: 0; 
  right: -350px; 
  width: 350px; 
  height: 100%; 
  background: #fff; 
  box-shadow: -2px 0 8px rgba(0,0,0,0.2); 
  padding: 20px; 
  box-sizing: border-box; 
  overflow-y: auto; 
  transition: right 0.3s; 
  z-index: 1000; 
}

/* Item Container */
.cartItems .cart-item { 
  border-bottom: 1px solid #ccc; 
  padding-bottom: 10px; 
  margin-bottom: 10px; 
  font-size: 0.9em; 
  line-height: 1.4; 
}

.item-details { 
  color: #666; 
  font-size: 0.95em; 
  margin: 6px 0; 
}

/* --- TRUNCATION LOGIC --- */
/* Cuts text with '...' if too long */
.truncate {
  display: block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 280px; /* Ensures it fits in the sidebar */
}

.file-label { 
  color: #333; 
  font-weight: 600; 
}

/* List Styles for multiple files */
.file-list ul { 
  margin: 0; 
  padding-left: 15px; 
  list-style-type: disc; 
}

.file-list li { 
  font-style: italic; 
  color: #555; 
}

.more-indicator {
  font-weight: bold;
  color: #888;
  list-style-type: none; /* Removes bullet for the "..." */
  margin-left: -15px; /* Aligns with text */
  margin-top: 2px;
}

/* --- BUTTONS & FOOTER --- */
.price-row { 
  margin-top: 5px; 
  font-size: 1em; 
  color: #333; 
}

.removeBtn { 
  margin-top: 8px; 
  background: #dc3545; 
  color: white; 
  font-size: 11px; 
  border: none; 
  border-radius: 4px; 
  padding: 5px 8px; 
  cursor: pointer; 
}

.checkoutBtn { 
  display: block; 
  box-sizing: border-box; 
  width: 100%; 
  text-decoration: none; 
  text-align: center; 
  font-weight: 700; 
  cursor: pointer; 
  margin-top: 15px; 
  padding: 10px; 
  border-radius: 6px; 
  background: #28a745; 
  color: white; 
  border: none; 
}

.closeCartBtn { 
  margin-top: 10px; 
  width: 100%; 
  background: #6c757d; 
  border: none; 
  color: white; 
  font-weight: 700; 
  padding: 10px; 
  border-radius: 6px; 
  cursor: pointer; 
}
</style>