import os
import pandas as pd
import numpy as np
import pickle
import xgboost as xgb
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score

os.makedirs('data', exist_ok=True)
os.makedirs('models', exist_ok=True)

# 1. GENERATE DATA
print("Generating synthetic dataset...")
np.random.seed(42)

users_df = pd.DataFrame({
    'user_id': range(1, 1001),
    'age': np.random.randint(18, 65, 1000),
    'total_spend': np.random.uniform(10, 5000, 1000),
    'account_age_days': np.random.randint(1, 1000, 1000),
    'last_login_days': np.random.randint(0, 100, 1000)
})

users_df['churn'] = ((users_df['last_login_days'] > 60) & (np.random.rand(1000) > 0.3)).astype(int)

# 2. CHURN PREDICTION MODEL
print("Training Churn Prediction Model...")
X_churn = users_df[['age', 'total_spend', 'account_age_days', 'last_login_days']]
y_churn = users_df['churn']
X_train_c, X_test_c, y_train_c, y_test_c = train_test_split(X_churn, y_churn, test_size=0.2)
churn_model = RandomForestClassifier(n_estimators=100, random_state=42)
churn_model.fit(X_train_c, y_train_c)
print(f"Churn Model Accuracy: {accuracy_score(y_test_c, churn_model.predict(X_test_c)):.2f}")
with open('models/churn_model.pkl', 'wb') as f:
    pickle.dump(churn_model, f)

# 3. PURCHASE PREDICTION MODEL
print("Training Purchase Prediction Model...")
sessions_df = pd.DataFrame({
    'session_id': range(1, 5001),
    'user_id': np.random.randint(1, 1001, 5000),
    'pages_visited': np.random.randint(1, 20, 5000),
    'session_duration': np.random.uniform(30, 1800, 5000),
    'items_in_cart': np.random.randint(0, 10, 5000)
})
sessions_df['purchased'] = ((sessions_df['items_in_cart'] > 0) & (sessions_df['session_duration'] > 300) & (np.random.rand(5000) > 0.4)).astype(int)

X_purch = sessions_df[['pages_visited', 'session_duration', 'items_in_cart']]
y_purch = sessions_df['purchased']
X_train_p, X_test_p, y_train_p, y_test_p = train_test_split(X_purch, y_purch, test_size=0.2)
purchase_model = xgb.XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42)
purchase_model.fit(X_train_p, y_train_p)
print(f"Purchase Model Accuracy: {accuracy_score(y_test_p, purchase_model.predict(X_test_p)):.2f}")
with open('models/purchase_model.pkl', 'wb') as f:
    pickle.dump(purchase_model, f)

# 4. RECOMMENDATION SYSTEM
print("Training Recommendation Model...")
transactions_df = pd.DataFrame({
    'user_id': np.random.randint(1, 1001, 10000),
    'product_id': np.random.randint(1, 51, 10000),
    'quantity': np.random.randint(1, 5, 10000)
})
top_products = transactions_df.groupby('product_id')['quantity'].sum().sort_values(ascending=False).index.tolist()
with open('models/recommendation_model.pkl', 'wb') as f:
    pickle.dump(top_products, f)

# 5. DEMAND FORECASTING
print("Training Demand Forecasting Model...")
dates = pd.date_range(start='2025-01-01', periods=365)
daily_sales = np.sin(np.arange(365) * 0.1) * 50 + 100 + np.random.normal(0, 10, 365)
sales_df = pd.DataFrame({'date': dates, 'sales': daily_sales})
sales_df['day_of_year'] = sales_df['date'].dt.dayofyear
X_demand = sales_df[['day_of_year']]
y_demand = sales_df['sales']
demand_model = xgb.XGBRegressor(n_estimators=100, random_state=42)
demand_model.fit(X_demand, y_demand)
with open('models/demand_model.pkl', 'wb') as f:
    pickle.dump(demand_model, f)

sales_df.to_csv('data/sales_history.csv', index=False)
users_df.to_csv('data/users.csv', index=False)
print("All models trained and saved successfully.")
