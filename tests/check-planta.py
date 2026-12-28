#!/usr/bin/env python3
"""Detecte el sustantivo «mata» o «matas» en HTML y JavaScript."""
from pathlib import Path
import argparse
import re
import sys

ALLOWED = {
    ('aprender/articulo/bioseguridad.html', 'mata el inóculo'),
    ('aprender/articulo/transicion-15-15-15.html', 'mata la vida del suelo'),
}
WORD = re.compile(r'\bmatas?\b', re.IGNORECASE)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=Path(__file__).resolve().parent.parent)
    root = parser.parse_args().root.resolve()
    failures = []
    allowed_seen = set()
    for path in sorted(root.rglob('*')):
        if not path.is_file() or path.suffix.lower() not in ('.html', '.js'):
            continue
        relative = path.relative_to(root)
        if any(part.startswith('.') or part in ('node_modules', '_gate') for part in relative.parts):
            continue
        content = path.read_text(encoding='utf-8')
        for number, line in enumerate(content.splitlines(), 1):
            for match in WORD.finditer(line):
                context = line[max(0, match.start() - 3):match.end() + 30].lower()
                allowed = next((entry for entry in ALLOWED
                                if entry[0] == relative.as_posix()
                                and entry[1] in context), None)
                if allowed:
                    allowed_seen.add(allowed)
                else:
                    failures.append(f'{relative}:{number}: {match.group(0)}')
    for file_name, phrase in sorted(ALLOWED - allowed_seen):
        failures.append(f'{file_name}: uso verbal permitido no encontrado: {phrase}')
    if failures:
        print('FAIL: sustantivo «mata/matas» encontrado:')
        for failure in failures:
            print(f'  {failure}')
        return 1
    print('OK: no se encontró el sustantivo «mata/matas»; los dos usos verbales autorizados están presentes.')
    return 0


if __name__ == '__main__':
    sys.exit(main())
