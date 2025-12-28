<script setup>
import { ref, computed, watch, nextTick } from "vue";
import { useCartStore } from '../stores/cart';
import { PageFlip } from 'page-flip'; // Don't forget: npm install page-flip

// --- SETUP ---
const cartStore = useCartStore();

// --- STATE ---
const PROCESSING_FEE = 2.0;
const totalPages = ref(0);
const pageNote = ref("Aucun fichier chargé.");
const uploadedFileName = ref("");

// Options
const paperSize = ref("A4");
const coverWeight = ref("160"); 
const innerWeight = ref("80");
const colorMode = ref("BW");
const quantity = ref(1);

// UI State
const cartMessageText = ref("");
const cartMessageColor = ref("green");
const isCartMessageVisible = ref(false);

// --- PREVIEW STATE (NEW) ---
const isPreviewOpen = ref(false);
const isGenerating = ref(false);
const bookPages = ref([]);
const bookContainer = ref(null);
const isLandscapeMode = ref(false);
let flipbookInstance = null;

// --- FILE HANDLING ---
const handlePdfUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) { 
    totalPages.value = 0; 
    pageNote.value = "Aucun fichier chargé."; 
    return; 
  }
  
  uploadedFileName.value = file.name;

  if (typeof pdfjsLib === 'undefined') {
    console.error("PDF.js is not loaded");
    pageNote.value = "Erreur: Librairie PDF manquante.";
    return;
  }

  try {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
    totalPages.value = pdf.numPages;
    pageNote.value = `PDF chargé : ${totalPages.value} page(s).`;
  } catch (e) {
    console.error(e);
    pageNote.value = "Erreur de lecture du PDF.";
  }
};

// --- 3D PREVIEW LOGIC (NEW) ---
const openBookPreview = async () => {
  const fileInput = document.getElementById("zineFile");
  if (!fileInput || !fileInput.files[0]) {
    showMessage("Veuillez d'abord charger un PDF.", "red");
    return;
  }

  isPreviewOpen.value = true;
  isGenerating.value = true;
  bookPages.value = [];

  try {
    const file = fileInput.files[0];
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

    // 1. Detect Orientation
    const firstPage = await pdf.getPage(1);
    const viewport = firstPage.getViewport({ scale: 1 });
    isLandscapeMode.value = viewport.width > viewport.height;

    // Dimensions: Portrait (350x500) vs Landscape (550x400)
    const pWidth = isLandscapeMode.value ? 550 : 350;
    const pHeight = isLandscapeMode.value ? 400 : 500;

    // 2. Render Pages
    const images = [];
    const pageLimit = Math.min(pdf.numPages, 30); // Higher limit for Zines

    for (let i = 1; i <= pageLimit; i++) {
      const page = await pdf.getPage(i);
      // Scale to fit height exactly
      const unscaledViewport = page.getViewport({ scale: 1 });
      const scaleFactor = pHeight / unscaledViewport.height;
      const scaledViewport = page.getViewport({ scale: scaleFactor });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = scaledViewport.height;
      canvas.width = scaledViewport.width;

      await page.render({ canvasContext: context, viewport: scaledViewport }).promise;
      images.push(canvas.toDataURL('image/jpeg'));
    }
    bookPages.value = images;

    // 3. Init Flipbook
    await nextTick();
    if (flipbookInstance) flipbookInstance.destroy();

    if (bookContainer.value) {
        flipbookInstance = new PageFlip(bookContainer.value, {
            width: pWidth,
            height: pHeight,
            size: "fixed",
            minWidth: 200, maxWidth: 1000,
            minHeight: 200, maxHeight: 1000,
            showCover: true,
            maxShadowOpacity: 0.5,
            usePortrait: false
        });
        flipbookInstance.loadFromHTML(document.querySelectorAll(".book-page"));
    }
  } catch (e) {
    console.error(e);
    alert("Erreur lors de la génération.");
  } finally {
    isGenerating.value = false;
  }
};

const closePreview = () => {
    isPreviewOpen.value = false;
    if (flipbookInstance) {
        flipbookInstance.destroy();
        flipbookInstance = null;
    }
};

