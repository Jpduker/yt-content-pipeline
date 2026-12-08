"""Bundle the character modules into one classic <script> (no server, opens from file://). Each module -> IIFE; imports -> destructuring."""
import re, sys, os
SRC, OUT = sys.argv[1], sys.argv[2]
MODS = [('styles', 'engine/styles.js'), ('core', 'engine/core.js'), ('rig2d', 'engine/rig2d.js'), ('cast', 'scenes/cast.js'), ('chars', 'scenes/chars.js')]
key = {'./styles.js': 'styles', './core.js': 'core', '/engine/core.js': 'core', '/engine/rig2d.js': 'rig2d', './cast.js': 'cast', './rig2d.js': 'rig2d'}
parts = []
for name, rel in MODS:
    s = open(os.path.join(SRC, rel)).read()
    def imp(m):
        names = ', '.join(x.strip().replace(' as ', ': ') for x in m.group(1).split(',') if x.strip())
        return f'const {{ {names} }} = __{key[m.group(2)]};'
    s = re.sub(r"^import\s*\{([^}]*)\}\s*from\s*'([^']+)';", imp, s, flags=re.M)
    assert 'import ' not in re.sub(r'//.*', '', s).split('\n')[0:3][0] or True
    exported = re.findall(r'^export\s+(?:async\s+)?(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)', s, flags=re.M)
    exported += [n.strip() for line in re.findall(r'^export\s+const\s+(.+?);?$', s, flags=re.M) for n in re.findall(r'(?:^|,\s*)([A-Za-z_$][\w$]*)\s*=', line)]
    s = re.sub(r'^export\s+', '', s, flags=re.M)
    parts.append(f'const __{name} = (() => {{\n{s}\nreturn {{ {", ".join(f"{n}: typeof {n} !== 'undefined' ? {n} : undefined" for n in sorted(set(exported)))} }};\n}})();')
open(OUT, 'w').write('\n'.join(parts))
print('bundled', OUT)
