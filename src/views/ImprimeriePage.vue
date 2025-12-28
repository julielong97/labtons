<template>
  <div class="imprimerie-container">
    <h2 class="main-title">RETRAIT DANS NOTRE MAGASIN SUR PARIS 19 !</h2>
    <div class="cards-grid">
      <!-- Card 1 -->
      <div class="product-card">
        <h3>Rapport, mémoire, thèse, business plan ...</h3>
        <p>Impression couleur ou noir&blanc<br />+ Reliure</p>
        <router-link to="/imprimerie/calculateur" class="order-button">
          JE COMMANDE !
        </router-link>
      </div>

      <!-- Card 2 -->
      <div class="product-card">
        <h3>Impression documents simples</h3>
        <p>Impressions sans reliure</p>
        <router-link to="/imprimerie/documents-administratifs" class="order-button">
          JE COMMANDE !
        </router-link>
      </div>

      <!-- Card 3 -->
      <div class="product-card">
        <h3>Carte de visite</h3>
        <p>
          Impression couleur<br />Format EU 8,5X5,5 cm<br />Papier 300g
        </p>
        <router-link to="/cartes-de-visite" class="order-button">
          JE COMMANDE !
        </router-link>
      </div>

      <!-- Card 4 -->
      <div class="product-card">
        <h3>Stickers</h3>
        <p>Étiquetage simple ou artistique<br />Die-cut ou Kiss cut</p>
        <router-link to="/stickers" class="order-button">
          JE COMMANDE !
        </router-link>
      </div>

      <!-- Card 5 -->
      <div class="product-card">
        <h3>Faire-part / Zine</h3>
        <p>Livret agrafé et plié<br />Type magazine / Brochure</p>
        <!-- Ensure this link matches your Router configuration -->
        <router-link to="/imprimerie/faire-part" class="order-button">
  JE COMMANDE !
</router-link>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "ImprimeriePage",
};
</script>

<style scoped>
.imprimerie-container {
  background-color: #a55d45;
  padding: 40px 5%; /* Reduced side padding slightly to give more room for 4 cards */
}

.main-title {
  color: white;
  font-size: 2.2em;
  font-weight: 700;
  text-align: center;
  margin-bottom: 40px;
}

.cards-grid {
  display: grid;
  /* UPDATED: This automatically fits cards based on size (min 240px) */
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 20px;
  /* UPDATED: This ensures the last row (if incomplete) is centered */
  justify-content: center; 
}

.product-card {
  background-color: #fff9f2;
  border-radius: 25px;
  padding: 25px 20px; /* Slightly smaller padding to fit text */
  text-align: center;
  color: #a55d45;
  
  /* CHANGED: Width 100% to fill the grid column */
  width: 100%; 
  max-width: 100%; /* Removed specific pixel max-width */
  
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 280px; /* Increased slightly for balance */
  box-sizing: border-box;
}

.product-card h3 {
  font-size: 1.4em;
  font-weight: 700;
  margin-top: 0;
  min-height: 60px; /* Ensures titles align even if one is longer */
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-card p {
  font-size: 1.1em;
  line-height: 1.5;
  flex-grow: 1;
  margin-bottom: 15px;
}

.order-button {
  display: inline-block;
  text-align: center;
  text-decoration: none;
  background-color: #a55d45;
  color: white;
  border: none;
  border-radius: 15px;
  padding: 12px 20px;
  font-size: 1.1em;
  font-weight: bold;
  cursor: pointer;
  width: 100%;
  box-sizing: border-box;
  margin-top: auto; /* Pushes button to bottom */
}

/* RESPONSIVE: Switch back to 2 columns on tablets, 1 on mobile */
@media (max-width: 1200px) {
  .cards-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .cards-grid {
    grid-template-columns: 1fr;
  }
}
</style>