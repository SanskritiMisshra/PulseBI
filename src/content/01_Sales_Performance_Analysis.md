# Project 1 — Sales Performance Analysis (US Superstore)

> **Type:** Exploratory Data Analysis (EDA) & business-insight project
> **Domain:** Retail / Sales analytics
> **Dataset:** US Superstore (`US Superstore data.xls`) — 9,994 order lines × 21 columns, orders from 2014 to 2017
> **Tools:** Python, pandas, NumPy, Matplotlib, Seaborn, Plotly (Express + Graph Objects), squarify
> **Source notebook:** `Sales_Performance_Analysis_Data_Analyst.ipynb`
> **Credits (as listed in the notebook):** Juhi Badiyani, Alaa Sedeeq, Deepak Mittal (Kaggle notebooks used as reference)

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Business Questions Answered](#2-business-questions-answered)
3. [Dataset Description](#3-dataset-description)
4. [Environment & Setup](#4-environment--setup)
5. [Step-by-Step Walkthrough (Code + Output + Charts)](#5-step-by-step-walkthrough)
   - 5.1 Importing libraries
   - 5.2 Loading the data
   - 5.3 Initial exploration
   - 5.4 Data cleaning / feature selection
   - 5.5 Product category & sub-category analysis
   - 5.6 Profit & sales per sub-category
   - 5.7 Discount analysis (sub-category level)
   - 5.8 Regional analysis
   - 5.9 State & city analysis
   - 5.10 Discount deep-dive
   - 5.11 Customer-segment analysis
   - 5.12 Time-series & seasonality analysis
6. [Consolidated Key Findings](#6-consolidated-key-findings)
7. [Business Recommendations](#7-business-recommendations)
8. [Code Review: Issues, Caveats & Improvements](#8-code-review-issues-caveats--improvements)
9. [How to Reproduce](#9-how-to-reproduce)
10. [Resume / Portfolio Summary](#10-resume--portfolio-summary)

---

## 1. Project Overview

This project analyses transaction-level sales data from a US superstore chain to understand **what sells, where it sells, to whom, how discounts affect profit, and when demand peaks**.

The notebook follows a classic EDA flow:

```
Load data → Inspect structure → Drop irrelevant columns → Category/Sub-category mix
   → Sales vs Profit per sub-category → Discount behaviour → Regional / State / City view
   → Discount deep-dive → Customer segments → Time-series & seasonality → Conclusions
```

The headline conclusion of the notebook: **the store's discount policy is hurting profitability in specific product lines**, sales are **strongly seasonal**, and **Home Office customers are the most valuable per transaction** even though Consumers contribute the most total revenue.

---

## 2. Business Questions Answered

| # | Question | Where answered |
|---|----------|----------------|
| 1 | Which product categories & sub-categories dominate sales? | §5.5 |
| 2 | Which sub-categories make money and which lose money? | §5.6 |
| 3 | Is the discount strategy consistent with profitability? | §5.7, §5.10 |
| 4 | How do regions, states and cities differ in sales and profit? | §5.8, §5.9 |
| 5 | Which customer segment is the most valuable? | §5.11 |
| 6 | Is there seasonality in sales? When are the peaks and troughs? | §5.12 |

---

## 3. Dataset Description

**Shape:** `(9994, 21)` — no missing values (all columns 9,994 non-null).

| # | Column | Type | Meaning |
|---|--------|------|---------|
| 0 | Row ID | int64 | Row counter (dropped) |
| 1 | Order ID | object | Order identifier, e.g. `CA-2016-146682` |
| 2 | Order Date | datetime64 | Date order was placed |
| 3 | Ship Date | datetime64 | Date order shipped |
| 4 | Ship Mode | object | First Class / Second Class / Standard Class / Same Day |
| 5 | Customer ID | object | Customer code, e.g. `KW-16435` |
| 6 | Customer Name | object | Customer name |
| 7 | Segment | object | Consumer / Corporate / Home Office |
| 8 | Country | object | Always `United States` (dropped) |
| 9 | City | object | City |
| 10 | State | object | US state |
| 11 | Postal Code | int64 | ZIP code |
| 12 | Region | object | East / West / Central / South |
| 13 | Product ID | object | Product code |
| 14 | Category | object | Furniture / Office Supplies / Technology |
| 15 | Sub-Category | object | 17 sub-categories (Binders, Paper, Phones, …) |
| 16 | Product Name | object | Full product name |
| 17 | Sales | float64 | Sales value of the order line |
| 18 | Quantity | int64 | Units sold |
| 19 | Discount | float64 | Discount fraction (0 – 0.8) |
| 20 | Profit | float64 | Profit (can be negative) |

### Summary statistics (`Sales`, `Discount`, `Profit`, `Quantity`)

| Stat | Sales | Discount | Profit | Quantity |
|------|------:|---------:|-------:|---------:|
| count | 9,994 | 9,994 | 9,994 | 9,994 |
| mean | 229.858 | 0.156 | 28.657 | 3.790 |
| std | 623.245 | 0.206 | 234.260 | 2.225 |
| min | 0.444 | 0.000 | **−6,599.978** | 1 |
| 25% | 17.280 | 0.000 | 1.729 | 2 |
| 50% | 54.490 | 0.200 | 8.667 | 3 |
| 75% | 209.940 | 0.200 | 29.364 | 5 |
| max | 22,638.480 | 0.800 | 8,399.976 | 14 |

**Reading the stats:** the data is heavily right-skewed (mean sales 230 vs median 54). Profit has extreme outliers on both sides (a loss of ≈ 6.6 k and a gain of ≈ 8.4 k on single order lines), which is why averages and totals tell different stories later in the analysis.

Sample of the raw data (`superster_sales.sample(5)`):

| Order ID | Order Date | Ship Mode | Segment | City | Region | Category | Sub-Category | Sales | Qty | Discount | Profit |
|----------|-----------|-----------|---------|------|--------|----------|--------------|------:|----:|---------:|-------:|
| CA-2016-146682 | 2016-10-29 | First Class | Consumer | Lansing | Central | Furniture | Furnishings | 67.00 | 5 | 0.0 | 32.16 |
| US-2016-139486 | 2016-05-21 | First Class | Consumer | Los Angeles | West | Technology | Accessories | 66.26 | 2 | 0.0 | 27.17 |
| CA-2015-145835 | 2015-05-13 | Second Class | Home Office | Chicago | Central | Technology | Phones | 222.38 | 2 | 0.2 | 16.68 |
| CA-2017-121048 | 2017-07-14 | Standard Class | Consumer | Westminster | West | Technology | Accessories | 140.97 | 3 | 0.0 | 19.74 |
| CA-2015-123505 | 2015-11-22 | Standard Class | Consumer | Quincy | East | Office Supplies | Paper | 14.94 | 3 | 0.0 | 7.02 |

---

## 4. Environment & Setup

```text
python >= 3.9
pandas
numpy
matplotlib
seaborn
plotly
squarify
xlrd          # required by pandas to read the legacy .xls file
```

```bash
pip install pandas numpy matplotlib seaborn plotly squarify xlrd
```

---

## 5. Step-by-Step Walkthrough

> **Note on the code blocks:** the exported notebook had its line breaks flattened (multiple statements ran together on one line). The code below is the **same code, restored to normal line breaks and indentation** — no logic was changed.

### 5.1 Importing libraries

```python
import numpy as np
import pandas as pd
```

```python
import matplotlib.pyplot as plt
import seaborn as sns
%matplotlib inline
import warnings
warnings.filterwarnings('ignore')
```

### 5.2 Loading the data

```python
superster_sales = pd.read_excel('US Superstore data.xls')
superster_sales.sample(5)
```

Result: 5 random rows × 21 columns (shown in §3).

### 5.3 Initial exploration

```python
df = superster_sales.copy()      # work on a copy so the raw data stays untouched
df.shape                          # (9994, 21)
df.columns
df.info()
df[['Sales', 'Discount', 'Profit', 'Quantity']].describe()
```

**Findings**

- 9,994 rows, 21 columns, **zero nulls**, correct dtypes (dates are already `datetime64`).
- 13 object columns, 3 float, 3 int, 2 datetime.
- `Country` has a single value (`United States`, 9,994 rows) → no analytical value.

### 5.4 Data cleaning / feature selection

```python
df = df.drop('Row ID', axis=1)

df['Country'].value_counts()     # United States    9994
df = df.drop('Country', axis=1)

df.drop(['Order ID',
         'Ship Date',
         'Ship Mode',
         'Customer ID',
         'Customer Name',
         'Postal Code',
         'Product ID',
         'Product Name'],
        axis=1, inplace=True)

df.shape                         # (9994, 11)
```

**What was dropped and why**

| Dropped | Reason |
|---------|--------|
| Row ID, Order ID, Customer ID, Customer Name, Product ID, Product Name, Postal Code | Identifiers / high-cardinality labels — not useful for aggregate analysis |
| Country | Constant column |
| Ship Date, Ship Mode | Not part of the sales/profit questions being asked |

**Remaining 11 columns:** `Order Date, Segment, City, State, Region, Category, Sub-Category, Sales, Quantity, Discount, Profit`.

### 5.5 Product category & sub-category analysis

#### a) Category distribution (by number of order lines)

```python
category_counts = df['Category'].value_counts()
category_counts
# Office Supplies    6026
# Furniture          2121
# Technology         1847

fig, axs = plt.subplots(figsize=(5, 5))
axs.pie(category_counts,
        labels=category_counts.index,
        autopct='%1.1f%%',
        startangle=140,
        colors=sns.color_palette('coolwarm', len(category_counts)),
        wedgeprops={'edgecolor': 'black', 'linewidth': 2})
axs.set_title('Category Distribution', fontsize=16, fontweight='bold')
plt.tight_layout()
plt.show()
```

![Category distribution pie](images/sales/01_category_distribution_pie.png)

| Category | Order lines | Share |
|----------|-----------:|------:|
| Office Supplies | 6,026 | **60.3 %** |
| Furniture | 2,121 | 21.2 % |
| Technology | 1,847 | 18.5 % |

**Insight:** Office Supplies dominates by *volume* of transactions — it is the "traffic driver" of the store. (Volume ≠ revenue; see §5.6.)

#### b) Sunburst — sales share by Category → Sub-Category

```python
import plotly.express as px

fig = px.sunburst(df,
                  path=['Category', 'Sub-Category'],
                  values='Sales',
                  color='Category',
                  hover_data=['Sales', 'Quantity', 'Profit'])
fig.update_layout(height=1000, title_text='Product Categories & Sub-Categories')
fig.show()
```

![Sunburst of categories and sub-categories](images/sales/02_sunburst_category_subcategory.png)

**What it shows:** the inner ring is the Category, the outer ring is the Sub-Category, with slice size proportional to **sales value**. In the interactive version you can click a category to zoom into it.

- **Technology** → Phones (largest slice), Machines, Accessories, Copiers.
- **Furniture** → Chairs (largest), Tables, Bookcases, Furnishings.
- **Office Supplies** → Storage, Binders, Appliances, Paper, Supplies, Art, Envelopes, Labels, Fasteners (the long tail of small slices).

#### c) Pie of sub-categories (by order-line count)

```python
import plotly.graph_objects as go
from plotly.offline import iplot

data = go.Pie(labels=df['Sub-Category'].value_counts().index,
              values=df['Sub-Category'].value_counts(),
              textinfo='label+percent',
              hoverinfo='label+percent',
              marker=dict(line=dict(width=1.5)))

layout = go.Layout(title='Pie Plot for Total Sales for each Sub-Category',
                   titlefont=dict(size=25),
                   height=1000)

iplot(dict(data=data, layout=layout))
```

![Sub-category pie by order count](images/sales/03_subcategory_pie_order_counts.png)

> The author's own markdown cell warns: *"You may get a wrong view of how many products are sold — total sales in pie plot."* This pie is built from `value_counts()` — i.e., **number of order lines**, not sales value — even though the title says "Total Sales". The sunburst above is the correct *sales-value* view.

| Sub-Category | Share of order lines |
|--------------|---------------------:|
| Binders | 15.2 % |
| Paper | 13.7 % |
| Furnishings | 9.58 % |
| Phones | 8.9 % |
| Storage | 8.47 % |
| Art | 7.96 % |
| Accessories | 7.75 % |
| Chairs | 6.17 % |
| Appliances | 4.66 % |
| Labels | 3.64 % |
| Tables | 3.19 % |
| Envelopes | 2.54 % |
| Bookcases | 2.28 % |
| Fasteners | 2.17 % |
| Supplies | 1.9 % |
| Machines | 1.15 % |
| Copiers | 0.68 % |

**Insight:** high-volume items (Binders, Paper) are cheap; low-volume items (Copiers, Machines) are expensive — which is exactly why Copiers/Machines look tiny here but huge in the sales-value charts.

### 5.6 Profit & sales per sub-category

```python
grouped_sum  = df.groupby('Sub-Category')[['Profit', 'Sales']].sum().reset_index()
grouped_mean = df.groupby('Sub-Category')[['Profit', 'Sales']].mean().reset_index()

fig, axes = plt.subplots(1, 2, figsize=(16, 6))

sns.barplot(data=grouped_sum.melt(id_vars='Sub-Category', var_name='Metric', value_name='Value'),
            x='Sub-Category', y='Value', hue='Metric', ax=axes[0])
axes[0].set_title('Total Profit and Sales per Sub-Category')
axes[0].set_ylabel('Total Value')
axes[0].tick_params(axis='x', rotation=90)

sns.barplot(data=grouped_mean.melt(id_vars='Sub-Category', var_name='Metric', value_name='Value'),
            x='Sub-Category', y='Value', hue='Metric', ax=axes[1])
axes[1].set_title('Mean Profit and Sales per Sub-Category')
axes[1].set_ylabel('Mean Value')
axes[1].tick_params(axis='x', rotation=90)

plt.tight_layout()
plt.show()
```

![Total and mean profit & sales per sub-category](images/sales/04_total_and_mean_profit_sales_by_subcategory.png)

**Reading the left panel (totals):**

- **Highest total sales:** Chairs and Phones (each ≈ 330 k), followed by Storage (≈ 225 k), Tables (≈ 207 k), Binders (≈ 203 k) and Machines (≈ 189 k).
- **Highest total profit:** Copiers (≈ 55 k), Phones (≈ 44 k), Accessories (≈ 42 k), Paper (≈ 34 k), Binders (≈ 31 k).
- **Loss-making sub-categories (negative total profit):** **Tables** (≈ −18 k, the worst), **Bookcases** and **Supplies** (small losses).
- Chairs are #1 in sales but make only a small profit relative to revenue — a margin problem.

**Reading the right panel (averages per order line):**

- **Copiers** have by far the highest mean sales (≈ 2,200) **and** the highest mean profit (≈ 800) — very few but very lucrative transactions.
- **Machines** have the second-highest mean sales (≈ 1,650) but almost no profit — a clear margin leak.
- Tables show a negative mean profit.

### 5.7 Discount analysis per sub-category

```python
grouped_discount_mean = df.groupby('Sub-Category')['Discount'].mean().reset_index()

fig, axes = plt.subplots(figsize=(8, 8))
sns.barplot(data=grouped_discount_mean, x='Sub-Category', y='Discount',
            ax=axes, color='lightblue')
axes.set_title('Mean Discount per Sub-Category')
axes.set_ylabel('Mean Discount')
axes.tick_params(axis='x', rotation=90)
```

![Mean discount per sub-category](images/sales/05_mean_discount_by_subcategory.png)

| Sub-Category | Mean discount (≈) |
|--------------|------------------:|
| **Binders** | **0.37** |
| **Machines** | **0.31** |
| **Tables** | **0.26** |
| Bookcases | 0.21 |
| Chairs | 0.17 |
| Appliances | 0.17 |
| Copiers | 0.16 |
| Phones | 0.155 |
| Furnishings | 0.14 |
| Fasteners, Envelopes, Supplies, Accessories, Paper, Storage, Art, Labels | 0.07 – 0.08 |

**The notebook's conclusion — "The store's discount system has a problem":**

1. Best-selling products can be sold with **no discount or only a partial discount**.
2. Products that are **causing losses should be sold without discount**.
3. Products with **limited sales but higher profitability** should get **bigger discounts** to attract customers.

**Why the data supports this:** the three most heavily discounted sub-categories (Binders, Machines, Tables) are exactly the ones that are loss-making or margin-thin (Tables lose money, Machines earn almost no profit on high revenue). Meanwhile Copiers — the most profitable item — get only ≈ 16 % average discount.

### 5.8 Regional analysis

#### a) Number of order lines per sub-category per region

```python
plt.figure(figsize=(17, 8))
sns.countplot(x="Sub-Category", hue="Region", data=df)
plt.show()
```

![Sub-category order counts by region](images/sales/06_subcategory_orders_by_region.png)

**Insight:** in every sub-category the ranking of regions by volume is the same — **West > East > Central > South**. Binders and Paper are the busiest sub-categories everywhere (West ≈ 470 and ≈ 450 order lines respectively).

#### b) Average sales and profit by region

```python
grouped_data = df.groupby('Region')[['Sales', 'Profit']].mean().reset_index()
melted_data = grouped_data.melt(id_vars='Region', var_name='Metric', value_name='Value')

plt.figure(figsize=(10, 6))
sns.barplot(data=melted_data, x='Region', y='Value', hue='Metric')
plt.title('Average Sales and Profit by Region')
plt.ylabel('Average Value')
plt.xlabel('Region')
plt.xticks(rotation=45)
plt.tight_layout()
plt.show()
```

![Average sales and profit by region](images/sales/07_avg_sales_profit_by_region.png)

| Region | Avg sales per order line (≈) | Avg profit per order line (≈) |
|--------|-----------------------------:|------------------------------:|
| Central | 216 | **17** (lowest) |
| East | 239 | 32 |
| South | **242** (highest) | 29 |
| West | 227 | **34** (highest) |

**Notebook's conclusion:** *People in the West and East are more inclined to buy from department superstores than those in the South and Central. People in the South have more expensive purchases.* — Central is clearly the weakest on profitability.

#### c) Region → State drill-down

```python
regions = df['Region'].unique()

fig, axes = plt.subplots(2, 2, figsize=(16, 12), sharey=True)
axes = axes.flatten()

for i in range(4):
    df_region = df[df.Region == regions[i]].copy()
    grouped_data = df_region.groupby(['State'])[['Sales', 'Profit']].mean().reset_index()
    sns.barplot(data=grouped_data.melt(id_vars='State', var_name='Metric', value_name='Value'),
                x='State', y='Value', hue='Metric', ax=axes[i])
    axes[i].set_title(f'Average Sales and Profit in {regions[i]} Region')
    axes[i].set_ylabel('Average Value')
    axes[i].tick_params(axis='x', rotation=30)
    axes[i].legend(title='Metric')

plt.tight_layout()
plt.show()
```

![Average sales and profit by state within each region](images/sales/08_avg_sales_profit_by_state_per_region.png)

**Observations**

- **Wyoming** (West) has an extremely high average sales (≈ 1,600) — almost certainly driven by a very small number of large orders.
- **Vermont** (East, ≈ 810) and **Rhode Island** (East) also stand out as high-average, high-profit states.
- States whose **average profit is negative** (bars below zero): *South* — Florida, North Carolina, South Carolina, Tennessee; *West* — Arizona, Colorado, Oregon; *Central* — Illinois, Texas; *East* — Ohio, Pennsylvania.

### 5.9 State & city analysis

#### a) City-wise sales treemap

```python
temp = df[['State', 'City', 'Sales']].groupby(['State', 'City'])['Sales'].sum().reset_index()

fig = px.treemap(temp, path=['State', 'City'], values='Sales')
fig.update_layout(height=1000, title='City-wise Sales')
fig.data[0].textinfo = 'label+text+value'
fig.show()
```

![City-wise sales treemap](images/sales/09_citywise_sales_treemap.png)

Tile size = total sales. The biggest single tiles:

| City (State) | Total sales (≈) |
|--------------|----------------:|
| New York City (New York) | 256,368 |
| Los Angeles (California) | 175,851 |
| Seattle (Washington) | 119,541 |
| San Francisco (California) | 112,669 |
| Philadelphia (Pennsylvania) | 109,077 |
| Houston (Texas) | 64,505 |
| Chicago (Illinois) | 48,540 |
| San Diego (California) | 47,521 |
| Detroit (Michigan) | 42,447 |

**Insight:** revenue is concentrated in a handful of metros; California, New York, Texas and Washington dominate by state.

#### b) State-level sales vs. profit (bubble size = quantity)

```python
df_notime = df[['Segment', 'City', 'State', 'Region', 'Category', 'Sub-Category',
                'Sales', 'Quantity', 'Discount', 'Profit']].copy()

fig = go.Figure(data=px.scatter(
    x=df_notime.groupby('State').sum()['Sales'],
    y=df_notime.groupby('State').sum()['Profit'],
    hover_name=df_notime.groupby('State').sum().index,
    size=df_notime.groupby('State').sum()['Quantity']))

fig['layout'] = go.Layout(title='Sales & Profits by States',
                          titlefont=dict(size=25),
                          xaxis=dict(title='Sales', titlefont=dict(size=18)),
                          yaxis=dict(title='Profits', titlefont=dict(size=18)))

iplot(dict(data=fig))
```

![State sales vs profit](images/sales/10_state_sales_vs_profit_scatter.png)

**Reading the chart (state names appear on hover in the interactive version):**

- Two very large **profit-generating** states at the top right (≈ 310 k sales / ≈ 74 k profit and ≈ 457 k sales / ≈ 76 k profit).
- One large **loss-making** state at ≈ 170 k sales / ≈ −26 k profit, and several mid-size states between ≈ 78 k and ≈ 116 k sales that sit at −12 k to −17 k profit.
- The bulk of the small states cluster along an upward diagonal near the origin (small but healthy margins).

> From the standard Superstore data, the two top states are California and New York and the large loss-maker is Texas — but those names are not visible in the static export, so verify via hover when you re-run the notebook.

**Insight:** high sales does **not** guarantee profit; several large states are loss-making, which points back to discounting and product-mix problems.

### 5.10 Discount deep-dive

#### a) Distribution of discount levels

```python
labels = ['o% Discount', '20% Discount', '70% Discount', '80% Discount', '30% Discount',
          '40% Discount', '60% Discount', '10% Discount', '50% Discount', '15% Discount',
          '32% Discount', '45% Discount']

trace_pie = go.Pie(labels=labels,
                   values=df_notime['Discount'].value_counts(),
                   textinfo='label+percent',
                   hoverinfo='label+percent',
                   marker=dict(line=dict(width=1.5)))

layout = go.Layout(title='Discount Pie Plot', titlefont=dict(size=20))
iplot(dict(data=trace_pie, layout=layout))
```

![Discount level pie](images/sales/11_discount_level_pie.png)

| Discount level | Share of order lines |
|---------------:|---------------------:|
| **0 %** | **48 %** |
| **20 %** | **36.6 %** |
| 70 % | 4.18 % |
| 80 % | 3 % |
| 30 % | 2.27 % |
| 40 % | 2.06 % |
| 60 % | 1.38 % |
| 10 % | 0.941 % |
| 50 % | 0.66 % |
| 15 % | 0.52 % |
| 32 % | 0.27 % |
| 45 % | 0.11 % |

**Insight:** 84.6 % of lines are either undiscounted or at 20 %; yet ≈ 7 % of lines carry **70–80 %** discounts — deep clearance-style discounts that almost certainly produce the large negative-profit lines seen earlier.

#### b) Histogram of discount values

```python
data = go.Histogram(x=df_notime.sort_values('Discount')['Discount'])
layout = go.Layout(xaxis=dict(title='Sales Histogram Plot For Each Discount',
                              title_font=dict(size=20)))
iplot(dict(data=data, layout=layout))
```

![Discount histogram](images/sales/12_discount_histogram.png)

Strong spikes at **0 %** (≈ 4,800 lines) and **20 %** (≈ 3,650 lines); small but non-trivial bumps at 30 %, 40 %, 60 %, **70 %** (≈ 400) and **80 %** (≈ 300).

#### c) Sales distribution inside each discount bucket

```python
from plotly.subplots import make_subplots

fig = make_subplots(6, 2,
                    subplot_titles=['o% Discount', '10% Discount', '15% Discount',
                                    '20% Discount', '30% Discount', '32% Discount',
                                    '40% Discount', '45% Discount', '50% Discount',
                                    '60% Discount', '70% Discount', '80% Discount'],
                    horizontal_spacing=0.1, vertical_spacing=0.1)

fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0]['Sales'],    name='0% Distribution'), 1, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.1]['Sales'],  name='10% Distribution'), 1, 2)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.15]['Sales'], name='15% Distribution'), 2, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.2]['Sales'],  name='20% Distribution'), 2, 2)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.3]['Sales'],  name='30% Distribution'), 3, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.32]['Sales'], name='32% Distribution'), 3, 2)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.4]['Sales'],  name='40% Distribution'), 4, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.45]['Sales'], name='45% Distribution'), 4, 2)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.5]['Sales'],  name='50% Distribution'), 5, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.6]['Sales'],  name='60% Distribution'), 5, 2)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.7]['Sales'],  name='70% Distribution'), 6, 1)
fig.add_trace(go.Histogram(x=df_notime[df_notime['Discount'] == 0.8]['Sales'],  name='80% Distribution'), 6, 2)

fig.update_layout(width=2000, height=1000, title_text='Sales Distribution by Discount Levels')
```

![Sales distribution per discount level](images/sales/13_sales_distribution_per_discount_level.png)

**Insight:** at 70 % and 80 % discounts nearly all order lines are very small-value (< 500), i.e. the store is giving away heavy discounts on low-ticket items — high margin erosion for little revenue. The notebook's conclusion: ***"By applying the right policy on discounts, the loss of the store can be avoided in some sections."***

### 5.11 Customer-segment analysis

#### a) Share of total sales by segment (treemap)

```python
import squarify

df_tree = df[['Segment', 'Sales']]
df_tree = df_tree.groupby(['Segment']).sum().reset_index()

plt.figure(figsize=[5, 3])
squarify.plot(sizes=df_tree['Sales'], label=df_tree['Segment'],
              color=['#F05454', '#30475E', '#222831'], alpha=0.7)
plt.title("Sales Across Different Segment", size=20, pad=20)
plt.axis('off')
plt.show()
```

![Segment sales treemap](images/sales/14_segment_sales_treemap.png)

Consumer clearly occupies the largest area, then Corporate, then Home Office.

#### b) Total vs average sales by segment

```python
segments = df['Segment'].unique()
total_sales   = [df[df['Segment'] == i]['Sales'].sum()  for i in segments]
average_sales = [df[df['Segment'] == i]['Sales'].mean() for i in segments]

fig = make_subplots(rows=1, cols=2,
                    subplot_titles=['Total Sales of Each Segment', 'Average Sales of Each Segment'])

fig.add_trace(go.Bar(x=segments, y=total_sales,
                     marker_color='rgb(171,241,255)', marker_line_color='rgb(12,0,335)',
                     marker_line_width=2, opacity=0.6), row=1, col=1)
fig.add_trace(go.Bar(x=segments, y=average_sales,
                     marker_color='rgb(171,241,255)', marker_line_color='rgb(12,0,335)',
                     marker_line_width=2, opacity=0.6), row=1, col=2)

fig.update_layout(template='simple_white', title='Sales Analysis by Segment',
                  title_font_size=20, showlegend=False)
fig.show()
```

![Segment sales bars](images/sales/15_segment_sales_bars.png)

#### c) Total vs average profit by segment

```python
total_profit   = [df[df['Segment'] == i]['Profit'].sum()  for i in segments]
average_profit = [df[df['Segment'] == i]['Profit'].mean() for i in segments]

fig = make_subplots(rows=1, cols=2,
                    subplot_titles=['Total Profit of Each Segment', 'Average Profit of Each Segment'])

fig.add_trace(go.Bar(x=segments, y=total_profit,
                     marker_color='rgb(255,183,183)', marker_line_color='rgb(200,0,0)',
                     marker_line_width=2, opacity=0.6), row=1, col=1)
fig.add_trace(go.Bar(x=segments, y=average_profit,
                     marker_color='rgb(255,183,183)', marker_line_color='rgb(200,0,0)',
                     marker_line_width=2, opacity=0.6), row=1, col=2)

fig.update_layout(template='simple_white', title='Profit Analysis by Segment',
                  title_font_size=20, showlegend=False)
fig.show()
```

![Segment profit bars](images/sales/16_segment_profit_bars.png)

| Segment | Total sales (≈) | Avg sales / line (≈) | Total profit (≈) | Avg profit / line (≈) |
|---------|----------------:|---------------------:|-----------------:|----------------------:|
| Consumer | 1.16 M | 224 | 134 k | 26 |
| Corporate | 0.71 M | 233 | 92 k | 30.5 |
| Home Office | 0.43 M | **241** | 60 k | **34** |

#### d) Sales vs profit scatter coloured by segment

```python
df_scatter = df[['Sales', 'Profit', 'Segment']].copy()

plt.figure(figsize=[30, 8])
sns.scatterplot(x=df_scatter['Sales'], y=df_scatter['Profit'], hue=df_scatter['Segment'],
                palette=['#4A90E2', '#F5A623', '#7ED321'],
                size=df_scatter["Sales"], sizes=(100, 1000), legend='auto')
plt.title("Sales vs Profit Across Different Customer Segments", size=20, pad=20)
plt.show()
```

![Sales vs profit by segment](images/sales/17_sales_vs_profit_by_segment_scatter.png)

**Outliers visible in the plot**

- One **Home Office** order line with sales ≈ 22.6 k **and a loss of ≈ 1.8 k** (the single biggest order is unprofitable).
- One **Corporate** order line ≈ 17.5 k sales with **≈ 8.4 k profit** (the best single transaction).
- One **Consumer** order line with ≈ 4.5 k sales and a **loss of ≈ 6.6 k** (the worst single transaction — a heavily discounted high-ticket item).
- The main cloud is a rising diagonal (profit grows with sales) with a long tail of loss-making points below zero.

**Notebook's conclusion (Sales & Profitability):**

> While the Consumer segment contributes the highest total sales, the Home Office segment generates higher average sales per transaction. This suggests consumers are more frequent buyers but make smaller purchases, whereas home-office customers — though fewer in number — make larger purchases on average. Similarly, the Consumer segment has the highest total profit, but Home Office achieves greater average profit per transaction — products sold to home-office customers are more profitable on average.

### 5.12 Time-series & seasonality analysis

#### a) Prepare time features

```python
df_time = df[['Order Date', 'Segment', 'Sales', 'Quantity', 'Discount', 'Profit']].copy()
df_time['Month'] = df_time['Order Date'].dt.month
df_time['Year']  = df_time['Order Date'].dt.year
```

#### b) Average daily sales & profit over the whole period

```python
df_line = df_time[['Order Date', 'Sales', 'Profit']].sort_values('Order Date')
df_line['Order Date'] = pd.to_datetime(df_line['Order Date'])
df_line = df_line.groupby('Order Date').mean()

plt.figure(figsize=[25, 8])
plt.plot(df_line.index, 'Sales',  data=df_line, color='#F05454')
plt.plot(df_line.index, 'Profit', data=df_line, color='#30475E')
plt.title("Average Sales and Profit over Time Period(2014-2018)", size=20, pad=20)
plt.legend()
plt.show()
```

![Average sales and profit over time](images/sales/18_avg_sales_profit_over_time.png)

**Observations:** sales (red) fluctuate around ≈ 200–400 with spikes up to ≈ 4,300 (early 2015, which coincides with the deepest profit dip of ≈ −1,850). Profit (dark) hovers near zero with occasional large swings. The x-axis actually spans **Jan 2014 → Dec 2017**.

#### c) Monthly total sales by year, with the 4-year average

```python
monthly_sales = df_time.groupby(['Year', 'Month'])['Sales'].sum().reset_index()
avg_monthly_sales = monthly_sales.groupby('Month')['Sales'].mean().reset_index()

plt.figure(figsize=(12, 7))
sns.lineplot(data=monthly_sales, x='Month', y='Sales', hue='Year', marker='o', palette='Set1')
sns.lineplot(data=avg_monthly_sales, x='Month', y='Sales', label='Average',
             color='black', linestyle='--', marker='o')
plt.title('Monthly Sales by Year with Average Line', fontsize=14)
plt.xlabel('Month', fontsize=12)
plt.ylabel('Total Sales', fontsize=12)
plt.xticks(range(1, 13))
plt.grid(True)
plt.legend(title='Legend')
plt.show()
```

![Monthly sales by year](images/sales/19_monthly_sales_by_year.png)

| Pattern | Months | Typical level (average line) |
|---------|--------|-----------------------------|
| **Peaks** | March (3), September (9), **November (11)**, December (12) | Sep ≈ 77 k, Nov ≈ 88 k, Dec ≈ 81 k |
| **Troughs** | January (1), **February (2)**, October (10) | Feb ≈ 15 k, Jan ≈ 24 k, Oct ≈ 50 k |

Every year is higher than the previous one in total (2017 is the top line in most months, peaking at ≈ 118 k in November 2017), so there is both **seasonality** and **year-over-year growth**.

#### d) Monthly pattern per segment

```python
fig, axes = plt.subplots(3, 1, figsize=(16, 12), sharey=True)
axes = axes.flatten()

for i in range(3):
    monthly_sales = df_time[df_time.Segment == segments[i]].groupby(['Year', 'Month'])['Sales'].sum().reset_index()
    avg_monthly_sales = monthly_sales.groupby('Month')['Sales'].mean().reset_index()

    sns.lineplot(data=monthly_sales, x='Month', y='Sales', hue='Year',
                 marker='o', palette='Set1', ax=axes[i])
    sns.lineplot(data=avg_monthly_sales, x='Month', y='Sales', label='Average',
                 color='black', linestyle='--', marker='o', ax=axes[i])

    axes[i].set_title(f'Average Sales for {segments[i]}')
    axes[i].set_ylabel('Average Value')
    axes[i].grid(True)
    axes[i].legend(title='Legend')

plt.tight_layout()
plt.show()
```

![Monthly sales per segment](images/sales/20_monthly_sales_by_segment.png)

**Notebook's conclusion (seasonality):**

> Customer purchases show a significant upward trend during March, September, November and December — suggesting seasonality influenced by holidays, promotions or year-end activities. There is a noticeable decline in January, February and October — possibly post-holiday slowdown or reduced promotion. The **Home Office and Corporate** segments are relatively consistent through the year (steady, business-driven demand) with a slight January dip, while **Consumer** shows the strongest peaks (≈ 60 k in September 2014 and ≈ 50 k in Nov/Dec).

---

## 6. Consolidated Key Findings

1. **Volume vs value:** Office Supplies = 60 % of order lines, but the biggest revenue and profit come from **Technology (Phones, Copiers, Accessories)** and **Furniture (Chairs)**.
2. **Loss-makers:** **Tables** (largest loss), **Bookcases** and **Supplies** are unprofitable overall; **Machines** earn very little profit relative to their high sales.
3. **Discount policy is mis-aligned:** the most discounted sub-categories (Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %) are the weakest on profit; the most profitable (Copiers) are discounted far less.
4. **Discount distribution:** 48 % of lines have no discount, 36.6 % have 20 %, but ≈ 7 % have 70–80 % discounts that wipe out margin.
5. **Regions:** West and East lead on profit per line; **Central** has the lowest average profit (≈ 17); the South has the highest average ticket size.
6. **Geography:** revenue is concentrated in a few metros (NYC, LA, Seattle, SF, Philadelphia); several large states (roughly ten points in the scatter sit below zero profit) are loss-making despite high sales.
7. **Segments:** Consumer = biggest in totals (≈ 1.16 M sales / ≈ 134 k profit); **Home Office = best per transaction** (≈ 241 sales / ≈ 34 profit).
8. **Seasonality:** peaks in **Mar, Sep, Nov, Dec**; troughs in **Jan, Feb, Oct**; business segments are steadier than consumers; sales grow every year (2017 strongest).

---

## 7. Business Recommendations

| Area | Recommendation | Evidence |
|------|---------------|----------|
| Discounting | Cap discounts at ~20 % for Tables, Machines, Bookcases; stop 70–80 % discounts on low-ticket lines | §5.7, §5.10 |
| Pricing | Review pricing/costs for Tables and Machines (high revenue, ≈ zero/negative profit) | §5.6 |
| Promotion | Use *higher* discounts selectively on high-margin, low-volume items (Copiers, Accessories) to increase volume | §5.6–5.7 |
| Inventory & staffing | Stock up and staff for Mar, Sep, Nov, Dec; run promotions in Jan, Feb, Oct | §5.12 |
| Regional strategy | Investigate why Central has half the profit per line of West/East; audit the loss-making states | §5.8, §5.9 |
| Segment strategy | Grow Home Office and Corporate accounts via B2B offers; retain Consumers with frequency programs | §5.11 |

---

## 8. Code Review: Issues, Caveats & Improvements

These are things worth knowing (and fixing) if you present this project:

| # | Issue | Where | Suggested fix |
|---|-------|-------|---------------|
| 1 | **Pie titled "Total Sales" actually counts order lines** (`value_counts()`), not sales | Cell "Pie Plot for Total Sales…" | Use `df.groupby('Sub-Category')['Sales'].sum()` as `values`, or retitle "Order lines per sub-category" |
| 2 | Time-series title says **2014-2018**, but data ends in **2017** | `df_line` plot | Fix the title to 2014–2017 |
| 3 | `df_line.groupby('Order Date').mean()` plots the *average* line value per day (very spiky) | Time-series plot | Plot monthly **totals** with `resample('M').sum()` for a cleaner trend |
| 4 | `titlefont=` is **deprecated** in recent Plotly versions | Plotly layouts | Use `title=dict(text=..., font=dict(size=..))` |
| 5 | Discount pie labels are hard-coded in an assumed order and have a typo (`o%`) | Discount pie | Build labels from `value_counts().index` so labels and values can never mis-align |
| 6 | Per-segment chart reuses the `segments` array from an earlier cell; order depends on first appearance in data | Segment time plots | Define an explicit list `['Consumer','Corporate','Home Office']` |
| 7 | Region drill-down uses `df['Region'].unique()[:4]` order — non-deterministic across datasets | Region→State chart | Sort the region list |
| 8 | No statistical test or margin metric — conclusions are visual | Whole notebook | Add **profit margin** (`Profit/Sales`), correlation of `Discount` vs `Profit`, and a regression/box-plot by discount bucket |
| 9 | Single-order outliers (Wyoming, the 22.6 k sale) distort averages | State chart, scatter | Report medians / use order counts alongside averages |
| 10 | Dates and Ship Mode were dropped, so delivery performance isn't analysed | Cleaning step | Optional: add `Ship Date − Order Date` delivery-time analysis |

### Optional upgrade — quick extra analysis you can add

```python
# Profit margin by sub-category
margin = (df.groupby('Sub-Category')[['Profit', 'Sales']].sum()
            .assign(Margin=lambda x: x['Profit'] / x['Sales'])
            .sort_values('Margin'))
print(margin['Margin'])

# Does discount hurt profit?
print(df[['Discount', 'Profit']].corr())

# Average profit by discount bucket
df['DiscBucket'] = pd.cut(df['Discount'], [-0.01, 0, 0.2, 0.4, 0.8],
                          labels=['0%', '1-20%', '21-40%', '41-80%'])
print(df.groupby('DiscBucket')['Profit'].agg(['mean', 'sum', 'count']))
```

---

## 9. How to Reproduce

1. Put `US Superstore data.xls` next to the notebook.
2. `pip install pandas numpy matplotlib seaborn plotly squarify xlrd`
3. Open `Sales_Performance_Analysis_Data_Analyst.ipynb` in Jupyter and *Run All*.
4. Interactive Plotly charts (sunburst, treemap, scatter, histograms) can be explored by hovering/clicking; this document contains static snapshots of each one.

---

## 10. Resume / Portfolio Summary

**Sales Performance Analysis — US Superstore** *(Python, pandas, Seaborn, Plotly)*

- Analysed 9,994 retail order lines across 17 sub-categories, 4 regions, 3 customer segments and 4 years to uncover drivers of sales and profit.
- Identified that the most heavily discounted sub-categories (Binders ≈ 37 %, Machines ≈ 31 %, Tables ≈ 26 %) were the least profitable, and that ≈ 7 % of order lines carried 70–80 % discounts — motivating a revised discount policy.
- Found Tables, Bookcases and Supplies loss-making overall, and several high-revenue states running at a loss.
- Quantified seasonality (peaks in March, September, November, December; troughs in January, February, October) and showed Home Office customers deliver the highest average sales (≈ 241) and profit (≈ 34) per transaction.
- Built 20 static and interactive visualisations (sunburst, treemap, bubble, small-multiples, line charts).
