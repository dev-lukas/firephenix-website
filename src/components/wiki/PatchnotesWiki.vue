<template>
  <div class="notes">
    <details v-for="(note, index) in patchnotes" :key="note.id" :open="index === 0">
      <summary>
        <h2>{{ note.title }}</h2>
        <span>{{ note.date }}</span>
      </summary>
      <div class="note-body">
        <div>
          <div class="patchnote-blog" v-html="note.blogContent"></div>
          <img v-for="image in note.images" :key="image" :src="image" class="note-image" alt="" />
        </div>
        <div class="changes">
          <template v-for="group in CHANGE_GROUPS" :key="group.key">
            <section v-if="note[group.key]?.length" :style="{ '--change-color': group.color }">
              <h3>{{ group.label }}</h3>
              <ul>
                <li v-for="item in note[group.key]" :key="item">{{ item }}</li>
              </ul>
            </section>
          </template>
        </div>
      </div>
    </details>
  </div>
</template>

<script setup>
import { ref } from 'vue';

const patchnotes = ref([
  {
    id: 5,
    title: 'v1.3 - Ihr habt die Wahl',
    date: '24. Dezember 2026',
    description: 'Der Community Server, Abstimmungen und eine rundum neue Webseite',
    blogContent: `
      <h3>Der Community Server</h3>
      <p>TTT ist nicht mehr allein! Ab sofort gibt es einen zweiten Server, und was darauf läuft, entscheidet ihr. Zur Wahl stehen Minecraft, Terraria, Palworld, Enshrouded, Satisfactory und Valheim.
        Minecraft gibt es dabei gleich in sechs Varianten: ganz normal, mit Cobblemon oder als All the Mods 10, Prominence II, RLCraft und DeceasedCraft. Wer RLCraft wählt, ist selbst schuld.</p>
      <p>Zum Start schläft der Server noch. Sobald sich <u>vier Leute</u> eine Abstimmung wünschen, geht es los, und das Spiel mit den meisten Stimmen startet danach von selbst.
        Mitspielen darf jeder, der Discord oder TeamSpeak mit seinem Profil verbunden hat. Abstimmen könnt ihr <u>ab Level 6</u>.</p>
      <p>Damit nicht jeden Tag eine andere Gruppe das Spiel wechselt, bleibt ein gewähltes Spiel mindestens 30 Tage. Außer es spielt keiner: Nach fünf Tagen ohne Spieler geht der Server wieder aus und ihr könnt neu wählen.
        Eure Welt bleibt gespeichert. Kommt das Spiel später wieder dran, stimmt ihr ab, ob ihr weiterbaut oder frisch anfangt.</p>
      <p>Zum aktuellen Stand und zur Abstimmung geht es <a href="/gameserver">hier entlang</a>. Alle Regeln stehen unter <a href="/wiki?tab=community">Wissenswert</a>.</p>

      <h3>Minecraft im Profil</h3>
      <p>Für Minecraft tragt ihr euren Namen im Profil unter Verbindungen ein und steht damit sofort auf der Whitelist. Beim ersten Beitreten bekommt ihr im Chat einen Code.
        Gebt ihn innerhalb von sieben Tagen im Profil ein, dann gehört der Name fest zu euch.</p>

      <h3>Alles neu, außer der Startseite</h3>
      <p>Die Startseite mochte ich, die durfte bleiben. Den Rest habe ich neu gebaut. Auf dem PC war bisher viel zu viel leerer Platz, jetzt nutzen die Seiten den ganzen Bildschirm.</p>
      <p>Im Profil findet ihr links ein Menü, und die Kosmetik ist jetzt eine Art Shop: Ihr seht jede Rüstung groß und wisst sofort, ob ihr sie schon habt, abholen könnt oder noch auf Kurs dafür seid.
        Die Ranglisten beginnen mit einem Podium für die Top 10.</p>

      <h3>Mehr Statistiken, mehr Rekorde</h3>
      <p>Die Statistik zeigt euch nun einen Kalender des letzten Jahres und zu welchen Zeiten am meisten los ist. Die Hall of Fame ist von sechs auf <u>zwölf Rekorde</u> gewachsen, auch TTT ist jetzt dabei.
        Dazu kommen der Spieler mit den meisten Rekorden und alle, die eine Season als Phönix beendet haben.</p>
      <p>Einen Fehler muss ich dabei beichten: Die Wochentage in den Statistiken waren um einen Tag verschoben. Wer sich über seine fleißigen Sonntage gewundert hat, das waren Montage.</p>

      <h3>Und jetzt ihr</h3>
      <p>Wünscht euch eine Abstimmung und holt eure Leute dazu. Wenn euch ein Spiel fehlt oder etwas nicht klappt, schreibt mir!</p>
      <p>Frohe Weihnachten euch allen, und viel Spaß beim Zocken über die Feiertage!</p>
      <p>Lukas ~ Admin</p>
    `,
    images: [],
    added: [
      'Community Server mit Minecraft, Terraria, Palworld, Enshrouded, Satisfactory und Valheim',
      'Abstimmungen über Spiel, Variante und Welt ab Level 6',
      'Minecraft Account mit dem Profil verbinden',
      'Podium für die Top 10 der Ranglisten',
      'Sechs weitere Rekorde und die Phönixe vergangener Seasons in der Hall of Fame',
      'Aktivitätskalender, Stoßzeiten und TTT Werte in der Statistik',
      'Seite zum Community Server unter Wissenswert',
    ],
    changed: [
      'Alle Seiten außer der Startseite neu gestaltet und für große Bildschirme angepasst',
      'Profil mit Menü und neuer Kosmetik-Seite',
      'Neue Bilder auf der TTT Seite',
      'Anleitung für die Counter-Strike Texturen überarbeitet',
      'Bilder und Video verkleinert: 13 statt 60 MB, die Seite lädt schneller',
    ],
    fixed: [
      'Wochentage in den Statistiken waren um einen Tag verschoben',
      'Spielersuche in der Rangliste springt wieder auf die erste Seite',
      'Beim Suchen im FAQ öffnete sich die falsche Antwort',
    ],
    removed: [],
  },
  {
    id: 4,
    title: 'v1.2 - Season 2',
    date: '31. Mai 2026',
    description: 'Season Reset, neue TTT Belohnungen und ein enger verzahnter Gameserver',
    blogContent: `
      <h3>Season 2 ist da!</h3>
      <p>Die erste Season ist vorbei, der Reset ist passiert und damit startet FirePhenix in Season 2. Erstmal: <u>Gratulation an Felix</u> für Platz 1 und den ersten Apex-Channel!
        Das ist genau die Art von Grind, für die dieses Season-System gedacht war. Wobei natürlich so einige erstaunlich viel alleine auf dem Discord nachgedacht haben :) </p>
      <p>Ebenfalls Glückwunsch an Daraion, der es am Ende noch knapp in den Phönix-Rang geschafft hat! Ich freue mich ehrlich, dass die erste Season tatsächlich etwas Spannung reingebracht hat.
        Jetzt geht es wieder bei null los, mit neuen Belohnungen, neuer TTT Skin-Reihe und hoffentlich wieder ein paar neuen überraschenden Platzierungen.</p>

      <h3>Neue Rangverteilung</h3>
      <p>Für Season 2 wurden die Zeiten der verschiedenen Ränge angepasst. Ziel ist eine bessere Verteilung über die komplette Season hinweg:
        Weniger Stau in einzelnen Bereichen, ein saubererer Weg durch die Divisionen und ein Phönix-Rang, der sich weiter besonders anfühlt. Letzte Season hat tatsächlich niemand Diamond erreicht!
        Deswegen werden nun die Zeiten bis Phönix nach unten angepasst. </p>

      <h3>TTT rückt näher an FirePhenix</h3>
      <p>Der TTT Server ist jetzt deutlich enger mit dem Rest von FirePhenix verbunden. Wins, gespielte Runden, Kills und weitere Werte können nun getrackt werden.
        Damit bekommen Profile und Achievements mehr Substanz und TTT ist nicht mehr nur ein separater Server nebenher, sondern ein richtiger Teil des Systems.</p>
      <p>Außerdem wurden Addons aktualisiert und der Server insgesamt poliert. Map-Voting funktioniert ordentlich, Skinshop Controls im HUD sichtbar, Farben in GUI einstimmig. Das sind viele kleine Dinge unter der Haube, aber zusammen sollte sich TTT stabiler,
        runder und einfach fertiger anfühlen.</p>

      <h3>Games Seite und Serverstatus</h3>
      <p>Die Games-Seite hat einen neuen Anstrich bekommen. Neben TTT gibt es dort jetzt mehr Platz für Community-Content wie Modlisten, Gruppen und andere Dinge,
        die aus der Community selbst kommen. Wenn ihr eigene Inhalte habt, die dort hingehören, gebt sie gerne weiter.</p>
      <p>Zusätzlich gibt es nun einen Live-Status für den TTT Server. So seht ihr direkt, ob der Server online ist, welche Map läuft und ob gerade jemand spielt.</p>

      <h3>Ember Update</h3>
      <p>Ember wurde ebenfalls überarbeitet. Der eigene Frag-Ember-Channel ist weg; stattdessen antwortet Ember jetzt auf Erwähnungen mit @ und ist besser in Commands integriert.
        Das sollte sich natürlicher anfühlen und den Discord etwas aufgeräumter halten. Rangstatus und Season Ränge könnt ihr Ember jetzt alles abfragen oder per Command erhalten.</p>

      <h3>Abschluss</h3>
      <p>Season 1 war ein guter Run! Season 2 ist jetzt der Punkt, an dem das Ganze mehr zusammenwächst: Webseite, Ranking, Discord und TTT greifen stärker ineinander. Während die jetzigen Änderungen mehr QoL und Stabilität bringen,
      Könnt ihr während der Season noch mit einen paar weiteren Content Updates und eventuell sogar zusätzlichen Belohnungen für dieses Season rechnen!
        Danke an alle, die gespielt, Feedback gegeben oder einfach mitgezogen haben. Viel Spaß in Season 2!</p>
      <p>Lukas ~ Admin</p>
    `,
    images: [],
    added: [
      'Season 2 mit Reset und neuer Rangliste',
      'Neue Season-Belohnungen und TTT Skin-Reihe',
      'TTT Tracking für Wins, Runden, Kills und weitere Werte',
      'Live-Status des TTT Servers auf der Games-Seite',
      'Community-Content Bereich für Modlisten, Gruppen und eigene Inhalte',
      'Ember Antworten über @ Erwähnungen und Command-Integration',
    ],
    changed: [
      'Zeitanforderungen der Season-Ränge für eine bessere Rangverteilung angepasst',
      'TTT Server enger mit Webseite, Profilen und Achievements verzahnt',
      'TTT Addons aktualisiert und Server weiter poliert',
      'Games-Seite neu gestaltet',
      'Ember braucht keinen eigenen Discord-Channel mehr',
    ],
    fixed: [],
    removed: [
      'Eigener Frag-Ember-Channel',
    ],
  },
  {
    id: 3,
    title: 'v1.1 - Frischer Wind',
    date: '29. März 2026',
    description: 'Neues Design, neue Statistiken und die Hall of Fame',
    blogContent: `
      <h3>Ein frischer Anstrich</h3>
      <p>Die Webseite hat einiges an Liebe bekommen! Von einer neuen Navigation über verbesserte Statistiken bis hin zu einer komplett überarbeiteten Kosmetik-Seite — es gibt viel zu entdecken.
        Die Seite fühlt sich insgesamt deutlich flüssiger und moderner an.</p>

      <h3>Neue Statistiken</h3>
      <p>Euer Profil zeigt jetzt deutlich mehr Informationen an! Die <u>aktuelle Login-Streak</u> ist nun sichtbar, zusammen mit eurem Rekord.
        Dazu gibt es eine <u>Tagesübersicht</u> und eine <u>Plattform-Verteilung</u> die zeigt, wie sich eure Zeit auf Discord und TeamSpeak aufteilt.
        Auf Spielerprofilen seht ihr außerdem seit wann jemand dabei ist.</p>

      <h3>Hall of Fame</h3>
      <p>Neu in der Rangliste: der <u>Hall of Fame</u> Tab! Hier werden die Besten der Community in sechs Kategorien geehrt —
        von der längsten Streak über die meisten Achievements bis hin zum ältesten Mitglied. Schafft ihr es aufs Podium?</p>

      <h3>Kosmetik</h3>
      <p>Die Kosmetik-Seite im Profil wurde komplett überarbeitet. Die Rang-Embleme zeigen jetzt euren Fortschritt in einer übersichtlichen Reihe,
        und die TTT Skins werden in einem schicken Showcase präsentiert der Lust auf mehr macht.</p>
      <p>Lukas ~ Admin</p>
    `,
    images: [],
    added: [
      'Desktop Navigation mit Logo und Menüpunkten',
      'Hall of Fame Tab mit 6 Kategorien',
      'Login-Streak, Tageszeit und Plattform-Verteilung im Profil',
      '"Mitglied seit" Badge auf Spielerprofilen',
      'Cookie-Banner',
    ],
    changed: [
      'Kosmetik-Seite komplett überarbeitet',
      'Moderneres und flüssigeres Seitengefühl',
      'Seasonrangliste: sanfterer Phönix-Glow',
    ],
    fixed: [
      '"Studen" Tippfehler zu "Stunden" korrigiert',
    ],
    removed: [],
  },
  {
    id: 2,
    title: 'v1.0.1',
    date: '13. Juni 2025',
    description: 'Bugfixes und kleine Verbesserungen für die neue Webseite',
    blogContent: `
      <h3>QoL und Bugfixes</h3>
      <p>Seit Launch gab es einige kleine Verbesserungen und Fehler die behoben wurden.</p>
      <p>Ember wurde etwas verbessert und sollte nun auf Fragen besser eingehen und sich nicht im Kreis drehen. Einige Texte auf der Webseite wurden angepasst.
      Kleinere Fehler die auftraten wurden behoben.</p>
      <p>Vielen Dank an alle die Feedback gegeben haben und Fehler gemeldet haben!</p>
      <p>Lukas ~ Admin</p>
     `,
    images: [],
    added: [],
    changed: [
      'Mitglieder-Channel heißen nun sinnvoller Prestige-Channel',
      'Verbesserte Ember Interaktion',
      'Kleinere Textanpassungen auf der Webseite',
      'Heatmap Farben wurden verbessert',
    ],
    fixed: [
      'Kurzzeitige falsche Rangzuweisung zu Level I',
      'Falsche Zeitangabe zum Levelup im Profil-Tab',
      'Profil-Settings werden bei einem Merge nicht mehr überschrieben',
    ],
    removed: [],
  },
  {
    id: 1,
    title: 'v1.0 - FirePhenix Rebirth',
    date: '1. Juni 2025',
    description: 'Großer Neuanfang mit vielen neuen Features und Verbesserungen',
    blogContent: `
      <h3>Ein völliger Neuanfang!</h3>
      <p>Wie ihr in den letzten Monaten eventuell mitbekommen habt, ist seit dem Server-Umzug letzten Herbst nicht viel passiert. Die Webseite war längere Zeit offline, dem TeamSpeak Server fehlten
        Icons und noch einige weitere kleinere Mäkeligkeiten traten auf, ohne viel Bewegung außer einigen kleinen Hotfixen.</p>
      <p>Das ganze war einem Rewrite der meisten wichtigsten Komponenten von FirePhenix zu Schulden. Dabei blieb einfach wenig Zeit für Legacy-Support, was sowohl meines eher stressigen Alltags
        aber auch einfach einem Blick auf die ablösenden Systeme zu verschulden war.</p>
      <p>Nun ist es aber endlich soweit! Ich hoffe ihr verzeit. Kommen wir zu den endlosen Änderungen:</p>
      <h3>Webseite</h4>
      <p>Wenn ihr diese Patchnotes lest, seit ihr bereits auf der neuen Webseite! Glückwunsch! Ihr erkennt wahrscheinlich sehr schnell, dass die gesamte Seite völlig neu ist.
        Nicht nur technisch wurde diese grunderneuert, sie hat auch einen neuen Anstrich erhalten. Im Sinne der Augen der meisten ist die Seite jetzt in einem Dark Theme designed.
        Im Sinne des FirePhenix Themes ist nun ein feuriges Orange die Akzentfarbe geworden. Ich hoffe Sie gefällt!</p>
      <p>Während die alte Webseite auf mobilen Geräten nicht wirklich gut aussah oder überhaupt funktionierte, ist die neue Webseite nun auch für mobile Geräte optimiert.</p>
      <p>Weiterhin kam natürlich auch neue Funktionalität hinzu. Die Rankingseite und -liste wurde völlig überarbeitet. Wir bieten neue Achievements an, neue Metriken zum bestaunen
        und generell ein deutlich polierteres und integriertes Interface für das Rankingsystem!</p>
      <p>Das eigene Profil wurde überarbeitet. Dabei sind ein paar Funktionen verschwunden, neue sind aber dafür auch hinzugekommen! Der Login, nun wieder durch Steam OpenID, 
        ist deutlich sicherer und gibt eine einfache Verbindung zu Steam basierten Game-Servern her. Den alten Move-Blocker, jetzt Move-Shield, kann man einfacher denje aktivieren
        und deaktivieren. Accounts sind bequemer zu verbinden. Man muss keinen Channel mehr betreten, man erhält einfach einen Einmal-Code per Nachricht. Desweiteren ist eine
        Channel-Erstellung nun kinderleicht.
      </p>  
      <h3>TeamSpeak</h3>  
        Wo wir bei Channel-Erstellungen bereits sind: <u>Eigene, permanente Channel im oberen Bereich sind nun für jeden möglich</u>. Was vorher nur handselektierte Nutzer erhalten hatten, ist nun
        für jeden erreichbar. Da FirePhenix ein Passions Projekt von mir ist, möchte ich weder Spieler ausschließen von solchen grundlegenden Funktionen, noch Geld verlangen für irgendein Service.</p>
      <p>Permanente Channel sind jetzt bequem im Profil für jeden erstellbar, der Prestige I erreicht hat. Also keine Sorge, es bleibt etwas exklusives für den Community-Kern.</p>
      <p>Gleichzeitig verabschieden wir uns von Gruppen-Channel. Diese sind nun nicht mehr verfügbar. Das ganze war einfach zu unübersichtlich und wurde selten genutzt.
        Desweiteren sorgte der Icon-Upload für eine sehr ungleiche Icon-Qualität auf dem Server und für noch ein weiteres Icon.</p>
      <p>Bei dem Icon-Chaos bleibend, wird auch der Icon-Picker entfernt. Ich bin ein großer Befürworter von einem kreativen Ausleben, aber 3 weitere Icons, neben Gruppen, Channel, Rang Icon
        und 3 myTeamSpeak Icons sorgte für bis zu 9 Icons. Da blicken neue Spieler nicht durch was für was steht, und ohne Ultra-Wide Monitor kann man die sowieso nicht sehen /s.
        Ich möchte zurück zu grundlegenden Icons welche, neben den myTeamSpeak Icons, wirkliche Funktionalität darstellen. Deswegen wurden auch alle weiteren extra Icons (Altes Eisen, e.t.c)
        in die Achievements verlagert.</p>
      <p>Natürlich gibt es aber auch noch mehr neues! Zum einen hat der TeamSpeak endlich wieder FileTransfer! Lange ausgeschaltet, ist er wieder verfügbar. Entnehmt die Upload-Qoutas für Spieler
        bitte der Rangtabelle ein Klick weiter unter Rangsystem. Beachtet auch dass der FileTransfer <u>kein Speicher ist</u>. Dateien werden aus diesem regelmäßig automatisch gelöscht 
        um die VPS Festplatte nicht volllaufen zulassen.</p>
      <p>Desweiteren gibt es nun ein neues Tier an Channeln. <i>Apex-Channel</i>. Dies sind nun die neuen Channel die ganz oben thronen. Wie ihr diese erhaltet, erfahrt ihr gleich. Prinzipiell sind sie
        aber für jeden erreichbar.
      <h3>Rangsystem</h3>
      <p>Das Rangsystem wurde von mir völlig neu geschrieben. Prinzipiell ändert sich an der funktionsweise auch nichts. Das Rangsystem trackt eure Zeit die ihr auf FirePhenix Voice-Channel verbringt
        und ihr steigt Level auf wie gewohnt. Die Anforderungen sind gleich geblieben und ihr habt natürlich eure Zeit und Stats behalten. Das ganze war eher technisch bedingt, da das TSN.Net Rankingsystem,
        welches wir vorher verwendet haben, einige technische Limitationen für mich aufweiste und einen alten PHP-Techstack mitbrachte.</p>
      <p>Da das Rangsystem nun aber von mir selbst geschrieben wurde, kann ich es auch besser anpassen und erweitern. Einen Blick darauf, was nun alles möglich ist, zeigen die neuen Heatmap Stats, Login-Streaks
        und die wohl größte Änderung des neuen Rangsystems: <u>Seasons</u>.</p>
      <p>Seien wir ehrlich: Erik schnappt niemand mehr den Platz Eins weg, außer er gönnt sich mehrere, vielleicht so 10, Sabbaticals. Das ist für jeden mit einer Ash Ketchum Mentalität "Ich will der Allerbeste sein" natürlich Schade.
        Deswegen gibt es nun ein Seasonales System zusätzlich dazu. Das seasonale System ist prinzipiell dasselbe wie das normale Rangsystem, bloß auf ein Jahr limitiert. Keine Angst, es ersetzt nicht das Rangsystem,
        es ist einfach zusätzlich. Im Gegensatz zu den 25 Leveln gibt es nur 6 Divisionen. In diesen steigt ihr mit der Zeit auf und die oberste Phönix Division wird aus den besten 15 Spielern gebildet.
        Genaueres könnt ihr im Season Tab nachlesen.</p>
      <p>Die Seaons habe, im Gegensatz zu dem Rangsystem, keinen Einfluss auf euere Rechte und Befugnisse. Alles was ihr am Ende einer Season erhaltet ist rein kosmetisch. Neben dem Ruhm versteht sich. In der ersten Season gibt es Profilrahmen für die Webseite und Game-Server Skins.</p>
      <p>Sowohl der beste Spieler der Season, als auch jeder Spieler der Prestige V erreicht hat, erhält einen <i>Apex Channel</i>. Ganz oben thronend ist es die ultimative Belohnung und der Beweis, dass dieser
        Spieler an der Spitze der FirePhenix Community steht.</p>
      <p>Eine weitere Möglichkeit bot sich an, mit einem neuen Rangsystem. Dieses hat nun auch eine volle Unterstützung für:</p>
     <h3>Discord</h3>
     <p>Von einem absoluten Notfall-Ort in Zeiten wo der TeamSpeak nicht erreichbar ist, wurde der Discord nun aufpoliert. Versteht mich nicht falsch, ich will auf keinen Fall TeamSpeak
        ablösen. Nichts liegt mir ferner. Aber mit der Zeit nutzen immer mehr Leute Discord und da sollte FirePhenix einen anbieten.</p>
     <p>Der Discord sollte in den meisten Fällen Feature-Parität mit dem TeamSpeak haben. Das bedeutet, dass ihr die gleichen Rechte und Möglichkeiten habt wie im TeamSpeak. Move-Rechte, Move-Shields
        Channel-Erstellung mit den zusätzlichen Benefits von Discord (Sticker, Streaming, Soundboard), aber natürlich auch seinen Nachteilen (Datenschutz, Resourcennutzung). Das Rangsystem trackt eure Zeit genauso.</p>
     <p>Als extra Feature bietet der Discord auch einen 'Frag Ember' Channel. Hier könnt ihr der netten Phönix-KI Ember fragen stellen, die sie nach bestem gewissen beantwortet. Ohne Gewähr versteht sich.</p>
     <p>Beachtet aber, dass ihr, um euren TeamSpeak Rang auf Discord zu erhalten, den Discord Account und euren TeamSpeak Account verbinden müsst. Das ganze ist kinderleicht bei Mein Profil zu machen.</p>
     <p>Mit den Änderungen kann ich stolz nun sagen, dass der Discord der offizielle FirePhenix Discord ist. Mich werdet ihr aber wohl trotzdem meist eher auf dem TeamSpeak antreffen. Die Moderation von dem Discord Server übernimmt Flippster98, Philip.</p>
     <h3>TTT Server</h3>
     <p>Schon fast eine Legende mit vielen guten erlebten Zeiten, ist der TTT Server nun auch wieder da! Mit allen alten, heißgeliebten Features. Alte Maps, angepasste Waffen, Skins und natürlich Gambling!
        Das ganze poliert unter der Haube mit TTT2 als Grundstein, aber ohne neue Rollen. Just the Basics. Traitor, Detective, Innocent. Ich hoffe ihr könnt so und auf LAN-Partys viel Spaß damit haben!</p>
     <p>Desweiteren ist die Season Eins Belohnung TTT Skins! Ihr könnt sie bereits im Ingame Shop begutachten. Nach Ende der Season könnt ihr Sie dann in eurem Profil einlösen.</p>
     <h3>Abschlussworte</h3>
     <p>So, das war eine Menge Text! Ich hoffe es sind einige Features dabei, die euch erfreuen können, ich habe sicher auch einige vergessen. Ich hoffe ihr habt viel Spaß mit dem FirePhenix Rebirth!</p>
     <p>Wenn ihr Bugs findet, Fragen habt oder sonstige Anliegen, pm me!</p>
     <p>Lukas ~ Admin</p>
     `,
    images: [],
    added: [
      'Neues Website Design',
      'Neuer Website Techstack',
      'Mobile Layout',
      'Steam OpenID Login',
      'TTT-Server',
      'Discord-Server',
      'Discord-Rankingsystem',
      'Permanente Channel',
      'Seasons',
      'Apex-Channel',
      'FileTransfer',
      'Seasonale Belohnungen',	
    ],
    changed: [],
    fixed: [],
    removed: [
      'TeamSpeak Login',
      'Gruppen-Channel',
      'Icon-Picker',
    ],
  },
]);

