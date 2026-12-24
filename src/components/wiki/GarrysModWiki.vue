<template>
  <div class="guide">
    <p>
      Siehst du auf dem TTT Server lila Texturen? Dann fehlen dir die Inhalte von Counter-Strike: Source. In vier
      Schritten lädst du sie kostenlos herunter und bindest sie in Garry's Mod ein. Der Download ist etwa 2 GB groß.
    </p>

    <ol class="steps">
      <li>
        <h2>SteamCMD herunterladen</h2>
        <p>SteamCMD ist ein kleines Programm von Valve, mit dem du die Texturen herunterladen kannst.</p>
        <ol class="actions">
          <li>
            <a class="download" href="https://steamcdn-a.akamaihd.net/client/installer/steamcmd.zip">
              <font-awesome-icon :icon="['fas', 'download']" /> steamcmd.zip herunterladen
            </a>
          </li>
          <li>Entpacke die Datei in einen eigenen, leeren Ordner.</li>
          <li>
            Öffne <code>steamcmd.exe</code>. Ein schwarzes Fenster geht auf und aktualisiert sich. Warte, bis dort
            <code>Steam&gt;</code> steht.
          </li>
        </ol>
        <p class="note">
          Mehr zum Programm steht in der
          <a href="https://developer.valvesoftware.com/wiki/SteamCMD" target="_blank" rel="noopener noreferrer"
            >Valve Developer Community</a
          >.
        </p>
      </li>

      <li>
        <h2>Texturen herunterladen</h2>
        <p>Gib diese drei Befehle nacheinander in das schwarze Fenster ein und bestätige jeden mit Enter.</p>
        <ol class="actions">
          <li>
            Lege den Zielordner fest. Darauf kommt keine Bestätigung, das ist normal.
            <CodeLine code="force_install_dir ./Css/" />
          </li>
          <li>
            Melde dich anonym an, dafür brauchst du keinen Account.
            <CodeLine code="login anonymous" />
          </li>
          <li>
            Starte den Download und warte, bis er abgeschlossen ist.
            <CodeLine code="app_update 232330" />
          </li>
        </ol>
      </li>

      <li>
        <h2>Ordner kopieren</h2>
        <ol class="actions">
          <li>
            Öffne den Ordner <code>Css</code>. Er liegt jetzt neben <code>steamcmd.exe</code>. Kopiere daraus den Ordner
            <code>cstrike</code>.
          </li>
          <li>
            Füge ihn in deinen Garry's Mod Ordner ein:
            <CodeLine code="steam\steamapps\common\GarrysMod\" />
          </li>
          <li>
            Danach gibt es diesen Ordner:
            <CodeLine code="steam\steamapps\common\GarrysMod\cstrike" />
          </li>
        </ol>
      </li>

      <li>
        <h2>In Garry's Mod einbinden</h2>
        <ol class="actions">
          <li>
            Öffne diese Datei mit einem Texteditor:
            <CodeLine code="steam\steamapps\common\GarrysMod\garrysmod\cfg\mount.cfg" />
          </li>
          <li>
            Trage den Ordner <code>cstrike</code> ein. Ersetze dabei <code>{Dein Steam Bibliothek Pfad}</code> durch den
            Ordner, in dem dein Steam installiert ist.
            <CodeLine :code="MOUNT_CFG" />
          </li>
          <li>Speichere die Datei und starte Garry's Mod neu. Die lila Texturen sollten verschwunden sein.</li>
        </ol>
      </li>
    </ol>

    <p>Klappt etwas nicht? Dann hilft dir <router-link to="/wiki?tab=team">unser Team</router-link> gerne weiter.</p>
  </div>
</template>

<script setup lang="ts">
import CodeLine from './CodeLine.vue';

const MOUNT_CFG = String.raw`"mountcfg"
{
    "cstrike"	"{Dein Steam Bibliothek Pfad}\steamapps\common\GarrysMod\cstrike"
//	"tf"		"C:\mytf2server\tf"
}`;
</script>

<style scoped>
/* A guide is read from top to bottom, so it stays one column on every screen */
.guide {
  max-width: 1000px;
}

ol {
  list-style: none;
}

.steps {
  margin: 1.75rem 0;
  counter-reset: step;
}

.steps > li {
  position: relative;
  padding: 0 0 2.5rem 4rem;
  counter-increment: step;
}

.steps > li::before {
  content: counter(step);
  position: absolute;
  top: 0;
  left: 0;
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--clr-primary);
  color: #1a1000;
  font-size: 1.1rem;
  font-weight: 700;
}

/* Connects the step with the next one */
.steps > li:not(:last-child)::after {
  content: '';
  position: absolute;
  top: 48px;
  bottom: 8px;
  left: 19px;
  width: 2px;
  background: var(--clr-border-strong);
}

.steps h2 {
  display: flex;
  align-items: center;
  min-height: 40px;
  margin: 0 0 0.4rem;
  font-size: 1.4rem;
}

.actions {
  counter-reset: action;
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
}

.actions li {
  position: relative;
  padding: 1rem 1.25rem 1rem 3.25rem;
  color: var(--clr-text-primary);
  counter-increment: action;
}

.actions li + li {
  border-top: 1px solid var(--clr-line);
}

.actions li::before {
  content: counter(action, lower-alpha) ')';
  position: absolute;
  left: 1.25rem;
  color: var(--clr-primary-light);
  font-weight: 600;
}

.actions :deep(.code-line) {
  margin: 0.6rem 0 0.2rem;
}

.actions li > code {
  padding: 0.1rem 0.4rem;
  border-radius: 5px;
  background: var(--clr-surface-2);
  font-family: Consolas, Monaco, monospace;
  font-size: 0.92em;
}

.download {
  color: var(--clr-primary-light);
  font-weight: 600;
}

.note {
  margin: 0.75rem 0 0;
  color: var(--clr-muted);
  font-size: 0.92rem;
}

@media (max-width: 600px) {
  .steps > li {
    padding-left: 0;
  }

  .steps > li:not(:last-child)::after {
    display: none;
  }

  .steps h2 {
    padding-left: 3.25rem;
  }
}
</style>
