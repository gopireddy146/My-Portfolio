#!/usr/bin/env python3
"""Copies a notes folder into the Drafts page (drafts/), keeping its folders and file names.

Run (from the repo root):
    pip install pypdf          (optional: shows the number of pages of each PDF)
    python tools/drafts_build.py --notes "/path/to/notes"  [--info info.json]

--notes  the notes folder (keep the original somewhere outside this repo)
--info   optional JSON with what changed / what was checked per file, keyed by the
         file's path inside the folder, plus an optional "summary" block
It replaces drafts/<folder name>/, drafts/<folder name>.zip and drafts/data/manifest.json.
Everything in drafts/ is public: anyone can open and download it.
"""
import argparse, json, os, shutil, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DRAFTS = os.path.join(ROOT, 'drafts')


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
    top = os.path.basename(notes.rstrip(os.sep)) or 'notes'
    if top in ('data', 'lib', 'index.html'):
        sys.exit(f'Please rename the folder: "{top}" is used by the Drafts page itself.')
    dest = os.path.join(DRAFTS, top)
    if os.path.abspath(dest) == notes:
        sys.exit('Run it on a copy of the notes folder kept outside drafts/.')
    info = json.load(open(a.info)) if a.info else {}

    # Remove what an earlier run made (the folder and zip named in the old list)
    old = os.path.join(DRAFTS, 'data', 'manifest.json')
    if os.path.exists(old):
        prev = json.load(open(old)).get('top')
        if prev and prev not in ('data', 'lib'):
            shutil.rmtree(os.path.join(DRAFTS, prev), ignore_errors=True)
            if os.path.exists(os.path.join(DRAFTS, prev + '.zip')):
                os.remove(os.path.join(DRAFTS, prev + '.zip'))
    shutil.rmtree(dest, ignore_errors=True)

    items = []
    for dirpath, dirs, files in os.walk(notes):
        dirs[:] = sorted(d for d in dirs if not d.startswith('.'))
        for name in sorted(files):
            if name.startswith('.'):
                continue
            full = os.path.join(dirpath, name)
            rel = os.path.relpath(full, notes).replace(os.sep, '/')
            os.makedirs(os.path.join(dest, os.path.dirname(rel)), exist_ok=True)
            shutil.copy2(full, os.path.join(dest, rel))
            ext = name.rsplit('.', 1)[-1].lower() if '.' in name else ''
            it = {'folder': os.path.dirname(rel), 'name': name, 'size': os.path.getsize(full), 'kind': ext,
                  'path': f'{top}/{rel}'}
            if ext == 'pdf':
                it['pages'] = pdf_pages(full)
            if ext == 'zip':
                with zipfile.ZipFile(full) as z:
                    it['entries'] = [[i.filename, i.file_size] for i in z.infolist()]
            it.update(info.get('files', {}).get(rel, {'status': 'checked'}))
            items.append(it)

    # The whole folder as one zip, with the same folders inside
    whole = os.path.join(DRAFTS, top + '.zip')
    with zipfile.ZipFile(whole, 'w', zipfile.ZIP_DEFLATED) as z:
        for it in items:
            z.write(os.path.join(DRAFTS, it['path']), it['path'])

    os.makedirs(os.path.join(DRAFTS, 'data'), exist_ok=True)
    manifest = {'v': 2, 'top': top, 'items': items,
                'all': {'name': top + '.zip', 'size': os.path.getsize(whole), 'path': top + '.zip'},
                'summary': info.get('summary')}
    json.dump(manifest, open(os.path.join(DRAFTS, 'data', 'manifest.json'), 'w'), ensure_ascii=False, indent=1)
    print(f'Copied {len(items)} files into drafts/{top}/ and made drafts/{top}.zip.')


if __name__ == '__main__':
    main()
