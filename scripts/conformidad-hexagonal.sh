#!/usr/bin/env bash
# Conformidad del estándar hexagonal (docs/estandar-hexagonal.md §14): lo que
# ESLint no puede ver por el texto de un import. Cada sección debe salir vacía.
# Uso (desde la raíz del repo): bash scripts/conformidad-hexagonal.sh <contexto>/<submodulo>
export LC_ALL=C.UTF-8
S="$1"
M="src/modules/$S"
if [[ ! "$S" =~ ^[a-z0-9-]+/[a-z0-9-]+$ || ! -d "$M" ]]; then
  echo "Uso: bash scripts/conformidad-hexagonal.sh <contexto>/<submodulo> (no existe $M)"
  exit 1
fi

seccion() { printf '\n## %s\n' "$1"; }
dirs() { for d in "$@"; do [ -d "$M/$d" ] && printf '%s ' "$M/$d"; done; }
DA=$(dirs domain application)

seccion "1. Tokens (Symbol) fuera de un .port.ts"
grep -rn "Symbol(" "$M" | grep -v "\.port\.ts:"

seccion "2. new Date() en dominio o aplicación"
[ -n "$DA" ] && grep -rn "new Date()" $DA --include=*.ts | grep -v "\.spec\.ts:"

seccion "3. throw new Error en dominio o aplicación (revisar: solo chequeos 'never')"
[ -n "$DA" ] && grep -rn "throw new Error(" $DA --include=*.ts | grep -v "\.spec\.ts:"

seccion "4. Seguridad fuera de la cadena de guards (§6)"
grep -rnE "@UseGuards|@UsePipes|new ValidationPipe|x-forwarded-for|@Roles\(" "$M" --include=*.ts
[ -n "$DA" ] && grep -rnE "\.can\(|\.cannot\(|(actor|usuario|user)\.rol\b|actorRol" $DA --include=*.ts | grep -v "\.spec\.ts:"

seccion "5. Carpetas fuera del árbol de §2.1"
PERMITIDAS='^(/public|/domain|/domain/(entities|props|value-objects|enums|errors|policies|ports)|/application|/application/(use-cases|queries|services|ports|facade)|/infra|/infra/[a-z0-9-]+|/presentation|/presentation/(http|dto|presenters|ws|cron|eventos)|/test|/test/fakes)$'
find "$M" -mindepth 1 -type d | sed "s|^$M||" | grep -vE "$PERMITIDAS"

seccion "6. Otros submódulos que entran en este por fuera de public/ o del .module.ts"
N="${S#*/}"
grep -rnP "from '[^']*modules/$S/(?!public/|$N\.module')" --include=*.ts src | grep -v "^$M/"
grep -rnP "from '(\.\./)+$N/(?!public/|$N\.module')" --include=*.ts "src/modules/${S%%/*}" | grep -v "^$M/"

seccion "7. Entidades sin .spec.ts"
for e in $(find "$M" -name '*.entity.ts' 2>/dev/null); do [ -f "${e%.ts}.spec.ts" ] || echo "$e"; done

seccion "8. Casos de uso que devuelven una entidad (deben devolver un Result plano)"
[ -d "$M/application/use-cases" ] && grep -rnE "Promise<[A-Za-z]+Entity(\[\])?( \| null)?>" "$M/application/use-cases" --include=*.use-case.ts
echo
