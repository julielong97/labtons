<script setup>
import { useCartStore } from '../stores/cart';
import { computed } from 'vue';

const cartStore = useCartStore();

// Calculate the final total price
const grandTotal = computed(() => {
  return cartStore.cart.reduce((total, item) => total + parseFloat(item.totalPrice), 0);
});
</script>

<template>
  <div class="cart-page-container">
    <h1>Votre Panier</h1>

    <!-- EMPTY STATE -->
    <div v-if="cartStore.cart.length === 0" class="cart-empty">
      <p>Votre panier est vide. Retournez à la boutique pour ajouter des produits.</p>
    </div>

    <!-- CART ITEMS LIST -->
    <div v-else>
      <div class="cart-items-list">
        <div v-for="(item, index) in cartStore.cart" :key="index" class="cart-item-row">
          
          <!-- 1. PRODUCT INFO & DETAILS -->
          <div class="item-details">
            <h3 class="product-name">{{ item.name }}</h3>

            <!-- === STICKERS === -->
            <div v-if="item.type === 'sticker'" class="details-block">
              <p><strong>Fichier :</strong> <span class="truncate">{{ item.fileName }}</span></p>
              <p><strong>Découpe :</strong> {{ item.cutType }} ({{ item.dimensions }})</p>
              <p><strong>Quantité :</strong> {{ item.quantity }} {{ item.quantityUnit }}</p>
            </div>

            <!-- === PHOTOS === -->
            <div v-else-if="item.type === 'photo'" class="details-block">
              <div v-if="item.fileNames && item.fileNames.length > 0" class="file-group">
                <strong>Fichiers :</strong>
                <ul class="compact-file-list">
                  <li v-for="(file, idx) in item.fileNames.slice(0, 2)" :key="idx" class="truncate">
                    - {{ file }}
                  </li>
                  <li v-if="item.fileNames.length > 2" class="more-files">
                    ... (+{{ item.fileNames.length - 2 }} autres)
                  </li>
                </ul>
              </div>
              
              <p><strong>Format :</strong> {{ item.size }} ({{ item.paper }})</p>
              <p><strong>Option :</strong> {{ item.margins }}</p>
              <p><strong>Quantité :</strong> {{ item.quantity }} tirages</p>
            </div>

            <!-- === POSTERS === -->
            <div v-else-if="item.type === 'poster' || item.type === 'regular_poster'" class="details-block">
              <p><strong>Fichier :</strong> <span class="truncate">{{ item.fileName }}</span></p>
              <p><strong>Format :</strong> {{ item.size }}</p>
              <p><strong>Quantité :</strong> {{ item.quantity }} ex.</p>
            </div>

            <!-- === DOCUMENTS (Bound & Admin) === -->
            <div v-else-if="item.type === 'document' || item.type === 'bound_document'" class="details-block">
              
              <!-- Handle Multiple Files Compactly -->
              <div v-if="item.pdfFiles && item.pdfFiles.length > 0" class="file-group">
                 <strong>Fichiers :</strong>
                 <ul class="compact-file-list">
                   <li v-for="(file, idx) in item.pdfFiles.slice(0, 2)" :key="idx" class="truncate">
                     - {{ file }}
                   </li>
                   <li v-if="item.pdfFiles.length > 2" class="more-files">
                     ... (+{{ item.pdfFiles.length - 2 }} autres)
                   </li>
                 </ul>
              </div>
              <!-- Handle Single File -->
              <div v-else-if="item.fileName">
                 <p><strong>Fichier :</strong> <span class="truncate">{{ item.fileName }}</span></p>
              </div>

              <!-- CHANGED: Replaced the '+' with '·' using .replace() -->
              <p><strong>Détails :</strong> {{ item.size }} &middot; {{ item.colorMode }} &middot; {{ item.side ? item.side.replace('+', '·') : '' }}</p>
              
              <p><strong>Quantité :</strong> {{ item.copies }} exemplaires</p>
            </div>

            <!-- === BUSINESS CARDS === -->
            <div v-else-if="item.type === 'business_card'" class="details-block">
              <p><strong>Fichier :</strong> <span class="truncate">{{ item.fileName }}</span></p>
              <p><strong>Impression :</strong> {{ item.printSide }}</p>
              <p><strong>Quantité :</strong> {{ item.quantity }} ex.</p>
            </div>

            <!-- === FALLBACK === -->
            <div v-else class="details-block">
               <p>{{ item.quantity }} &times; {{ item.name }}</p>
            </div>
          </div>

          <!-- 2. PRICE & ACTIONS -->
          <div class="item-actions">
            <div class="price-tag">{{ item.totalPrice }} €</div>
            <button @click="cartStore.removeFromCart(index)" class="remove-btn">
              Supprimer
            </button>
          </div>
        </div>
      </div>

      <!-- SUMMARY FOOTER -->
      <div class="cart-summary">
        <h2>Total : {{ grandTotal.toFixed(2) }} €</h2>
        <button class="payment-btn">Procéder au Paiement</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.cart-page-container {
  max-width: 900px;
  margin: 40px auto;
  padding: 20px;
  background-color: #fff;
  min-height: 60vh;
}

h1 {
  text-align: center;
  margin-bottom: 30px;
  color: #333;
}

.cart-empty {
  text-align: center;
  padding: 40px;
  background: #f9f9f9;
  border-radius: 8px;
  color: #666;
}

.cart-item-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start; 
  padding: 25px 10px;
  border-bottom: 1px solid #eee;
}

/* Left Side: Details */
.item-details {
  flex: 1;
  padding-right: 20px;
  min-width: 0;
}

.product-name {
  margin: 0 0 10px 0;
  color: #2c3e50;
  font-size: 1.2em;
}

.details-block p {
  margin: 4px 0;
  color: #555;
  font-size: 0.95em;
  line-height: 1.4;
  display: flex;
}

.details-block strong {
  color: #333;
  margin-right: 5px;
  white-space: nowrap;
}

/* --- TRUNCATION STYLES --- */
.truncate {
  display: inline-block;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 400px; 
  vertical-align: bottom;
}

/* --- COMPACT FILE LIST --- */
.file-group {
  margin-bottom: 5px;
}

.compact-file-list {
  margin: 0;
  padding-left: 0;
  list-style: none;
}

.compact-file-list li {
  color: #666;
  font-size: 0.95em;
  font-style: italic;
  line-height: 1.4;
}

.more-files {
  font-weight: bold;
  color: #888;
}

/* Right Side: Actions */
.item-actions {
  text-align: right;
  min-width: 120px;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
}

.price-tag {
  font-size: 1.3em;
  font-weight: bold;
  color: #28a745;
  margin-bottom: 10px;
}

.remove-btn {
  background: #fff;
  border: 1px solid #ffcccc;
  color: #dc3545;
  padding: 6px 12px;
  border-radius: 4px;
  cursor: pointer;
  font-size: 0.85em;
  transition: all 0.2s;
}

.remove-btn:hover {
  background: #dc3545;
  color: white;
  border-color: #dc3545;
}

/* Summary Section */
.cart-summary {
  margin-top: 40px;
  text-align: right;
  background: #f9f9f9;
  padding: 30px;
  border-radius: 8px;
}

.cart-summary h2 {
  margin-bottom: 20px;
  color: #333;
}

.payment-btn {
  background-color: #28a745;
  color: white;
  border: none;
  padding: 15px 30px;
  font-size: 1.1em;
  font-weight: bold;
  border-radius: 6px;
  cursor: pointer;
  transition: background 0.2s;
}

.payment-btn:hover {
  background-color: #218838;
}
</style>