const CHANGE_GROUPS = [
  { key: 'added', label: 'Hinzugefügt', color: 'var(--clr-success)' },
  { key: 'changed', label: 'Geändert', color: 'var(--clr-primary-light)' },
  { key: 'fixed', label: 'Behoben', color: '#6db3ff' },
  { key: 'removed', label: 'Entfernt', color: 'var(--clr-danger)' },
];
</script>

<style scoped>
.notes {
  display: grid;
  gap: 1rem;
}

details {
  background: var(--clr-surface);
  border: 1px solid var(--clr-border);
  border-radius: 16px;
  overflow: hidden;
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
  min-height: 68px;
  padding: 0.9rem 1.5rem;
}

summary h2 {
  flex: 1;
  margin: 0;
}

summary span {
  color: var(--clr-muted);
  font-size: 0.93rem;
}

.note-body {
  padding: 0.5rem 1.5rem 1.5rem;
}

.patchnote-blog :deep(h3) {
  margin: 1.75rem 0 0.6rem;
}

.patchnote-blog :deep(h3:first-child) {
  margin-top: 0;
}

.patchnote-blog :deep(u) {
  color: var(--clr-primary-light);
  text-decoration: none;
}

.patchnote-blog :deep(ul) {
  margin-bottom: 1rem;
  padding-left: 1.2rem;
}

.note-image {
  width: 100%;
  margin-top: 1.5rem;
  border-radius: 12px;
}

.changes {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 1.75rem;
  margin-top: 2rem;
  padding-top: 1.5rem;
  border-top: 1px solid var(--clr-line);
}

.changes h3 {
  margin: 0 0 0.6rem;
  color: var(--change-color);
  font-size: 1rem;
}

.changes ul {
  padding-left: 1.1rem;
  font-size: 0.95rem;
}

.changes li {
  margin-bottom: 0.35rem;
}

.changes li::marker {
  color: var(--change-color);
}

@media (min-width: 1500px) {
  .note-body {
    display: grid;
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    align-items: start;
    gap: 3rem;
  }

  .changes {
    grid-template-columns: minmax(0, 1fr);
    margin-top: 0;
    padding: 0 0 0 2rem;
    border-top: 0;
    border-left: 1px solid var(--clr-line);
  }

  .patchnote-blog :deep(p) {
    max-width: 90ch;
  }
}

@media (max-width: 600px) {
  summary {
    padding: 0.9rem 1rem;
  }

  .note-body {
    padding: 0.5rem 1rem 1.25rem;
  }
}
</style>
