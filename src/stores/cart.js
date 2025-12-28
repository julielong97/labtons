// src/stores/cart.js

import { ref, watch } from 'vue'
import { defineStore } from 'pinia'

export const useCartStore = defineStore('cart', () => {
  // --- STATE ---
  const cart = ref(JSON.parse(localStorage.getItem('cart')) || [])
  
  // This state property controls the sidebar for the whole website
  const isSidebarOpen = ref(false) 

  // --- ACTIONS ---
  function addToCart(order) {
    cart.value.push(order)
  }

  function removeFromCart(index) {
    cart.value.splice(index, 1)
  }

  function removeFromCartById(itemId) {
    const index = cart.value.findIndex(item => item.id === itemId);
    if (index !== -1) {
      cart.value.splice(index, 1);
    }
  }

  // --- ACTIONS FOR THE SIDEBAR ---
  function openSidebar() {
    isSidebarOpen.value = true
  }

  function closeSidebar() {
    isSidebarOpen.value = false
  }

  // This watcher saves the cart to localStorage automatically
  watch(cart, (cartVal) => {
    localStorage.setItem('cart', JSON.stringify(cartVal))
  }, { deep: true })

  // Expose everything to the components
  return {
    cart,
    isSidebarOpen,
    addToCart,
    removeFromCart,
    openSidebar,
    closeSidebar,

    removeFromCartById
  }
})