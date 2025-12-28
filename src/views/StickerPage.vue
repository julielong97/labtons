<script setup>
import { ref, computed, watch } from "vue";
import { useCartStore } from '../stores/cart'; // <-- 1. Import the store

// --- Constants ---
const PRINTABLE_WIDTH_CM = 18;
const PRINTABLE_HEIGHT_CM = 26;
const GAP_CM = 0.3; // 3mm gap

// --- Setup Store ---
const cartStore = useCartStore(); // <-- 2. Initialize Store

// --- Reactive State ---
const stickerWidth = ref(5);
const stickerHeight = ref(5);
const cutType = ref("kiss-cut"); // 'kiss-cut' or 'die-cut'
const quantity = ref(4); // Represents SHEETS for kiss-cut, PIECES for die-cut
const pdfFile = ref(null); // Variable name kept as pdfFile for consistency, but holds PNG
const uploadedFileName = ref("");

// --- User Feedback State ---
const cartMessageText = ref("");
const isCartMessageVisible = ref(false);
const cartMessageColor = ref("green");

// --- Core Logic: Calculate Stickers Per Sheet ---
const stickersPerSheet = computed(() => {
  const w = parseFloat(stickerWidth.value);
  const h = parseFloat(stickerHeight.value);

  if (isNaN(w) || isNaN(h) || w < 2 || h < 2) {
    return 0;
  }

  const effectiveW = w + GAP_CM;
  const effectiveH = h + GAP_CM;

  const normalFit =
    Math.floor(PRINTABLE_WIDTH_CM / effectiveW) *
    Math.floor(PRINTABLE_HEIGHT_CM / effectiveH);
  const rotatedFit =
    Math.floor(PRINTABLE_WIDTH_CM / effectiveH) *
    Math.floor(PRINTABLE_HEIGHT_CM / effectiveW);

  return Math.max(normalFit, rotatedFit);
});

// --- Dynamic Pricing Logic ---
const totalPrice = computed(() => {
  if (cutType.value === "kiss-cut") {
    // First page is 10 euros, subsequent pages are 5 euros.
    if (quantity.value < 1) return "0.00";
    const total = 10.0 + (quantity.value - 1) * 5.0;
    return total.toFixed(2);
  } else if (cutType.value === "die-cut") {
    // 1 euro per piece
    const total = quantity.value * 1.0;
    return total.toFixed(2);
  }
  return "0.00";
});

// --- Watcher to adjust quantity based on cut type ---
watch(cutType, (newCutType) => {
  if (newCutType === "kiss-cut" && quantity.value < 4) {
    quantity.value = 4; // Adjust to min sheets
  } else if (newCutType === "die-cut" && quantity.value < 50) {
    quantity.value = 50; // Adjust to min pieces
  }
});

// --- File Handling ---
const handleFileUpload = (event) => {
  const file = event.target.files[0];
  if (file && file.type === "image/png") {
    pdfFile.value = file;
    uploadedFileName.value = file.name;
  } else {
    pdfFile.value = null;
    uploadedFileName.value = "";
    showMessage("Please upload a valid PNG file.", "red");
  }
};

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
  if (!pdfFile.value) {
    showMessage("Please upload your PNG file first.", "red");
    return;
  }
  if (stickerWidth.value < 2 || stickerHeight.value < 2) {
    showMessage("Width and height must be at least 2 cm.", "red");
    return;
  }
  if (stickersPerSheet.value === 0) {
    showMessage("Stickers are too large for the sheet size.", "red");
    return;
  }
  if (cutType.value === "kiss-cut" && quantity.value < 4) {
    showMessage("Minimum order for Kiss-Cut is 4 sheets.", "red");
    return;
  }
  if (cutType.value === "die-cut" && quantity.value < 50) {
    showMessage("Minimum order for Die-Cut is 50 pieces.", "red");
    return;
  }

  // 2. Create the order object for the central store
  const order = {
    // ---- Required properties for the cart ----
    type: "sticker", // Unique identifier
    id: Date.now(),
    name: "Stickers Personnalisés",
    totalPrice: totalPrice.value,

    // ---- Product-specific properties ----
    fileName: uploadedFileName.value,
    cutType: cutType.value === "kiss-cut" ? "Kiss-Cut" : "Die-Cut",
    dimensions: `${stickerWidth.value}x${stickerHeight.value} cm`,
    quantity: quantity.value,
    quantityUnit: cutType.value === "kiss-cut" ? "planches" : "pièces",
    stickersPerSheet: stickersPerSheet.value,
  };

  // 3. Use the store's actions
  cartStore.addToCart(order);
  cartStore.openSidebar(); // Open the global sidebar

  // 4. Give feedback and reset form
  showMessage("Stickers added to your cart!", "green");
  pdfFile.value = null;
  uploadedFileName.value = "";
  document.getElementById("pngFile").value = null;
};
</script>

<template>
  <div class="sticker-order-container">
    <div class="form-wrapper">
      <h2>Commande de Stickers Personnalisés</h2>
      <p class="subtitle">
        Impression sur planche A4, zone imprimable de 18x26 cm.
      </p>

      <!-- 1. File Upload -->
      <label for="pngFile">Votre Fichier (PNG uniquement)</label>
      <input
        id="pngFile"
        type="file"
        accept="image/png"
        @change="handleFileUpload"
      />
      <div v-if="uploadedFileName" class="note success">
        Fichier chargé : {{ uploadedFileName }}
      </div>
      <div v-else class="note">Aucun fichier sélectionné.</div>

      <!-- 2. Dimensions -->
      <div class="dimension-inputs">
        <div>
          <label for="stickerWidth">Largeur (cm)</label>
          <input
            id="stickerWidth"
            type="number"
            v-model.number="stickerWidth"
            :min="2"
            :max="18"
            step="0.1"
          />
        </div>
        <div>
          <label for="stickerHeight">Hauteur (cm)</label>
          <input
            id="stickerHeight"
            type="number"
            v-model.number="stickerHeight"
            :min="2"
            :max="26"
            step="0.1"
          />
        </div>
      </div>
      <div v-if="stickersPerSheet > 0" class="note info">
        Vous pouvez imprimer environ
        <strong>{{ stickersPerSheet }}</strong> stickers par planche.
      </div>
      <div v-else class="note error">
        Dimensions invalides ou trop grandes. Min 2x2 cm.
      </div>

      <!-- 3. Options -->
      <label for="cutType">Type de découpe</label>
      <select id="cutType" v-model="cutType">
        <option value="kiss-cut">Kiss-Cut (Découpe sur la planche)</option>
        <option value="die-cut">Die-Cut (Découpe individuelle)</option>
      </select>

      <label v-if="cutType === 'kiss-cut'" for="quantity"
        >Quantité (planches)</label
      >
      <label v-else for="quantity">Quantité (stickers)</label>
      <input
        id="quantity"
        type="number"
        v-model.number="quantity"
        :min="cutType === 'kiss-cut' ? 4 : 50"
        :step="cutType === 'kiss-cut' ? 1 : 10"
      />

      <!-- 4. Price Display -->
      <div class="price-display">
        Total: <span>{{ totalPrice }} €</span>
      </div>

      <!-- 5. Add to Cart -->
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
.sticker-order-container {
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
.dimension-inputs {
  display: flex;
  gap: 20px;
}
.dimension-inputs > div {
  flex: 1;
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
.note.info {
  color: #007bff;
}
.note.error {
  color: #dc3545;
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