<template>
  <div>
    <p>
      Unser engagiertes Team sorgt für einen reibungslosen Ablauf und steht euch jederzeit mit Rat und Tat zur Seite.
      Hier stellen wir euch die wichtigsten Ansprechpartner vor:
    </p>
    <ul class="team">
      <li v-for="member in TEAM" :key="member.name">
        <img :src="member.image" alt="" />
        <div>
          <h2>{{ member.name }}</h2>
          <p class="alias">{{ member.role }}, bekannt als {{ member.alias }}</p>
          <p v-for="duty in member.duties" :key="duty">{{ duty }}</p>
        </div>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import adminImage from '../../assets/images/staff/admin.webp';
import moderatorImage from '../../assets/images/staff/moderator.webp';

const TEAM = [
  {
    name: 'Lukas',
    role: 'Admin',
    alias: 'Alduin86',
    image: adminImage,
    duties: ['Gründer & Hauptverantwortlicher', 'Leitung & Entwicklung'],
  },
  {
    name: 'Erik',
    role: 'Moderator',
    alias: 'Stahlkefer',
    image: moderatorImage,
    duties: ['Support & Moderation', 'TeamSpeak Ansprechpartner'],
  },
  {
    name: 'Philip',
    role: 'Moderator',
    alias: 'Flippster98',
    image: moderatorImage,
    duties: ['Support & Moderation', 'Discord Ansprechpartner'],
  },
];
</script>

<style scoped>
.team {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
  list-style: none;
}

li {
  display: flex;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

li:first-child {
  grid-column: 1 / -1;
  background: linear-gradient(100deg, rgba(249, 133, 0, 0.16), var(--clr-surface) 55%);
  border-color: var(--clr-border-strong);
}

img {
  width: 92px;
  height: 92px;
  border-radius: 18px;
  object-fit: cover;
}

li:first-child img {
  width: 120px;
  height: 120px;
}

li h2 {
  margin: 0;
}

li p {
  margin: 0.2rem 0 0;
  font-size: 0.95rem;
}

li .alias {
  margin-bottom: 0.5rem;
  color: var(--clr-primary-light);
}

@media (min-width: 1500px) {
  .team {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }

  li:first-child {
    grid-column: auto;
  }

  li img {
    width: 120px;
    height: 120px;
  }
}

@media (max-width: 760px) {
  .team {
    grid-template-columns: minmax(0, 1fr);
  }

  li img,
  li:first-child img {
    width: 80px;
    height: 80px;
  }
}
</style>
