[![Recovering patient records at a Saudi hospital](.github/cover.png)](paper/main.pdf)

<p align="center">Course project for <strong>CECY 382 · Cybersecurity Fundamentals</strong></p>

<p align="center">
  <a href="paper/main.pdf">Paper</a> ·
  <a href="https://ikhalidf.github.io/hospital-recovery/presentation/?v=1.2.0">Slides</a> ·
  <a href="recovery.py">Experiment</a> ·
  <a href="data/">Data</a> ·
  <a href="results/recovery.csv">Results</a> ·
  <a href="https://github.com/iKhalidf/hospital-recovery/releases/latest">Downloads</a>
</p>

**1,000 appointments · Two encrypted backups · Four recovery attempts**

A patient moves an appointment from 08:30 to 09:30. The clinic recovers all 1,000 bookings after a server failure. How can staff tell whether the schedule includes the change?

The fictional schedule covers 10 clinics with 20 appointments per day for five days. Only P03 changed time, so 999 of 1,000 rows stayed the same.

Both backups opened with the correct key. Only the latest copy matched the trusted SHA-256 hash. AES-256-GCM rejected the wrong key and a copy with one changed bit.

| Recovery attempt | Opened | Appointment | Matched latest file |
|---|---|---|---|
| First copy | Yes | 08:30 | No |
| Latest copy | Yes | 09:30 | Yes |
| Wrong key | No | — | — |
| Damaged copy | No | — | — |

The paper proposes a Riyadh clinic with a backup site in Jeddah. The experiment runs locally with fictional records. It tests file recovery and version checks. A full hospital drill would also measure how long it takes to restore the virtual machine and booking service.

<details>
<summary>Reproduce the experiment</summary>

Run these commands from the repository root with Python 3.12.

```sh
python -m pip install -r requirements.txt
python recovery.py
```

The script encrypts both CSV files in a temporary folder, takes the working copy offline and attempts four restores. It generates fresh keys for each run. The hashes in [the results](results/recovery.csv) cover the restored plaintext, so they stay the same across runs. Preserve LF line endings to reproduce the exact hashes.

</details>

<details>
<summary>Build the paper and present the slides</summary>

Run these commands with a LaTeX installation that includes TikZ and Latin Modern.

```sh
cd paper
pdflatex main.tex
pdflatex main.tex
```

Open [presentation/index.html](presentation/index.html) locally or download the standalone HTML from [the release](https://github.com/iKhalidf/hospital-recovery/releases/latest). Use the arrow keys to navigate and F for fullscreen. The interactive tests replay the recorded outcomes.

Slide 5 illustrates the proposed transfer between Oracle cloud regions. The [Oracle wordmark](https://commons.wikimedia.org/wiki/File:Oracle_logo.svg) identifies the cloud provider.

</details>