// --- LOGIC & COMPUTED ---

// 1. Multiple of 4 Warning
const pagesToAdd = computed(() => {
    if (totalPages.value === 0) return 0;
    const remainder = totalPages.value % 4;
    return remainder === 0 ? 0 : 4 - remainder;
});

// 2. Finishing Logic (Staples & Folding)
const finishingDetails = computed(() => {
    let details = [];
    
    // Staples (Piqûre à cheval)
    if (totalPages.value > 4) {
        details.push("Piqûre à cheval (2 agrafes)");
    } else {
        details.push("Simplement plié (Livret 4 pages)");
    }

    // Folding Logic (Only if paper is < 200g)
    const isCoverThick = parseInt(coverWeight.value) >= 200;
    const isInnerThick = parseInt(innerWeight.value) >= 200;

    if (isCoverThick || isInnerThick) {
        details.push("Livré à plat (Rainé mais non plié car papier trop épais)");
    } else {
        details.push("Façonné et Plié");
    }

    return details.join(" + ");
});

// 3. Validation (Max 60 pages)
const isPageCountValid = computed(() => {
    if (totalPages.value === 0) return true;
    return totalPages.value <= 60;
});

// 4. Pricing
const totalPrice = computed(() => {
    if (totalPages.value === 0) return "0.00";
    
    let costPerPage = colorMode.value === 'Color' ? 0.20 : 0.05;
    let coverCost = 0.5; // Base cover cost
    
    if (parseInt(coverWeight.value) > 80) coverCost += 0.3;
    if (parseInt(innerWeight.value) > 80) costPerPage += 0.02;
    if (paperSize.value === "A3") { costPerPage *= 2; coverCost *= 2; }

    const costPerUnit = (totalPages.value * costPerPage) + coverCost;
    const total = (costPerUnit * quantity.value) + PROCESSING_FEE;

    return total.toFixed(2);
});

// --- ACTIONS ---
function showMessage(text, color) {
  cartMessageText.value = text;
  cartMessageColor.value = color;
  isCartMessageVisible.value = true;
  setTimeout(() => { isCartMessageVisible.value = false; }, 3000);
}

const addToCart = () => {
  const fileInput = document.getElementById("zineFile");
  if (!fileInput.files[0]) { showMessage("Veuillez charger un PDF.", "red"); return; }
  
  if (!isPageCountValid.value) {
      showMessage("Trop de pages pour une reliure agrafée (Max 60).", "red");
      return;
  }

  const order = {
    type: 'zine',
    id: Date.now(),
    name: "Faire-part / Zine",
    fileName: uploadedFileName.value,
    totalPages: totalPages.value,
    size: paperSize.value,
    details: `${paperSize.value}, ${colorMode.value === 'Color' ? 'Couleur' : 'N&B'}`,
    paperInfo: `Couv: ${coverWeight.value}g / Int: ${innerWeight.value}g`,
    finishing: finishingDetails.value,
    quantity: quantity.value, 
    totalPrice: totalPrice.value,
  };

  cartStore.addToCart(order);
  cartStore.openSidebar();
  
  showMessage("Ajouté au panier !", "green");
  
  fileInput.value = null;
  totalPages.value = 0;
  uploadedFileName.value = "";
};
</script>

