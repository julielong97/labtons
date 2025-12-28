<template>
  <div class="homepage-content">
    <main class="main-content">
      <section class="hero-section">
        <div class="image-placeholder">
          <span>Image devanture</span>
        </div>
        <h2 class="tagline">De père en filles depuis 1993</h2>
      </section>

      <section class="services-section">
        <h2 class="services-title">NOS SERVICES :</h2>
        <div class="services-grid">
          <div class="service-card">
            <h3>Impressions digitales</h3>
            <p>rapport de stage, mémoire, thèse, business plan, rapport professionnel, etc</p>
          </div>
          <div class="service-card">
            <h3>Photo d'identité</h3>
            <p>adulte / enfant / nouveau-né</p>
          </div>
          <div class="service-card">
            <h3>Labo photo</h3>
            <p>développement argentique / pellicule tirage numérique</p>
          </div>
          <div class="service-card">
            <h3>Impressions posters</h3>
          </div>
          <div class="service-card">
            <h3>Impressions livre de poche</h3>
            <p>fait entièrement en france, dans notre atelier sur paris</p>
          </div>
        </div>
      </section>

      <section class="id-photo-section">
        <h2 class="id-photo-title">PHOTO D'IDENTITÉ</h2>
        <p class="id-photo-subtitle">SUR PLACE - SANS RENDEZ-VOUS</p>
      </section>

      <!-- NEW SECTION FOR MAP AND BUTTON -->
      <section class="location-section">
        <div class="map-container">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.110292723381!2d2.37815137688191!3d48.87329199981881!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66ddb413123c5%3A0x645d95b213b194f5!2s69%20Rue%20de%20Belleville%2C%2075019%20Paris%2C%20France!5e0!3m2!1sen!2sus!4v1721327159788!5m2!1sen!2sus"
            width="600"
            height="450"
            style="border:0;"
            allowfullscreen=""
            loading="lazy"
            referrerpolicy="no-referrer-when-downgrade"
            title="Google Map Location for 69 Rue de Belleville">
          </iframe>
        </div>
        <a
          href="https://www.google.com/maps/dir/?api=1&destination=69+Rue+de+Belleville,+75019+Paris"
          target="_blank"
          rel="noopener noreferrer"
          class="directions-button"
        >
          ITINÉRAIRE
        </a>
      </section>
      <!-- END OF NEW SECTION -->

    </main>
  </div>
</template>

<script>
export default {
  name: 'HomePage'
}
</script>

<style scoped>
/* --- Existing Styles (Unchanged) --- */
.main-content {
  background-color: #a55d45;
  padding: 40px 5%;
  color: white;
}

.hero-section {
  text-align: center;
}

.image-placeholder {
  background-color: #cccccc;
  width: 100%;
  height: 400px;
  display: flex;
  justify-content: center;
  align-items: center;
  color: #555;
  font-size: 1.5em;
  margin-bottom: 20px;
}

.tagline {
  font-size: 2.5em;
  color: #e3c1b6;
  font-weight: 400;
}

.services-section {
  padding: 50px 0;
}

.services-title {
  font-size: 2em;
  text-align: center;
  margin-bottom: 30px;
  font-weight: 700;
}

.services-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  justify-content: center;
}

.service-card {
  background-color: #e9e9e9;
  color: #333;
  padding: 20px;
  border-radius: 15px;
  min-height: 150px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  text-align: center;
}

.service-card h3 {
  margin-top: 0;
  font-size: 1.2em;
  font-weight: 700;
}

.service-card p {
  margin-bottom: 0;
  font-size: 0.9em;
}

.id-photo-section {
  text-align: center;
  padding: 40px 0;
}

.id-photo-title {
  font-size: 5em;
  font-weight: 900;
  margin: 0;
}

.id-photo-subtitle {
  font-size: 2em;
  margin: 10px 0 0 0;
  font-weight: 400;
}

/* --- NEW STYLES FOR MAP AND BUTTON --- */
.location-section {
  padding: 60px 0 40px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.map-container {
  width: 100%;
  max-width: 900px;
  aspect-ratio: 16 / 9;
  box-shadow: 0 10px 20px rgba(0,0,0,0.2);
  border-radius: 8px;
  overflow: hidden;
}

.map-container iframe {
  width: 100%;
  height: 100%;
  border: 0;
}

.directions-button {
  display: inline-block;
  margin-top: 30px;
  padding: 15px 35px;
  background-color: #f3eade;
  color: #a55d45;
  border-radius: 50px;
  font-size: 1.3em;
  font-weight: bold;
  text-decoration: none;
  text-transform: uppercase;
  box-shadow: 0 4px 10px rgba(0,0,0,0.15);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.directions-button:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 12px rgba(0,0,0,0.2);
}
</style>
