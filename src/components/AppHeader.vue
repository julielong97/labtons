<template>
  <div>
    <div class="top-header">
      <span>LABTONS - PAGE ACCUEIL</span>
    </div>
    <header class="main-header">
      <div class="logo-container">
        <router-link to="/" class="logo-link">
          <h1 class="logo-title">LABTONS</h1>
          <p class="logo-subtitle">LABORATOIRE PHOTO & IMPRIMERIE DIGITALE</p>
        </router-link>
      </div>
      <div class="header-info">
        <div class="opening-hours">
          OUVERT 7J/7 - LUNDI AU VENDREDI 9H-19H30 ET WE 10H-19H30
        </div>
        <nav class="main-nav">
          <ul>
            <li><router-link to="/imprimerie-digitale">IMPRIMERIE DIGITALE</router-link></li>
            <li><router-link to="/labo-photos">LABO PHOTOS</router-link></li>
            <li><router-link to="/posters-affiches">POSTERS/AFFICHES</router-link></li>
            <li><router-link to="/livre-de-poche">LIVRE DE POCHE</router-link></li>
            <li><router-link to="/plan-acces">PLAN D'ACCÈS</router-link></li>
            <li>
              <router-link to="/cart" @click="openTheSidebar">
                Cart ({{ cartStore.cart.length }})
              </router-link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  </div>
  <!-- The CartSidebar tag has been removed from here -->
</template>

<script>
import { mapStores } from 'pinia';
import { useCartStore } from '../stores/cart';

export default {
  name: 'AppHeader',
  computed: {
    ...mapStores(useCartStore)
  },
  methods: {
    openTheSidebar() {
      this.cartStore.openSidebar();
    }
  }
}
</script>

<style scoped>
/* All your original styles remain unchanged. They are perfect. */
@import url('https://fonts.googleapis.com/css2?family=Lato:wght@400;700;900&display=swap');

body {
  font-family: 'Lato', sans-serif;
}

.top-header {
  color: #007bff;
  padding: 8px 5%;
  border-bottom: 2px solid #e0e0e0;
  font-weight: bold;
}

.main-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 5%;
  background-color: #f8f9fa;
  border-bottom: 5px solid #007bff;
}

.logo-container {
  text-align: left;
}

.logo-link {
  text-decoration: none;
}

.logo-title {
  font-size: 2.5em;
  font-weight: 900;
  margin: 0;
  color: #333;
}

.logo-subtitle {
  margin: 0;
  color: #555;
  font-weight: 400;
}

.header-info {
  text-align: right;
}

.opening-hours {
  font-weight: bold;
  font-size: 0.9em;
  margin-bottom: 10px;
  color: #333;
}

.main-nav ul {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  gap: 20px;
}

.main-nav a {
  text-decoration: none;
  color: #333;
  font-weight: bold;
  font-size: 0.9em;
}

.main-nav a.cart {
  border: 1px solid #ccc;
  padding: 5px 10px;
  border-radius: 4px;
}
</style>