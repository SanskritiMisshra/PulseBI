# Project 3 — Customer Behavior Analysis (Alfido Tech, Task 1)

> **Type:** Exploratory data analysis of e-commerce customer transactions
> **Domain:** E-commerce / customer analytics
> **Dataset:** `ecommerce_customer_data_large.csv` (Kaggle "customer-behavior-analysis") — **250,000 transactions × 13 columns**
> **Stated objective (from the notebook):** *"Analyze customer transactions to identify segments, purchase patterns, and churn risks."*
> **Tools:** Python, pandas, NumPy, Matplotlib, Seaborn (scikit-learn `StandardScaler` / `KMeans` imported)
> **Source notebook:** `customer-behavior-analysis-task1-Data_Analyst.ipynb`

---

## ⚠️ Read this first — state of the source notebook

Unlike the other two projects, **this notebook contains no rendered charts**. Here is exactly what the file holds:

| Notebook part | Status |
|---------------|--------|
| Data loading, `info()`, `describe()`, null counts | ✅ Executed — outputs available (included below) |
| `sns.histplot(df['column_name'])` | ❌ Executed with a placeholder column name → `KeyError: 'column_name'` |
| Data cleaning, EDA plots, behaviour insights, correlation & scatter plots, summary printout | ⚠️ **Code is written but was never executed** (cells have no execution number and no output) |
| Final "Summary & Recommendations" markdown | ⚠️ Contains **template placeholders** (`[...top categories...]`, `[...months...]`) |
| `StandardScaler`, `KMeans` | Imported but never used — **segmentation and churn modelling (the stated objective) were not performed** |

Because no figures were ever produced, **there are no images to extract for this project** — I did not invent any, since I don't have the dataset to regenerate them. Instead, this document:

1. documents everything the notebook *does* contain (code + real outputs),
2. points out every defect that would stop it from running,
3. gives you a **complete, working analysis script** (Section 8) that fulfils the stated objective — segmentation, purchase patterns and churn risk — so that when you run it on the real CSV you get the charts and numbers the notebook was missing.

