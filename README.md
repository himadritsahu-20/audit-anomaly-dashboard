---
title: GL Anomaly Detection
emoji: 📊
colorFrom: indigo
colorTo: purple
sdk: static
app_build_command: npm ci && npm run build
app_file: dist/index.html
pinned: false
license: cc-by-4.0
---

# Machine Learning-Based General Ledger Journal Entry Anomaly Detection System

An intelligent audit analytics system that combines **Unsupervised Machine Learning, Statistical Analysis, and Rule-Based Detection** to identify potentially anomalous General Ledger (GL) journal entries, calculate risk scores, and generate an explainable, prioritized audit exception queue.

The project also includes an interactive **React-based dashboard** for exploring flagged journal entries, analyzing risk distributions, and exporting audit reports.

---

## Project Overview

Financial organizations process large volumes of General Ledger transactions. Manually reviewing every journal entry can be time-consuming and may make it difficult to identify unusual posting patterns.

This project aims to assist auditors by developing a hybrid anomaly detection framework that identifies potentially suspicious journal entries and prioritizes them according to their calculated risk scores.

Rather than relying on a single machine learning algorithm, the system combines multiple detection techniques with audit-oriented rules to provide more interpretable results.

**Project Type:** Machine Learning / AI / Financial Audit Analytics  
**Primary Approach:** Hybrid Unsupervised Anomaly Detection  
**Development Environment:** Google Colab  
**Dashboard:** React + Vite  
**Deployment Target:** Netlify

---

## Key Features

- General Ledger data cleaning and exploratory data analysis.
- Journal-level feature engineering.
- Isolation Forest-based anomaly detection.
- Local Outlier Factor (LOF) for supplementary anomaly detection.
- Benford's Law analysis for statistical examination of transaction amounts.
- Rule-based audit checks for delayed postings, weekend entries, and uncommon debit-credit account combinations.
- Combined risk scoring using weighted anomaly indicators.
- Explainable audit reasons for flagged journal entries.
- Prioritized top 1% audit exception queue.
- CSV and Excel report generation.
- Interactive dashboard with risk distribution, user analysis, filtering, and report export.

---

## Dataset Description

**Dataset:** DIB General Ledger Data

