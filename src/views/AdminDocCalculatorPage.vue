<script setup>
// --- CORRECT, COMBINED IMPORTS ---
import { ref, computed } from "vue";
import { useCartStore } from '../stores/cart';

// --- SETUP ---
const cartStore = useCartStore();

// --- STATE ---
const PROCESSING_FEE = 2.0;
const totalPages = ref(0);
const uploadedFiles = ref([]);
const isLoadingPages = ref(false);

// Form inputs
const colorMode = ref("BW");
const paperSize = ref("A4");
const printType = ref("one");
const copies = ref(1);

// UI State
const cartMessageText = ref("");
const cartMessageColor = ref("green");
const isCartMessageVisible = ref(false);

// --- LOGIC ---
const handlePdfUpload = async (event) => {
  const files = event.target.files;
  if (!files || files.length === 0) { 
    totalPages.value = 0; 
    uploadedFiles.value = []; 
    return; 
  }
  
  isLoadingPages.value = true;
  let totalPageCount = 0;
  const fileNames = [];
  
  // Ensure global pdfjsLib is available
  if (typeof pdfjsLib === 'undefined') {
      console.error("PDF.js library is not loaded");
      showMessage("Erreur: Librairie PDF manquante", "red");
      isLoadingPages.value = false;
      return;
  }

  for (const file of files) {
    if (file.type === "application/pdf") {
      fileNames.push(file.name);
      try {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        totalPageCount += pdf.numPages;
      } catch (error) {
        showMessage(`Erreur fichier: ${file.name}`, "red");
        isLoadingPages.value = false;
        return;
      }
    }
  }
  totalPages.value = totalPageCount;
  uploadedFiles.value = fileNames;
  isLoadingPages.value = false;
};

function getPrintPricePerPage(size, pages, isColor) {
  const tiers = { A4: { BW: [[200, 0.09],[500, 0.08],[1000, 0.07],[1500, 0.06],[2000, 0.05]], Color: [[200, 0.4],[500, 0.35],[1000, 0.3],[1500, 0.25],[2000, 0.2]]}, A3: { BW: [[200, 0.5],[500, 0.4],[1000, 0.3],[1500, 0.2],[2000, 0.3]], Color: [[200, 1],[500, 0.9],[1000, 0.8],[1500, 0.7],[2000, 0.6]]}};
  const t = tiers[size][isColor ? "Color" : "BW"];
  for (let [limit, price] of t) if (pages <= limit) return price;
  return t[t.length - 1][1];
}

const resultText = computed(() => {
  if (!totalPages.value) { return "Total: –"; }
  let perPage = getPrintPricePerPage(paperSize.value, totalPages.value, colorMode.value === "Color");
  if (printType.value === "double") perPage *= 2;
  const printCost = perPage * totalPages.value;
  const grandTotal = printCost * copies.value + PROCESSING_FEE;
  return `Total: ${grandTotal.toFixed(2)} €`;
});

function showMessage(text, color) {
  cartMessageText.value = text;
  cartMessageColor.value = color;
  isCartMessageVisible.value = true;
  setTimeout(() => { isCartMessageVisible.value = false; }, 3000);
}

const addToCart = () => {
  const fileInput = document.getElementById("pdfFile");
  if (fileInput.files.length === 0) {
    showMessage("Veuillez charger au moins un PDF.", "red");
    return;
  }
  const grandTotal = parseFloat(resultText.value.replace(/[^0-9.]/g, ""));
  if (isNaN(grandTotal)) {
    showMessage("Erreur de calcul. Vérifiez les options.", "red");
    return;
  }

  const order = {
    type: "document", 
    id: Date.now(),
    name: "Documents Administratifs",
    totalPrice: grandTotal.toFixed(2),
    pdfFiles: uploadedFiles.value,
    totalPages: totalPages.value,
    size: paperSize.value,
    side: printType.value === "one" ? "Recto" : "Recto-Verso",
    colorMode: colorMode.value,
    copies: copies.value,
  };

  cartStore.addToCart(order);
  cartStore.openSidebar();

  showMessage("Ajouté au panier !", "green");
  
  // Reset
  fileInput.value = null;
  totalPages.value = 0;
  uploadedFiles.value = [];
};
</script>

<template>
  <div class="admin-doc-container">
    <div class="form-wrapper">
      <h2>Impression Documents libre</h2>
      <p class="subtitle">Impression A4/A3, Noir & Blanc ou Couleur.</p>
    
      <!-- 1. File Upload -->
      <label for="pdfFile">Vos Fichiers (PDF uniquement)</label>
      <input 
          type="file" 
          id="pdfFile" 
          accept="application/pdf" 
          multiple 
          @change="handlePdfUpload"
      />
      
      <!-- Loading / Success Notes -->
      <div v-if="isLoadingPages" class="note">Calcul des pages en cours...</div>
      <div v-else-if="totalPages > 0" class="note success">
          {{ uploadedFiles.length }} fichier(s) | Total : {{ totalPages }} pages
      </div>
      <div v-else class="note">Aucun fichier sélectionné.</div>

      <!-- 2. Options (Vertical List) -->
      
      <label>Mode Couleur</label>
      <select v-model="colorMode">
          <option value="BW">Noir & Blanc</option>
          <option value="Color">Couleur</option>
      </select>

      <!-- Paper Info -->
      <div class="paper-info">
        Papier Blanc 80g Navigator
      </div>

      <label>Format Papier</label>
      <select v-model="paperSize">
          <option value="A4">A4</option>
          <option value="A3">A3</option>
      </select>

      <label>Impression</label>
      <select v-model="printType">
          <option value="one">Recto (Une face)</option>
          <option value="double">Recto-Verso (Deux faces)</option>
      </select>

      <!-- NEW ADDITION: Margin Info -->
      <div class="margin-info">
        Pas d’impression bord à bord : veuillez notez qu’il y aura une marge de 0.4cm sur chaque côté
      </div>

      <label>Nombre de copies</label>
      <input type="number" v-model="copies" min="1" />

      <!-- 3. Price Display -->
      <div class="price-display">
         {{ resultText }}
      </div>

      <!-- 4. Add to Cart -->
      <button @click="addToCart" class="add-to-cart-btn">
        Ajouter au Panier
      </button>

      <!-- Feedback Message -->
      <div v-if="isCartMessageVisible" :style="{ color: cartMessageColor }" class="cartMessage">
          {{ cartMessageText }}
      </div>

    </div>
  </div>
</template>

<style scoped>
/* Matching "Business Card" Style Exactly */
.admin-doc-container {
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

/* STYLE FOR PAPER INFO */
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

/* NEW STYLE FOR MARGIN INFO */
.margin-info {
    margin-top: 6px;
    padding: 8px 12px;
    background-color: #fcfcfc;
    border: 1px solid #e0e0e0;
    border-radius: 4px;
    font-size: 0.85em;
    color: #666;
    font-style: italic;
    line-height: 1.4;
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

/* Rust colored button */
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