# RECETAS — un efecto por receta

Todas están implementadas en `remotion/src/components/` y se disparan **por frase hablada** (`anchor` / `until` en el spec), no por segundo fijo. Frames a 30 fps. "t = 0" = frame en que el gráfico **se ve** (= inicio de la palabra hablada + 0,1 s, medido: el texto aparece 0,1–0,25 s después del onset real).

Regla de variedad: nunca la misma receta dos veces seguidas, salvo una lista numerada (1, 2, 3…), que es una sola unidad.

---

## R1 · Título lateral cinético (KineticTitle) — ref2 0,0–3,7 s ✅ reconstruido

- **Disparador:** frase de tesis o dato clave del hook; 1 palabra clave corta (≤ 7 caracteres ideal: con más, Anton baja de tamaño y pierde impacto).
- **Capas:** grupo centrado en una columna con centro x = 380 (izq.) / 1480 (der.), top y = 330, ancho máximo 600/640 px.
  1. línea chica: Poppins 400, 60 px, blanco, sombra `0 4 18 rgba(0,0,0,.55)`.
  2. palabra clave: Anton 226 px (cap 197), amarillo/oro/rojo/blanco, margen superior +0,05 em.
  3. opcional: Poppins 500 italic 60 px o Playfair 800 italic 70 px rojo (se superpone −0,28 em a la línea anterior).
- **Entrada palabra chica:** opacidad 0→1 en 4 f, blur 8→0 en 5 f, x −10→0 (ease-out cubic). Palabra por palabra, sincronizada.
- **Entrada palabra clave:** opacidad 0→1 en 2 f, blur 14→0 en 10 f (out-cubic), y −30→0 en 9 f (out-quad).
- **Hold:** escala del grupo 1→1,025 lineal (deriva).
- **Salida:** 8 f, opacidad 1→0 (ease-in quad) + blur 0→6, sin movimiento.
- **Video:** sujeto desplazado ±70–75 px hacia el lado opuesto (escala ≥ 1 + 2·|tx|/1920).
- **Sonido:** swish (0,32 s) 6 f antes de la palabra clave, volumen 0,2.
- **Variantes:** `countUp` (número cuenta 0→valor en 20 f + pop al final); `strike` (barra roja −6°, 8 f, 10 f después de la última palabra + tick).

**Medición ref2 vs nuestra (texto de prueba "WHEN YOU'RE IN / META"):**

| medida | ref2 | nuestra |
|---|---|---|
| 1ª palabra chica visible | f8 | f8 |
| clave visible | f24 (y 376) | f25 (y 372) |
| clave asentada | f33 (top 404) | f33 (top 408) |
| alto cap clave | 197 px | 196 px |
| salida | f103 → f110 | f104 → f108 |

---

## R2 · Tarjeta blanca con light leak (WhiteCard + LightLeak) — ref2 254,3–258,7 s ✅ reconstruido

- **Disparador:** frase-tesis ("there are three…", "I can promise you two things", precio final).
- **Transición de entrada (LightLeak):** t −5…−2 leak cálido (radial naranja izq. `rgb(255,140,50)` + magenta der. `rgb(215,60,175)`, screen + 35 % normal) sube 0→1; t 0 = flash blanco 80 %; la tarjeta aparece en t +1; el resto del leak se apaga en t 1…10. Barre de izq. a der.
- **Fondo:** gradiente 150° `#EDEDEB → #E1DFDB → #CDC7C2` + brillo radial blanco arriba-izquierda; zoom lento 1→1,035.
- **Capas (centradas, padding-bottom 150):** itálica negra Poppins 500 italic 68 px; título Anton 162 px (clave 200) blanco con sombra `0 10 26 rgba(0,0,0,.42)`; ancho máximo 1500.
- **Entrada de palabras:** título desde x +60 px, blur 16→0 en 10 f; itálica blur 12→0 en 12 f; opacidad en 6 f.
- **Subrayado rojo `#E80004`:** trazo curvo, x 22 %–74 % del ancho del título, se dibuja de izq. a der. en 12 f, arranca 6 f después de la primera palabra del título (medido: en ref2 se dibuja mientras siguen entrando palabras).
- **Salida:** otro LightLeak, si la tarjeta termina antes del final del bloque.
- **Sonido:** whoosh (0,75 s) 12 f antes del flash, volumen 0,16.

| medida | ref2 | nuestra |
|---|---|---|
| leak visible | f4 → f7 | f3 → f7 |
| flash | f8 | f8 |
| línea itálica (y) | ≈ 336–384 | ≈ 330–385 |
| título centro (y) | ≈ 470 | ≈ 470 |
| subrayado | arranca con la 2ª palabra | arranca 6 f después de la 1ª |

---

## R3 · Item numerado (NumberedItem) — ref2 285,4–287,4 s ✅ reconstruido

- **Disparador:** "number one / number two", "day one…", bonos.
- **Capas:** columna de 640 px (izq. x 100 / der. x 1240), top 215.
  1. numeral Anton 239 px, gradiente `#F3C437 → #E7B023 → #AB8446`.
  2. título Anton 84 px blanco, 55 px debajo del numeral.
