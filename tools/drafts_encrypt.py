#!/usr/bin/env python3
"""Encrypts a notes folder for the private Drafts page (drafts/).

Every file is encrypted with AES-256-GCM, using a key made from the Drafts password
(PBKDF2-SHA256, 600,000 rounds, random salt). Only the encrypted files go into the repo:
the password and the readable notes never do. The Drafts page asks for the password and
unlocks the files in the visitor's browser.

Run (from the repo root):
    pip install cryptography pypdf
    python tools/drafts_encrypt.py --notes "/path/to/notes"  [--info info.json]

--notes  the notes folder, OUTSIDE this repo (the same folders you want to see in Drafts)
--info   optional JSON with what changed / what was checked per file, keyed by the
         file's path inside the folder, plus an optional "summary" block
The password is asked for twice (or read from the DRAFTS_PASSWORD environment variable).
Running it again replaces everything in drafts/data/.
"""
import argparse, base64, getpass, io, json, os, secrets, sys, zipfile
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'drafts', 'data')
ITERATIONS = 600_000


def derive(password, salt):
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITERATIONS)
    return kdf.derive(password.encode('utf-8'))


def seal(key, data):
    iv = secrets.token_bytes(12)
    return iv + AESGCM(key).encrypt(iv, data, None)


def pdf_pages(path):
    try:
        import pypdf
        return len(pypdf.PdfReader(path).pages)
    except Exception:
        return None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--notes', required=True)
    ap.add_argument('--info')
    a = ap.parse_args()
    notes = os.path.abspath(a.notes)
    if not os.path.isdir(notes):
        sys.exit(f'Not a folder: {notes}')
    if notes == ROOT or notes.startswith(ROOT + os.sep):
        sys.exit('The notes folder must be outside this repo, so the readable files are never committed.')
    info = json.load(open(a.info)) if a.info else {}

    password = os.environ.get('DRAFTS_PASSWORD')
    if not password:
        password = getpass.getpass('Drafts password: ')
        if password != getpass.getpass('Type it again: '):
            sys.exit('The two passwords are different.')
    if len(password) < 8:
        sys.exit('Use a password of at least 8 characters.')

    salt = secrets.token_bytes(16)
    key = derive(password, salt)
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT):
        if f.endswith('.bin') or f == 'meta.json':
            os.remove(os.path.join(OUT, f))

    items = []
    for dirpath, dirs, files in os.walk(notes):
        dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
        for name in sorted(files):
            if name.startswith('.'):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, notes).replace(os.sep, '/')
            data = open(full, 'rb').read()
            blob = secrets.token_hex(16)
            open(os.path.join(OUT, blob + '.bin'), 'wb').write(seal(key, data))
            ext = name.rsplit('.', 1)[-1].lower() if '.' in name else ''
            it = {'folder': os.path.dirname(rel), 'name': name, 'size': len(data), 'kind': ext, 'blob': blob}
            if ext == 'pdf':
                it['pages'] = pdf_pages(full)
            if ext == 'zip':
                with zipfile.ZipFile(full) as z:
                    it['entries'] = [[i.filename, i.file_size] for i in z.infolist()]
            it.update(info.get('files', {}).get(rel, {'status': 'checked'}))
            items.append(it)

    # The whole folder as one zip, with the same folders inside
    buf = io.BytesIO()
    top = os.path.basename(notes.rstrip(os.sep)) or 'notes'
    with zipfile.ZipFile(buf, 'w', zipfile.ZIP_DEFLATED) as z:
        for it in items:
            rel = (it['folder'] + '/' if it['folder'] else '') + it['name']
            z.write(os.path.join(notes, rel), f'{top}/{rel}')
    whole = buf.getvalue()
    all_blob = secrets.token_hex(16)
    open(os.path.join(OUT, all_blob + '.bin'), 'wb').write(seal(key, whole))

    manifest = {'v': 1, 'top': top, 'items': items,
                'all': {'name': f'{top}.zip', 'size': len(whole), 'blob': all_blob},
                'summary': info.get('summary')}
    open(os.path.join(OUT, 'manifest.bin'), 'wb').write(seal(key, json.dumps(manifest, ensure_ascii=False).encode('utf-8')))
    json.dump({'v': 1, 'kdf': 'PBKDF2-SHA256', 'iterations': ITERATIONS, 'cipher': 'AES-256-GCM',
               'salt': base64.b64encode(salt).decode()}, open(os.path.join(OUT, 'meta.json'), 'w'), indent=1)
    total = sum(os.path.getsize(os.path.join(OUT, f)) for f in os.listdir(OUT))
    print(f'Encrypted {len(items)} files and the whole-folder zip into drafts/data ({total / 1e6:.1f} MB).')


if __name__ == '__main__':
    main()
