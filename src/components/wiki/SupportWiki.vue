<template>
  <div>
    <p>
      Häufig gestellte Fragen und Hilfe bei Problemen auf unserem Server.
      Solltest du hier keine Antwort finden, kontaktiere uns bitte über eine der
      unteren Möglichkeiten.
    </p>

    <div class="support">
      <section>
        <label class="search">
          <font-awesome-icon :icon="['fas', 'search']" />
          <input
            v-model="searchQuery"
            type="search"
            placeholder="Frage suchen"
            aria-label="Frage suchen"
          />
        </label>

        <div v-if="filteredQuestions.length" class="faq">
          <details v-for="entry in filteredQuestions" :key="entry.question">
            <summary>{{ entry.question }}</summary>
            <p>{{ entry.answer }}</p>
          </details>
        </div>
        <p v-else>Dazu haben wir noch keine Antwort. Frag uns gerne direkt.</p>
      </section>
      <section>
        <h2>Support kontaktieren</h2>
        <div class="contacts">
          <a
            v-for="contact in CONTACTS"
            :key="contact.name"
            :href="contact.url"
          >
            <img v-if="contact.image" :src="contact.image" alt="" />
            <font-awesome-icon v-else :icon="['fas', 'envelope']" />
            <span>
              <strong>{{ contact.name }}</strong>
              <span class="contact-text">{{ contact.text }}</span>
              <span class="contact-action">{{ contact.action }}</span>
            </span>
          </a>
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import discordImage from '../../assets/images/other/discord.webp';
import teamspeakImage from '../../assets/images/other/teamspeak.webp';

const CONTACTS = [
  {
    name: 'Discord',
    image: discordImage,
    text: 'Tritt unserem Discord-Server bei und stelle deine Frage einfach einem Team-Mitglied!',
    action: 'Discord beitreten',
    url: 'https://discord.gg/sT4NPRQSAT',
  },
  {
    name: 'TeamSpeak',
    image: teamspeakImage,
    text: 'Du findest unsere Support-Mitarbeiter auch auf unserem TeamSpeak Server.',
    action: 'firephenix.de',
    url: 'ts3server://firephenix.de?port=9987',
  },
  {
    name: 'E-Mail',
    text: 'Für komplexere Anfragen kannst du uns eine E-Mail schreiben.',
    action: 'admin@firephenix.de',
    url: 'mailto:admin@firephenix.de',
  },
];

const questions = [
  {
    question: 'Wann finden Server-Restarts statt?',
    answer:
      "Unser TeamSpeak Server wird jeden Montag um 4:30 Uhr neu gestartet. Der Garry's Mod Server wird jeden Tag um 4:30 Uhr neu gestartet. Die restlichen Dienste werden nach Bedarf neu gestartet.",
  },
  {
    question:
      'Ich kann mich nicht mit einem der Server verbinden, was kann ich tun?',
    answer:
      'Schau gerne auf unserer Server Status Seite vorbei, um zu sehen, ob der Server online ist. Sollten alle Server online sein, aber du kannst dich trotzdem nicht verbinden, überprüfe deine Internetverbindung. Wenn das Problem weiterhin besteht, kontaktiere unseren Support.',
  },
  {
    question:
      'Ich habe meinen TeamSpeak / Discord Account verloren, was kann ich tun?',
    answer:
      'Wir können leider auch nicht deine Accounts wiederherstellen. Denke deswegen immer daran starke Passwörter und ein myTeamSpeak Konto zu verwenden. Was wir aber anbieten können, ist deine gesammelte Zeit auf einen neuen Account zu übertragen. Hierbei wird dein alter Account dann für das Rangsystem deaktiviert. Melde dich hierfür bei unserem Support.',
  },
  {
    question:
      'Wieso muss ich mich mit Steam einloggen um mein Profil zu managen?',
    answer:
      'Wir benutzten Steams OpenID Integration aus zwei Gründen. Zum einen bietet es eine sichere und einfache Möglichkeit, sich bei unserem System anzumelden. Um den sicheren Login kümmert sich Steam, wir müssen also keine Sicherheits relevanten Daten speichern: Wir erhalten von Steam nur deine Steam-ID. Desweiteren bietet dies eine einfache Möglichkeit, dir Belohnungen auf unserem Garrys Mod Server gutzuschreiben.',
  },
  {
    question:
      'Andere Nutzer bewegen mich, ich möchte das aber nicht. Was kann ich tun?',
    answer:
      'Melde dich unter dem Reiter "Mein Profil" an und öffne den Bereich "Voice". Dort kannst du das Move Shield aktivieren. Dies verhindert, dass andere Spieler dich bewegen können. Melde uns zusätzlich gerne den Spieler, der dich gestört hat, damit wir gegebenenfalls Maßnahmen ergreifen können.',
  },
  {
    question:
      'Ich möchte nicht, dass meine Aktivitäten auf den Servern getrackt werden. Was kann ich tun?',
    answer:
      'Melde dich gerne bei unserem Support und wir deaktivieren dein Profil. Dein Account wird dann nicht mehr getracked. Bitte beachte, dass du dann auch keine Belohnungen mehr erhalten kannst.',
  },
  {
    question: 'Ich habe einen Bug gefunden, was kann ich tun?',
    answer:
      'Wir freuen uns immer über Bug-Reports! Melde dich dafür einfach bei unserem Support und beschreibe den Bug so genau wie möglich. Wir werden uns dann schnellstmöglich darum kümmern.',
  },
  {
    question:
      "Ich habe lila Texturen auf dem Garry's Mod Server, was kann ich tun?",
    answer:
      'Das ist ein bekanntes Problem, dass auftritt, wenn du die benötigten CS:Source Texturen nicht installiert hast. Dafür bieten wir dir unter dem Garrys Mod Tab eine Anleitung an.',
  },
  {
    question: 'Ich habe eine Idee für ein neues Feature, was kann ich tun?',
    answer:
      'Wir freuen uns immer über neue Ideen! Melde dich dafür einfach bei unserem Support und beschreibe deine Idee so genau wie möglich. Wir werden uns dann schnellstmöglich darum kümmern.',
  },
];

