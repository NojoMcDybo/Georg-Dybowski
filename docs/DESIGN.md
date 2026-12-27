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
- Linien nur in echten Listen. Ein Knopf nur für das, was man wirklich tun soll, sonst unterstrichene Links.
- Überschriften nennen, was kommt: „Konzerte“, „CDs“, „Kontakt“.

## Bewegung und Ton
- Die Welten gleiten zur Seite, wie im Prototyp.
- Bei einer Hörprobe rutscht die CD aus der Hülle und dreht sich, solange sie spielt. Sie spielt über alle drei Welten weiter.
- Sonst bewegt sich nichts. „Bewegung reduzieren“ schaltet auch das ab.

## Was es nicht sein soll
Kitschig oder austauschbar. Eine frühere Fassung war beides, deshalb diese Liste:
- keine Kursivschrift mit Serifen auf Creme, kein Orange als Lichtschein, keine freigestellten Menschen vor Farbverläufen
- keine kleine Zeile über jeder Überschrift, kein `//`, keine Ketten mit Mittelpunkten, keine Pfeile an Links
- keine Überschriften, die wie ein Sinnspruch klingen, keine Dreierreihen, keine Werbesprache
- keine Spielereien wie klingende Saiten, Plattenspieler oder Gartentor
- keine Kacheln mit Symbolen, keine Notenschlüssel, kein Warenkorb
- keine Menschen in einem Bild, die nicht zusammen fotografiert wurden
