# STYLE GUIDE — VSL "talking head" (ingeniería inversa de las 5 referencias)

Todo lo de abajo está **medido** sobre los archivos (ffmpeg + OpenCV + whisper), no estimado. Coordenadas en px sobre 1920×1080. Tiempos en segundos del archivo de referencia; frames a 30 fps salvo ref3 (23,976).

| id | archivo | duración |
|---|---|---|
| ref1 | 1 HILARY · LiveWebinar · VIP Pass Offer | 239 s |
| **ref2** | **1 PTX · FRONTEND · SalesPageVSL $19** | 686,5 s |
| ref3 | TRP · VSL · AI | 569,9 s (23,976 fps) |
| ref4 | SETTERLUN · AI Challenge · Upsell | 212 s |
| ref5 | VFACTOR · BookingPage VSL | 203,8 s |

## 0. Recomendación de estilo base → **ref2 (PTX $19 front-end)**

1. **Misma estructura de venta que el crudo de Rachel**: hook → problema → autoridad → mecanismo → días/lista → bonos → precio "vale $X, hoy $19" → garantía → CTA. Rachel vende un curso de $19 one-time: es literalmente el mismo formato.
2. Es la referencia con **más vocabulario gráfico** (títulos laterales, tarjetas blancas con light leak, items numerados, tachado de precio, tarjeta de garantía, flechas CTA), así que cubre todos los momentos del guion.
3. ref1 (host mujer con mic, misma familia visual: misma pastilla de subtítulo oscura) se usa como apoyo para encuadre con micrófono en cuadro y ritmo de jump cuts.

## 1. Lo COMÚN a las 5 (lenguaje de la "casa")

- Subtítulo chico en MAYÚSCULAS, 1–3 palabras, Poppins ExtraBold, centrado abajo del pecho.
- Títulos laterales cinéticos: línea chica Poppins + **palabra clave enorme Anton condensada** (amarillo/oro/rojo/blanco), acentos en serif itálica roja.
- Tarjetas "papel" blancas con light leak para frases-tesis.
- Listas numeradas con numeral dorado grande.
- Push-ins lentos + punch-ins en palabras clave; ritmo sin pausas > 0,5 s.
- Color cálido, negros levantados, viñeta suave.
- Cama musical muy baja (≈ 22–25 LU por debajo de la voz) + SFX cortos en las entradas de gráficos.

## 2. Lo ESPECÍFICO de cada marca (no copiar, solo referencia)

| | caption | acento | notas |
|---|---|---|---|
| ref1 | pastilla negra α≈0,48 | dorado | host con mic en cuadro, muchos jump cuts mismo encuadre |
| ref2 | pastilla negra α≈0,5 | amarillo #F9E10A / oro #E7B023 / rojo #E80004 | doctor, fondo con DOF; tarjetas, numerados, garantía, flechas |
| ref3 | blanco sin caja | rojo | ritmo lento (2,2 cortes/min) |
| ref4 | blanco sin caja | rojo | punch-ins exactos ×1,15 / ×0,87 |
| ref5 | blanco sin caja | — | booking page, 5,9 cortes/min |

## 3. Ritmo y cortes

| | cortes duros/min | notas |
|---|---|---|
| ref1 | 5,5 (≈15/min contando jump cuts sutiles) | |
| ref2 | 10,8 (plano mediano 1,2 s incl. transiciones a gráfico) | |
| ref3 | 2,2 | |
| ref4 | 10,5 | |
| ref5 | 5,9 | |

- Velocidad de habla 194–224 ppm (ref1/ref2 ≈ 207).
- Silencio entre palabras: mediana 0,24 s, máximo ≈ 0,48 s. **Ninguna pausa > 0,5 s.**
- Aplicado al crudo: pausas internas ≥ 0,42 s comprimidas (0,12 s antes / 0,10 s después).

## 4. Zoom / encuadre (ref2, medido por registro ORB contra frame 30)

| efecto | valores | curva | disparador |
|---|---|---|---|
| Push del hook | 1,00 → 1,15 en 0–5,2 s | ease-in, luego ≈ 1,6 %/s | inicio |
| Push lento | 1,00 → 1,10 en 6,5 s (17–24 s); 1,00 → 1,10 en 9 s (45,5–54,5 s) | ease-in-out, vuelve a 1,0 en el corte | frase larga |
| Punch de énfasis | ×1,048 durante 0,7–1 s (26,5 s; 64,5–65,2 s) | casi instantáneo (≤ 3 frames) | palabra clave |
| Punch-in en corte | +9 % (111→114 s: ×1,09), luego push 0,917→1,0 en 10 s | — | corte de plano |
| Desplazamiento | sujeto se corre 3–5 % del ancho hacia el lado opuesto al título lateral | ease | entrada de título |

ref4: punch-ins exactos ×1,15 y vuelta ×0,87 por pares.

## 5. Subtítulos

| medida | ref1 | ref2 |
|---|---|---|
| pastilla | x 741–1182, y 699–770 (72 px alto) | y 700–772 |
| centro vertical | y ≈ 735 (68 %) | y ≈ 736 |
| fondo | negro α ≈ 0,48 | negro α ≈ 0,5, radio ≈ 13 px |
| texto | Poppins ExtraBold 800, cap 34 px (≈ 43 px font) | cap 31–35 px |
| palabras por bloque | 1–3 | 1–3 |
| animación | corte seco entre bloques | corte seco |
| sombra | suave 0 2 5 rgba(0,0,0,.55) | idem |

