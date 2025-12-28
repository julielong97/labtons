<!-- src/components/CartItem.vue -->
<script setup>
import { useCartStore } from '../stores/cart';

// This component receives the 'item' object as a "prop" from its parent.
defineProps({
  item: {
    type: Object,
    required: true
  }
});

const cartStore = useCartStore();
</script>

<template>
  <div class="cart-item-wrapper">
    <div class="item-info">
      <strong>{{ item.name }}</strong><br />

      <!-- All your display logic now lives in this ONE place -->
      <span v-if="item.type === 'bound_document'" class="item-details">
        Fichier: {{ item.pdfFile }}<br />
        {{ item.size }}, {{ item.side }}, {{ item.bindType }}<br />
        Copies: {{ item.copies }}
      </span>

      <span v-else-if="item.type === 'business_card'" class="item-details">
        Fichier: {{ item.fileName }}<br />
        Impression: {{ item.printSide }}, Quantité: {{ item.quantity }}
      </span>
      
      <span v-else-if="item.type === 'document'" class="item-details">
        {{ item.pdfFiles.length }} fichier(s), {{ item.totalPages }} pages<br />
        {{ item.size }}, {{ item.side }}, {{ item.colorMode }}<br />
        Copies: {{ item.copies }}
      </span>

      <!-- When you add a 'poster', you will ONLY add the v-else-if block here -->

    </div>
    <div class="item-actions">
      <strong>{{ item.totalPrice }} €</strong>
      <!-- This button now uses the new, more reliable remove function -->
      <button @click="cartStore.removeFromCartById(item.id)" class="remove-btn">Remove</button>
    </div>
  </div>
</template>

<style scoped>
/* Scoped styles for this specific component */
.cart-item-wrapper {
  display: flex;
  justify-content: space-between;
  border-bottom: 1px solid #ccc;
  padding-bottom: 8px;
  margin-bottom: 8px;
  font-size: 0.9em;
  line-height: 1.4;
}
.item-info {
  flex-grow: 1;
}
.item-actions {
  text-align: right;
  min-width: 80px;
  margin-left: 10px;
}
.item-details {
  color: #555;
  font-size: 0.95em;
}
.remove-btn {
  margin-top: 4px;
  background: #dc3545;
  color: white;
  font-size: 12px;
  border: none;
  border-radius: 4px;
  padding: 4px 6px;
  cursor: pointer;
}
</style>