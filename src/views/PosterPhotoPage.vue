<script setup>
import { ref, computed } from "vue";
import { useCartStore } from '../stores/cart'; // <-- 1. Import the store

// --- SETUP ---
const cartStore = useCartStore(); // <-- 2. Initialize Store

// --- Reactive State ---
const size = ref("40x50"); // Default size
const quantity = ref(1);
const uploadedFile = ref(null);
const uploadedFileName = ref("");

// --- User Feedback State ---
const cartMessageText = ref("");
const isCartMessageVisible = ref(false);
const cartMessageColor = ref("green");

// --- File Handling ---
const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file) {
    uploadedFile.value = file;
    uploadedFileName.value = file.name;
  } else {
    uploadedFile.value = null;
    uploadedFileName.value = "";
  }
};

// --- Pricing Logic ---
const sizePrices = {
  "40x50": 18.0,
  "50x70": 23.0,
  "60x80": 28.0,
};

const totalPrice = computed(() => {
  const basePrice = sizePrices[size.value] || 0;
  const total = basePrice * quantity.value;
  return total.toFixed(2);
});

// --- User Feedback Helper ---
function showMessage(text, color) {
  cartMessageText.value = text;
  cartMessageColor.value = color;
  isCartMessageVisible.value = true;
  setTimeout(() => {
    isCartMessageVisible.value = false;
  }, 3000);
}

// --- UPDATED Cart Functionality ---
const addToCart = () => {
  // 1. Validation
  if (!uploadedFile.value) {
    showMessage("Please upload a file first.", "red");
    return;
  }
  if (quantity.value < 1) {
    showMessage("Quantity must be at least 1.", "red");
    return;
  }

  // 2. Create the order object for the central store
  const order = {
    // ---- Required properties for the cart ----
    type: "poster", // Unique identifier
    id: Date.now(),
    name: "Photo Poster 235g",
    totalPrice: totalPrice.value,

    // ---- Product-specific properties ----
    fileName: uploadedFileName.value,
    size: size.value,
    quantity: quantity.value,
  };

  // 3. Use the store's actions
  cartStore.addToCart(order);
  cartStore.openSidebar(); // Open the global sidebar

  // 4. Give feedback and reset form
  showMessage("Poster order added to your cart!", "green");
  
  // Reset form
  uploadedFile.value = null;
  uploadedFileName.value = "";
  document.getElementById("fileUpload").value = null;
};
</script>

<template>
  <div class="poster-order-container">
    <div class="form-wrapper">
      <h2>Commande de Poster - Papier Photo 235g Satiné</h2>
      <p class="subtitle">
        Impression haute qualité pour vos photos et affiches.
      </p>

      <!-- 1. File Upload -->
      <label for="fileUpload">Votre Fichier (PDF, PNG, JPEG)</label>
      <input
        id="fileUpload"
        type="file"
        accept=".pdf,.png,.jpeg,.jpg"
        @change="handleFileUpload"
      />
      <div v-if="uploadedFileName" class="note success">
        Fichier chargé : {{ uploadedFileName }}
      </div>
      <div v-else class="note">Aucun fichier sélectionné.</div>

      <!-- 2. Options -->
      <label for="size">Format</label>
      <select id="size" v-model="size">
        <option value="40x50">40x50 cm / A2</option>
        <option value="50x70">50x70 cm / B2</option>
        <option value="60x80">60x80 cm / A1</option>
      </select>

      <label for="quantity">Quantité</label>
      <input
        id="quantity"
        type="number"
        v-model.number="quantity"
        min="1"
        step="1"
      />

      <!-- 3. Price Display -->
      <div class="price-display">
        Total: <span>{{ totalPrice }} €</span>
      </div>

      <!-- 4. Add to Cart -->
      <button @click="addToCart" class="add-to-cart-btn">
        Ajouter au Panier
      </button>
      <div
        v-if="isCartMessageVisible"
        :style="{ color: cartMessageColor }"
        class="cartMessage"
      >
        {{ cartMessageText }}
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Reusing styles for a consistent look */
.poster-order-container {
  max-width: 600px;
  margin: 40px auto;
  padding: 30px;
  background-color: #f9f9f9;
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}
.form-wrapper h2 {
  text-align: center;
  color: #333;
}
.subtitle {
  text-align: center;
  margin-top: -10px;
  margin-bottom: 25px;
  color: #666;
}
label {
  display: block;
  font-weight: 600;
  margin-top: 20px;
  margin-bottom: 5px;
  color: #444;
}
input[type="file"],
select,
input[type="number"] {
  width: 100%;
  padding: 10px;
  box-sizing: border-box;
  border-radius: 6px;
  border: 1px solid #ccc;
}
.note {
  font-size: 13px;
  color: #555;
  margin-top: 6px;
}
.note.success {
  color: #28a745;
  font-weight: bold;
}

.price-display {
  background-color: #fff;
  padding: 20px;
  border-radius: 8px;
  border: 1px solid #ddd;
  margin-top: 25px;
  text-align: center;
  font-size: 22px;
  font-weight: bold;
  color: #333;
}
.price-display span {
  color: #a55d45;
}
.add-to-cart-btn {
  background: #a55d45;
  color: #fff;
  width: 100%;
  border: none;
  font-weight: 700;
  cursor: pointer;
  padding: 15px;
  margin-top: 20px;
  border-radius: 6px;
  font-size: 1.2em;
  transition: background-color 0.2s;
}
.add-to-cart-btn:hover {
  background-color: #8e4f3a;
}
.cartMessage {
  margin-top: 15px;
  font-weight: bold;
  text-align: center;
}
</style>