"""Stop Android from auto-darkening the game.

The vintage skin is light parchment with dark ink; Android force-dark flips the
backgrounds and leaves the ink unreadable. This adds
android:forceDarkAllowed="false" to the app theme so the WebView keeps the page
exactly as designed. Capacitor's styles.xml does not declare the android
namespace, so it is added when needed. Safe to run more than once.
"""
import io
import os
import re
import sys

PATH = os.path.join('android', 'app', 'src', 'main', 'res', 'values', 'styles.xml')
NS = 'http://schemas.android.com/apk/res/android'


def main():
    if not os.path.exists(PATH):
        print('no styles.xml at %s, nothing to do' % PATH)
        return 0
    src = io.open(PATH, encoding='utf-8').read()
    if 'forceDarkAllowed' in src:
        print('forceDarkAllowed already present')
        return 0
    m = re.search(r'<style name="AppTheme"[^>]*>', src)
    if not m:
        print('AppTheme not found, leaving the theme alone')
        return 0
    tag = m.group(0)
    src = src.replace(tag, tag[:-1].rstrip() + ' android:forceDarkAllowed="false">', 1)
    if 'xmlns:android' not in src:
        root = re.search(r'<resources[^>]*>', src)
        if not root:
            print('no <resources> root, leaving the file alone')
            return 0
        rtag = root.group(0)
        src = src.replace(rtag, rtag[:-1].rstrip() + ' xmlns:android="%s">' % NS, 1)
    io.open(PATH, 'w', encoding='utf-8').write(src)
    print('forceDarkAllowed=false written to %s' % PATH)
    return 0


if __name__ == '__main__':
    sys.exit(main())
