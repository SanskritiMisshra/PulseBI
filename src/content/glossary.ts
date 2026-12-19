export interface GlossaryEntry {
  term: string;
  aliases?: string[];
  definition: string;
}

export const GLOSSARY: Record<string, GlossaryEntry> = {
  "R²": {
    term: "R² (Coefficient of Determination)",
    aliases: ["R2", "r-squared"],
    definition:
      "Proportion of variance in the target variable explained by the model. 1.0 is a perfect fit, 0 matches predicting the mean, and negative values mean worse than predicting the mean.",
  },
  "adjusted R²": {
    term: "Adjusted R²",
    aliases: ["Adjusted R²"],
    definition:
      "A version of R² that penalises adding predictors that do not improve fit enough to justify the extra degrees of freedom.",
  },
  RMSE: {
    term: "RMSE (Root Mean Squared Error)",
    definition:
      "Square root of the average squared prediction error, expressed in the same units as the target. Large misses are penalised more heavily than small ones.",
  },
  MAE: {
    term: "MAE (Mean Absolute Error)",
    definition:
      "Average absolute difference between predicted and actual values. Less sensitive to extreme outliers than RMSE.",
  },
  MAPE: {
    term: "MAPE (Mean Absolute Percentage Error)",
    definition:
      "Average absolute error expressed as a percentage of the actual value. Can look misleadingly small when the target stays in a tight band near a ceiling.",
  },
  "cross-validation": {
    term: "Cross-Validation (CV)",
    aliases: ["5-fold CV", "CV"],
    definition:
      "Splits the data into k folds, trains on k−1 folds and scores on the held-out fold each time to estimate generalisation more reliably than a single split.",
  },
  overfitting: {
    term: "Overfitting",
    definition:
      "When a model memorises noise in the training set — achieving very high training scores while performing much worse on unseen validation data.",
  },
  residual: {
    term: "Residual",
    aliases: ["residuals"],
    definition:
      "The difference between an observed value and the model's prediction (actual − predicted). Patterns in residuals reveal where a model systematically misses.",
  },
  "feature importance": {
    term: "Feature Importance",
    definition:
      "A relative measure of how much each input feature contributes to reducing prediction error across a tree ensemble such as a Random Forest.",
  },
  churn: {
    term: "Churn",
    definition:
      "When an existing customer stops buying or leaves the service. Measured here as a binary flag (1 = churned, 0 = retained).",
  },
  RFM: {
    term: "RFM (Recency, Frequency, Monetary)",
    definition:
      "A customer-level feature framework summarising how recently a customer bought, how often they order, and how much they spend in total.",
  },
  "K-Means": {
    term: "K-Means Clustering",
    definition:
      "An unsupervised algorithm that partitions observations into k groups by minimising within-cluster distance to each cluster's centroid.",
  },
  seasonality: {
    term: "Seasonality",
    definition:
      "Recurring calendar patterns in demand (such as recurring peak months in March, September, November, and December) that repeat year over year.",
  },
  discount: {
    term: "Discount",
    definition:
      "Fractional price reduction applied to an order line (0.0 to 0.8 in US Superstore). Heavy discounts directly compress or invert profit margin.",
  },
  "profit margin": {
    term: "Profit Margin",
    definition:
      "Profit divided by Sales (Profit / Sales). Reveals how much profit is kept per dollar of revenue, separating high-volume low-margin items from lucrative ones.",
  },
  "imbalanced target": {
    term: "Imbalanced Target",
    aliases: ["imbalance"],
    definition:
      "A target distribution dominated by one value or class (such as 88.65 % at the 1.0 cap in Website Traffic or an 80/20 split in Customer Churn), requiring careful metrics and framing.",
  },
};