<template>
  <div class="calculator-container">
    <div class="form-wrapper">
        <h2>Impression Faire-part / Zine</h2>
        <p class="subtitle">Livret agrafé et plié (Type magazine)</p>

        <!-- 1. File Upload -->
        <label for="zineFile">Votre Fichier (PDF uniquement)</label>
        <input id="zineFile" type="file" accept="application/pdf" @change="handlePdfUpload"/>
        <div class="note" :class="{ success: totalPages > 0 }">{{ pageNote }}</div>

        <!-- WARNINGS: Page Count -->
        <div v-if="totalPages > 0">
            <div v-if="pagesToAdd > 0" class="warning-box">
                ⚠️ Votre document fait {{ totalPages }} pages.<br/>
                L'impression livret nécessite un multiple de 4.<br/>
                <strong>Il y aura {{ pagesToAdd }} page(s) blanche(s) à la fin.</strong>
            </div>
            <div v-if="!isPageCountValid" class="error-box">
                ⛔ Erreur : Le maximum est de 60 pages pour ce type de reliure (Vous avez {{ totalPages }} pages).
            </div>
        </div>

        <!-- 2. Format Options -->
        <label for="paperSize">Format Fermé</label>
        <select id="paperSize" v-model="paperSize">
            <option value="A4">A4 (Ouvert A3)</option>
            <option value="A3">A3 (Ouvert A2)</option>
        </select>
        <div class="margin-info">
            Pas d’impression bord à bord : veuillez noter qu’il y aura une marge blanche de 0.4cm sur chaque bord.
        </div>

        <label for="colorMode">Mode impression</label>
        <select id="colorMode" v-model="colorMode">
            <option value="BW">Noir & Blanc</option>
            <option value="Color">Couleur</option>
        </select>

        <!-- 3. Paper Options -->
        <div class="paper-section">
            <label for="coverWeight">Papier Couverture</label>
            <select id="coverWeight" v-model="coverWeight">
                <option value="80">80g Standard</option>
                <option value="160">160g Épais</option>
                <option value="200">200g Cartonné (Non plié)</option>
                <option value="300">300g Rigide (Non plié)</option>
            </select>

            <label for="innerWeight">Papier Intérieur</label>
            <select id="innerWeight" v-model="innerWeight">
                <option value="80">80g Standard</option>
                <option value="160">160g Épais</option>
                <option value="200">200g Cartonné</option>
                <option value="300">300g Rigide</option>
            </select>
        </div>

        <!-- Finishing Summary -->
        <div class="finishing-info">
            <strong>Façonnage inclus :</strong><br/>
            {{ finishingDetails }}
        </div>

        <!-- === PREVIEW BUTTON: Placed BEFORE Quantity === -->
        <button v-if="totalPages > 0" @click="openBookPreview" class="preview-btn">
             📖 Prévisualiser le Zine
        </button>

        <!-- 4. Quantity -->
        <label for="copies">Quantité</label>
        <input id="copies" type="number" min="1" v-model.number="quantity" />

        <!-- Result & Action -->
        <div class="price-display">
            Total: <span>{{ totalPrice }} €</span>
        </div>

        <button @click="addToCart" class="add-to-cart-btn" :disabled="!isPageCountValid">
            Ajouter au Panier
        </button>
        
        <div v-if="isCartMessageVisible" :style="{ color: cartMessageColor }" class="cartMessage">
            {{ cartMessageText }}
        </div>
    </div>

    <!-- === 3D FLIPBOOK MODAL === -->
    <div v-if="isPreviewOpen" class="modal-overlay" @click.self="closePreview">
        <div class="modal-content">
            <button class="close-modal-btn" @click="closePreview">✕ Fermer</button>
            
            <h3>Aperçu du Zine</h3>
            
            <p class="warning-banner">
                ℹ️ Note : L'aperçu affiche les pages en ordre de lecture (1, 2, 3...). 
                L'impression sera automatiquement imposée (mise en page livret) par nos soins.
            </p>

            <div v-if="isGenerating" class="loading-container">
                <div class="spinner"></div>
                <p>Génération du livret 3D...</p>
            </div>

            <div v-show="!isGenerating" class="book-stage">
                <div id="flipbook" ref="bookContainer">
                    <div class="book-page" v-for="(img, index) in bookPages" :key="index">
                        <img :src="img" />
                        <div class="page-num">{{ index + 1 }}</div>
                    </div>
                </div>
            </div>

            <p class="hint">Cliquez sur les coins ou utilisez les flèches pour tourner les pages.</p>
        </div>
    </div>
  </div>
</template>

<style scoped>
.calculator-container {
    max-width: 600px;
    margin: 40px auto;
    padding: 30px;
    background-color: #f9f9f9;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.08);
}

