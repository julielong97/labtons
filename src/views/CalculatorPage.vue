<script setup>
// --- IMPORTS ---
import { ref, computed, watch, nextTick } from "vue";
import { useCartStore } from '../stores/cart';
// You must have installed this: npm install page-flip
import { PageFlip } from 'page-flip'; 
import longSideImage from '../assets/sensReliureLongSide.jpg';
import shortSideImage from '../assets/sensReliureShortSide.jpg';

// --- SETUP ---
const cartStore = useCartStore();

// --- STATE ---
const PROCESSING_FEE = 2.0;
const totalPages = ref(0);
const pageNote = ref("Aucun fichier chargé.");
const colorMode = ref("BW");
const paperSize = ref("A4");
const printType = ref("one");
const bindSide = ref("");
const bindType = ref("");
const copies = ref(1);

// UI State
const cartMessageText = ref("");
const cartMessageColor = ref("green");
const isCartMessageVisible = ref(false);
const bindingOptions = ref([]);

// --- PREVIEW STATE (NEW) ---
const isPreviewOpen = ref(false);
const isGenerating = ref(false);
const bookPages = ref([]);
const bookContainer = ref(null);
const isLandscapeMode = ref(false);
let flipbookInstance = null;

// --- LOGIC ---
const handlePdfUpload = async (event) => {
  const file = event.target.files[0];
  if (!file) { 
    totalPages.value = 0; 
    pageNote.value = "Aucun fichier chargé."; 
    return; 
  }
  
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
  const fileInput = document.getElementById("pdfFile");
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
    const pageLimit = Math.min(pdf.numPages, 20); // Limit to 20 pages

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

// --- PRICING LOGIC ---
function getPrintPricePerPage(size, pages, isColor) {
  const tiers = { A4: { BW: [[200, 0.09],[500, 0.08],[1000, 0.07],[1500, 0.06],[2000, 0.05]], Color: [[200, 0.4],[500, 0.35],[1000, 0.3],[1500, 0.25],[2000, 0.2]]}, A3: { BW: [[200, 0.5],[500, 0.4],[1000, 0.3],[1500, 0.2],[2000, 0.3]], Color: [[200, 1],[500, 0.9],[1000, 0.8],[1500, 0.7],[2000, 0.6]]}};
  const t = tiers[size][isColor ? "Color" : "BW"];
  for (let [limit, price] of t) if (pages <= limit) return price;
  return t[t.length - 1][1];
}

function getBindingPrice(size, side, pages, type) {
  const sheets = side === "double" ? Math.ceil(pages / 2) : pages;
  let price = 0;
  if (size === "A4") {
    if (sheets <= 20) price = 2.5; else if (sheets <= 40) price = 3.5; else if (sheets <= 70) price = 4.5; else price = 5.5;
  } else {
    if (sheets <= 20) price = 4.5; else if (sheets <= 40) price = 5.5; else if (sheets <= 70) price = 6.5; else price = 7.5;
  }
  if (type && (type.includes("metal") || type.includes("thermobind"))) price += 1;
  return price;
}

const updateBindingOptions = () => {
  let options = [];
  if (!bindSide.value) { bindingOptions.value = []; bindType.value = ""; return; }
  
  // Translated Options
  if (paperSize.value === "A4") {
    options = bindSide.value === "short"
      ? [{ value: "plastic", text: "Spirale Plastique" }, { value: "metal", text: "Spirale Métal" }]
      : [{ value: "plastic", text: "Spirale Plastique" }, { value: "metal", text: "Spirale Métal" }, { value: "thermobind", text: "Thermocollée (Dos carré)" }];
  } else {
    options = [{ value: "plastic", text: "Spirale Plastique (petit côté)" }, { value: "metal", text: "Spirale Métal (petit côté)" }];
  }
  bindingOptions.value = options;
  if (!options.some(o => o.value === bindType.value)) { bindType.value = options[0]?.value || ""; }
};

watch([paperSize, bindSide], updateBindingOptions);
watch(bindSide, (newValue) => {
  if (newValue === "") { bindType.value = ""; bindingOptions.value = []; } else { updateBindingOptions(); }
}, { immediate: true });

const resultText = computed(() => {
  if (!totalPages.value || !bindSide.value) { return "Total: –"; }
  if (paperSize.value === "A4" && bindSide.value === "short" && bindType.value === "thermobind") { return "⚠️ Thermocollage impossible sur petit côté A4"; }
  let perPage = getPrintPricePerPage(paperSize.value, totalPages.value, colorMode.value === "Color");
  if (printType.value === "double") perPage *= 2;
  const printCost = perPage * totalPages.value;
  const bindCost = getBindingPrice(paperSize.value, printType.value, totalPages.value, bindType.value);
  const totalPerCopy = printCost + bindCost;
  const grandTotal = totalPerCopy * copies.value + PROCESSING_FEE;
  return `Total: ${grandTotal.toFixed(2)} €`;
});

const bindingImage = computed(() => bindSide.value === "long" ? longSideImage : shortSideImage);
const bindingImageCaption = computed(() => bindSide.value === "long" ? "Exemple : Reliure Grand Côté (Portrait)" : "Exemple : Reliure Petit Côté (Paysage)");

function showMessage(text, color) {
  cartMessageText.value = text;
  cartMessageColor.value = color;
  isCartMessageVisible.value = true;
  setTimeout(() => { isCartMessageVisible.value = false; }, 3000);
}

// --- Add to Cart ---
const addToCart = () => {
  const fileInput = document.getElementById("pdfFile");
  if (!fileInput.files[0]) { showMessage("Veuillez charger un PDF.", "red"); return; }
  if (!bindSide.value) { showMessage("Veuillez choisir le côté de reliure.", "red"); return; }
  if (!bindType.value && bindingOptions.value.length > 0) { showMessage("Veuillez choisir le type de reliure.", "red"); return; }

  const grandTotal = parseFloat(resultText.value.replace(/[^0-9.]/g, ""));
  if (isNaN(grandTotal)) { showMessage("Erreur calcul prix.", "red"); return; }

  const sideMap = { one: "Recto", double: "Recto-Verso" };
  const colorMap = { BW: "Noir & Blanc", Color: "Couleur" };
  const bindOption = bindingOptions.value.find(o => o.value === bindType.value);
  const bindLabel = bindOption ? bindOption.text : bindType.value;
  const sideDescription = `${sideMap[printType.value]} + ${bindLabel}`;

  const order = {
    type: 'bound_document',
    id: Date.now(),
    name: "Dossier Relié",
    fileName: fileInput.files[0].name,
    totalPages: totalPages.value,
    size: paperSize.value,
    colorMode: colorMap[colorMode.value],
    side: sideDescription,
    copies: copies.value, 
    quantity: copies.value, 
    totalPrice: grandTotal.toFixed(2),
  };

  cartStore.addToCart(order);
  cartStore.openSidebar();
  
  showMessage("Dossier ajouté au panier !", "green");
  fileInput.value = null;
  totalPages.value = 0;
};
</script>

<template>
  <div class="calculator-container">
    <div class="form-wrapper">
        <h2>Impression Dossier Relié</h2>
        <p class="subtitle">Impression et reliure (Plastique, Métal, Thermocollée)</p>

        <!-- 1. File Upload -->
        <label for="pdfFile">Votre Fichier (PDF uniquement)</label>
        <input id="pdfFile" type="file" accept="application/pdf" @change="handlePdfUpload"/>
        <div class="note" :class="{ success: totalPages > 0 }">{{ pageNote }}</div>

        <!-- 2. Options (Vertical List) -->
        <label for="colorMode">Mode Couleur</label>
        <select id="colorMode" v-model="colorMode">
            <option value="BW">Noir & Blanc</option>
            <option value="Color">Couleur</option>
        </select>
        
        <!-- Paper Type Info -->
        <div class="paper-info">
            Papier Blanc 80g Navigator
        </div>
        
        <label for="paperSize">Format</label>
        <select id="paperSize" v-model="paperSize">
            <option value="A4">A4</option>
            <option value="A3">A3</option>
        </select>

        <label for="printType">Impression</label>
        <select id="printType" v-model="printType">
            <option value="one">Recto (Simple face)</option>
            <option value="double">Recto-Verso (Double face)</option>
        </select>

        <!-- Margin Info -->
        <div class="margin-info">
            Pas d’impression bord à bord : veuillez notez qu’il y aura une marge de 0.4cm sur chaque côté
        </div>

        <label for="bindSide">Côté de reliure</label>
        <select id="bindSide" v-model="bindSide">
            <option value="">-- Sélectionner --</option>
            <option value="long">Grand côté (Standard)</option>
            <option value="short">Petit côté (Paysage/A3)</option>
        </select>

        <!-- Illustration -->
        <div v-if="bindSide" class="bindingInfoImage">
            <img :src="bindingImage" alt="Binding illustration" />
            <p>{{ bindingImageCaption }}</p>
        </div>

        <!-- PREVIEW BUTTON: Placed AFTER the binding side options -->
        <button v-if="totalPages > 0 && bindSide" @click="openBookPreview" class="preview-btn">
             📖 Prévisualiser le Dossier
        </button>

        <label for="bindType">Type de reliure</label>
        <select id="bindType" v-model="bindType" :disabled="!bindSide">
            <option v-if="!bindSide" value="">-- Choisissez d'abord le côté --</option>
            <option v-for="opt in bindingOptions" :key="opt.value" :value="opt.value">
                {{ opt.text }}
            </option>
        </select>

        <!-- 4. Quantity -->
        <label for="copies">Quantité</label>
        <input id="copies" type="number" min="1" v-model.number="copies" />

        <!-- Result & Action -->
        <div class="price-display">
            {{ resultText }}
        </div>

        <button @click="addToCart" class="add-to-cart-btn">Ajouter au Panier</button>
        
        <div v-if="isCartMessageVisible" :style="{ color: cartMessageColor }" class="cartMessage">
            {{ cartMessageText }}
        </div>
    </div>

    <!-- === 3D FLIPBOOK MODAL === -->
    <div v-if="isPreviewOpen" class="modal-overlay" @click.self="closePreview">
        <div class="modal-content">
            <button class="close-modal-btn" @click="closePreview">✕ Fermer</button>
            
            <h3>Aperçu du Dossier</h3>
            
            <p class="warning-banner">
                ℹ️ Note : La prévisualisation simule une reliure latérale (livre/portfolio), 
                même pour les documents reliés en haut (calendrier).
            </p>

            <div v-if="isGenerating" class="loading-container">
                <div class="spinner"></div>
                <p>Génération du livre 3D...</p>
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
/* Existing Styles */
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

/* STYLE FOR PAPER INFO */
.paper-info {
    margin-top: 15px;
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

.bindingInfoImage { margin-top: 15px; text-align: center; background: #fff; padding: 10px; border-radius: 8px; border: 1px solid #eee; }
.bindingInfoImage img { max-width: 150px; height: auto; border-radius: 4px; }
.bindingInfoImage p { font-size: 12px; color: #666; margin-top: 5px; }

/* NEW PREVIEW BUTTON STYLE */
.preview-btn {
    width: 100%;
    margin-top: 10px;
    padding: 10px;
    background-color: #333;
    color: white;
    border: none;
    border-radius: 6px;
    cursor: pointer;
    font-weight: bold;
    transition: background 0.2s;
}
.preview-btn:hover { background-color: #555; }

.price-display {
    background-color: #fff; padding: 20px; border-radius: 8px; border: 1px solid #ddd;
    margin-top: 25px; text-align: center; font-size: 22px; font-weight: bold; color: #333;
}
.price-display span {
  color: #a55d45; 
}

/* Rust colored button */
.add-to-cart-btn {
    background: #a55d45; color: #fff; width: 100%; border: none; font-weight: 700;
    cursor: pointer; padding: 15px; margin-top: 20px; border-radius: 6px; font-size: 1.1em;
    transition: background 0.2s;
}
.add-to-cart-btn:hover { background: #8e4f3a; }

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

.loading-container {
    margin: auto; text-align: center; color: #666;
}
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