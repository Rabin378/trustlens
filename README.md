<div align="center">

# 🛡️ TrustLens

### Fake news & phishing detection, built end-to-end in C++17

Paste a suspicious link or a news article and get a **verdict, a risk score and the reasons behind it**.
Raw CSV → SQL → machine learning → REST API → website. No Python, no ML libraries, no web frameworks.

![C++17](https://img.shields.io/badge/C%2B%2B-17-00599C?logo=cplusplus&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![CI](https://github.com/YOUR-USERNAME/trustlens/actions/workflows/ci.yml/badge.svg)
![License](https://img.shields.io/badge/license-MIT-green)

**[Live demo →](https://YOUR-SERVICE.onrender.com)** · [Scanner](https://YOUR-SERVICE.onrender.com/scanner) · [Models](https://YOUR-SERVICE.onrender.com/models) · [SQL Lab](https://YOUR-SERVICE.onrender.com/sql-lab)

[![Deploy to Render](https://render.com/images/deploy-to-render-button.svg)](https://render.com/deploy?repo=https://github.com/YOUR-USERNAME/trustlens)

</div>

---

## What it does

- 🔗 **Phishing link scanner.** Checks 21 warning signs in a web address (look-alike brands, raw IP hosts, shady endings, urgent words) and lists the red flags in plain English. **Links are never opened.**
- 📰 **Fake-news checker.** Reads the writing and shows which words and style signals pushed the verdict, with an honest confidence level.
- 📊 **Dashboard, data explorer, model page and SQL Lab.** Nine live charts, paged search over both datasets, ROC curves and confusion matrices, and 12 analysis queries you can run in the browser.
- 🔒 **Privacy by design.** Pasted text is never stored. The database keeps only anonymous counts (verdict and score).
- 🌗 Light and dark themes, mobile-friendly, keyboard accessible, and no external scripts or fonts.

## Quick start

### Option 1: Docker (recommended)

```bash
docker build -t trustlens .
docker run -p 8080:8080 trustlens
```

Open **http://localhost:8080**. The image compiles the programs and trains the models during the build.

### Option 2: native build (macOS, Linux or WSL)

Requirements: a C++17 compiler (`g++` or `clang++`), `make`, and SQLite development files (`xcode-select --install` on macOS, `sudo apt install g++ make libsqlite3-dev` on Ubuntu/WSL).

```bash
make          # build the pipeline, the data generator and the web server
make data     # create the practice CSV files in data/
make run      # clean data, run EDA, train models, build the database (~6 s)
make serve    # start the website on http://127.0.0.1:8080
make test     # smoke-test the API
```

## Deploy a live link on Render (free)

1. Push this repository to GitHub.
2. In [Render](https://render.com), choose **New → Blueprint** and select the repository. Render reads `render.yaml` and builds the `Dockerfile`.
3. When the build finishes, Render gives you a public `https://…onrender.com` link with HTTPS.
4. Replace `YOUR-SERVICE` and `YOUR-USERNAME` in this README with your own values.

The free plan sleeps after 15 minutes without visitors, so the first page load after a sleep takes about a minute. Any Docker host works too (Railway, Fly.io, a VPS).

### Configuration

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `8080` | Port to listen on (set automatically by Render and most hosts) |
| `TRUSTLENS_HOST` | `127.0.0.1` | Interface to bind. The Docker image uses `0.0.0.0` |
| `TRUSTLENS_TRUST_PROXY` | unset | Set when behind a proxy so visitors are counted by their real address for the rate limit |

Each visitor may run **30 scans per minute**. Beyond that the API answers `429 Too Many Requests`.

## How it works

```mermaid
flowchart LR
    A[("data/*.csv")] --> B["Clean + EDA<br/>src/main.cpp"]
    B --> C[("SQLite<br/>db/trustlens.db")]
    B --> D["Feature engineering<br/>TF-IDF + 21 URL features"]
    D --> E["Train + evaluate models"]
    E --> F["models/*.txt"]
    F --> G["C++ web server<br/>src/server.cpp"]
    C --> G
    G <-->|"JSON REST API"| H["Website<br/>HTML + CSS + JS"]
```

1. **Collect and clean.** Read the CSVs, drop duplicates, blanks and invalid labels, and write a cleaning report.
2. **Explore.** Class balance, per-class statistics and correlations.
3. **Store.** Relational tables with keys, constraints and indexes.
4. **Engineer features.** TF-IDF (unigrams and bigrams) for text; 21 red-flag numbers for URLs.
5. **Train.** Four algorithms implemented from scratch.
6. **Evaluate.** Stratified split, 5-fold cross-validation, ROC-AUC, confusion matrices.
7. **Serve and explain.** The C++ server returns the verdict and the evidence.

## Machine learning

| Task | Features | Models |
|---|---|---|
| **Fake news** | TF-IDF of words and word pairs, exclamation rate, capital-letter ratio, length | Naive Bayes, Logistic Regression |
| **Phishing URLs** | 21 engineered features: lengths, dots, hyphens, digits, subdomains, IP host, `@`, HTTPS, keywords, shorteners, suspicious TLDs, entropy, brand mismatch… | Logistic Regression, Decision Tree, Random Forest |

Held-out test results on the bundled synthetic dataset (seed 42):

| Task | Model | Accuracy | F1 | AUC |
|---|---|---|---|---|
| Fake news | Naive Bayes | 0.904 | 0.901 | 0.904 |
| Fake news | Logistic Regression *(used by the site)* | 0.902 | 0.899 | 0.912 |
| Phishing | Logistic Regression | 0.919 | 0.908 | 0.984 |
| Phishing | Decision Tree | 0.988 | 0.986 | 0.985 |
| Phishing | Random Forest *(used by the site)* | 0.978 | 0.975 | 0.987 |

Good practice built in: vectorizer and scaler are fitted on training data only (no leakage), the publisher column is never a model feature, hyper-parameters are tuned with cross-validation on the training set, and the alert threshold is adjustable.

## REST API

| Method and path | Purpose |
|---|---|
| `POST /api/scan-url` `{"url": "..."}` | risk %, verdict, red flags, parsed address, the 21 features |
| `POST /api/check-news` `{"text": "..."}` | probability of fake, verdict, confidence, influential words |
| `GET /api/overview` · `/api/analytics` | headline numbers · data for the dashboard charts |
| `GET /api/models` · `/api/roc?task=&model=` | leaderboard, confusion counts, importance · ROC points |
| `GET /api/data/news` · `/api/data/urls` | paged, searchable, filterable dataset (`?q=&label=&page=`) |
| `GET /api/data/news/<id>` · `/api/data/urls/<id>` | one record and the models' stored predictions |
| `GET /api/sql-lab` · `/api/sql-lab/<n>` | list and run the prepared analysis queries |
| `GET /api/examples` · `/api/health` | random sample inputs · status |

```bash
curl -s -X POST http://localhost:8080/api/scan-url \
     -d '{"url":"http://paypal-secure-login.xyz/verify/account"}'
```

## Privacy and security

- **Pasted text is not stored.** A scan records only its type, verdict, score and time. The database never holds the text, and any text saved by an older version is removed at start-up.
- All SQL uses bound parameters; the browser renders data with `textContent`, so nothing is injected as HTML.
- A strict Content-Security-Policy, `X-Frame-Options: DENY` and `nosniff` are set on every response. Fonts are self-hosted, so the site makes no third-party requests.
- Path traversal is blocked, request sizes are limited, and scanning is rate-limited per visitor.
- Submitted links are **never fetched**. Only the text of the address is analysed.

This is a learning project with **no user accounts**. Serve it over HTTPS (Render and most hosts do this automatically).

## Project structure

```
trustlens/
├── Dockerfile · render.yaml · .dockerignore     deployment
├── Makefile · CMakeLists.txt                    native build
├── .github/workflows/ci.yml                     build, train, test and Docker build on every push
├── src/
│   ├── main.cpp            data pipeline: clean → EDA → SQL → ML → report (+ CLI predict commands)
│   ├── server.cpp          web backend: static files, JSON API, model inference, rate limit
│   └── generate_data.cpp   creates the practice CSV files
├── include/                CSV, text/TF-IDF, URL features, models, metrics, HTTP server, JSON, SQLite wrapper
├── web/                    the website: 7 pages, css/style.css (design system), js/, fonts/
├── sql/                    schema.sql · analysis_queries.sql
├── data/                   news.csv · urls.csv (synthetic practice data)
├── docs/                   PROJECT_REPORT.md (full write-up)
├── scripts/smoke_test.sh   API self-test (make test)
└── models/ · results/ · db/   generated by `./trustlens run`
```

The full write-up (methodology, results discussion, ethics and viva questions) is in [`docs/PROJECT_REPORT.md`](docs/PROJECT_REPORT.md).

## Using your own data

Replace `data/news.csv` and `data/urls.csv`, run `make run` (or rebuild the Docker image), and restart the server.

- `data/news.csv`: `id,title,text,subject,source,published_date,label` (only `text` and `label` are required; `label` 1 = fake, 0 = real). The Kaggle *Fake and Real News* dataset works.
- `data/urls.csv`: `id,url,label,source,collected_date` (`label` 1 = phishing, 0 = legitimate). PhishTank or OpenPhish plus Tranco top sites works.

## Limitations

- **The bundled data is synthetic**, so real-world scores will be lower.
- **The news model reads writing style, not truth.** A calm, well-written lie can fool it.
- **The link scanner reads only the address**, never the page behind it.
- **Attackers adapt**, so models need regular retraining.

## Roadmap

- [ ] Train on real datasets (ISOT or LIAR; PhishTank and Tranco)
- [ ] Domain-age (WHOIS) and page-content features for phishing
- [ ] Browser extension that calls `POST /api/scan-url`
- [ ] User accounts

## License

Released under the [MIT License](LICENSE).

<div align="center">

*Predictions are estimates, not guarantees. Always double-check important links and claims.*

</div>