const searchQuery = ref('');
const filteredQuestions = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  return questions.filter(
    (entry) =>
      entry.question.toLowerCase().includes(query) ||
      entry.answer.toLowerCase().includes(query)
  );
});
</script>

<style scoped>
@media (min-width: 1500px) {
  .support .contacts {
    grid-template-columns: minmax(0, 1fr);
  }

  .support h2 {
    margin-top: 0.5rem;
  }

  .support {
    display: grid;
    grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
    align-items: start;
    gap: 2rem;
  }
}

.search {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  margin: 0.5rem 0 1rem;
  padding: 0 1rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 12px;
  color: var(--clr-muted);
}

.search:focus-within {
  border-color: var(--clr-primary-light);
}

.search input {
  flex: 1;
  min-width: 0;
  min-height: 48px;
  border: 0;
  outline: none;
  background: none;
  color: var(--clr-text-primary);
  font-size: 1rem;
}

.search input::placeholder {
  color: var(--clr-muted);
}

.faq {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
}

details + details {
  border-top: 1px solid var(--clr-line);
}

details p {
  margin: 0;
  padding: 0.25rem 1.25rem 1.25rem;
}

summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  list-style: none;
  cursor: pointer;
  transition: background 0.2s ease;
}

summary::-webkit-details-marker {
  display: none;
}

summary::after {
  content: '';
  flex: 0 0 9px;
  height: 9px;
  border: solid var(--clr-muted);
  border-width: 0 2px 2px 0;
  transform: rotate(45deg);
  transition: transform 0.25s ease;
}

details[open] summary::after {
  transform: rotate(225deg);
}

summary:hover {
  background: var(--clr-transparent-light);
}

summary:focus-visible {
  outline-offset: -2px;
}

summary {
  min-height: 56px;
  padding: 0.75rem 1.25rem;
  color: var(--clr-text-primary);
  font-weight: 500;
  line-height: 1.4;
}

.contacts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 1rem;
}

.contacts a {
  display: flex;
  gap: 1rem;
  padding: 1.25rem;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  transition: border-color 0.2s ease;
}

.contacts a:hover {
  border-color: var(--clr-border-strong);
}

.contacts img,
.contacts svg {
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  object-fit: contain;
}

.contacts a > span {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.contacts strong {
  color: var(--clr-text-primary);
}

.contact-text {
  color: var(--clr-muted);
  font-size: 0.93rem;
  line-height: 1.45;
}

.contact-action {
  color: var(--clr-primary-light);
  font-size: 0.95rem;
}
</style>
