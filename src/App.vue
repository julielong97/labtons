<template>
  <div id="app">
    <AppHeader />
    <main>
      <!-- The current page component will be rendered here -->
      <router-view />
    </main>
    
    <!-- By placing the sidebar here, it is now globally available
         and can be opened by any page that calls the store's action. -->
    <CartSidebar />
  </div>
</template>

<script>
// 1. Import both global components
import AppHeader from './components/AppHeader.vue';
import CartSidebar from './components/CartSidebar.vue';

export default {
  name: 'App',
  // 2. Register BOTH components so the template can use them
  components: {
    AppHeader,
    CartSidebar // <-- THIS LINE WAS MISSING
  }
}
</script>

<style>
/* Global styles can go here */
body {
  margin: 0;
  background-color: #fefefe;
  font-family: 'Lato', sans-serif; /* Recommended to set a global font */
}
</style>