**Source:** Zenodo  
**DOI:** [10.5281/zenodo.22014653](https://doi.org/10.5281/zenodo.22014653)

The project uses research-based synthetic General Ledger data representing journal entries from a fictional company.

### Dataset Statistics

| Parameter | Value |
|---|---:|
| Total posting lines | 256,232 |
| Unique journal entries | 102,429 |
| Original dataset columns | 19 |
| Journal-level normal entries | 101,579 |
| Journal-level labelled anomalies | 850 |
| Missing values | 0 |
| Duplicate rows | 0 |

The original dataset contains posting-line-level labels. Multiple posting lines can belong to the same journal entry, so row-level and journal-level anomaly counts are different.

### Data Processing

The dataset was processed in Google Colab using Python.

Major preprocessing steps included:

1. Loading the semicolon-separated CSV dataset.
2. Checking missing values and duplicate records.
3. Examining transaction distributions and outliers.
4. Aggregating posting lines into journal-level entries.
5. Creating numerical, categorical, and time-based features.
6. Preparing the feature matrix for anomaly detection.

---

## Technology Stack

### Machine Learning and Data Analysis

- Python
- Google Colab
- Pandas
- NumPy
- Scikit-learn
- Matplotlib
- Seaborn

### Frontend Development

- React.js
- Vite
- JavaScript
- CSS
- Recharts
- Lucide React
- XLSX

### Development and Deployment

- Git
- GitHub
- Netlify

---

## Machine Learning Methodology

The project follows a hybrid anomaly detection approach consisting of machine learning models, statistical analysis, and audit rules.

### 1. Exploratory Data Analysis

EDA was performed to understand the dataset and identify unusual transaction patterns.

The analysis included:

- Missing-value analysis.
- Duplicate detection.
- Journal-entry frequency analysis.
- Debit and credit distribution.
- General Ledger account distribution.
- Transaction amount analysis.
- Time-based posting patterns.
- Anomaly-label distribution.

### 2. Feature Engineering

Posting-line data was aggregated into journal-level entries.

Features were engineered to represent transaction characteristics, including:

- Total journal entry amount.
- Number of posting lines.
- Entry delay in days.
- Tax rate.
- Debit-credit balance difference.
- Outside-working-hours indicator.
- Time-based cyclic features for hour, day, and month.

The final machine learning feature matrix contained 11 features.

### 3. Isolation Forest

Isolation Forest was used as the primary unsupervised anomaly detection algorithm.

It identifies unusual observations by isolating data points that are different from the majority of the dataset.

**Purpose:** Detect journal entries with unusual transaction characteristics.

### 4. Local Outlier Factor (LOF)

LOF was implemented as a supplementary anomaly detection algorithm.

It identifies observations whose local density differs significantly from that of their neighboring observations.

**Purpose:** Provide an additional perspective on unusual journal entries.

### 5. Benford's Law Analysis

Benford's Law was used for statistical examination of leading-digit distributions in transaction amounts.

The analysis produced a Mean Absolute Deviation (MAD) of approximately **0.02219**.

This statistical test was used as an additional audit-analysis technique, not as standalone proof of anomalous activity.

### 6. Rule-Based Audit Detection

Additional audit-oriented checks were implemented to identify potentially unusual posting patterns.

The checks included:

- Delayed journal entries.
- Weekend postings.
- Uncommon debit-credit account combinations.
- Transaction threshold-splitting patterns.

These rules provide contextual information that may not be captured by machine learning models alone.

---

## Combined Risk Scoring

A weighted risk-scoring mechanism was developed to combine multiple anomaly indicators into a single risk score.

The formula used was:

\[
\text{Risk Score} =
0.55(IF) +
0.15(LOF) +
0.15(Delay) +
0.05(Weekend) +
0.10(RarePair)
\]

Where:

| Component | Weight |
|---|---:|
| Isolation Forest normalized score | 55% |
| LOF normalized score | 15% |
| Entry delay indicator | 15% |
| Weekend posting indicator | 5% |
| Rare debit-credit pair indicator | 10% |

The weights are prototype values selected for the project and have not been statistically optimized.

The resulting risk score is used to prioritize journal entries for further audit review.

### Explainability

The system generates audit-oriented explanations for flagged entries, including:

- High Isolation Forest anomaly score.
- High LOF anomaly score.
- Significant entry delay.
- Moderate entry delay.
- Weekend posting.
- Uncommon debit-credit account combination.
- Elevated combined risk score.

This makes the output easier to interpret than a simple anomaly prediction.

---

## Model Evaluation and Results

The models were evaluated using a top 1% review budget, corresponding to 1,025 journal entries.

### Isolation Forest Results

| Metric | Result |
|---|---:|
| Detected anomalies | 1,025 |
| Precision | 11.80% |
| Recall | 14.24% |
| F1-score | 12.91% |
| Average Precision | 6.29% |

### Combined Risk Scoring Results

| Metric | Result |
|---|---:|
| Audit queue size | 1,025 |
| Labelled anomalies found | 115 |
| Precision | 11.22% |
| Recall | 13.53% |
| F1-score | 12.27% |
| Average Precision | 6.51% |

### Model Comparison

At the same top 1% review budget, Isolation Forest identified 121 labelled anomalies, compared with 115 for the combined risk-scoring system.

The combined system achieved a slightly higher Average Precision, while Isolation Forest performed better on precision, recall, and F1-score at the selected queue size.

These findings demonstrate that combining machine learning and audit rules provides an alternative way to prioritize journal entries, rather than establishing that the combined system is universally superior.

---

## Interactive Audit Dashboard

The project includes a web-based dashboard developed using React and Vite.

It presents the generated audit exception queue through an interactive interface.

### Dashboard Features

**1. Overview**
- Total flagged journal entries.
- High-risk and medium-risk counts.
- Average risk score.
- Risk distribution charts.
- User-based analysis.

**2. Exception Queue**
- Search journal entries.
- Filter records by risk category.
- Examine transaction details.
- Review generated audit explanations.
- Export filtered audit records to Excel.

**3. Anomaly Analysis**
- Explore anomaly-related patterns.
- Examine risk classifications.
- Understand the distribution of flagged entries.

---

## Project Workflow

```text
General Ledger Dataset
          |
          v
Data Cleaning and EDA
          |
          v
Journal-Level Aggregation
          |
          v
Feature Engineering
          |
          v
Machine Learning Models
   |                 |
   v                 v
Isolation Forest    LOF
   |                 |
   +--------+--------+
            |
            v
Statistical and Rule-Based Analysis
            |
            v
Combined Risk Scoring
            |
            v
Explainable Audit Reasons
            |
            v
Prioritized Audit Exception Queue
            |
            v
CSV / Excel Export
            |
            v
React Audit Dashboard
```

---

## Repository Structure

```text
audit-anomaly-dashboard/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
├── vite.config.js
└── README.md
```

**Note:** The generated `audit_queue.xlsx` file is excluded from this public repository. The dashboard expects this file at `public/audit_queue.xlsx` during local development and reads its first worksheet. Obtain or generate the project output separately before running the dashboard.

The original dataset and internal evaluation files are not included in this repository.

---

## Running the Dashboard Locally

### Prerequisites

- Node.js
- npm
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/himadritsahu-20/audit-anomaly-dashboard.git
```

### Step 2: Navigate to the Project Folder

```bash
cd audit-anomaly-dashboard
```

### Step 3: Install Dependencies

```bash
npm install
```

### Step 4: Add the Audit Queue

Place your generated Excel exception queue inside the `public` folder with the filename:

```text
audit_queue.xlsx
```

The workbook should contain the columns expected by the dashboard.

### Step 5: Start the Development Server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

### Step 6: Build for Production

```bash
npm run build
```

The production-ready files will be generated inside the `dist` directory.

---

## Deployment

The React + Vite frontend is designed for deployment using Netlify.

Recommended build settings:

| Setting | Value |
|---|---|
| Build command | `npm run build` |
| Publish directory | `dist` |
| Base directory | Repository root |

**Important:** The deployed dashboard also requires its Excel input file. Since that file is excluded from the public repository, it must be supplied through an appropriate deployment or data-hosting arrangement before the dashboard can display records.

---

## Limitations and Future Improvements

### Current Limitations

- The model evaluation is exploratory and uses the same dataset for model fitting and evaluation.
- LOF configuration selection involved labelled data, which introduces potential selection bias.
- Risk-scoring weights are heuristic rather than statistically optimized.
- The top 1% review budget is a prototype assumption.
- Audit labels may not represent every possible anomaly.
- Anomalies are candidates for investigation, not confirmed fraud.

### Future Enhancements

- Implement temporal or holdout-based model validation.
- Optimize risk-scoring weights.
- Explore additional anomaly detection algorithms.
- Improve explainability using feature-contribution methods.
- Add interactive date and account-based dashboard filters.
- Integrate a backend API for dynamic data processing.
- Support secure dataset and report management.
- Improve scalability for larger financial datasets.

---

## Important Disclaimer

This project is an academic and experimental audit analytics prototype.

It is intended to support the identification and prioritization of potentially unusual General Ledger journal entries.

**A flagged journal entry does not necessarily indicate fraud, financial misconduct, or an accounting error.** All flagged entries require appropriate human review and investigation.

---

## Dataset Reference

Gronewald, J., Stephan, S., Rombach, A., & Fettke, P. *DIB General Ledger Data*. Zenodo.

https://doi.org/10.5281/zenodo.22014653

Associated research article: *Generating synthetic journal entries for audit analytics: Method and dataset.*

---

## Author

**Himadri Tanaya Sahu**

B.Tech – Computer Science and Engineering (AI & ML)  
Kalinga Institute of Industrial Technology (KIIT)

- GitHub: https://github.com/himadritsahu-20
- LinkedIn: https://linkedin.com/in/himadri-tanaya-sahu-47509141a/

---

⭐ If you find this project interesting, feel free to explore the repository and its implementation.