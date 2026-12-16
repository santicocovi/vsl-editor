#!/bin/zsh
# new_vsl.sh PROJECT_DIR CLIENT_DIR [--no-install]
# Scaffolds a VSL project:  PROJECT_DIR/{Crudo,Referencias,Final,_work}. Crudo/ and Referencias/ are READ-ONLY inputs.
# CLIENT_DIR = a folder with client.config.json (+ optional grade_filter.txt), e.g. the skill's clients/_template.
set -e
P="$1"; C="$2"; K="${0:A:h:h}"
[[ -z "$P" || -z "$C" ]] && { echo "usage: new_vsl.sh PROJECT_DIR CLIENT_DIR [--no-install]"; exit 1; }
mkdir -p "$P"/{Crudo,Referencias,Final} "$P"/_work/{scripts,transcripts,audio,qc,renders,comparaciones}
rsync -a "$K/template/remotion/" "$P/_work/remotion/"
cp "$K"/scripts/* "$P/_work/scripts/"
cp "$C/client.config.json" "$P/_work/remotion/src/config/client.config.json"
cp "${C}/grade_filter.txt" "$P/_work/grade_filter.txt" 2>/dev/null || cp "$K/clients/_template/grade_filter.txt" "$P/_work/grade_filter.txt"
[[ -f "$C/edl_plan.json" && "$C" != *mindstrong* ]] && cp "$C/edl_plan.json" "$P/_work/edl_plan.json" || cp "$K/clients/_template/edl_plan.json" "$P/_work/edl_plan.json"
cp "$K/reference/"*.md "$P/_work/"
if [[ "$3" != "--no-install" ]]; then (cd "$P/_work/remotion" && npm install --silent); fi
echo "OK -> $P  (put the raw in Crudo/, references in Referencias/; then follow the skill's FASES)"