> The Section 8 script was smoke-tested end-to-end on a synthetic file with the identical 13-column schema (it runs without errors). It has **not** been run on the real data, so I make no claims about what it will find there.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Dataset Description](#2-dataset-description)
3. [Environment & Setup](#3-environment--setup)
4. [What the Notebook Did — Cell-by-Cell (Code + Real Output)](#4-what-the-notebook-did)
5. [Facts Established from the Real Outputs](#5-facts-established-from-the-real-outputs)
6. [Defects Found & How to Fix Them](#6-defects-found--how-to-fix-them)
7. [The Notebook's Intended Insights & Recommendations](#7-the-notebooks-intended-insights--recommendations)
8. [Completed Analysis Script (Segmentation, Patterns, Churn)](#8-completed-analysis-script)
9. [How to Reproduce](#9-how-to-reproduce)
10. [Resume / Portfolio Summary](#10-resume--portfolio-summary)

---

## 1. Project Overview

**Client / task framing:** *Alfido Tech — Task 1*. The brief is to analyse customer transaction records to understand **who the customers are (segments), what and when they buy (purchase patterns), and who is likely to leave (churn risk)**.

The notebook's planned structure:

```
1. Introduction            → purpose of the analysis
2. Dataset loading         → read ecommerce_customer_data_large.csv
3. Data overview           → head(), info(), describe(), null counts
4. Data cleaning           → duplicates, missing values (median / mode fill)
5. Exploratory analysis    → distributions, count plots, correlation heatmap
6. Customer-behaviour      → top categories, monthly purchase trend
7. Correlation & features  → numeric correlation matrix, scatter plots
8. Summary & recs          → key insights + recommendations
```

Steps 1–3 were executed; 4–8 were drafted but not run (see the status table above).

---

## 2. Dataset Description

**Shape:** 250,000 rows × 13 columns; one row = one purchase. Memory ≈ 24.8 MB.

| # | Column | Type | Non-null | Meaning |
|---|--------|------|---------:|---------|
| 0 | Customer ID | int64 | 250,000 | Customer identifier (1 – 50,000) |
| 1 | Purchase Date | object (string) | 250,000 | Timestamp, e.g. `2023-05-03 21:30:02` — must be converted to datetime |
| 2 | Product Category | object | 250,000 | e.g. Home, Electronics, Books |
| 3 | Product Price | int64 | 250,000 | Unit price (10 – 500) |
| 4 | Quantity | int64 | 250,000 | Units (1 – 5) |
| 5 | Total Purchase Amount | int64 | 250,000 | Order total (100 – 5,350) |
| 6 | Payment Method | object | 250,000 | PayPal / Credit Card / Cash … |
| 7 | Customer Age | int64 | 250,000 | Age (18 – 70) |
| 8 | **Returns** | float64 | **202,618** | 1.0 = returned, 0.0 = not returned; **47,382 missing** |
| 9 | Customer Name | object | 250,000 | Name (PII) |
| 10 | Age | int64 | 250,000 | Age — **identical statistics to `Customer Age`** |
| 11 | Gender | object | 250,000 | Male / Female |
| 12 | **Churn** | int64 | 250,000 | 1 = churned customer, 0 = retained |

### Sample rows (`df.head()`)

| Customer ID | Purchase Date | Product Category | Product Price | Quantity | Total Purchase Amount | Payment Method | Customer Age | Returns | Customer Name | Age | Gender | Churn |
|---:|---|---|---:|---:|---:|---|---:|---:|---|---:|---|---:|
| 44605 | 2023-05-03 21:30:02 | Home | 177 | 1 | 2427 | PayPal | 31 | 1.0 | John Rivera | 31 | Female | 0 |
| 44605 | 2021-05-16 13:57:44 | Electronics | 174 | 3 | 2448 | PayPal | 31 | 1.0 | John Rivera | 31 | Female | 0 |
| 44605 | 2020-07-13 06:16:57 | Books | 413 | 1 | 2345 | Credit Card | 31 | 1.0 | John Rivera | 31 | Female | 0 |
| 44605 | 2023-01-17 13:14:36 | Electronics | 396 | 3 | 937 | Cash | 31 | 0.0 | John Rivera | 31 | Female | 0 |
| 44605 | 2021-05-01 11:29:27 | Books | 259 | 4 | 2598 | PayPal | 31 | 1.0 | John Rivera | 31 | Female | 0 |

### Summary statistics (`df.describe()`)

| Stat | Customer ID | Product Price | Quantity | Total Purchase Amount | Customer Age | Returns | Age | Churn |
|------|-----------:|--------------:|---------:|----------------------:|-------------:|--------:|----:|------:|
| count | 250,000 | 250,000 | 250,000 | 250,000 | 250,000 | 202,618 | 250,000 | 250,000 |
| mean | 25,017.63 | 254.74 | 3.005 | 2,725.39 | 43.80 | 0.5008 | 43.80 | **0.2005** |
| std | 14,412.52 | 141.74 | 1.415 | 1,442.58 | 15.36 | 0.5000 | 15.36 | 0.4004 |
| min | 1 | 10 | 1 | 100 | 18 | 0 | 18 | 0 |
| 25% | 12,590 | 132 | 2 | 1,476 | 30 | 0 | 30 | 0 |
| 50% | 25,011 | 255 | 3 | 2,725 | 44 | 1 | 44 | 0 |
| 75% | 37,441.25 | 377 | 4 | 3,975 | 57 | 1 | 57 | 0 |
| max | 50,000 | 500 | 5 | 5,350 | 70 | 1 | 70 | 1 |

---

## 3. Environment & Setup

```text
python >= 3.9
pandas, numpy, matplotlib, seaborn, scikit-learn
```

```bash
pip install pandas numpy matplotlib seaborn scikit-learn
```

---

## 4. What the Notebook Did

### 4.1 Kaggle environment boilerplate + file discovery

```python
# This Python 3 environment comes with many helpful analytics libraries installed
# It is defined by the kaggle/python Docker image: https://github.com/kaggle/docker-python
import numpy as np # linear algebra
import pandas as pd # data processing, CSV file I/O (e.g. pd.read_csv)

import os
for dirname, _, filenames in os.walk('/kaggle/input'):
    for filename in filenames:
        print(os.path.join(dirname, filename))
```

Output — the Kaggle workspace holds two datasets:

```
/kaggle/input/website-traffic-analysis/traffic.csv
/kaggle/input/customer-behavior-analysis/ecommerce_customer_data_large.csv
/kaggle/input/customer-behavior-analysis/ecommerce_customer_data_custom_ratios.csv
```

(There is a second file, `ecommerce_customer_data_custom_ratios.csv`, that the notebook never opens.)

### 4.2 Load the data

```python
df = pd.read_csv("/kaggle/input/customer-behavior-analysis/ecommerce_customer_data_large.csv")
df.head()
```

The same load is repeated several times in the notebook (cells 2, 6, 10) and `os.listdir("/kaggle/input")` is run twice — leftover from debugging file paths.

```python
import os
os.listdir("/kaggle/input")
# ['website-traffic-analysis', 'customer-behavior-analysis']

os.listdir("/kaggle/input/customer-behavior-analysis")
# ['ecommerce_customer_data_large.csv', 'ecommerce_customer_data_custom_ratios.csv']
```

### 4.3 Libraries for the planned analysis

```python
import pandas as pd
import numpy as np
import matplotlib.pyplot as plt
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
```

### 4.4 Structure and statistics

```python
df.info()
```

```
RangeIndex: 250000 entries, 0 to 249999
Data columns (total 13 columns):
 #   Column                 Non-Null Count   Dtype
---  ------                 --------------   -----
 0   Customer ID            250000 non-null  int64
 1   Purchase Date          250000 non-null  object
 2   Product Category       250000 non-null  object
 3   Product Price          250000 non-null  int64
 4   Quantity               250000 non-null  int64
 5   Total Purchase Amount  250000 non-null  int64
 6   Payment Method         250000 non-null  object
 7   Customer Age           250000 non-null  int64
 8   Returns                202618 non-null  float64
 9   Customer Name          250000 non-null  object
10   Age                    250000 non-null  int64
11   Gender                 250000 non-null  object
12   Churn                  250000 non-null  int64
dtypes: float64(1), int64(7), object(5)
memory usage: 24.8+ MB
```

```python
df.describe()
```

(Output shown in §2.)

### 4.5 Notebook narrative cells

> **Customer Behavior Analysis – Task 1**
> 1. *Introduction* — analyses customer behaviour data to understand purchasing patterns, engagement, and trends.
> 2. *Dataset Loading* — loads the e-commerce customer dataset and explores its structure.
> 3. *Data Overview* — inspects columns, data types, and summary statistics.

### 4.6 Missing values and duplicates

```python
df.isnull().sum()
```

```
Customer ID                  0
Purchase Date                0
Product Category             0
Product Price                0
Quantity                     0
Total Purchase Amount        0
Payment Method               0
Customer Age                 0
Returns                  47382
Customer Name                0
Age                          0
Gender                       0
Churn                        0
```

```python
df.duplicated().sum()
df.drop_duplicates(inplace=True)
```

After `drop_duplicates`, `df.describe()` still reports **count = 250,000** for every column — i.e. **no duplicate rows were removed**.

### 4.7 The failed plotting cell

```python
import seaborn as sns
import matplotlib.pyplot as plt

sns.histplot(df['column_name'], kde=True)
plt.show()
```

Result: `KeyError: 'column_name'` — a template placeholder that was never replaced with a real column.

### 4.8 Data cleaning (written, not executed)

```python
# Step 4: Data Cleaning

# 1. Check for missing values
print("Missing Values in Each Column:")
print(df.isnull().sum())

# 2. Handle missing values
# For numeric columns, fill missing with median
numeric_cols = df.select_dtypes(include=['int64','float64']).columns
for col in numeric_cols:
    df[col].fillna(df[col].median(), inplace=True)

# For categorical columns, fill missing with mode
categorical_cols = df.select_dtypes(include=['object']).columns
for col in categorical_cols:
    df[col].fillna(df[col].mode()[0], inplace=True)

# 3. Check for duplicates
print("\nNumber of duplicate rows:", df.duplicated().sum())

# Remove duplicate rows
df.drop_duplicates(inplace=True)

# 4. Verify changes
print("\nData after cleaning:")
print(df.info())
print(df.head())
```

**Effect if run:** the only column with missing data is `Returns` (numeric) → filled with its median, which is **1.0** (the median of a 0/1 column whose mean is 0.5008). That turns all 47,382 missing values into "returned" — see defect #6.

### 4.9 Exploratory data analysis (written, not executed)

```python
# Step 5: Exploratory Data Analysis (EDA)
import matplotlib.pyplot as plt
import seaborn as sns

# 1. Summary statistics of numerical columns
print("Numerical Columns Summary:")
print(df.describe())

# 2. Distribution of numerical features
numeric_cols = df.select_dtypes(include=['int64','float64']).columns
for col in numeric_cols:
    plt.figure(figsize=(6,4))
    sns.histplot(df[col], kde=True)
    plt.title(f'Distribution of {col}')
    plt.show()

# 3. Count plots for categorical features
categorical_cols = df.select_dtypes(include=['object']).columns
for col in categorical_cols:
    plt.figure(figsize=(8,4))
    sns.countplot(x=col, data=df, order=df[col].value_counts().index)
    plt.title(f'Count of {col}')
    plt.xticks(rotation=45)
    plt.show()

# 4. Correlation heatmap for numerical features
plt.figure(figsize=(8,6))
sns.heatmap(df.corr(), annot=True, cmap='coolwarm')
plt.title("Correlation Heatmap")
plt.show()
```

*Planned outputs:* a histogram for each numeric column, a bar chart for each text column, and a numeric correlation heatmap.

### 4.10 Customer-behaviour insights — first draft (wrong column names)

```python
# Step 6: Customer Behavior Insights

# 1. Top 10 most purchased products
top_products = df['product_name'].value_counts().head(10)
print("Top 10 Products:")
print(top_products)

plt.figure(figsize=(10,5))
sns.barplot(x=top_products.values, y=top_products.index, palette='viridis')
plt.title("Top 10 Purchased Products")
plt.xlabel("Number of Purchases")
plt.ylabel("Product Name")
plt.show()

# 2. Most popular product categories
top_categories = df['product_category'].value_counts()
print("\nProduct Categories:")
print(top_categories)

plt.figure(figsize=(8,4))
sns.barplot(x=top_categories.index, y=top_categories.values, palette='magma')
plt.title("Product Category Counts")
plt.xticks(rotation=45)
plt.xlabel("Category")
plt.ylabel("Number of Purchases")
plt.show()

# 3. Customer purchase trends over time
# Ensure the order_date column is datetime type
df['order_date'] = pd.to_datetime(df['order_date'])

# Monthly purchase trend
monthly_trends = df.groupby(df['order_date'].dt.to_period('M')).size()
monthly_trends.index = monthly_trends.index.to_timestamp()

plt.figure(figsize=(10,5))
monthly_trends.plot(marker='o')
plt.title("Monthly Purchase Trend")
plt.xlabel("Month")
plt.ylabel("Number of Orders")
plt.grid(True)
plt.show()
```

This draft assumes columns (`product_name`, `product_category`, `order_date`) that do **not exist** in the dataset (actual names are `Product Category`, `Purchase Date`; there is no product-name column at all). The author then probed `print(df.columns)` and `df['Product_Name']` (also wrong) before writing the corrected version below.

### 4.11 Customer-behaviour insights — corrected version

```python
# Step 6: Customer Behavior Insights (Corrected for your dataset)

# 1. Most popular product categories
top_categories = df['Product Category'].value_counts().head(10)
print("Top 10 Product Categories:")
print(top_categories)

plt.figure(figsize=(10,5))
sns.barplot(x=top_categories.values, y=top_categories.index, palette='viridis')
plt.title("Top 10 Product Categories")
plt.xlabel("Number of Purchases")
plt.ylabel("Category")
plt.show()

# 2. Customer purchase trends over time
df['Purchase Date'] = pd.to_datetime(df['Purchase Date'])

monthly_trends = df.groupby(df['Purchase Date'].dt.to_period('M')).size()
monthly_trends.index = monthly_trends.index.to_timestamp()

plt.figure(figsize=(10,5))
monthly_trends.plot(marker='o')
plt.title("Monthly Purchase Trend")
plt.xlabel("Month")
plt.ylabel("Number of Orders")
plt.grid(True)
plt.show()
```

### 4.12 Correlation & feature analysis

```python
# Step 7: Correlation & Feature Analysis

# Select numeric columns for correlation
numeric_cols = ['Product Price', 'Quantity', 'Total Purchase Amount', 'Customer Age', 'Returns', 'Age']

# 1. Correlation matrix
corr_matrix = df[numeric_cols].corr()
print("Correlation Matrix:")
print(corr_matrix)

# 2. Visualize correlation heatmap
plt.figure(figsize=(8,6))
sns.heatmap(corr_matrix, annot=True, cmap='coolwarm', fmt=".2f")
plt.title("Correlation Heatmap of Numeric Features")
plt.show()

# 3. Scatter plots for interesting relationships
plt.figure(figsize=(6,4))
sns.scatterplot(x='Quantity', y='Total Purchase Amount', data=df)
plt.title("Quantity vs Total Purchase Amount")
plt.xlabel("Quantity")
plt.ylabel("Total Purchase Amount")
plt.show()

plt.figure(figsize=(6,4))
sns.scatterplot(x='Customer Age', y='Total Purchase Amount', data=df)
plt.title("Customer Age vs Total Purchase Amount")
plt.xlabel("Customer Age")
plt.ylabel("Total Purchase Amount")
plt.show()
```

### 4.13 Summary printout

```python
# Step 8: Summary & Recommendations

print("Step 8: Key Observations from Customer Behavior Analysis\n")

print("1. Top product categories are:", top_categories.index.tolist())
print("2. Purchase trends show peaks in certain months (check monthly trend graph).")
print("3. Quantity is positively correlated with Total Purchase Amount.")
print("4. Customer Age has some impact on total purchase behavior (see scatter plot).")
print("5. Returns and churn may indicate areas for improvement in customer satisfaction.\n")

print("Recommendations:")
print("• Focus marketing efforts on top product categories to maximize sales.")
print("• Offer targeted promotions during months with lower purchases.")
print("• Analyze returns and churn data to improve customer retention.")
print("• Personalize offers based on customer age groups and buying patterns.")
```

---

## 5. Facts Established from the Real Outputs

These are the only conclusions that the executed cells actually support:

| # | Fact | Evidence |
|--:|------|----------|
| 1 | The dataset has **250,000 transactions** from customers with IDs 1 – 50,000 → roughly **5 transactions per customer** if all IDs appear | `info()`, `describe()` (Customer ID max 50,000) |
| 2 | **Overall churn flag mean = 0.2005** → about **20 %** of rows belong to churned customers (an imbalanced 80/20 target) | `describe()` → Churn mean 0.20052 |
| 3 | **`Returns` is missing for 47,382 rows (18.95 %)** and is the **only** column with nulls | `isnull().sum()` |
| 4 | Among rows where it is recorded, **50.08 % of purchases were returned** (mean 0.5008) — an unusually high return rate that should be validated with the data owner | `describe()` |
| 5 | **No duplicate rows** exist (count stays 250,000 after `drop_duplicates`) | `describe()` before/after |
| 6 | **`Age` and `Customer Age` are identical** (same mean 43.798276, std 15.364915, min 18, quartiles 30/44/57, max 70) → redundant, one should be dropped | `describe()` |
| 7 | **Average order value ≈ 2,725; median 2,725** (range 100 – 5,350); **average unit price ≈ 255** (10 – 500); **average quantity ≈ 3.0** (1 – 5) | `describe()` |
| 8 | **`Total Purchase Amount` is *not* `Product Price × Quantity`**: the maximum possible price × quantity is 500 × 5 = 2,500, yet totals go up to 5,350 — and row 0 shows 177 × 1 = 177 vs. a total of 2,427. The amount column likely includes other charges or is synthetic; treat it as an independent variable | `describe()`, `head()` |
| 9 | Customer ages are uniformly spread 18 – 70 (mean ≈ 44, quartiles 30/44/57) | `describe()` |
| 10 | Purchase dates in the sample span at least 2020 – 2023 | `head()` timestamps |
| 11 | Within the one customer visible (ID 44605), all five purchases share the same `Churn` value (0), `Age` and `Gender` → customer attributes are repeated on every row, so **analysis should be done at customer level, not row level** | `head()` |

---

## 6. Defects Found & How to Fix Them

| # | Defect | Where | Consequence | Fix |
|--:|--------|-------|-------------|-----|
| 1 | Placeholder column `df['column_name']` | Cell 17 | `KeyError` traceback left in the notebook | Delete the cell, or loop over real columns |
| 2 | Step 6 first draft uses non-existent columns `product_name`, `product_category`, `order_date`; there is **no product-name column** in the data, so "top 10 products" is impossible | Cell 20 | Would raise `KeyError` | Remove; use `Product Category` (already done in the corrected cell) |
| 3 | `sns.heatmap(df.corr())` on a frame with text columns | Cell 19 (EDA) | `ValueError: could not convert string to float` in pandas ≥ 2.0 | `df.corr(numeric_only=True)` |
| 4 | `df[col].fillna(..., inplace=True)` on a column selection | Cell 18 | `FutureWarning` in pandas 2.x; **silently does nothing** under pandas 3 copy-on-write | `df[col] = df[col].fillna(...)` |
| 5 | **Median-fill of `Returns` converts all missing values to `1.0` ("returned")** | Cell 18 | Inflates the return rate from 50.1 % (observed) to ≈ 59.5 %, i.e. `(0.5008×202,618 + 47,382) / 250,000` | Treat missing as its own category / "unknown", or drop rows only in return-based analysis |
| 6 | `Customer Age` and `Age` duplicate each other and both enter the correlation matrix | Cells 16, 26 | Correlation of exactly 1.0 between them clutters the heatmap | Drop `Customer Age` |
| 7 | `Purchase Date` is a string until converted in cell 25; Step 5 treats it as categorical → a count plot of ~250,000 unique timestamps | Cell 19 | Unreadable/very slow plot | Convert to datetime first and exclude high-cardinality columns (`Customer Name`, `Purchase Date`) from count plots |
| 8 | `palette=` without `hue=` in `sns.barplot` | Cells 20, 25 | Deprecation warning in seaborn ≥ 0.13 | `hue=<same var>, legend=False` |
| 9 | Row-level analysis of customer-level attributes (churn, age, gender) | Whole notebook | Heavy customers are over-weighted; "20 % churn" is a row share, not a customer share | Aggregate to one row per customer (see §8) |
| 10 | Summary text has **placeholders** (`[...top categories...]`, `[...months...]`) and statements ("Quantity is strongly correlated with Total Purchase Amount", "Customer Age affects purchasing behaviour") written **before** seeing any result — and the statistics in §5 (#8) suggest the quantity–amount claim may well be false | Final markdown | Unsupported claims | Fill from actual results or delete |
| 11 | `StandardScaler` and `KMeans` imported but unused; no churn analysis exists, so **two of the three stated objectives (segments, churn risk) are unmet** | Cell 5 | Incomplete deliverable | Use the script in §8 |
| 12 | Repeated cells (`os.listdir` ×2, `read_csv` ×3, `print(df.columns)` ×2) | Cells 1–10, 21–24 | Noise | Clean up before submission |
| 13 | Second dataset file `ecommerce_customer_data_custom_ratios.csv` never opened | Cell 9 | Unclear purpose | Check whether it contains alternate churn/return ratios |

---

## 7. The Notebook's Intended Insights & Recommendations

These are the author's template conclusions. They are **hypotheses to verify**, not results:

**Key insights (planned)**

- The most purchased product categories are *[to be filled]*.
- Monthly purchase trends show peak sales in *[to be filled]*.
- Quantity purchased is correlated with Total Purchase Amount. *(See §5 #8 — verify.)*
- Customer age affects purchasing behaviour slightly.
- Returns and churn rates indicate potential areas for improvement.

**Recommendations (planned)**

- Focus marketing on top-selling categories.
- Plan promotional campaigns during slow months.
- Address returns and churn to improve customer satisfaction.
- Personalise offers based on age and purchase trends.

---

## 8. Completed Analysis Script

This script performs the analysis the notebook set out to do. It:

1. cleans the data correctly (datetime conversion, duplicates, redundant column, honest handling of missing `Returns`),
2. builds a **one-row-per-customer table** (orders, spend, average order value, return rate, recency, tenure …),
3. **segments customers with K-Means** on RFM-style features (Recency, Frequency, Monetary) with the number of clusters chosen by silhouette score,
4. **predicts churn** at customer level with Logistic Regression and Random Forest (class-weighted for the ≈ 80/20 imbalance) and reports ROC-AUC and a classification report,
5. draws purchase-pattern plots (orders by category, monthly revenue, churn rate per segment).

```python
import numpy as np, pandas as pd
import matplotlib.pyplot as plt, seaborn as sns
from sklearn.preprocessing import StandardScaler, OneHotEncoder
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score, classification_report, roc_auc_score
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.pipeline import Pipeline
from sklearn.compose import ColumnTransformer

PATH = "ecommerce_customer_data_large.csv"
df = pd.read_csv(PATH)

# ---------- 1. Cleaning ----------
df = df.drop_duplicates()
df["Purchase Date"] = pd.to_datetime(df["Purchase Date"])
df = df.drop(columns=["Customer Age"])                 # identical to "Age" in this dataset
df["Returns"] = df["Returns"].fillna(0)                # ASSUMPTION: missing = no return recorded (state this in your report)
df["Customer Name"] = df["Customer Name"].astype(str)

# ---------- 2. Churn overview ----------
print("Overall churn rate (customers):", round(df.groupby("Customer ID")["Churn"].max().mean(), 4))
print(df.groupby("Customer ID")["Churn"].nunique().value_counts())   # is churn constant per customer?

# ---------- 3. Customer-level feature table ----------
snapshot = df["Purchase Date"].max() + pd.Timedelta(days=1)
cust = df.groupby("Customer ID").agg(
    n_orders=("Purchase Date", "count"),
    total_spend=("Total Purchase Amount", "sum"),
    avg_order_value=("Total Purchase Amount", "mean"),
    avg_quantity=("Quantity", "mean"),
    return_rate=("Returns", "mean"),
    last_purchase=("Purchase Date", "max"),
    first_purchase=("Purchase Date", "min"),
    age=("Age", "first"),
    gender=("Gender", "first"),
    churn=("Churn", "max"),
    top_category=("Product Category", lambda s: s.mode().iat[0]),
    top_payment=("Payment Method", lambda s: s.mode().iat[0]),
)
cust["recency_days"] = (snapshot - cust["last_purchase"]).dt.days
cust["tenure_days"] = (cust["last_purchase"] - cust["first_purchase"]).dt.days
cust = cust.drop(columns=["last_purchase", "first_purchase"])

# ---------- 4. Segmentation (RFM-style K-Means) ----------
rfm = cust[["recency_days", "n_orders", "total_spend"]]
Z = StandardScaler().fit_transform(rfm)
scores = {k: silhouette_score(Z, KMeans(k, n_init=10, random_state=42).fit_predict(Z),
                              sample_size=min(10000, len(Z)), random_state=42)
          for k in range(2, 8)}
print("Silhouette by k:", {k: round(v, 3) for k, v in scores.items()})
best_k = max(scores, key=scores.get)
cust["segment"] = KMeans(best_k, n_init=10, random_state=42).fit_predict(Z)
profile = (cust.groupby("segment")[["recency_days", "n_orders", "total_spend",
                                    "avg_order_value", "return_rate", "churn"]].mean().round(2))
profile["size"] = cust["segment"].value_counts()
print(profile)

# ---------- 5. Churn prediction ----------
feat_num = ["n_orders", "total_spend", "avg_order_value", "avg_quantity",
            "return_rate", "age", "recency_days", "tenure_days"]
feat_cat = ["gender", "top_category", "top_payment"]
X, y = cust[feat_num + feat_cat], cust["churn"]
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=42)
pre = ColumnTransformer([("num", StandardScaler(), feat_num),
                         ("cat", OneHotEncoder(handle_unknown="ignore"), feat_cat)])
for name, clf in {
    "LogReg": LogisticRegression(max_iter=1000, class_weight="balanced"),
    "RandomForest": RandomForestClassifier(300, min_samples_leaf=5, class_weight="balanced",
                                           n_jobs=-1, random_state=42),
}.items():
    pipe = Pipeline([("pre", pre), ("clf", clf)]).fit(X_tr, y_tr)
    p = pipe.predict_proba(X_te)[:, 1]
    print(name, "ROC-AUC:", round(roc_auc_score(y_te, p), 4))
print(classification_report(y_te, pipe.predict(X_te)))

# ---------- 6. Plots ----------
fig, ax = plt.subplots(1, 3, figsize=(16, 4))
sns.countplot(data=df, x="Product Category", ax=ax[0]); ax[0].set_title("Orders by category")
df.set_index("Purchase Date").resample("ME")["Total Purchase Amount"].sum().plot(ax=ax[1], title="Monthly revenue")
sns.barplot(data=cust.reset_index(), x="segment", y="churn", ax=ax[2]); ax[2].set_title("Churn rate by segment")
plt.tight_layout(); plt.savefig("customer_overview.png", dpi=150); plt.show()
```

**Notes on using it**

- `resample("ME")` needs pandas ≥ 2.2 (use `"M"` on older versions).
- Missing `Returns` are treated as "not returned" here — change this if the data owner confirms otherwise.
- If churn turns out to be **constant per customer** (the check in step 2 will show one unique value per customer), then features such as `recency_days` and `tenure_days` are computed from the same history that defines churn; interpret ROC-AUC accordingly and validate with a time-based split if you have a churn *date*.
- With the real data, add a `df.corr(numeric_only=True)` heatmap and the Quantity-vs-Amount scatter from §4.12 to test the notebook's own claims.

---

## 9. How to Reproduce

1. Download the Kaggle dataset **customer-behavior-analysis** and put `ecommerce_customer_data_large.csv` next to your script/notebook (or edit the path).
2. Install the requirements in §3.
3. Run the cleaned notebook cells from §4 (after applying the fixes in §6), then the script in §8.
4. Save the generated figure(s) into an `images/` folder and reference them in this document.

---

## 10. Resume / Portfolio Summary

**What the notebook currently supports (safe to claim):**

> **Customer Behavior Analysis — Alfido Tech (Task 1)** *(Python, pandas, Seaborn, scikit-learn)*
> - Audited a 250,000-transaction e-commerce dataset (customer IDs up to 50,000, 13 variables): profiled distributions, confirmed no duplicates, found that 18.95 % of `Returns` values were missing, and detected a redundant `Age`/`Customer Age` pair.
> - Identified a ≈ 20 % churn rate (80/20 imbalance) and flagged data-quality issues (return-rate of ≈ 50 %, order totals inconsistent with price × quantity).

**Add these only after you have run §8 on the real data and verified the numbers:**

> - Engineered a customer-level feature table (RFM, average order value, return rate, tenure) and segmented customers into *k* groups with K-Means (silhouette-selected *k*).
> - Trained Logistic Regression and Random Forest churn classifiers (class-weighted), achieving ROC-AUC of *X*.
> - Delivered category, seasonality and segment-level churn insights with targeted retention recommendations.
