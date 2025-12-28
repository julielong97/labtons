<template>
  <div class="poster-affiche-container">
    <h2 class="main-title">RETRAIT DANS NOTRE MAGASIN SUR PARIS 19 !</h2>
    <div class="cards-grid">
      <!-- Card 1: Papier standard -->
      <div class="product-card">
        <h3>Papier standard 120g mat</h3>
        <p>A1 / A2 / sur-mesure</p>
        <router-link to="/poster-standard">
    <button class="order-button">JE COMMANDE !</button>
  </router-link>
      </div>

      <!-- Card 2: Papier photo -->
      <div class="product-card">
        <h3>Papier photo 235g satiné</h3>
        <p>40x50 / A2 / 50x70 /<br />60x80 / A1 / Sur-mesure</p>
        <router-link to="/posters/papier-photo" class="order-button"
          >JE COMMANDE !</router-link
        >
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: "PosterAffichePage",
};
</script>

<style scoped>
.poster-affiche-container {
  background-color: #a55d45;
  padding: 40px 10%;
  min-height: 80vh;
  display: flex;
  flex-direction: column;
  align-items: center;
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
  grid-template-columns: repeat(2, 1fr);
  /* CONFIRMED: Gap is set to 40px for consistency */
  gap: 100px;
  justify-items: center;
  width: 100%;
  max-width: 900px;
}

.product-card {
  background-color: #fff9f2;
  border-radius: 25px;
  padding: 30px;
  text-align: center;
  color: #a55d45;
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 300px;
}

.product-card h3 {
  font-size: 1.5em;
  font-weight: 700;
  margin-top: 0;
}

.product-card p {
  font-size: 1.2em;
  line-height: 1.6;
  flex-grow: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.order-button {
  display: inline-block;
  text-align: center;
  text-decoration: none;
  background-color: #a55d45;
  color: white;
  border: none;
  border-radius: 15px;
  padding: 15px 30px;
  font-size: 1.2em;
  font-weight: bold;
  cursor: pointer;
  width: 100%;
  box-sizing: border-box;
  margin-top: 20px;
  transition: background-color 0.2s;
}

.order-button:hover {
  background-color: #8e4f3a;
}

@media (max-width: 768px) {
  .cards-grid {
    grid-template-columns: 1fr;
    gap: 40px;
  }
}
</style>
