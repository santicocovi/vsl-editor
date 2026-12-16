# vsl-editor — skill de Claude Code para editar VSLs

Edita un VSL "talking head" desde el crudo hasta el video final 1920x1080 con el estilo aprobado: corte de mejores tomas, motion graphics anclados a lo que se dice (títulos cinéticos, tarjetas blancas, ítems numerados, CTA), subtítulos, zoom, música, máster a −14 LUFS y QC completo.

**Próximo VSL = crudo nuevo + `client.config.json` del cliente.**

## Instalar (una vez por Mac)

Requiere Claude Code (app de escritorio, pestaña Code, o CLI) y Homebrew. No funciona en claude.ai web: necesita ffmpeg, Whisper y Remotion locales.

```bash
git clone https://github.com/<usuario>/vsl-editor.git ~/.claude/skills/vsl-editor
```
```bash
~/.claude/skills/vsl-editor/scripts/install.sh
```

Reiniciá Claude Code: el skill aparece como `vsl-editor`.

## Usar: prompt para un VSL nuevo

Armá una carpeta fuera de Descargas (ej. `~/VSL/NombreCliente/`) con el crudo y los materiales del cliente (logo, fotos, paleta). Si el crudo está en Google Drive, pegá el link en lugar de la ruta: Claude lo descarga (te pide ok antes). En Claude Code, copiá y completá:

```
/vsl-editor

Editá un VSL nuevo con el estilo aprobado de Mindstrong, siguiendo todo el flujo del skill.

Proyecto: ~/VSL/NombreCliente
Crudo: ~/VSL/NombreCliente/crudo.mp4   (o el link de Google Drive)
Referencias: las mismas de Mindstrong (no hace falta analizarlas de nuevo)

Cliente
- Marca: NOMBRE
- Orador: NOMBRE (no usar IA sobre su cara, cuerpo ni voz)
- Producto (como lo dice en el video): NOMBRE DEL PRODUCTO
- Idioma del video: inglés
- Colores: #XXXXXX principal, #XXXXXX acento (si no hay, usá los de Mindstrong y avisame)
- Tipografías: (si no hay, las de Mindstrong)
- Assets: logo en ..., fotos antes/después en ... (lo que falte, con placeholder visible)
- Link o texto del CTA: tal como lo dice el orador

Entregas
1. Primero la muestra (primeros 45 s + 20 s de la oferta) y esperá mi ok
2. Después el video completo en Final/, con el QC completo y el reporte
```

**Más corto, desde una task de ClickUp** (necesita el conector de ClickUp en tu cuenta de Claude): Claude lee la task, encuentra el link del crudo, baja los assets, saca los colores del logo/brand board, te muestra todo en una tabla para confirmar y recién ahí edita.

```
/vsl-editor

Editá el VSL de esta task de ClickUp con el estilo aprobado de Mindstrong:
<link de la task>

Proyecto: ~/VSL/NombreCliente
Sacá de la task el link del crudo, los datos del cliente y los assets; los colores de los assets.
Mostrame lo que encontraste antes de editar. Primero la muestra y esperá mi ok.
```

Qué hace Claude: arma el proyecto y la config del cliente → transcribe dos veces, elige las mejores tomas y saca repeticiones → entrega la muestra y **espera tu ok** → arma el video completo, lo exporta (1920x1080, −14 LUFS) y corre todo el QC → te da un reporte con lo corregido y lo que falta.

Consejos para que salga igual:
- Corregí en la muestra, no en el video completo: es mucho más rápido.
- Sin colores/tipografías del cliente, usa los de Mindstrong (ya aprobados).
- Si cambiás algo del estilo y te gusta, pedile *"guardá esto en el skill y subilo a GitHub"*: el próximo VSL ya sale con eso.

## Contenido

| Ruta | Qué es |
|---|---|
| `SKILL.md` | Flujo completo, reglas del cliente y lecciones aprendidas |
| `QC_CHECKLIST.md` | Controles automáticos y visuales antes de entregar |
| `reference/STYLE_GUIDE.md` | Lenguaje visual medido en las referencias |
| `reference/RECETAS.md` | Cada efecto con sus parámetros aprobados |
| `template/remotion/` | Proyecto Remotion (componentes, captions, zoom, gráficos) |
| `scripts/` | Instalador, scaffold, descarga de Drive, paleta desde assets, transcripción, EDL, proxy, máster y QC |
| `clients/_template/` | Config vacía para un cliente nuevo |
| `clients/mindstrong/` | Ejemplo real aprobado (config + plan de corte) |

## Reglas que el sistema respeta

Crudo y referencias de solo lectura · solo texto que dice el orador · nada de IA sobre la persona · placeholders visibles si falta un asset · música/SFX propios o con licencia comercial · export 1920x1080 30 fps H.264 AAC 48 kHz −14 LUFS.
