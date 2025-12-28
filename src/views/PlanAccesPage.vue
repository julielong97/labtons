<template>
  <div class="plan-acces-container">
    <div class="content-wrapper">
      <h2 class="main-title">TRAVAUX PRÊTS DANS L'HEURE* !</h2>
      <p class="sub-title">*sous conditions</p>

      <!-- NEW: OPENING HOURS SECTION -->
      <div class="hours-box">
        <h3>HORAIRES D'OUVERTURE</h3>
        <p>
          Lundi au Vendredi : <strong>9h00 - 19h30</strong>
        </p>
        <p>
          Samedi et Dimanche : <strong>10h00 - 19h30</strong>
        </p>
      </div>

      <!-- Embedded Google Map -->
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

      <!-- Directions Button -->
      <a
        href="https://www.google.com/maps/dir/?api=1&destination=69+Rue+de+Belleville,+75019+Paris"
        target="_blank"
        rel="noopener noreferrer"
        class="directions-button"
      >
        ITINÉRAIRE
      </a>

    </div>
  </div>
</template>

<script>
export default {
  name: 'PlanAccesPage'
}
</script>

<style scoped>
.plan-acces-container {
  background-color: #a55d45;
  color: white;
  padding: 40px 10%;
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 80vh;
  text-align: center;
}

.content-wrapper {
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
}

.main-title {
  font-size: 3em;
  font-weight: 900;
  margin-bottom: 20px;
}

.sub-title {
  font-size: 2.5em;
  font-style: italic;
  font-weight: 700;
  margin-bottom: 30px;
}

/* --- NEW STYLES FOR HOURS --- */
.hours-box {
  background: rgba(255, 255, 255, 0.15); /* Semi-transparent white */
  border: 2px solid rgba(255, 255, 255, 0.3);
  padding: 20px 40px;
  border-radius: 12px;
  margin-bottom: 40px;
  backdrop-filter: blur(5px); /* Nice blur effect */
}

.hours-box h3 {
  margin-top: 0;
  margin-bottom: 15px;
  font-size: 1.5em;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.hours-box p {
  font-size: 1.2em;
  margin: 8px 0;
  line-height: 1.4;
}

.hours-box strong {
  font-weight: 800;
  color: #fff;
  font-size: 1.1em;
}
/* ---------------------------- */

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