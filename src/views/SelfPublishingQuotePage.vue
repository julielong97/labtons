<script setup>
import { ref } from "vue";

// --- STATE ---
const isSubmitted = ref(false);
const isLoading = ref(false);

// Inputs
const coverFile = ref(null);
const innerFile = ref(null);
const quantity = ref(50); // Default to minimum
const clientEmail = ref("");

// Fixed Specs (For display only, since you offer only one format for now)
const specs = {
  format: "13x20cm format standard en auto-édition",
  paper: "Papier Blanc Navigator 80g",
  cover: "Couverture Souple 250g + Pelliculage Mat"
};

// --- HANDLERS ---
const handleCoverUpload = (event) => {
  coverFile.value = event.target.files[0];
};

const handleInnerUpload = (event) => {
  innerFile.value = event.target.files[0];
};

// --- SUBMIT LOGIC ---
const submitForm = () => {
  // 1. Validation
  if (!clientEmail.value) {
    alert("Merci d'indiquer votre email.");
    return;
  }
  if (quantity.value < 50) {
    alert("La quantité minimum est de 50 exemplaires.");
    return;
  }
  if (!coverFile.value || !innerFile.value) {
    alert("Merci de charger les deux fichiers PDF (Couverture et Intérieur).");
    return;
  }

  // 2. Simulate Sending
  isLoading.value = true;

  setTimeout(() => {
    // SIMULATION: This is where you would send the files/data to your server
    console.log("New Quote Request:", {
      Email: clientEmail.value,
      Quantity: quantity.value,
      CoverFile: coverFile.value.name,
      InnerFile: innerFile.value.name,
      Specs: specs
    });

    // 3. Show Success Message
    isLoading.value = false;
    isSubmitted.value = true;
  }, 1500);
};
</script>

<template>
  <div class="quote-page-container">
    
    <!-- SUCCESS STATE -->
    <div v-if="isSubmitted" class="success-message">
      <div class="icon">✅</div>
      <h2>Demande reçue !</h2>
      <p>Nous avons bien reçu vos fichiers pour <strong>{{ quantity }} exemplaires</strong>.</p>
      <p>Nous allons vérifier la conformité des fichiers et vous enverrons le devis à :<br> <strong>{{ clientEmail }}</strong>.</p>
      <button @click="isSubmitted = false" class="back-btn">Nouvelle demande</button>
    </div>

    <!-- FORM STATE -->
    <div v-else class="form-wrapper">
      <h2>Auto-édition / Impression Livre</h2>
      <p class="subtitle">
        Offre simplifiée : un format unique !<br>
        Minimum 50 exemplaires.
      </p>

      <!-- FIXED SPECS INFO -->
      <div class="specs-box">
        <h3>Caractéristiques Uniques</h3>
        <ul>
          <li><strong>Format :</strong> {{ specs.format }}</li>
          <li><strong>Intérieur :</strong> {{ specs.paper }}</li>
          <li><strong>Couverture :</strong> {{ specs.cover }}</li>
        </ul>
      </div>

      <form @submit.prevent="submitForm">
        
        <!-- 1. FILES -->
        <div class="section">
          <label>1. Fichier Couverture (PDF Couleur)</label>
          <input type="file" accept="application/pdf" @change="handleCoverUpload" required />
          
          <label>2. Fichier Intérieur (PDF Noir & Blanc)</label>
          <input type="file" accept="application/pdf" @change="handleInnerUpload" required />
        </div>

        <!-- 2. INFO -->
        <div class="section">
          <div class="row">
             <div class="col">
                <label>Quantité (Min. 50)</label>
                <input type="number" v-model="quantity" min="50" step="10" required />
             </div>
             <div class="col">
                <label>Votre Email</label>
                <input type="email" v-model="clientEmail" placeholder="contact@exemple.com" required />
             </div>
          </div>
        </div>

        <!-- SUBMIT -->
        <button type="submit" class="submit-btn" :disabled="isLoading">
          {{ isLoading ? 'Envoi en cours...' : 'Envoyer mes fichiers pour devis' }}
        </button>
        
      </form>
    </div>
  </div>
</template>

<style scoped>
.quote-page-container {
  max-width: 600px;
  margin: 40px auto;
  padding: 0 20px;
}

.form-wrapper, .success-message {
  background: #fff;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
}

h2 { text-align: center; color: #333; margin-top: 0; }
.subtitle { text-align: center; color: #666; margin-bottom: 25px; }

/* Specs Box */
.specs-box {
  background: #eef4ff;
  border: 1px solid #d0e1ff;
  border-radius: 8px;
  padding: 15px;
  margin-bottom: 25px;
}
.specs-box h3 { margin: 0 0 10px 0; font-size: 1em; color: #286ef1; }
.specs-box ul { margin: 0; padding-left: 20px; font-size: 0.9em; color: #444; }
.specs-box li { margin-bottom: 5px; }

/* Form Elements */
.section { margin-bottom: 20px; }

label { display: block; font-weight: 600; margin-bottom: 6px; margin-top: 15px; color: #333; }
input[type="file"] { padding: 8px 0; }
input[type="number"], input[type="email"] {
  width: 100%; padding: 12px; border: 1px solid #ccc; border-radius: 6px; font-size: 1em; box-sizing: border-box;
}

.row { display: flex; gap: 20px; }
.col { flex: 1; }

.submit-btn {
  width: 100%;
  padding: 15px;
  background-color: #286ef1;
  color: white;
  font-size: 1.1em;
  font-weight: bold;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  transition: background 0.2s;
  margin-top: 10px;
}
.submit-btn:hover { background-color: #1d56c4; }
.submit-btn:disabled { background-color: #ccc; cursor: wait; }

/* Success Message */
.success-message { text-align: center; }
.success-message .icon { font-size: 50px; margin-bottom: 15px; }
.back-btn {
  margin-top: 20px; padding: 10px 20px; background: #eee; border: none; border-radius: 6px; cursor: pointer;
}

@media (max-width: 500px) {
  .row { flex-direction: column; gap: 0; }
}
</style>