.form-wrapper h2 { text-align: center; color: #333; margin-bottom: 5px; }
.subtitle { text-align: center; color: #666; margin-bottom: 25px; font-size: 0.95em; }

label { display: block; font-weight: 600; margin-top: 15px; margin-bottom: 5px; color: #444; }

input[type="file"], select, input[type="number"] {
    width: 100%; padding: 10px; box-sizing: border-box; border-radius: 6px; border: 1px solid #ccc;
}

.note { font-size: 13px; color: #555; margin-top: 6px; }
.note.success { color: #28a745; font-weight: bold; }

/* WARNING BOXES */
.warning-box {
    margin-top: 15px; padding: 10px; background-color: #fff3cd; 
    border-left: 5px solid #ffc107; color: #856404; font-size: 0.9em;
}
.error-box {
    margin-top: 15px; padding: 10px; background-color: #f8d7da; 
    border-left: 5px solid #dc3545; color: #721c24; font-weight: bold; font-size: 0.9em;
}

.margin-info {
    margin-top: 6px; padding: 8px 12px; background-color: #fcfcfc;
    border: 1px solid #e0e0e0; border-radius: 4px; font-size: 0.85em;
    color: #666; font-style: italic;
}

.finishing-info {
    margin-top: 20px; padding: 12px; background-color: #e8f4f8;
    border-radius: 6px; color: #31708f; font-size: 0.95em; text-align: center;
}

/* PREVIEW BUTTON */
.preview-btn {
    width: 100%;
    margin-top: 20px;
    margin-bottom: 5px; /* Spacing before Quantity label */
    padding: 12px;
    background-color: #333;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    font-size: 1em;
    transition: background 0.2s;
}
.preview-btn:hover { background-color: #555; }

.price-display {
    background-color: #fff; padding: 20px; border-radius: 8px; border: 1px solid #ddd;
    margin-top: 25px; text-align: center; font-size: 22px; font-weight: bold; color: #333;
}
.price-display span { color: #a55d45; }

.add-to-cart-btn {
    background: #a55d45; color: #fff; width: 100%; border: none; font-weight: 700;
    cursor: pointer; padding: 15px; margin-top: 20px; border-radius: 6px; font-size: 1.1em;
    transition: background 0.2s;
}
.add-to-cart-btn:hover { background: #8e4f3a; }
.add-to-cart-btn:disabled { background: #ccc; cursor: not-allowed; }

.cartMessage { margin-top: 15px; font-weight: bold; text-align: center; }

/* === MODAL STYLES === */
.modal-overlay {
    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
    background: rgba(0,0,0,0.85); z-index: 2000;
    display: flex; justify-content: center; align-items: center;
}
.modal-content {
    background: #fff; width: 95%; max-width: 1000px; height: 90vh;
    padding: 20px; border-radius: 12px; position: relative;
    display: flex; flex-direction: column; align-items: center;
}
.close-modal-btn {
    position: absolute; top: 15px; right: 20px;
    background: #f0f0f0; border: none; padding: 8px 12px; border-radius: 4px; 
    cursor: pointer; font-weight: bold; color: #333;
}
.close-modal-btn:hover { background: #ddd; }

.warning-banner {
    background: #fff3cd; color: #856404; padding: 10px; border-radius: 6px;
    border: 1px solid #ffeeba; margin-top: 10px; font-size: 0.9em; text-align: center; max-width: 80%;
}

.loading-container { margin: auto; text-align: center; color: #666; }
.spinner {
    border: 4px solid #f3f3f3; border-top: 4px solid #a55d45; border-radius: 50%;
    width: 40px; height: 40px; animation: spin 1s linear infinite; margin: 0 auto 10px;
}
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }

.book-stage {
    flex: 1; width: 100%; display: flex; justify-content: center; align-items: center;
    background-color: #eee; border-radius: 8px; margin-top: 15px; padding: 20px;
    box-shadow: inset 0 0 20px rgba(0,0,0,0.1); overflow: hidden;
}
.book-page {
    background-color: white; overflow: hidden;
    display: flex; justify-content: center; align-items: center;
}
.book-page img { width: 100%; height: 100%; object-fit: contain; }
.page-num { position: absolute; bottom: 5px; width: 100%; text-align: center; font-size: 10px; color: #999; }
.hint { margin-top: 10px; font-size: 0.85em; color: #777; font-style: italic; }
</style>