Reglas del cliente aplicadas encima: máx. 2 líneas (usamos 1), mín. 0,5 s, nunca sobre la cara, sin punto final, sin "!" ni guiones; se ocultan cuando un gráfico muestra las mismas palabras.

## 6. Tipografía (identificada; todas Google Fonts)

| uso | fuente | medida |
|---|---|---|
| palabra clave lateral | **Anton** | cap 197 px → 226 px font (ancho ±4 %) |
| título de tarjeta | Anton | cap 141 px → 162 px |
| título numerado | Anton | cap 72–73 px → 84 px |
| numeral | Anton | cap 208 px → 239 px |
| línea chica lateral | **Poppins** 400 | cap ≈ 43 px → 60 px |
| itálica negra de tarjeta | Poppins 500 italic | ≈ 68 px, −0,02 em |
| subtítulo | Poppins 800 | 43 px, −0,01 em |
| acento serif rojo | **Playfair Display** 800 italic (la más cercana; menor certeza) | ≈ 70 px |

Calibración: Anton cap = 0,87 em; Poppins cap = 0,71 em.

## 7. Color

| | R−B (calidez) | saturación media | p2 (negros) |
|---|---|---|---|
| ref1 | +43 | — | ≈ 20 |
| ref2 | +32 | 70 | 19 |
| crudo Rachel | ≈ 0 | 94 | 0 |
| **crudo + nuestro grade** | +10 | 85 | 8 |

Grade aplicado (`_work/grade_filter.txt`): curvas con negros levantados, balance cálido en sombras/medios, saturación 0,9, viñeta suave. Más calidez la deja naranja la piel de Rachel; está como punto de ajuste.

## 8. Paleta de gráficos (ref2)

amarillo clave `#F9E10A` · oro `#E7B023` (numeral: `#F3C437` → `#E7B023` → `#AB8446`) · rojo `#E80004` · tarjeta: `#ECECEC` arriba-izq → `#E1DFDB` → `#CEC8C3` abajo-der.
**Nota:** son colores de la referencia. Si Mindstrong tiene paleta propia, se cambia en `remotion/src/config/client.ts`.

## 9. Transiciones, b-roll y fondos

- A tarjeta blanca: light leak cálido (naranja izq. / magenta der.) ≈ 4 frames sobre el video → frame blanco ≈ 80 % → tarjeta; sale con otro leak.
- Salida de títulos laterales: fade + blur, sin movimiento, 7–8 frames (ref2 3,43–3,67 s).
- Sin b-roll de stock en ref1/ref2; el "b-roll" son las tarjetas y gráficos.
- ref2 usa fondo con poca profundidad de campo. El fondo de Rachel (listones oscuros) no se puede igualar sin IA sobre la imagen, que está prohibido.

## 10. Sonido

| | LUFS integrado | voz (demucs) | música/fx | diferencia |
|---|---|---|---|---|
| ref1 | — | −21,4 | −43,3 | 21,9 LU |
| ref2 | −20,3 | −20,7 | −45,3 | 24,6 LU |
| ref5 | — | −19,4 | −42,2 | 22,8 LU |
| crudo | −25,8 | | | |

- Cama: pad tonal sostenido, muy bajo (≈ 23 LU bajo la voz).
- SFX: transientes de banda ancha cortos (whoosh/pop) **justo en la entrada de cada gráfico** (ref2 70,1 s → tarjeta en 70,2 s; 73,2; 93,15 s).
- Export pedido por el cliente: −14 LUFS integrado (subimos todo en bloque y mantenemos la relación voz/música).

## 11. Estructura (ref2) y cómo mapea a Rachel

| bloque | ref2 | gráfico típico | Rachel (salida editada) |
|---|---|---|---|
| hook | 0–15 s | títulos laterales | 0–14,6 s |
| autoridad | 15–30 s | título + contador | 15–27 s (7,000 mujeres) |
| promesa | | tarjeta "two things" + numerados | 27–35 s |
| problema/mecanismo | | tarjetas, listas | 35 s+ |
| días/módulos | | items numerados | día 1–7 |
| bonos | | "BONUS 1" dorado | bonos |
| precio | prices solo en caption: "IS WORTH $97", "FOR JUST $19" | tachado | $300 / $299 / $19 |
| garantía | tarjeta blanca "30-DAY 100% MONEY-BACK" | tarjeta | 30 días |
| CTA | "START TODAY" dorado + flechas amarillas | flechas | cierre |

## 12. Lo que cambió con el feedback del cliente (Mindstrong, versión aprobada v3)

| Feedback | Regla que quedó en el sistema |
|---|---|
| Demasiado movimiento de cámara / demasiados zooms | Encuadre fijo 1,16 centrado en la cara; cambio 1,16↔1,21 solo en los cortes; pocos punches anclados a frase |
| Textos difíciles de leer por el micrófono | Viñeta lateral detrás de cada texto |
| Gráficos que se van antes de leerse | ≥ 1,5 s de lectura después de la última palabra |
| Rachel no centrada / textos tocando la cara | Origen del zoom = centro de cara medido; zonas seguras laterales |
| Corte doble del zoom | El cambio de encuadre cae en el frame exacto del corte |
| Tomas repetidas, palabras sueltas, subtítulos faltantes | Doble transcripción + escaneo por frase (`qc_restarts.py`) + escucha de cada unión (`qc_joints.py`); pausas comprimidas solo si quedan piezas ≥ 1,5 s |
| Palabras sin subtítulo ni gráfico | Solo se ocultan las palabras que el gráfico muestra; control "0 palabras fuera de pantalla" |
| Frame congelado al final | Final con imagen real |
