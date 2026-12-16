"""Replay the four local recovery attempts with fictional appointments."""

import csv
import hashlib
import os
import tempfile
from pathlib import Path

from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM


ROOT = Path(__file__).resolve().parent


def save_backup(source, destination, cipher):
    nonce = os.urandom(12)
    encrypted = cipher.encrypt(nonce, source.read_bytes(), None)
    destination.write_bytes(nonce + encrypted)


def restore(label, backup, cipher, expected_hash, output):
    payload = backup.read_bytes()
    try:
        data = cipher.decrypt(payload[:12], payload[12:], None)
    except InvalidTag:
        return [label, "no", "", "", "", ""]

    output.write_bytes(data)
    digest = hashlib.sha256(output.read_bytes()).hexdigest()
    with output.open(newline="", encoding="utf-8") as stream:
        rows = list(csv.DictReader(stream))
    time = next(row["time"] for row in rows if row["patient"] == "P03")
    return [label, "yes", len(rows), time, digest, digest == expected_hash]


def experiment(folder):
    cipher = AESGCM(AESGCM.generate_key(bit_length=256))
    original = folder / "appointments.csv"
    first = folder / "first.bin"
    latest = folder / "latest.bin"
    original.write_bytes((ROOT / "data/first.csv").read_bytes())
    save_backup(original, first, cipher)
    original.write_bytes((ROOT / "data/latest.csv").read_bytes())
    expected = hashlib.sha256(original.read_bytes()).hexdigest()
    save_backup(original, latest, cipher)
    original.rename(folder / "offline.csv")

    damaged = folder / "damaged.bin"
    payload = bytearray(latest.read_bytes())
    payload[15] ^= 1  # Flip one ciphertext bit after the 12-byte nonce.
    damaged.write_bytes(payload)
    wrong_key = AESGCM(AESGCM.generate_key(bit_length=256))
    attempts = [
        ("First copy", first, cipher),
        ("Latest copy", latest, cipher),
        ("Wrong key", latest, wrong_key),
        ("Damaged copy", damaged, cipher),
    ]
    return [
        restore(label, path, reader, expected, folder / f"restored-{i}.csv")
        for i, (label, path, reader) in enumerate(attempts)
    ]


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        results = experiment(Path(folder))
    with (ROOT / "results/recovery.csv").open("w", newline="", encoding="utf-8") as stream:
        writer = csv.writer(stream, lineterminator="\n")
        writer.writerow(["test", "opened", "rows", "P03_time", "sha256", "matches_latest"])
        writer.writerows(results)
    for row in results:
        print(*row)
