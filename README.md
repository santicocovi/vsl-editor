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

## Usar

En Claude Code: *"Usá el skill vsl-editor para editar este VSL: el crudo está en …, el cliente es …"*. Claude:

1. arma el proyecto (`scripts/new_vsl.sh ~/VSL/<cliente> clients/_template`),
2. completa `client.config.json` con la marca (colores, fuentes, orador, assets),
3. transcribe, elige tomas y corta (`edl_plan.json`),
4. entrega una muestra y espera tu ok,
5. arma el video completo, lo masteriza en `Final/` y corre el QC.

## Contenido

| Ruta | Qué es |
|---|---|
| `SKILL.md` | Flujo completo, reglas del cliente y lecciones aprendidas |
| `QC_CHECKLIST.md` | Controles automáticos y visuales antes de entregar |
| `reference/STYLE_GUIDE.md` | Lenguaje visual medido en las referencias |
| `reference/RECETAS.md` | Cada efecto con sus parámetros aprobados |
| `template/remotion/` | Proyecto Remotion (componentes, captions, zoom, gráficos) |
| `scripts/` | Instalador, scaffold, transcripción, EDL, proxy, máster y QC |
| `clients/_template/` | Config vacía para un cliente nuevo |
| `clients/mindstrong/` | Ejemplo real aprobado (config + plan de corte) |

## Reglas que el sistema respeta

Crudo y referencias de solo lectura · solo texto que dice el orador · nada de IA sobre la persona · placeholders visibles si falta un asset · música/SFX propios o con licencia comercial · export 1920x1080 30 fps H.264 AAC 48 kHz −14 LUFS.
