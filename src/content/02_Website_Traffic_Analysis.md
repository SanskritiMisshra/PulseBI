# Project 2 — Website Traffic Analysis & Conversion-Rate Prediction

> **Type:** End-to-end machine-learning project (EDA → modelling → evaluation → model persistence)
> **Domain:** Web analytics / digital marketing
> **Dataset:** `website_wata.csv` (Kaggle "website-traffic") — 2,000 sessions × 7 columns
> **Target variable:** `Conversion Rate` (regression)
> **Tools:** Python, pandas, NumPy, Matplotlib, Seaborn, scikit-learn, XGBoost, SciPy, pickle
> **Source notebook:** `website-traffic-analysis_Data_Analyst.ipynb`
> **Author credited in the notebook:** Girish Shenoy — the notebook also links a GitHub repository (`girishshen/Website-Traffic-Analysis`) for the remaining part of the project

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Workflow at a Glance](#2-workflow-at-a-glance)
3. [Dataset Description](#3-dataset-description)
4. [Environment & Setup](#4-environment--setup)
5. [Step 1 — Importing Libraries](#5-step-1--importing-libraries)
6. [Step 2 — Data Collection & Preprocessing](#6-step-2--data-collection--preprocessing)
7. [Step 3 — Exploratory Visualisations](#7-step-3--exploratory-visualisations)
8. [Step 4 — Model Selection (6-model benchmark)](#8-step-4--model-selection)
9. [Step 5 — Pipeline & Training (Random Forest)](#9-step-5--model-pipeline--training)
10. [Step 6 — Model Evaluation](#10-step-6--model-evaluation)
11. [Step 7 — Saving the Model](#11-step-7--saving-the-model)
12. [The Notebook's Own Summary & Recommendations](#12-the-notebooks-own-summary--recommendations)
13. [Critical Review — Issues, Inconsistencies & How to Fix Them](#13-critical-review)
14. [Improved, Corrected Pipeline (drop-in code)](#14-improved-corrected-pipeline)
15. [How to Reproduce / Use the Saved Model](#15-how-to-reproduce--use-the-saved-model)
16. [Resume / Portfolio Summary](#16-resume--portfolio-summary)

---

## 1. Project Overview

The goal is to understand **which visitor-behaviour metrics influence a website's conversion rate** and to build a regression model that predicts it. The notebook:

1. loads and inspects 2,000 website sessions,
2. checks data quality and rescales the target,
3. visualises distributions and correlations,
4. benchmarks **six regression models** (Ridge, Lasso, Random Forest, Gradient Boosting, XGBoost, SVR),
5. builds a scikit-learn **Pipeline** (scaling + one-hot encoding + Random Forest),
6. evaluates it with R², MSE, RMSE, MAE, MAPE, adjusted R², 5-fold cross-validation, residual analysis, a Shapiro-Wilk test, feature importance and a learning curve,
7. saves the final pipeline as a `.pkl` file.

**Honest headline result:** the best model explains only about **20–26 % of the variance** of conversion rate (R² ≈ 0.22 on the hold-out set, 0.258 in 5-fold CV). This is an important, realistic result — the features carry some signal (mainly *Time on Page* and *Session Duration*) but are far from sufficient on their own. Section 13 explains why, and Section 14 gives a better formulation.

---

## 2. Workflow at a Glance

```
website_wata.csv (2000 × 7)
        │
        ▼
 Inspect (describe / info / head / tail)
        │
        ▼
 Check target imbalance  →  (over/under-sampling experiments, not used later)
        │
        ▼
 Data quality (nulls, NaNs, duplicates = 0)
        │
        ▼
 Rescale target: ConversionRate / 100
        │
        ▼
 Visualise (Page Views, Traffic Source, Session Duration, scatter, 2 heatmaps)
        │
        ▼
 LabelEncode "Traffic Source"  →  save Cleaned_Data.csv
        │
        ▼
 80/20 split → benchmark 6 regressors
        │
        ▼
 Select Random Forest → Pipeline(StandardScaler + OneHotEncoder + RF)
        │
        ▼
 Evaluate (R², RMSE, MAE, MAPE, CV, residuals, importance, learning curve)
        │
        ▼
 pickle → RandomForest_pipeline_model.pkl
```

---

## 3. Dataset Description

**Shape:** 2,000 rows × 7 columns. **No missing values, no NaNs, 0 duplicate rows.**

| # | Column | Type | Meaning |
|---|--------|------|---------|
| 0 | Page Views | int64 | Number of pages viewed in the session |
| 1 | Session Duration | float64 | Length of the session (the plot labels it "seconds"; values look like minutes — verify against the data dictionary) |
| 2 | Bounce Rate | float64 | Fraction of single-page sessions (0 – 1) |
| 3 | Traffic Source | object | Organic / Social / Paid / Direct / Referral |
| 4 | Time on Page | float64 | Time spent on the page |
| 5 | Previous Visits | int64 | Number of earlier visits by the user |
| 6 | Conversion Rate | float64 | **Target** — 0.34 – 1.00 in the raw file |

### Summary statistics (`df.describe()`)

| Stat | Page Views | Session Duration | Bounce Rate | Time on Page | Previous Visits | Conversion Rate |
|------|-----------:|-----------------:|------------:|-------------:|----------------:|----------------:|
| count | 2000 | 2000 | 2000 | 2000 | 2000 | 2000 |
| mean | 4.95 | 3.02 | 0.28 | 4.03 | 1.98 | 0.98 |
| std | 2.18 | 3.10 | 0.16 | 2.89 | 1.43 | 0.07 |
| min | 0 | 0.00 | 0.01 | 0.07 | 0 | 0.34 |
| 25% | 3 | 0.82 | 0.16 | 1.94 | 1 | 1.00 |
| 50% | 5 | 1.99 | 0.27 | 3.32 | 2 | 1.00 |
| 75% | 6 | 4.20 | 0.39 | 5.41 | 3 | 1.00 |
| max | 14 | 20.29 | 0.84 | 24.80 | 9 | 1.00 |

**Key observation:** the target is **capped at 1.0** and at least 75 % of the rows sit exactly on that cap (25th percentile = median = max = 1.00). This is the single most important property of the dataset and drives most of the modelling difficulty.

First rows (`df.head()`):

| Page Views | Session Duration | Bounce Rate | Traffic Source | Time on Page | Previous Visits | Conversion Rate |
|-----------:|-----------------:|------------:|----------------|-------------:|----------------:|----------------:|
| 5 | 11.05 | 0.23 | Organic | 3.89 | 3 | 1.00 |
| 4 | 3.43 | 0.39 | Social | 8.48 | 0 | 1.00 |
| 4 | 1.62 | 0.40 | Organic | 9.64 | 2 | 1.00 |
| 5 | 3.63 | 0.18 | Organic | 2.07 | 3 | 1.00 |
| 5 | 4.24 | 0.29 | Paid | 1.96 | 5 | 1.00 |

Last rows (`df.tail()`):

| idx | Page Views | Session Duration | Bounce Rate | Traffic Source | Time on Page | Previous Visits | Conversion Rate |
|----:|-----------:|-----------------:|------------:|----------------|-------------:|----------------:|----------------:|
| 1995 | 1 | 2.72 | 0.21 | Referral | 1.32 | 2 | 1.00 |
| 1996 | 3 | 0.39 | 0.10 | Organic | 3.82 | 1 | 1.00 |
| 1997 | 4 | 9.90 | 0.45 | Organic | 1.29 | 1 | 1.00 |
| 1998 | 3 | 0.39 | 0.28 | Paid | 5.04 | 2 | 1.00 |
| 1999 | 3 | 0.88 | 0.34 | Direct | 5.19 | 3 | 1.00 |

---

## 4. Environment & Setup

```text
python >= 3.9
pandas, numpy, matplotlib, seaborn
scikit-learn, xgboost, scipy
tabulate       # needed by DataFrame.to_markdown()
kagglehub      # imported in the notebook (not actually used)
```

```bash
pip install pandas numpy matplotlib seaborn scikit-learn xgboost scipy tabulate kagglehub
```

---

## 5. Step 1 — Importing Libraries

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
import seaborn as sns
import kagglehub
import warnings

from sklearn.preprocessing import LabelEncoder, StandardScaler, OneHotEncoder
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import Ridge, Lasso
from sklearn.svm import SVR
from xgboost import XGBRegressor
from sklearn.utils import resample

import scipy.stats as stats
from sklearn.metrics import mean_squared_error, mean_absolute_error, r2_score
from sklearn.metrics import mean_absolute_percentage_error, median_absolute_error
from sklearn.model_selection import cross_val_score, learning_curve
import pickle
```

```python
#pre-configure
pd.options.display.float_format = '{:.2f}'.format
warnings.filterwarnings("ignore", category=FutureWarning)
warnings.filterwarnings('ignore')

# Load the dataset
df = pd.read_csv('/kaggle/input/website-traffic/website_wata.csv')
```

---

## 6. Step 2 — Data Collection & Preprocessing

### 6.1 First look

```python
# Summary statistics
df.describe()

# Get a summary of the dataset
print(f"Loaded {df.shape[0]} records and {df.shape[1]} columns.")
# Loaded 2000 records and 7 columns.

df.info()
df.dtypes
df.head()
df.tail()
df.columns.tolist()
print(df["Conversion Rate"].describe())
```

`df.info()` output:

```
RangeIndex: 2000 entries, 0 to 1999
Data columns (total 7 columns):
 #   Column            Non-Null Count  Dtype
---  ------            --------------  -----
 0   Page Views        2000 non-null   int64
 1   Session Duration  2000 non-null   float64
 2   Bounce Rate       2000 non-null   float64
 3   Traffic Source    2000 non-null   object
 4   Time on Page      2000 non-null   float64
 5   Previous Visits   2000 non-null   int64
 6   Conversion Rate   2000 non-null   float64
dtypes: float64(4), int64(2), object(1)
memory usage: 109.5+ KB
```

### 6.2 Class-imbalance experiments

Because most rows have `Conversion Rate == 1.0`, the author split the data into a "majority" (exactly 1.0) and "minority" (< 1.0) group and tried both resampling directions.

```python
# Separate majority and minority classes
majority = df[df["Conversion Rate"] == 1.0]
minority = df[df["Conversion Rate"] < 1.0]
```

**Oversampling the minority class**

```python
minority_upsampled = resample(minority, replace=True, n_samples=len(majority), random_state=42)

# Combine the majority class with the upsampled minority class
df_balanced = pd.concat([majority, minority_upsampled])

# Check the distribution of classes
print(df_balanced["Conversion Rate"].value_counts())
```

Output (abridged): `1.00 → 1773` …  228 distinct values — i.e. the **majority class has 1,773 rows (88.65 %)** and the minority has **227 rows (11.35 %)**.

**Undersampling the majority class**

```python
majority_sampled = majority.sample(n=len(minority), random_state=42)

# Combine the undersampled majority class with the minority class
df_balanced = pd.concat([majority_sampled, minority])

print(df_balanced["Conversion Rate"].value_counts())
# 1.00 → 227   (+ 227 distinct minority values, 1 row each)
```

> ⚠️ `df_balanced` is **never used again** after these two cells. All later modelling uses the original `df`, so these experiments only serve as exploration (see §13).

### 6.3 Data-quality checks

```python
df.isnull().sum()      # all 0
df.isna().sum()        # all 0

duplicates = df.duplicated()
print(f"Number of duplicate rows: {duplicates.sum()}")   # Number of duplicate rows: 0
```

### 6.4 Target re-scaling

```python
# Suppose df["Conversion Rate"] is in percent (e.g. 34.0 for 34%)
df["Conversion Rate"] = df["Conversion Rate"] / 100.0
```

```python
# To break the hard ceiling at 1.0, replace exact 1.0's with a tiny epsilon below it:
# This "jitter" gives the model some variation to learn from at the upper bound
eps = 1e-3
df["Conversion Rate"] = df["Conversion Rate"].replace(1.0, 1.0 - eps)
```

**What actually happened:** after dividing by 100 the target ranges from **0.0034 to 0.01**. The following `replace(1.0, 1.0 - eps)` therefore matches nothing (no value equals 1.0 any more) and **has no effect** — `df.head()` afterwards still shows `0.01` for the capped rows. The "jitter" idea was a good one but, as written, never executes (details in §13, issue #1).

---

## 7. Step 3 — Exploratory Visualisations

### 7.1 Distribution of Page Views

```python
plt.figure(figsize=(10, 6))
sns.histplot(df['Page Views'], kde=True)
plt.title('Distribution of Page Views')
plt.xlabel('Page Views')
plt.ylabel('Frequency')
plt.show()
```

![Distribution of page views](images/traffic/01_page_views_distribution.png)

**Insight:** an approximately bell-shaped, slightly right-skewed distribution centred on **4–5 pages per session** (peak counts ≈ 355 at 4 and 5 pages), with a tail up to 14 pages. Very few sessions have 0–1 or > 10 page views.

### 7.2 Traffic-source mix

```python
sns.countplot(x='Traffic Source', data=df)
```

![Traffic source counts](images/traffic/02_traffic_source_counts.png)

| Traffic Source | Sessions (≈) |
|----------------|-------------:|
| **Organic** | ~785 |
| Paid | ~428 |
| Referral | ~300 |
| Social | ~270 |
| Direct | ~217 |

**Insight:** Organic search is the largest single channel (≈ 39 % of sessions), roughly double Paid.

### 7.3 Distribution of Session Duration

```python
df['Session Duration'].plot(kind='hist')
```

![Session duration histogram](images/traffic/03_session_duration_histogram.png)

**Insight:** strongly **right-skewed** — over 1,000 sessions are under 2 units long and the tail stretches to ≈ 20. This is typical for web data (most visits are short) and suggests a log transform would help linear models.

### 7.4 Session Duration vs Conversion Rate

```python
plt.figure(figsize=(10, 6))
sns.scatterplot(x='Session Duration', y='Conversion Rate', data=df)
plt.title('Session Duration vs. Conversion Rate')
plt.xlabel('Session Duration (seconds)')
plt.ylabel('Conversion Rate')
plt.show()
```

![Session duration vs conversion rate](images/traffic/04_session_duration_vs_conversion.png)

**Insight:** this plot makes the structure of the target very clear:

- A **flat ceiling line at 0.010** (i.e. 100 % conversion in the original scale) that spans the whole range of durations.
- All values *below* the ceiling occur at **short session durations (≲ 5)**. Longer sessions (> 5) essentially always convert at the cap.
- So low conversion happens only when the session is short — the relationship is a **threshold effect, not a straight line**, which is why linear models perform poorly.

### 7.5 Correlation heatmaps

```python
le = LabelEncoder()

df['Traffic Source'] = le.fit_transform(df['Traffic Source'])
sns.heatmap(df.corr(), annot=True)
```

![Correlation heatmap (default colours)](images/traffic/05_corr_heatmap_label_encoded.png)

```python
# Correlation heatmap
numeric_df = df.select_dtypes(include=[np.number])
plt.figure(figsize=(12, 8))
sns.heatmap(numeric_df.corr(), annot=True, cmap='coolwarm', fmt='.2f')
plt.title('Correlation Heatmap')
plt.show()
```

![Correlation heatmap (coolwarm)](images/traffic/06_corr_heatmap_coolwarm.png)

**Correlation of every feature with `Conversion Rate`:**

| Feature | Pearson r with Conversion Rate |
|---------|------------------------------:|
| **Time on Page** | **0.23** |
| **Session Duration** | **0.18** |
| Page Views | 0.13 |
| Previous Visits | 0.11 |
| Bounce Rate | −0.049 |
| Traffic Source (label-encoded) | 0.021 |

**Insights**

- Every correlation with the target is **weak** (|r| ≤ 0.23); more engagement ⇒ slightly higher conversion, higher bounce ⇒ slightly lower.
- **The features are practically uncorrelated with one another** (all off-diagonal values between −0.04 and +0.04), so multicollinearity is not a concern.
- `Traffic Source` has almost no linear relationship with conversion (and since the label-encoding order is arbitrary — Direct=0, Organic=1, Paid=2, Referral=3, Social=4 — a Pearson correlation on it isn't meaningful anyway).

### 7.6 Preview and saving cleaned data

```python
df.head()
print(f"Loaded {df.shape[0]} records and {df.shape[1]} columns.")
df.to_csv("Cleaned_Data.csv", index=False)
```

After encoding, `Traffic Source` is numeric (`Organic→1, Social→4, Paid→2, …`) and `Conversion Rate` shows `0.01`:

| Page Views | Session Duration | Bounce Rate | Traffic Source | Time on Page | Previous Visits | Conversion Rate |
|-----------:|-----------------:|------------:|---------------:|-------------:|----------------:|----------------:|
| 5 | 11.05 | 0.23 | 1 | 3.89 | 3 | 0.01 |
| 4 | 3.43 | 0.39 | 4 | 8.48 | 0 | 0.01 |
| 4 | 1.62 | 0.40 | 1 | 9.64 | 2 | 0.01 |
| 5 | 3.63 | 0.18 | 1 | 2.07 | 3 | 0.01 |
| 5 | 4.24 | 0.29 | 2 | 1.96 | 5 | 0.01 |

---

## 8. Step 4 — Model Selection

### 8.1 Train/test split

```python
# Define Target And Independent Variable
X = df.drop("Conversion Rate", axis=1)
y = df["Conversion Rate"]

# Split data into training and testing sets (80% training, 20% testing)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
```

→ 1,600 training rows, 400 test rows.

### 8.2 Benchmarking six regressors

```python
# Initialize models
models = {
    'Ridge Regression': Ridge(),
    'Lasso Regression': Lasso(),
    'Random Forest': RandomForestRegressor(),
    'Gradient Boosting': GradientBoostingRegressor(),
    'XGBoost' : XGBRegressor(),
    'Support Vector Regressor': SVR()
}

# List to store results
results = []

for model_name, model in models.items():

    # Train the model
    model.fit(X_train, y_train)

    # Make predictions
    y_pred = model.predict(X_test)

    # Calculate metrics
    r2 = r2_score(y_test, y_pred)
    mse = mean_squared_error(y_test, y_pred)
    rmse = np.sqrt(mse)
    mae = mean_absolute_error(y_test, y_pred)
    mape = mean_absolute_percentage_error(y_test, y_pred) * 100

    # Print results
    print(f"\n{model_name}:")
    print(f"R²: {r2:.4f}")
    print(f"MSE: {mse:.4f}")
    print(f"RMSE: {rmse:.4f}")
    print(f"MAE: {mae:.4f}")
    print(f"MAPE: {mape: .4f}%")

    results.append([
        model_name,
        round(r2, 4),
        round(mse, 4),
        round(rmse, 4),
        round(mae, 4),
        round(mape, 4)
    ])
```

**Per-model console output**

| Model | R² | MSE | RMSE | MAE | MAPE (%) |
|-------|---:|----:|-----:|----:|---------:|
| Ridge Regression | 0.1094 | 0.0000 | 0.0005 | 0.0003 | 3.5428 |
| Lasso Regression | −0.0073 | 0.0000 | 0.0006 | 0.0003 | 3.4094 |
| Random Forest | 0.1550 | 0.0000 | 0.0005 | 0.0002 | 2.5695 |
| **Gradient Boosting** | **0.1986** | 0.0000 | 0.0005 | 0.0002 | 2.5824 |
| XGBoost | 0.1600 | 0.0000 | 0.0005 | 0.0002 | **2.5572** |
| Support Vector Regressor | −31.5826 | 0.0000 | 0.0032 | 0.0032 | 31.7401 |

### 8.3 Results table

```python
# Create DataFrame
results_df = pd.DataFrame(results, columns=["Model", "R²", "MSE", "RMSE", "MAE", "MAPE (%)"])

# Display table
print(results_df)

# Display as Markdown
print(results_df.to_markdown(index=False))
```

| Model | R² | MSE | RMSE | MAE | MAPE (%) |
|:--|--:|--:|--:|--:|--:|
| Ridge Regression | 0.1094 | 0 | 0.0005 | 0.0003 | 3.5428 |
| Lasso Regression | -0.0073 | 0 | 0.0006 | 0.0003 | 3.4094 |
| Random Forest | 0.155 | 0 | 0.0005 | 0.0002 | 2.5695 |
| Gradient Boosting | 0.1986 | 0 | 0.0005 | 0.0002 | 2.5824 |
| XGBoost | 0.16 | 0 | 0.0005 | 0.0002 | 2.5572 |
| Support Vector Regressor | -31.5826 | 0 | 0.0032 | 0.0032 | 31.7401 |

> MSE prints as `0.0000` because the target lives in the range 0.0034–0.01, so squared errors are ~10⁻⁷. Always show MSE in scientific notation (or rescale) for this target.

### 8.4 Model-selection rationale (from the notebook)

| Model | Remarks |
|-------|---------|
| Ridge | Regularised linear baseline; handles multicollinearity but limited expressiveness. |
| Lasso | Feature selection but fails to generalise here (negative R²). |
| Random Forest | Strong non-linear model; best among tree models in the author's table. |
| Gradient Boosting | Sequential ensemble; competitive performance and good bias–variance trade-off. |
| XGBoost | Efficient boosting; robust but slightly behind RF/GB here. |
| SVR | Extremely poor fit; highly sensitive to feature scaling and hyper-parameters. |

**Final selection stated by the author:** the top performers are **Random Forest, Gradient Boosting and XGBoost** — all non-linear tree ensembles, consistent with the "threshold effect" seen in §7.4.

> **Why SVR collapsed (R² = −31.6):** the target values are ~0.01 while `SVR`'s default ε-tube is 0.1, so the model simply predicts a (near-)constant for every row; the features were also not scaled. A correct comparison would scale `X` (and optionally `y`) before SVR.

---

## 9. Step 5 — Model Pipeline & Training

### 9.1 Feature groups and preprocessing

```python
# Feature types
numeric_features = ["Page Views", "Session Duration", "Bounce Rate", "Time on Page", "Previous Visits"]
categorical_features = ["Traffic Source"]

# Preprocessing
preprocessor = ColumnTransformer([
    ("num", StandardScaler(), numeric_features),
    ("cat", OneHotEncoder(handle_unknown="ignore"), categorical_features)
])

# Train-test split (80% Training And 20% Testing)
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
```

### 9.2 Random Forest pipeline

```python
# Initialize and train the model
print("\n🔍 Training Random Forest...")

rf_pipeline = Pipeline([
    ("preprocessing", preprocessor),
    ("regressor", RandomForestRegressor(random_state=42))
])

rf_pipeline.fit(X_train, y_train)
rf_pred = rf_pipeline.predict(X_test)

print("\n🔍 Trained Random Forest...")
```

**Pipeline structure**

```
Pipeline
├── preprocessing: ColumnTransformer
│     ├── num → StandardScaler   (Page Views, Session Duration, Bounce Rate, Time on Page, Previous Visits)
│     └── cat → OneHotEncoder    (Traffic Source → 5 binary columns)
└── regressor: RandomForestRegressor(random_state=42)
```

Wrapping everything in a `Pipeline` guarantees the same transformations are applied at training and prediction time and avoids train/test leakage during cross-validation.

---

## 10. Step 6 — Model Evaluation

### 10.1 Point metrics on the 400-row test set

```python
# R2
r2 = r2_score(y_test, rf_pred)
print(f"R2: {r2:.2f}")                       # R2: 0.22

# MSE
mse = mean_squared_error(y_test, rf_pred)
print(f"MSE: {mse}")                          # MSE: 2.4450360993429366e-07

# RMSE
rmse = np.sqrt(mse)
print(f"RMSE: {rmse}")                        # RMSE: 0.0004944730629005929

# MAE
mae = mean_absolute_error(y_test, rf_pred)
print(f"MAE: {mae}")                          # MAE: 0.00021828567997065395

# MAPE
mape = np.mean(np.abs((y_test - rf_pred) / y_test)) * 100
print(f"MAPE: {mape:.2f}%")                   # MAPE: 2.48%
```

| Metric | Value | Meaning |
|--------|------:|---------|
| **R²** | **0.22** | Model explains ~22 % of the variance in conversion rate |
| MSE | 2.445 × 10⁻⁷ | Tiny because the target scale is ~0.01 |
| RMSE | 0.000494 | ≈ 4.9 % of the 0.01 ceiling |
| MAE | 0.000218 | Average absolute miss ≈ 2.2 % of the ceiling |
| MAPE | 2.48 % | Average percentage error |
| Median AE | 0.000 | More than half of predictions are essentially exact (they sit on the cap) |

### 10.2 Feature importance

```python
regressor = rf_pipeline.named_steps["regressor"]
if hasattr(regressor, "feature_importances_"):
    ohe = rf_pipeline.named_steps["preprocessing"].named_transformers_["cat"]
    onehot_labels = ohe.get_feature_names_out(categorical_features)
    feature_names = numeric_features + list(onehot_labels)

    importances = regressor.feature_importances_
    sorted_idx = np.argsort(importances)[::-1]
```

```python
plt.figure(figsize=(10, 6))

sns.barplot(x=importances[sorted_idx], y=np.array(feature_names)[sorted_idx])
plt.title("🌲 Random Forest Regressor - Feature Importance")
plt.xlabel("Importance")
plt.ylabel("Feature")
plt.tight_layout()
plt.show()
```

![Random Forest feature importance](images/traffic/07_rf_feature_importance.png)

| Rank | Feature | Importance (≈) |
|-----:|---------|---------------:|
| 1 | **Time on Page** | **0.30** |
| 2 | **Session Duration** | **0.29** |
| 3 | Bounce Rate | 0.17 |
| 4 | Page Views | 0.12 |
| 5 | Previous Visits | 0.06 |
| 6–10 | Traffic Source (one-hot: _1, _4, _0, _2, _3) | 0.008 – 0.015 each |

**Insight:** the two **engagement-time** features account for ≈ 60 % of the model's decision power; the traffic *channel* barely matters (≈ 6 % combined) — conversion depends on *how* people behave, not on *where* they came from. This agrees with the correlation analysis (Time on Page r = 0.23, Session Duration r = 0.18).

### 10.3 Cross-validation

```python
scores = cross_val_score(rf_pipeline, X, y, cv=5, scoring='r2')
print(f"Cross-validated R² scores: {scores}")
print(f"Average R²: {scores.mean():.3f}")

print(f"Random Forest Average CV R²: {scores.mean():.3f}")
```

```
Cross-validated R² scores: [0.2324487  0.34325989 0.25516903 0.14533311 0.31594597]
Average R²: 0.258
```

**Insight:** fold scores range from **0.145 to 0.343** — the estimate is noisy (small sample, a few non-capped rows decide the score). The CV mean (0.258) is consistent with the 0.22 hold-out value.

### 10.4 Adjusted R²

```python
# Number of samples
n = len(y_test)

# Number of features
p = X_test.shape[1]

adjusted_r2 = 1 - (1 - r2) * (n - 1) / (n - p - 1)
print(f"Adjusted R²: {adjusted_r2:.4f}")      # Adjusted R²: 0.2051
```

Adjusted R² (0.205) is slightly below R² (0.22), confirming that the six features are not heavily "padding" the fit (n = 400, p = 6).

### 10.5 Residual analysis

```python
residuals = y_test - rf_pred

plt.figure(figsize=(6, 4))
plt.scatter(y_pred, residuals, color='blue', alpha=0.5)
plt.axhline(y=0, color='red', linestyle='--')
plt.xlabel("Predicted Values")
plt.ylabel("Residuals")
plt.title("RF Regressor - Residual Distribution")
plt.show()
```

![Residual plot](images/traffic/08_rf_residual_plot.png)

> ⚠️ **This plot is wrong as coded** — see §13 issue #3. It uses `y_pred` (the *last model of the benchmarking loop = SVR*) on the x-axis instead of `rf_pred`. That is why every point sits on a single vertical line at ≈ 0.00672: the SVR predicts one constant for every row. The residuals (y-axis) are the Random Forest's, so the figure mixes two models. The corrected version is in §14.

**Shapiro–Wilk normality test on the residuals**

```python
stat, p_value = stats.shapiro(residuals)
print(f"P-value: {p_value:.5f} (Should be > 0.05 for normal distribution)")
# P-value: 0.00000 (Should be > 0.05 for normal distribution)
```

p < 0.05 ⇒ residuals are **not normal** (heavy-tailed, spike at 0). That is expected with a capped target and is not a problem for a tree-based model (normal residuals are an assumption of *linear* regression inference only).

### 10.6 Actual vs predicted

```python
plt.figure(figsize=(6, 4))

sns.scatterplot(x=y_test, y=rf_pred, alpha=0.6)
plt.plot([y_test.min(), y_test.max()], [y_test.min(), y_test.max()], 'r--')
plt.title("RF Regressor - Actual vs. Predicted")
plt.xlabel("Actual")
plt.ylabel("Predicted")
plt.tight_layout()
plt.show()
```

![Actual vs predicted](images/traffic/09_rf_actual_vs_predicted.png)

**Insight:**

- The vertical stack at **Actual = 0.010** (the cap) holds the vast majority of points; predictions there range ≈ 0.0086–0.0100 — the model is right *on average* but spreads over a band.
- For rows with **lower actual conversion (0.005–0.009)** the model **over-predicts** (points lie above the red diagonal) — it cannot reliably identify the rare low-converting sessions. This "regression to the cap" is the typical failure mode with a heavily ceiling-bound target.

### 10.7 Median absolute error and error distribution

```python
print(f"Median Absolute Error: {median_absolute_error(y_test, rf_pred):.3f}")
# Median Absolute Error: 0.000
```

```python
errors = y_test - rf_pred
sns.histplot(errors, bins=30, kde=True)
plt.title("RF Regressor - Distribution of Prediction Errors")
plt.xlabel("Error")
plt.show()
```

![Distribution of prediction errors](images/traffic/10_rf_error_distribution.png)

**Insight:** errors are sharply peaked at 0 (≈ 208 of 400 test rows in the central bin) with a **long left tail down to −0.0036** (over-predictions for low converters) and a short right tail up to +0.0029.

### 10.8 Learning curve

```python
train_sizes, train_scores, test_scores = learning_curve(
    rf_pipeline, X, y, cv=5, scoring='r2',
    train_sizes=np.linspace(0.1, 1.0, 5), random_state=42
)

train_scores_mean = train_scores.mean(axis=1)
test_scores_mean = test_scores.mean(axis=1)
train_scores_std = train_scores.std(axis=1)
test_scores_std = test_scores.std(axis=1)
```

```python
plt.figure(figsize=(8, 6))
plt.plot(train_sizes, train_scores_mean, 'o-', color="blue", label="Training score")
plt.plot(train_sizes, test_scores_mean, 'o-', color="green", label="Cross-validation score")

# Shaded std deviation
plt.fill_between(train_sizes, train_scores_mean - train_scores_std,
                 train_scores_mean + train_scores_std, alpha=0.1, color="blue")
plt.fill_between(train_sizes, test_scores_mean - test_scores_std,
                 test_scores_mean + test_scores_std, alpha=0.1, color="green")

# Labels and legend
plt.title("📈 Learning Curve - Random Forest")
plt.xlabel("Training Set Size")
plt.ylabel("R² Score")
plt.legend(loc="best")
plt.grid(True)
plt.tight_layout()
plt.show()
```

![Learning curve](images/traffic/11_rf_learning_curve.png)

**Insight — a classic high-variance / overfitting picture:**

| Training size | Training R² | CV R² |
|--------------:|------------:|------:|
| ≈ 160 | ≈ 0.84 | ≈ 0.12 |
| ≈ 520 | ≈ 0.90 | ≈ 0.21 |
| ≈ 880 | ≈ 0.90 | ≈ 0.21 |
| ≈ 1,240 | ≈ 0.89 | ≈ 0.25 |
| ≈ 1,600 | ≈ 0.89 | ≈ 0.26 |

Training R² stays ≈ 0.9 while CV R² climbs slowly to ≈ 0.26 and has **not plateaued** — a large train/validation gap means the forest memorises training data. More data, stronger regularisation (`max_depth`, `min_samples_leaf`) and better features would all help.

---

## 11. Step 7 — Saving the Model

```python
# Persist model
with open('RandomForest_pipeline_model.pkl', 'wb') as f:
    pickle.dump(rf_pipeline, f)

print("Model saved to RandomForest_pipeline_model.pkl")
```

Because the **entire pipeline** (scaler + encoder + forest) is pickled, new data can be passed in raw feature form.

Loading and predicting:

```python
import pickle, pandas as pd

with open('RandomForest_pipeline_model.pkl', 'rb') as f:
    model = pickle.load(f)

new_session = pd.DataFrame([{
    "Page Views": 5, "Session Duration": 2.5, "Bounce Rate": 0.30,
    "Traffic Source": 1,            # label-encoded: Direct=0, Organic=1, Paid=2, Referral=3, Social=4
    "Time on Page": 3.2, "Previous Visits": 2
}])
print(model.predict(new_session))   # value on the rescaled (0.0034–0.01) target scale
```

> The prediction is on the **÷100 scale** used in the notebook; multiply by 100 to get back to the original 0–1 scale.

---

## 12. The Notebook's Own Summary & Recommendations

**Q&A in the notebook**

- *Best-performing models?* Random Forest and Gradient Boosting, with low MAE (≈ 0.0002) and RMSE (≈ 0.0005), outperforming linear models, SVR and XGBoost.
- *Why selected?* They balance predictive performance and generalisation and capture non-linear behaviour.

**Recommendations given**

| Theme | Recommendation |
|-------|----------------|
| 🔧 Model tuning | `GridSearchCV` / `RandomizedSearchCV` on tree-based models |
| 📈 Feature expansion | Campaign-activity indicators, external event markers, hourly/session aggregations |
| 🚀 Production | Real-time dashboards or traffic-alerting systems using the ensemble models |
| 📉 Continuous monitoring | Retrain regularly on new traffic logs to catch behavioural drift |

---

## 13. Critical Review

A detailed audit of the notebook — useful if you present it, because an interviewer may probe these exact points.

| # | Issue | Evidence | Impact | Fix |
|---|-------|----------|--------|-----|
| 1 | **The epsilon "jitter" is a no-op.** The target is divided by 100 *first*, so no value equals `1.0` when `replace(1.0, 1.0 − eps)` runs. | After the step, `df.head()` still shows `0.01`; the scatter plot ceiling is at 0.010 | The intended "break the ceiling" never happens; ≥ 75 % of the target remains a constant | Do the replace *before* dividing, or (better) don't jitter at all — see issue #7 |
| 2 | **Balanced data frames are never used.** `df_balanced` is created twice (over- and under-sampling) and then ignored. Also, "classes" are defined by a continuous target, which makes oversampling duplicate 227 rows ≈ 8× | Cells 15–17 | Dead code; confusing to a reader | Remove, or build a proper binary target (see §14) |
| 3 | **Residual plot uses the wrong predictions.** `plt.scatter(y_pred, residuals)` — `y_pred` is left over from the *last model in the benchmark loop (SVR)* | The plot shows a single vertical column at ≈ 0.00672 | Misleading diagnostic | Use `rf_pred` for the x-axis |
| 4 | **The written summary contradicts the executed outputs.** Summary/rationale table claims RF R² = **0.1845**, MAPE = **2.5041 %**, GB R² = 0.1988; executed output shows RF **0.1550 / 2.5695 %** (benchmark, un-seeded), **0.22 / 2.48 %** (seeded pipeline), GB **0.1986** | Cells 37, 40, 48, 52, 67 | Numbers in the report don't reproduce | Regenerate the table from `results_df` programmatically |
| 5 | **Summary mentions work that is not in the notebook** — "replaced infinite values with NaN and imputed with the mean", "MinMaxScaler", "interaction terms", "rolling statistics", "temporal context" | The code uses `StandardScaler`, no imputation (no nulls), no engineered features, and the data has **no time column** | Overstates the work done | Rewrite the summary to match the actual code |
| 6 | **Feature-importance claim is inaccurate.** Summary says "session duration, page views and previous visits" are top predictors; the importance plot shows **Time on Page, Session Duration, Bounce Rate** on top | Cell 54 vs cell 67 | Wrong business conclusion | Quote the chart |
| 7 | **The target is essentially censored/bounded.** ≈ 88.65 % of the rows are exactly at the cap, so a plain regression is the wrong formulation; R² and MAPE look good/bad for the wrong reasons (MAPE ≈ 2.5 % is just the tiny range of the target) | Describe table, scatter plot | Hard to interpret metrics | Model as **two-stage** problem or classify "below cap" (see §14) |
| 8 | **"Random Forest is the best" is not what the benchmark shows.** In the executed table Gradient Boosting has the best R² (0.1986) and XGBoost the lowest MAPE (2.557 %) | Cell 38 | Model choice not data-driven | Choose by CV score with tuned hyper-parameters |
| 9 | **LabelEncoder before OneHotEncoder.** Traffic Source is integer-coded and then one-hot-encoded again in the pipeline (works, but redundant) and the label-encoded column is included in the Pearson heatmap | Cells 30, 43 | Harmless for trees, but the correlation for a nominal feature is meaningless | Keep the original strings and let `OneHotEncoder` handle them |
| 10 | **SVR was run on unscaled features and a 0.01-scale target** | R² = −31.58 | Unfair benchmark | Wrap SVR in a pipeline with scaling; scale `y` |
| 11 | MSE printed with 4 decimals → `0.0000` for every model | Cell 37 | Metric not informative | Print in scientific notation |
| 12 | Single random 80/20 split for model comparison; no tuning | Cell 36 | High variance (fold R² ranged 0.145–0.343) | Compare models with the same 5-fold CV |
| 13 | Plot label says **seconds** for `Session Duration`; no data dictionary confirms the unit | Cell 29 | Possible mislabelling | Confirm units |
| 14 | `kagglehub` imported but unused; file name in the code is `website_wata.csv` (typo in the Kaggle file name) | Cells 5–6 | Cosmetic | Remove unused import |
| 15 | Normality test on residuals reported as a pass/fail criterion for a Random Forest | Cell 59 | Not a relevant assumption for trees | Note it is informational only |

---

## 14. Improved, Corrected Pipeline

A drop-in replacement that fixes the issues above (raw target kept on its natural 0–1 scale; consistent CV; correct residuals; proper SVR; optional two-stage framing).

```python
import numpy as np, pandas as pd, matplotlib.pyplot as plt, seaborn as sns
from sklearn.model_selection import train_test_split, cross_validate, KFold
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.ensemble import RandomForestRegressor, GradientBoostingRegressor
from sklearn.linear_model import Ridge
from sklearn.svm import SVR
from sklearn.compose import TransformedTargetRegressor
from xgboost import XGBRegressor

df = pd.read_csv("website_wata.csv")            # keep Conversion Rate on its natural scale (0.34–1.0)

num = ["Page Views", "Session Duration", "Bounce Rate", "Time on Page", "Previous Visits"]
cat = ["Traffic Source"]                         # keep as strings — no LabelEncoder
X, y = df[num + cat], df["Conversion Rate"]

pre = ColumnTransformer([("num", StandardScaler(), num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), cat)])

models = {
    "Ridge": Ridge(),
    "RandomForest": RandomForestRegressor(n_estimators=300, min_samples_leaf=3, random_state=42, n_jobs=-1),
    "GradBoost": GradientBoostingRegressor(random_state=42),
    "XGB": XGBRegressor(n_estimators=300, learning_rate=0.05, max_depth=3, random_state=42),
    "SVR": TransformedTargetRegressor(SVR(C=10, epsilon=0.01), transformer=StandardScaler()),
}

cv = KFold(5, shuffle=True, random_state=42)
rows = []
for name, est in models.items():
    out = cross_validate(Pipeline([("pre", pre), ("model", est)]), X, y, cv=cv,
                         scoring=["r2", "neg_root_mean_squared_error", "neg_mean_absolute_error"])
    rows.append([name, out["test_r2"].mean(), out["test_r2"].std(),
                 -out["test_neg_root_mean_squared_error"].mean(),
                 -out["test_neg_mean_absolute_error"].mean()])
print(pd.DataFrame(rows, columns=["Model", "R2_mean", "R2_std", "RMSE", "MAE"]).round(4))

# Correct residual plot for the chosen model
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
best = Pipeline([("pre", pre), ("model", models["RandomForest"])]).fit(X_tr, y_tr)
pred = best.predict(X_te)
plt.scatter(pred, y_te - pred, alpha=.5); plt.axhline(0, color="r", ls="--")
plt.xlabel("Predicted (RF)"); plt.ylabel("Residual"); plt.title("RF residuals (correct)"); plt.show()
```

**Alternative framing — predict *whether a session converts below the cap*:**

```python
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, roc_auc_score

y_cls = (df["Conversion Rate"] < 1.0).astype(int)          # 1 = low-converting session (≈ 11 % of rows)
X_tr, X_te, y_tr, y_te = train_test_split(X, y_cls, test_size=0.2, stratify=y_cls, random_state=42)
clf = Pipeline([("pre", pre), ("model", RandomForestClassifier(300, class_weight="balanced", random_state=42))]).fit(X_tr, y_tr)
print(classification_report(y_te, clf.predict(X_te)))
print("ROC-AUC:", roc_auc_score(y_te, clf.predict_proba(X_te)[:, 1]))
```

This turns the confusing "regression against a ceiling" into a clear business question — *"which sessions are at risk of not converting?"* — where imbalance handling (`class_weight`, SMOTE) and precision/recall actually make sense.

---

## 15. How to Reproduce / Use the Saved Model

1. Download the Kaggle dataset **website-traffic** and place `website_wata.csv` next to the notebook (or edit the path in the load cell).
2. Install the requirements in §4.
3. Run the notebook top to bottom — it writes `Cleaned_Data.csv` and `RandomForest_pipeline_model.pkl`.
4. Use the snippet in §11 to load the model and score new sessions.

> Security note: only unpickle model files from sources you trust — `pickle.load` can execute arbitrary code.

---

## 16. Resume / Portfolio Summary

**Website Traffic Analysis & Conversion-Rate Prediction** *(Python, scikit-learn, XGBoost, Seaborn)*

- Analysed 2,000 website sessions (7 features) to identify drivers of conversion; found that engagement-time metrics (**Time on Page**, **Session Duration**) account for ≈ 60 % of Random Forest feature importance, while traffic channel contributes < 6 %.
- Benchmarked six regressors (Ridge, Lasso, Random Forest, Gradient Boosting, XGBoost, SVR) and built a scikit-learn `Pipeline` (StandardScaler + OneHotEncoder + RandomForest) that reached R² ≈ 0.22 (CV mean 0.258) and MAPE ≈ 2.5 %.
- Diagnosed a ceiling-bound target (88.65 % of rows at 100 % conversion) using scatter, residual, learning-curve and error-distribution analysis; identified overfitting from a ≈ 0.9 vs ≈ 0.26 train/CV R² gap and proposed a two-stage / classification reformulation.
- Persisted the full preprocessing + model pipeline with `pickle` for reuse on raw feature inputs.
