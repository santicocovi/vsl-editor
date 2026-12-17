# QC checklist (FASE 6 del flujo) — todo sobre el archivo exportado en Final/

## Automático
```bash
python _work/scripts/qc.py Final/X.mp4 _work/remotion/public/cut/full.mp4 _work/qc      # spec, LUFS, negros, saltos dobles, sync, hojas cada 2 s
python _work/scripts/qc_joints.py Final/X.mp4 _work/edl.json _work/words_out.json       # escucha cada unión
python _work/scripts/qc_transcript.py Final/X.mp4 _work/words_out.json                  # re-transcripción vs subtítulos
```
- [ ] 1920x1080 · 30/1 · h264 · aac 48000 → OK
- [ ] Loudness −14,0 LUFS (±0,5), true peak ≤ −1 dBTP
- [ ] Black frames: 0 (incluido el último frame)
- [ ] Double jumps: none (si aparece uno, mirar el proxy: un movimiento rápido del orador también lo dispara)
- [ ] A/V sync 0 ms (±20)
- [ ] Uniones: solo diferencias de borde de ventana o repeticiones del guion
- [ ] Re-transcripción: las diferencias son solo de formato ("20s"/"twenties", "$2 99"/"$299") o alucinaciones de whisper (verificar escuchando la frase con otro modelo)
- [ ] Últimos 1,5 s: 0 frames idénticos consecutivos (sin congelado)

## Antes del render (debug_report)
- [ ] NO WARNINGS (lectura ≥ 1,5 s, sin repetir receta, sin solaparse del mismo lado, palabras dentro de su gráfico)
- [ ] caption rule violations: none (≤ 22 car., ≥ 15 f, sin "!", guiones ni punto final)
- [ ] spoken words not on screen: 0
- [ ] UNMATCHED solo en compuestos con guion

## Visual (mirar las hojas de `_work/qc/sheet_*.jpg` y stills)
- [ ] Ningún texto toca la cara (zonas seguras con zoom máximo)
- [ ] Ningún subtítulo pisa un gráfico, una tarjeta o el CTA
- [ ] Cada corte: el encuadre cambia en el mismo frame, sin salto doble
- [ ] Zooms suaves, pocos, en momentos con sentido
- [ ] Placeholders visibles donde faltan assets
- [ ] Ortografía de cada texto en pantalla (`_work/qc/onscreen_text.txt`)
- [ ] La música no tapa la voz (−30 dB bajo la voz, sin picos en SFX)

## Reporte
Corregido · verificado (con números) · decisiones de contenido · assets faltantes · origen de música/SFX.

## Corte
- [ ] `qc_boundaries.py` limpio en cada video (ningún borde dentro de una frase, ningún STUMBLE fuera del guion)
- [ ] `qc_joints` y `qc_restarts` sobre el proxy: 0 repeticiones fuera del guion
- [ ] Escuchar cada corte marcado como intencional
- [ ] Ningún silencio > 0,40 s en el proxy (`ffmpeg -i cut.mp4 -af silencedetect=n=-38dB:d=0.40 -f null -`), salvo el cierre
- [ ] `qc_motion_edges.py`: mirar cada borde marcado (nadie tocando la cámara al empezar ni al terminar una toma)

## Audio de voz
- [ ] `measure_noise.py` corrido; antes/después escuchado
- [ ] En las pausas no se oye zumbido ni sala; la voz no suena "bajo el agua" ni cortada al final de las frases
- [ ] Sincronía imagen/audio ≤ 1 frame en todo el video (crudos de celular = fps variable)
- [ ] Nombres propios iguales en subtítulos y gráficos (incluidos posesivos)
