<script setup>
// --- CORRECT, COMBINED IMPORTS ---
import { ref, computed } from "vue"; 
import { useCartStore } from '../stores/cart';

// --- SETUP ---
const cartStore = useCartStore();

// --- Reactive State for This Component ---
const quantity = ref(100);
const printSide = ref("recto");
const pdfFile = ref(null);
const uploadedFileName = ref("");

// --- User Feedback State (still local to this page) ---
const cartMessageText = ref("");
const isCartMessageVisible = ref(false);
const cartMessageColor = ref("green");

// --- File Handling ---
const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file && file.type === "application/pdf") {
    pdfFile.value = file;
    uploadedFileName.value = file.name;
  } else {
    pdfFile.value = null;
    uploadedFileName.value = "";
    showMessage("Please upload a valid PDF file.", "red");
  }
};

// --- Dynamic Pricing Logic ---
const totalPrice = computed(() => {
  let pricePerCard;
  const isDoubleSided = printSide.value === "recto-verso";
  if (quantity.value >= 500) {
    pricePerCard = isDoubleSided ? 0.15 : 0.1;
  } else if (quantity.value >= 250) {
    pricePerCard = isDoubleSided ? 0.22 : 0.15;
  } else {
    pricePerCard = isDoubleSided ? 0.3 : 0.2;
  }
  return (quantity.value * pricePerCard).toFixed(2);
});

// --- User Feedback Function ---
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
  if (!pdfFile.value) {
    showMessage("Please upload your PDF file first.", "red");
    return;
  }
  if (quantity.value < 100) {
    showMessage("Minimum order is 100 business cards.", "red");
    return;
  }

  // 2. Create the order object for the central store
  const order = {
    // ---- Required properties for the cart ----
    type: "business_card", // The unique identifier for this product
    id: Date.now(),
    name: "Cartes de Visite",
    totalPrice: totalPrice.value,

    // ---- Product-specific properties ----
    fileName: uploadedFileName.value,
    quantity: quantity.value,
    printSide: printSide.value === "recto" ? "Recto" : "Recto-Verso",
  };

  // 3. Use the store's actions
  cartStore.addToCart(order);
  cartStore.openSidebar(); // Open the global sidebar

  // 4. Give feedback and reset the form
  showMessage("Business cards added to your cart!", "green");
  pdfFile.value = null;
  uploadedFileName.value = "";
  document.getElementById("pdfFile").value = null;
};
</script>

<template>
  <div class="card-order-container">
    <div class="form-wrapper">
      <h2>Commande de Cartes de Visite</h2>
      <p class="subtitle">Standard format 8,5 x 5,5 cm.</p>

      <!-- 1. File Upload -->
      <label for="pdfFile">Votre Fichier (PDF uniquement)</label>
      <input
        id="pdfFile"
        type="file"
        accept=".pdf"
        @change="handleFileUpload"
      />
      <div v-if="uploadedFileName" class="note success">
        Fichier chargé : {{ uploadedFileName }}
      </div>
      <div v-else class="note">Aucun fichier sélectionné.</div>

      <!-- NEW ADDITION: Paper Info -->
      <div class="paper-info">
        Papier Blanc 300g PRO-Design non couché
      </div>

      <!-- 2. Options -->
      <label for="printSide">Impression</label>
      <select id="printSide" v-model="printSide">
        <option value="recto">Recto (une face)</option>
        <option value="recto-verso">Recto-Verso (deux faces)</option>
      </select>

      <label for="quantity">Quantité </label>
      <input
        id="quantity"
        type="number"
        v-model.number="quantity"
        min="100"
        step="100"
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
.card-order-container {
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

/* NEW STYLE FOR PAPER INFO */
.paper-info {
    margin-top: 20px;
    padding: 8px 12px;
    background-color: #fff;
    border-left: 4px solid #a55d45;
    border-radius: 4px;
    font-size: 0.95em;
    color: #555;
    font-weight: 500;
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