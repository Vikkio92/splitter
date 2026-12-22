# Splitter.ino (published copy)

Live at **https://vikkio92.github.io/splitter/**.

This repository is generated: the code lives in the private VittyVerse repository (`splitter/`) and is published
here automatically on every change. Don't edit anything here; the next publish replaces it.

The nightly clean-up of expired bills (`scripts/cleanup.py`, `.github/workflows/cleanup.yml`) runs from here,
using the `FIREBASE_SERVICE_ACCOUNT` secret of this repository's `cleanup` environment. So does publishing the
database rules (`scripts/database.rules.json`, `scripts/rules.py`, `.github/workflows/rules.yml`): whenever they
change, they're put live on Firebase.
