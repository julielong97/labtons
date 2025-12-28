import { createRouter, createWebHistory } from "vue-router";
import HomePage from "../views/HomePage.vue";
import ImprimeriePage from "../views/ImprimeriePage.vue";
import LaboPhotoPage from "../views/LaboPhotoPage.vue";
import PosterAffichePage from "../views/PosterAffichePage.vue";
import LivreDePochePage from "../views/LivreDePochePage.vue";
import PlanAccesPage from "../views/PlanAccesPage.vue";
import CalculatorPage from "../views/CalculatorPage.vue";
import BusinessCardPage from "../views/BusinessCardPage.vue";
import StickerPage from "../views/StickerPage.vue";
import AdminDocCalculatorPage from "../views/AdminDocCalculatorPage.vue";
import PosterPhotoPage from "../views/PosterPhotoPage.vue";
import DigitalPhotoPage from "../views/DigitalPhotoPage.vue";
import CartPage from '../views/CartPage.vue';
import RegularPosterPage from '../views/RegularPosterPage.vue'
import SelfPublishingQuotePage from '../views/SelfPublishingQuotePage.vue' 
import FairePart from '../views/FairePart.vue'
const routes = [
  {
    path: "/",
    name: "Home",
    component: HomePage,
  },
  {
    path: "/imprimerie-digitale",
    name: "ImprimerieDigitale",
    component: ImprimeriePage,
  },
  {
    path: "/labo-photos",
    name: "LaboPhotos",
    component: LaboPhotoPage,
  },
  {
    path: "/posters-affiches",
    name: "PostersAffiches",
    component: PosterAffichePage,
  },
  {
    path: "/livre-de-poche",
    name: "LivreDePoche",
    component: LivreDePochePage,
  },
  {
    path: "/plan-acces",
    name: "PlanAcces",
    component: PlanAccesPage,
  },
  {
    path: "/imprimerie/calculateur",
    name: "Calculator",
    component: CalculatorPage,
  },
  {
    path: "/cartes-de-visite",
    name: "BusinessCards",
    component: BusinessCardPage,
  },
  {
    path: "/stickers",
    name: "Stickers",
    component: StickerPage,
  },
  {
    path: "/imprimerie/documents-administratifs",
    name: "AdminDocCalculator",
    component: AdminDocCalculatorPage,
  },
  {
    path: "/posters/papier-photo",
    name: "PosterPhoto",
    component: PosterPhotoPage,
  },
  {
    path: "/labo-photo/numerique",
    name: "DigitalPhoto",
    component: DigitalPhotoPage,
  },
   {
      path: '/cart',
      name: 'cart',
      component: CartPage
    },
    {
      path: '/poster-standard',   // <--- 2. Define the URL (you can change this name)
      name: 'regular-poster',
      component: RegularPosterPage
    },
    {
      path: '/auto-edition',       // This is the URL address
      name: 'self-publishing',
      component: SelfPublishingQuotePage
    },
    {
    path: '/imprimerie/faire-part',
    name: 'FairePart',
    component: FairePart
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