- **Entrada numeral:** revelado de abajo hacia arriba (clip-path) en 22 f (out-cubic) + y 24→0.
- **Entrada título:** palabra por palabra: opacidad en 3 f, blur 10→0 en 8 f, sube 34→0 px en 16 f (out-cubic).
- **Salida:** 8 f, fade + blur 8.
- **Sonido:** pop (0,09 s) en el numeral, volumen 0,22.

| medida | ref2 | nuestra |
|---|---|---|
| revelado numeral | f12 → f32 | f13 → f29 |
| alto numeral | 209 px | 205 px |
| top numeral | 212 | 218 |
| 1ª palabra visible / asentada | f39–42 / f57 | f42 / f54 |
| top título asentado | 494 | 494 |
| cap título | 72 px | 72 px |

---

## R4 · Subtítulo (Captions)

Pastilla `rgba(0,0,0,.5)`, radio 13, alto 72, centro y = 736, padding 0 20; Poppins 800 43 px blanco, sombra `0 2 5 rgba(0,0,0,.55)`. 1–3 palabras (≤ 22 caracteres); corta en puntuación o en pausas > 0,35 s; mínimo 15 f; corte seco; entra +0,04 s del onset y queda hasta el final de la palabra + 0,25 s.
- **Regla aprobada (feedback v1):** se ocultan SOLO las palabras que el gráfico muestra (`shown`), nunca la frase entera. Toda palabra hablada tiene que estar en pantalla: en un subtítulo o en el gráfico (`debug_report` → "spoken words not on screen: 0").
- Sobre tarjeta blanca → franja baja (y = 975). Sobre CTA → y = 1030, debajo de las flechas.
- Sin punto final, sin "!", sin guiones (`display()`); duplicados de transcripción ("are are", ≤ 0,12 s sin hueco) se descartan.

## R5 · Lista apilada (KineticTitle con líneas `title`)

3 líneas Anton 84 px blancas, la última en color de acento, palabra por palabra (R1 · title). Para enumeraciones habladas ("eating less, moving more, eating healthy").

## R6 · Zoom (VideoLayer) — automático (`buildZoom`, parámetros aprobados v6)

Claves `[segundo, escala, tx]`, interpolación sine in-out; dos claves en el mismo segundo = salto. Origen = centro de cara (`client.framing.faceCenter`), así la base 1,16 centra a la persona aunque el crudo esté encuadrado a un lado. El desplazamiento se limita para no mostrar bordes.
- **Base 1,16 ↔ 1,21**: el encuadre cambia EXACTAMENTE en el frame de cada corte del EDL (nunca un frame antes o después: eso fue el "corte doble" del feedback v5). Cortes a < 1 s del cambio anterior mantienen el encuadre.
- Push de hook 1,16 → 1,21 en los primeros 6 s.
- Punches de énfasis +0,04 anclados a frase (entra 6 f, sale 8 f, suave); se descartan si quedan a < 0,4 s de un corte.
- Nada más se mueve (feedback v3: "demasiados zooms; la imagen centrada y que se mueva cuando corresponde").

## R7 · Música y SFX

- Cama: `audio/music_bed.wav`, pad Am–F–C–G a 84 BPM, low-pass, en loop, a −30 dB (≈ −46 LUFS frente a la voz a −22 → 24 LU por debajo). Fade de 20 f en entrada y salida.
- SFX: whoosh (tarjeta), swish (palabra clave), pop (numeral / fin de contador), tick (línea chica sin clave, tachado).
- **Origen:** todo sintetizado por mí con numpy (`_work/scripts/gen_audio.py`). Sin samples de terceros, así que se puede usar comercialmente.
- Máster: loudnorm a −14 LUFS integrado, pico real −1 dBTP, AAC 48 kHz.

## R8 · CTA (KineticTitle centrado + CtaArrows)

Solo con las palabras que dice ("CLICK THE LINK BELOW", "USE THE LINK BELOW"). Bloque centrado y = 650, ancho 1300; tres chevrons amarillos (`colors.key`) en y = 905 que entran escalonados 3 f y rebotan 10 px/1 s; viñeta inferior. Subtítulo en y = 1030.

## R9 · Tarjeta con fotos (WhiteCard `photo`)

Par antes/después desde `client.config.json → assets.photos[clave]`. Si falta → placeholder rojo punteado "PHOTO PLACEHOLDER …" **visible** (nunca una imagen generada) y se avisa al cliente.

## R10 · Tachado (`strike`)

Barra roja (`colors.red`) rotada −3°, alto 9 % del cuerpo, se dibuja de izquierda a derecha en 8 f, 10 f después de que aterriza la línea. Para "no supplements / pills / injections", "$299" → precio real, "we're broken".

## Reglas de lectura y legibilidad (aprobadas)

- **Lectura:** cada gráfico queda ≥ 1,5 s completo después de su última palabra (+8 f de salida) y ≥ 2,5 s en total. Si el siguiente lo recortaría ≤ 10 f, el siguiente espera.
- **Viñeta (Scrim)** detrás de todo texto lateral: degradé `rgba(0,0,0,.66)→.5→0` sin blur (el blur llegaba a la cara).
- **Zonas seguras:** columna izquierda cx 340 (ancho máx. 560), derecha cx 1580 (máx. 540): ≥ 70 px de la cabeza con zoom máximo.
- **Variedad:** nunca la misma receta dos veces seguidas (excepto la lista de días numerada).
- **Final:** imagen real después de la última frase (`end_src`), nunca un frame congelado ni negro.
