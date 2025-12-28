<script setup>
import { ref } from "vue";

// --- STATE (Visual only, since button is static) ---
const quantity = ref(50);
const clientEmail = ref("");
const coverFile = ref(null);
const innerFile = ref(null);

// --- HANDLERS (Visual only) ---
const handleCoverUpload = (event) => {
  coverFile.value = event.target.files[0];
};

const handleInnerUpload = (event) => {
  innerFile.value = event.target.files[0];
};

// --- STATIC BUTTON LOGIC ---
const handleStaticClick = () => {
  // This button does nothing real for now
  console.log("Button clicked. Form data:", {
    email: clientEmail.value,
    qty: quantity.value,
    cover: coverFile.value?.name,
    inner: innerFile.value?.name
  });
  alert("Ceci est un bouton statique pour le moment.");
};
</script>

<template>
  <div class="livre-poche-container">
    <div class="content-wrapper">
      
      <!-- === PRESENTATION SECTION === -->
      <h2 class="main-title">RETRAIT DANS NOTRE MAGASIN SUR PARIS 19 !</h2>
      <h3 class="sub-title">FORMAT LIVRE DE POCHE UNIQUE !</h3>

      <p class="description">
        Parfait pour auteur auto-éditeur, association, etc... cherchant
        à éditer leur roman, essai, recueil, projet associatif etc...
      </p>

      <p class="highlight">
        <strong>Dès 50 exemplaires ! Délivré sous 3 jours</strong>
      </p>

      <div class="specs-text">
        <p>Format : 13x20cm format standard en auto-édition</p>
        <p>Couverture : Couleur 250g avec pelliculage mat</p>
        <p>Intérieur : Noir & Blanc sur papier 80g Navigator</p>
        <p>Reliure : Thermocollé (Dos carré)</p>
      </div>

      <!-- === FORM SECTION === -->
      <div class="form-container-card">
        <div class="form-wrapper">
          <h2 class="form-title">Demander un Devis / Envoyer mes fichiers</h2>
          
          <form @submit.prevent="handleStaticClick">
            
            <!-- 1. FILES -->
            <div class="section">
              <label>1. Fichier Couverture (PDF Couleur)</label>
              <input type="file" accept="application/pdf" @change="handleCoverUpload" />
              
              <label>2. Fichier Intérieur (PDF Noir & Blanc)</label>
              <input type="file" accept="application/pdf" @change="handleInnerUpload" />
            </div>

            <!-- 2. INFO -->
            <div class="section">
              <div class="row">
                 <div class="col">
                    <label>Quantité (Min. 50)</label>
                    <input type="number" v-model="quantity" min="50" step="10" />
                 </div>
                 <div class="col">
                    <label>Votre Email</label>
                    <input type="email" v-model="clientEmail" placeholder="contact@exemple.com" />
                 </div>
              </div>
            </div>

            <!-- STATIC BUTTON -->
            <button type="submit" class="submit-btn">
              Envoyer ma demande (Non fonctionnel)
            </button>
            
          </form>
        </div>
      </div>
      <!-- === END FORM SECTION === -->

    </div>
  </div>
</template>

<style scoped>
/* --- PAGE BACKGROUND & LAYOUT (Source 2 Style) --- */
.livre-poche-container {
  background-color: #a55d45;
  color: white;
  padding: 40px 20px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
  font-family: 'Lato', sans-serif;
}

.content-wrapper {
  max-width: 800px;
  width: 100%;
  text-align: center;
}

/* --- TYPOGRAPHY --- */
.main-title { font-size: 2.2em; font-weight: 700; margin-bottom: 10px; }
.sub-title { font-size: 2.5em; font-weight: 900; margin-bottom: 20px; }
.description { font-size: 1.2em; margin-bottom: 20px; }
.highlight { font-size: 1.5em; margin-bottom: 30px; }

.specs-text {
  font-size: 1.1em;
  line-height: 1.6;
  margin-bottom: 40px;
  background: rgba(255, 255, 255, 0.1);
  padding: 20px;
  border-radius: 8px;
}

/* --- FORM CARD STYLES --- */
.form-container-card {
  text-align: left;
  color: #333;
}

.form-wrapper {
  background: #fff;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.2);
}

.form-title {
  text-align: center;
  color: #a55d45;
  margin-top: 0;
  margin-bottom: 20px;
}

/* --- FORM ELEMENTS --- */
.section { margin-bottom: 20px; }

label { 
  display: block; 
  font-weight: 600; 
  margin-bottom: 6px; 
  margin-top: 15px; 
  color: #333; 
}

input[type="file"] { padding: 8px 0; }

input[type="number"], input[type="email"] {
  width: 100%; 
  padding: 12px; 
  border: 1px solid #ccc; 
  border-radius: 6px; 
  font-size: 1em; 
  box-sizing: border-box;
}

.row { display: flex; gap: 20px; }
.col { flex: 1; }

.submit-btn {
  width: 100%;
  padding: 15px;
  background-color: #2c3e50; /* Dark button contrast */
  color: white;
  font-size: 1.2em;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  margin-top: 10px;
  transition: transform 0.2s;
}
.submit-btn:hover {
  transform: scale(1.02);
}

/* --- RESPONSIVE --- */
@media (max-width: 600px) {
  .row { flex-direction: column; gap: 0; }
  .main-title { font-size: 1.8em; }
  .sub-title { font-size: 2em; }
}
</style>