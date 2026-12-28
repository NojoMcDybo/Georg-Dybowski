# Gestaltung

**Stimmung in drei Wörtern:** ruhig, sachlich, echt

**Idee: Wie Georgs CD-Hüllen.** Ein Foto, eine Farbfläche, der Titel in Großbuchstaben, darunter die Namen in einer zweiten Farbe. So sehen „Once and Again“, „Mobile“ und „Space Between Notes“ aus, und so sehen die drei Seiten aus.

## Fest
Die Navigation des Prototyps: drei Welten nebeneinander, die Pille oben, die Ränder links und rechts, Pfeiltasten und Wischen. Jede Welt ist dabei eine echte Seite mit eigener Adresse.

## Farben
| Welt | CD | Grund | Text | Zweite Farbe |
|---|---|---|---|---|
| Der Künstler | Once and Again | `#E6E9ED` | `#14181C` | `#B83A0C` |
| ChamberJazz | Mobile | `#4F3B30` | `#FBF7F3` | `#E6CBB4` |
| Social | Space Between Notes | `#27455C` | `#FFFFFF` | `#A9CFE8` |

Flächen sind einfarbig, ohne Verlauf, Schatten oder Glaseffekt. Kontrast mindestens 4,5 : 1, große Schrift 3 : 1. Alle Werte stehen in `quelle/css/10-grund.css`.

## Schrift
Saira für Titel und Namen, weil sie der Schrift auf den Hüllen ähnelt. Asap für alles andere. Großbuchstaben nur im Titelbild. Beide liegen auf der Website, Lizenzen in HERKUNFT.md.

## Form
- Überschrift links, Inhalt rechts, auf dem Handy untereinander. Alles steht an denselben zwei Linien.
- Fotos bleiben, wie sie aufgenommen wurden, rechteckig und mit dem Namen des Fotografen.
- Cover sind klein und stehen neben dem Titel, außer bei den CDs selbst. Georgs Fotos sind immer das Größte auf der Seite.
- Solange ein Bild lädt, steht an seiner Stelle eine ruhige Fläche. Die Galerie zeigt sofort das kleine Foto und tauscht es gegen das große, sobald es da ist.
- Linien nur in echten Listen. Ein Knopf nur für das, was man wirklich tun soll, sonst unterstrichene Links.
- Rechtecke ohne Schmuck. Rund ist nur, was auch in echt rund ist: Platte, Teller und die Pille aus dem Prototyp.
- Überschriften nennen, was kommt: „Konzerte“, „CDs“, „Kontakt“.
- Ausgedruckt bleibt nur der Inhalt, schwarz auf weiß. Das Widerrufsformular bekommt ein eigenes Blatt mit Platz zum Ausfüllen (`quelle/css/80-drucken.css`).

## Saiten
Die sechs Saiten von Georgs Gitarre laufen durch die Website. Im Titelfoto liegen sie genau auf den echten Saiten, darunter spannen sie sich weiter bis zum nächsten Foto. So trennen sie auch die Überschriften links vom Inhalt rechts.
- **Gespannt, nicht verziert:** gerade Linien, dünn bis dick wie auf der Gitarre, eine Farbe je Welt, nie über Text und außer im Titelfoto nie über Bildern. Auf dem Handy stehen die sechs nur neben Georgs Namen, sonst fehlt dem Text der Platz. Die Saiten am Rand gibt es überall.
- **Zupfen:** Wer mit der Maus darüberfährt, lässt sie kurz schwingen, ohne Ton. Beim Öffnen schwingen sie einmal leicht an.
- **Seitenwechsel:** An jedem Rand steht eine Saite. Der Zeiger spannt sie, nach 0,72 Sekunden schnellt sie los und die nächste Welt gleitet herein. Beim Wischen liegt sie auf der Naht zwischen den Welten.

## Plattenspieler
Er spielt die Hörproben und steht bei den CDs. Flach gezeichnet, ohne Holz, Glanz und Schatten.
- Die Platte kommt aus ihrer Hülle, die Nadel senkt sich, erst dann beginnt die Musik. Der Tonarm zeigt, wo man im Stück ist, und lässt sich ziehen.
- Ist er nicht im Bild, übernimmt die kleine Leiste unten. Die Musik läuft über alle drei Welten weiter.
- Ohne Hörproben gibt es keinen Plattenspieler.

## Bewegung
Es bewegt sich nur, was in echt auch schwingt, dreht oder gleitet: Saiten, Platte, Tonarm, die Welten. Nichts blendet beim Scrollen ein, nichts bewegt sich dauernd. „Bewegung reduzieren“ schaltet alles ab, bedienen lässt sich trotzdem jede Stelle.

## Was es nicht sein soll
Kitschig oder austauschbar. Eine frühere Fassung war beides, deshalb diese Liste:
- keine Kursivschrift mit Serifen auf Creme, kein Orange als Lichtschein, keine freigestellten Menschen vor Farbverläufen
- keine kleine Zeile über jeder Überschrift, kein `//`, keine Ketten mit Mittelpunkten, keine Pfeile an Links
- keine Überschriften, die wie ein Sinnspruch klingen, keine Dreierreihen, keine Werbesprache
- keine Spielereien ohne Zweck wie Akkorde aus dem Datum, tanzende Noten, schräge Cover oder ein Gartentor. Saiten und Plattenspieler bleiben, weil sie zu Georg gehören und etwas tun.
- keine Kacheln mit Symbolen, keine Notenschlüssel, kein Warenkorb
- keine Menschen in einem Bild, die nicht zusammen fotografiert wurden
