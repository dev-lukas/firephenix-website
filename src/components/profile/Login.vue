<template>
  <PageLayout>
    <div class="login">
      <section class="login-card">
        <img :src="steamLogo" alt="Steam" />
        <h1>Melde dich an</h1>
        <p>Dein Profil ist mit deinem Steam-Konto verknüpft. Ein eigenes Passwort brauchst du nicht.</p>
        <button
          type="button"
          class="steam-login-button"
          :class="{ 'button-disabled': !canLogin }"
          :disabled="!canLogin"
          @click="handleSteamLogin"
        >
          Mit Steam einloggen
        </button>
        <p v-if="canLogin" class="login-note">Dies wird dich zu Steams Login-Seite weiterleiten.</p>
        <p v-else class="login-note cookie-required-notice">
          <font-awesome-icon :icon="faExclamationTriangle" />
          Bitte akzeptiere Cookies, um dich einzuloggen.
        </p>
      </section>

      <section class="benefits">
        <h2>Das wartet in deinem Profil</h2>
        <ul>
          <li v-for="benefit in BENEFITS" :key="benefit.title">
            <font-awesome-icon :icon="benefit.icon" fixed-width />
            <div>
              <h3>{{ benefit.title }}</h3>
              <p>{{ benefit.description }}</p>
            </div>
          </li>
        </ul>
      </section>
    </div>

    <p class="steam-legal">
      © 2025 Valve Corporation. Steam und das Steam-Logo sind Marken und/oder
      eingetragene Marken von Valve Corporation in den USA und/oder anderen
      Ländern.
    </p>

    <cookie-banner @consent-changed="handleConsentChanged" />
  </PageLayout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import {
  faArrowsRotate,
  faExclamationTriangle,
  faGift,
  faUsers,
} from '@fortawesome/free-solid-svg-icons';
import CookieBanner from '../base/CookieBanner.vue';
import PageLayout from '../base/PageLayout.vue';
import steamLogo from '../../assets/images/other/steam.webp';

interface CookieConsent {
  essential: boolean;
  analytics: boolean;
  functional: boolean;
  timestamp: number;
}

const BENEFITS = [
  {
    icon: faArrowsRotate,
    title: 'Zeit Sync',
    description: 'Synchronisiere deine Onlinezeit und Level zwischen Discord und TeamSpeak',
  },
  {
    icon: faUsers,
    title: 'Permanente Channel',
    description: 'Erstelle deinen eigenen permanenten Channel auf den Voice-Servern',
  },
  {
    icon: faGift,
    title: 'Cosmetics',
    description: 'Erhalte exklusive Kosmetik in TTT und auf anderen FirePhenix Game-Servern',
  },
];

const canLogin = ref(false);

const handleSteamLogin = () => {
  if (canLogin.value) {
    window.location.href = '/api/auth';
  }
};

const handleConsentChanged = (consent: CookieConsent) => {
  canLogin.value = consent.functional;
};
</script>

<style scoped>
.login {
  display: grid;
  grid-template-columns: minmax(0, 420px) minmax(0, 440px);
  align-items: center;
  justify-content: center;
  gap: 4rem;
  min-height: 60vh;
}

.login-card {
  padding: 2rem;
  background:
    radial-gradient(ellipse 90% 60% at 50% 0%, rgba(249, 133, 0, 0.16), transparent),
    var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  text-align: center;
}

.login-card img {
  width: 170px;
  height: auto;
}

h1 {
  margin: 1.25rem 0 0.5rem;
  color: var(--clr-text-primary);
  font-size: 1.7rem;
}

p {
  color: var(--clr-muted);
  line-height: 1.5;
}

.steam-login-button {
  width: 100%;
  min-height: 52px;
  margin: 1.5rem 0 0.9rem;
  border: 0;
  border-radius: 12px;
  background: var(--clr-primary);
  color: #1a1000;
  font-size: 1.05rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s ease;
}

.steam-login-button:hover:not(:disabled) {
  background: var(--clr-primary-light);
}

.steam-login-button:disabled {
  background: var(--clr-surface-3);
  color: var(--clr-muted);
  cursor: not-allowed;
}

.login-note {
  font-size: 0.93rem;
}

.cookie-required-notice {
  color: var(--clr-primary-light);
}

h2 {
  margin-bottom: 1.5rem;
  color: var(--clr-text-primary);
  font-size: 1.25rem;
}

ul {
  display: grid;
  gap: 1.5rem;
  list-style: none;
}

li {
  display: flex;
  gap: 1.1rem;
}

li svg {
  flex: 0 0 1.7rem;
  margin-top: 0.15rem;
  color: var(--clr-primary);
  font-size: 1.35rem;
}

h3 {
  margin-bottom: 0.2rem;
  color: var(--clr-text-primary);
  font-size: 1.05rem;
}

.steam-legal {
  max-width: 80ch;
  margin: 3rem auto 0;
  font-size: 0.8rem;
  text-align: center;
}

@media (min-width: 1400px) {
  .login {
    grid-template-columns: minmax(0, 560px) minmax(0, 620px);
    gap: 6rem;
    min-height: 68vh;
  }

  .login-card {
    padding: 3rem;
  }

  .login-card img {
    width: 200px;
  }

  h1 {
    font-size: 2.2rem;
  }

  h2 {
    margin-bottom: 2rem;
    font-size: 1.6rem;
  }

  ul {
    gap: 2.25rem;
  }

  h3 {
    font-size: 1.2rem;
  }

  li p {
    font-size: 1.05rem;
  }
}

@media (max-width: 860px) {
  .login {
    grid-template-columns: minmax(0, 440px);
    gap: 2.5rem;
  }

  .login-card {
    padding: 1.5rem;
  }
}
</style>
