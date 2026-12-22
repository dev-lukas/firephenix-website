<template>
  <div>
    <p>
      Siehst du auf dem TTT Server lila Texturen? Dann fehlen dir die Inhalte von Counter-Strike: Source.
      So installierst du sie:
    </p>
    <ol>
      <li>
        <h2>Grundlegende SteamCMD Installation</h2>
        <p>
          Zunächst benötigen wir ein Programm namens SteamCMD. SteamCMD ist eine Version des Steam-Clients, die speziell für die
          Installation von dedizierten Servern in einer Befehlszeilenschnittstelle entwickelt wurde. In diesem Fall können wir es für
          Texturen verwenden, die in unserem Spiel genutzt werden. Es ist über die Valve Developer Community verfügbar:
        </p>
        <p>
          <a href="https://developer.valvesoftware.com/wiki/SteamCMD" target="_blank" rel="noopener noreferrer">
            <font-awesome-icon :icon="['fas', 'download']" /> steamcmd.zip herunterladen
          </a>
        </p>
        <p>
          Entpacke die Datei in einem separaten Ordner und öffne sie. Das SteamCMD wird sich aktualisieren.
          Warte, bis die Aktualisierung abgeschlossen ist.
        </p>
      </li>
      <li>
        <h2>Herunterladen der Counter-Strike Texturen</h2>
        <p>Wir verwenden drei Befehle, um die Dateien herunterzuladen. Der erste Befehl lautet:</p>
        <CodeLine code="login anonymous" />
        <p>Der zweite Befehl gibt keine Bestätigung, dass er ausgeführt wurde:</p>
        <CodeLine code="force_install_dir ./Css/" />
        <p>Der dritte Befehl startet den Download der CSS-Dateien (ca. 2 GB). Warte bis zum Abschluss.</p>
        <CodeLine code="app_update 232330" />
      </li>
      <li>
        <h2>Verschieben der Dateien</h2>
        <p>Der Ordner, in den wir einige Dateien einfügen werden:</p>
        <CodeLine code="steam\steamapps\common\garrysmod\" />
        <p>
          Gehe zum Ordner "css", der sich im extrahierten SteamCMD-Ordner befindet (das sind die heruntergeladenen Dateien), und
          suche nach einem "csstrike"-Ordner. Kopiere ihn in den Garrys Mod-Ordner. Das sollte schlussendlich so aussehen:
        </p>
        <CodeLine code="steam\steamapps\common\garrysmod\csstrike" />
      </li>
      <li>
        <h2>Mounten der Dateien</h2>
        <p>Zum Schluss müssen wir die Dateien mounten. Finde in deiner Steam-Installation die folgende cfg-Datei:</p>
        <CodeLine code="steam\steamapps\common\GarrysMod\garrysmod\cfg\mount.cfg" />
        <p>Bearbeite die cfg-Datei und füge "csstrike" hinzu:</p>
        <CodeLine :code="MOUNT_CFG" />
      </li>
    </ol>
  </div>
</template>

<script setup lang="ts">
import CodeLine from './CodeLine.vue';

const MOUNT_CFG = String.raw`"mountcfg"
{
    "cstrike"	"{Dein Steam Bibliothek Pfad}\steamapps\common\GarrysMod\csstrike"
//	"tf"		"C:\mytf2server\tf"
}`;
</script>

<style scoped>
ol {
  margin-top: 1.5rem;
  counter-reset: step;
  list-style: none;
}

li {
  position: relative;
  padding: 0 0 1.5rem 3.5rem;
  counter-increment: step;
}

li::before {
  content: counter(step);
  position: absolute;
  top: 0;
  left: 0;
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: var(--clr-primary-transparent);
  color: var(--clr-primary-light);
  font-weight: 700;
}

li h2 {
  display: flex;
  align-items: center;
  min-height: 36px;
  margin: 0 0 0.6rem;
}

@media (min-width: 1500px) {
  ol {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1.5rem 3.5rem;
  }
}

@media (max-width: 600px) {
  li {
    padding-left: 0;
  }

  li h2 {
    padding-left: 3rem;
  }
}
</style>
