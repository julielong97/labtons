<script setup>
import { ref, computed } from "vue";
import { useCartStore } from '../stores/cart'; // <-- 1. Import the store

// --- SETUP ---
const cartStore = useCartStore(); // <-- 2. Initialize Store

// --- Reactive State ---
const uploadedFiles = ref([]);
const selectedSize = ref("10x15");
const margins = ref("without"); // 'without' or 'with'

// --- User Feedback State ---
const cartMessageText = ref("");
const isCartMessageVisible = ref(false);
const cartMessageColor = ref("green");

// --- File Handling ---
const handleFileUpload = (event) => {
  // Convert FileList to an array and store it
  uploadedFiles.value = Array.from(event.target.files);
};

// --- Computed Properties for Dynamic Logic ---

// Automatically determine paper type based on selected size
const paperType = computed(() => {
  const largeSizes = ["24x30", "30x40"];
  return largeSizes.includes(selectedSize.value) ? "Mat" : "Brillant";
});

// Pricing logic
const totalPrice = computed(() => {
  if (uploadedFiles.value.length === 0) return "0.00";

  const pricePerSize = {
    "10x15": 0.5,
    "13x18": 0.8,
    "15x21": 1.2,
    "18x24": 2.5,
    "20x30": 4.0,
    "24x30": 6.5,
    "30x40": 9.0,
  };

  const basePrice = pricePerSize[selectedSize.value] || 0;
  const total = basePrice * uploadedFiles.value.length;
  return total.toFixed(2);
});

const fileCount = computed(() => uploadedFiles.value.length);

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
  if (fileCount.value === 0) {
    showMessage("Please upload at least one photo.", "red");
    return;
  }

  // 2. Create the order object for the central store
  const order = {
    // ---- Required properties for the cart ----
    type: "photo", // Unique identifier
    id: Date.now(),
    name: "Tirage Photo Numérique",
    totalPrice: totalPrice.value,

    // ---- Product-specific properties ----
    fileNames: uploadedFiles.value.map((file) => file.name),
    quantity: fileCount.value,
    size: `${selectedSize.value} cm`,
    paper: paperType.value,
    margins: margins.value === "with" ? "Avec marges (0,4 cm)" : "Sans marges",
  };

  // 3. Use the store's actions
  cartStore.addToCart(order);
  cartStore.openSidebar(); // Open the global sidebar

  // 4. Give feedback and reset form
  showMessage(`${fileCount.value} photos added to your cart!`, "green");
  
  // Reset form
  uploadedFiles.value = [];
  document.getElementById("photoUpload").value = null;
};
</script>

<template>
  <div class="digital-photo-container">
    <div class="form-wrapper">
      <h2>Tirage Photo Numérique</h2>
      <p class="subtitle">
        Importez vos photos et choisissez vos options d'impression.
      </p>

      <!-- 1. File Upload -->
      <label for="photoUpload">Vos Fichiers (JPEG, PNG, HEIC, TIFF)</label>
      <input
        id="photoUpload"
        type="file"
        accept=".jpeg,.jpg,.png,.heic,.heif,.tiff"
        @change="handleFileUpload"
        multiple
      />
      <div v-if="fileCount > 0" class="file-list">
        <strong>{{ fileCount }} fichier(s) sélectionné(s)</strong>
      </div>
      <div v-else class="note">Aucun fichier sélectionné.</div>

      <!-- 2. Options -->
      <label for="size">Format d'impression</label>
      <select id="size" v-model="selectedSize">
        <option value="10x15">10x15 cm</option>
        <option value="13x18">13x18 cm</option>
        <option value="15x21">15x21 cm</option>
        <option value="18x24">18x24 cm</option>
        <option value="20x30">20x30 cm</option>
        <option value="24x30">24x30 cm</option>
        <option value="30x40">30x40 cm</option>
      </select>

      <div class="paper-info">
        Type de papier : <strong>{{ paperType }}</strong>
      </div>

      <label for="margins">Marges</label>
      <select id="margins" v-model="margins">
        <option value="without">Sans marges blanches</option>
        <option value="with">Avec marges blanches (0,4 cm)</option>
      </select>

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
/* Reusing styles for consistency */
.digital-photo-container {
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
.file-list {
  font-size: 14px;
  color: #28a745;
  margin-top: 6px;
  font-weight: bold;
}

.paper-info {
  background-color: #e9ecef;
  padding: 10px;
  border-radius: 6px;
  margin-top: 10px;
  text-align: center;
  font-size: 14px;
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