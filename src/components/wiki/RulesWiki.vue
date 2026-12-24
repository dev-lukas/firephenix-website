<template>
  <div class="rules">
    <section>
      <h2>Allgemeine Regeln</h2>
      <ol>
        <li>Respektiere alle Mitglieder. Beleidigungen, Diskriminierung oder Mobbing sind strengstens untersagt.</li>
        <li>Spam, Flooding und Werbung (auch für andere Server) sind verboten.</li>
        <li>Benutze angemessene Nicknamen und Profilbilder.</li>
        <li>Das Teilen oder Übertragen von illegalen, anstößigen oder urheberrechtlich geschützten Inhalten/Dateien ist verboten.</li>
        <li>Keine Fremdwerbung oder Affiliate-Links.</li>
        <li>Keine Viren, Schadsoftware oder schädliche Links verbreiten.</li>
        <li>Private Daten dürfen nicht ohne Zustimmung weitergegeben werden.</li>
        <li>Das Team behält sich vor, geteilte Inhalte zu prüfen und ggf. zu entfernen.</li>
        <li>Soundboards sind erlaubt, solange sie andere nicht stören.</li>
        <li>Das Ausnutzen von Sicherheitslücken und Bugs innerhalb von Discord, TeamSpeak und Website ist nicht erlaubt.</li>
        <li>Extremes AFK-Farmen für das Rangsystem ist untersagt. Wenn du planst, mehrere Stunden nicht am PC zu sein, verlasse bitte die Sprachkanäle.</li>
      </ol>
    </section>
    <section>
      <h2>Garry's Mod TTT</h2>
      <ol>
        <li>Random-Killing (RDM) ist verboten. Töte nur mit Verdacht oder Beweis!</li>
        <li>Meta-Gaming, Ghosting und Cheating sind strengstens untersagt.</li>
        <li>Das Ausnutzen von Bugs oder Glitches ist verboten.</li>
        <li>Kein gezieltes Trollen oder Sabotieren des Spielspaßes anderer.</li>
      </ol>

      <p class="notice">
        <font-awesome-icon :icon="['fas', 'triangle-exclamation']" />
        Bei Verstößen gegen die Regeln behält sich das Team Sanktionen bis hin zum permanenten Ausschluss vor.
      </p>
    </section>
  </div>
</template>

<style scoped>
.rules {
  display: grid;
  align-items: start;
  gap: 2.25rem 1.5rem;
}

section h2 {
  margin-top: 0;
}

@media (min-width: 1500px) {
  .rules {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

ol {
  counter-reset: rule;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  list-style: none;
}

li {
  display: grid;
  grid-template-columns: 1.6rem minmax(0, 1fr);
  gap: 0.9rem;
  padding: 0.9rem 1.25rem;
  counter-increment: rule;
}

li + li {
  border-top: 1px solid var(--clr-line);
}

li::before {
  content: counter(rule);
  color: var(--clr-primary-light);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.notice {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  max-width: none;
  margin: 1.5rem 0 0;
  padding: 1rem 1.25rem;
  border-radius: 12px;
  background: var(--clr-primary-transparent);
  color: var(--clr-text-primary);
}

.notice svg {
  color: var(--clr-primary-light);
  font-size: 1.2rem;
}
</style>
