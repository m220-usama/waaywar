"""Stop Android from auto-darkening the game.

The vintage skin is light parchment with dark ink; Android force-dark flips the
backgrounds and leaves the ink unreadable. This adds
android:forceDarkAllowed="false" to every AppTheme style it can find, so the
WebView keeps the page exactly as designed. Capacitor's styles.xml does not
declare the android namespace, so it is added when needed. Safe to run again.
"""
import io
import os
import re
import sys

ROOT = os.path.join('android', 'app', 'src', 'main', 'res')
NS = 'http://schemas.android.com/apk/res/android'


def style_files():
    found = []
    for base, _dirs, names in os.walk(ROOT):
        for n in names:
            if n.startswith('styles') and n.endswith('.xml'):
                found.append(os.path.join(base, n))
    return sorted(found)


def patch(path):
    src = io.open(path, encoding='utf-8').read()
    if 'forceDarkAllowed' in src:
        print('already set: %s' % path)
        return 0
    m = re.search(r'<style name="AppTheme"[^>]*>', src)
    if not m:
        print('no AppTheme in %s' % path)
        return 0
    tag = m.group(0)
    src = src.replace(tag, tag[:-1].rstrip() + ' android:forceDarkAllowed="false">', 1)
    if 'xmlns:android' not in src:
        root = re.search(r'<resources[^>]*>', src)
        if not root:
            print('no <resources> root in %s' % path)
            return 0
        rtag = root.group(0)
        src = src.replace(rtag, rtag[:-1].rstrip() + ' xmlns:android="%s">' % NS, 1)
    io.open(path, 'w', encoding='utf-8').write(src)
    print('forceDarkAllowed=false written to %s' % path)
    return 1


def main():
    if not os.path.isdir(ROOT):
        print('no android res folder at %s yet' % ROOT)
        return 0
    files = style_files()
    print('style files: %s' % (files or 'none'))
    changed = 0
    for f in files:
        changed += patch(f)
    if not changed:
        print('nothing changed')
    return 0


if __name__ == '__main__':
    sys.exit(main())
