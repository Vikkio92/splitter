"""Publish the database rules: puts scripts/database.rules.json live on the Firebase Realtime Database.

Runs from GitHub Actions (rules.yml) whenever the published rules change, with the same Firebase service-account
key as the nightly clean-up (secret FIREBASE_SERVICE_ACCOUNT, in the `cleanup` environment), which may set rules.

The repo is public, so its Actions logs are too: this only prints whether it worked, never the key or a response body.
"""
import json
import os
import sys

import requests
from google.oauth2 import service_account
from google.auth.transport.requests import Request

DATABASE_URL = "https://bill-splitter-233a5-default-rtdb.europe-west1.firebasedatabase.app"
SCOPES = ["https://www.googleapis.com/auth/firebase.database", "https://www.googleapis.com/auth/userinfo.email"]
RULES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "database.rules.json")


def main():
    text = open(RULES, encoding="utf-8").read()
    wanted = json.loads(text)   # a broken file stops here, before anything is sent
    if not isinstance(wanted.get("rules"), dict) or "bills" not in wanted["rules"]:
        sys.exit("database.rules.json doesn't look like Splitter's rules: not published")
    creds = service_account.Credentials.from_service_account_info(
        json.loads(os.environ["FIREBASE_SERVICE_ACCOUNT"]), scopes=SCOPES)
    creds.refresh(Request())
    headers = {"Authorization": "Bearer " + creds.token}
    put = requests.put(f"{DATABASE_URL}/.settings/rules.json", data=text.encode("utf-8"), headers=headers, timeout=30)
    if not put.ok:
        sys.exit(f"Firebase refused the rules (HTTP {put.status_code}): the old rules are still live")
    live = requests.get(f"{DATABASE_URL}/.settings/rules.json", headers=headers, timeout=30)
    if not live.ok or live.json() != wanted:
        sys.exit("The rules were sent, but what's live doesn't match: check the Firebase console")
    print("Rules published and checked")


if __name__ == "__main__":
    main()
