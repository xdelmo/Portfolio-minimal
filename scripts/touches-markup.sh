#!/bin/sh
while IFS= read -r file; do
  case "$file" in
    *.spec.ts) ;;
    src/app/*.html | src/app/content/content.*.ts | src/locale/*) exit 0 ;;
    src/app/*.ts) if [ -f "$file" ] && grep -q '^ *template:' "$file"; then exit 0; fi ;;
  esac
done
exit 1
