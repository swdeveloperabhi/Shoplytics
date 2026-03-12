from fastapi import FastAPI
from pydantic import BaseModel
import pickle
import numpy as np
import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
from datetime import datetime

app = FastAPI(title="E-commerce Predictive Analytics API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Models
try:
    with open('models/churn_model.pkl', 'rb') as f:
        churn_model = pickle.load(f)

    with open('models/purchase_model.pkl', 'rb') as f:
        purchase_model = pickle.load(f)

    with open('models/recommendation_model.pkl', 'rb') as f:
        top_products = pickle.load(f)

    with open('models/demand_model.pkl', 'rb') as f:
        demand_model = pickle.load(f)
except FileNotFoundError:
    print("Warning: Models not found. Run train_models.py first.")

class UserFeatures(BaseModel):
    age: int
    total_spend: float
    account_age_days: int
    last_login_days: int

class SessionFeatures(BaseModel):
    pages_visited: int
    session_duration: float
    items_in_cart: int

@app.post("/predict-churn")
def predict_churn(user: UserFeatures):
    features = np.array([[user.age, user.total_spend, user.account_age_days, user.last_login_days]])
    prob = churn_model.predict_proba(features)[0][1]
    return {"churn_probability": float(prob), "risk_level": "High" if prob > 0.6 else "Medium" if prob > 0.3 else "Low"}

@app.post("/predict-purchase")
def predict_purchase(session: SessionFeatures):
    features = np.array([[session.pages_visited, session.session_duration, session.items_in_cart]])
    prob = purchase_model.predict_proba(features)[0][1]
    return {"purchase_probability": float(prob), "likelihood": "High" if prob > 0.7 else "Low"}

@app.post("/recommend-products")
def recommend_products(user_id: int):
    np.random.seed(user_id)
    recommended = list(np.random.choice(top_products[:20], 5, replace=False))
    return {"recommended_product_ids": [int(x) for x in recommended]}

@app.get("/sales-forecast")
def sales_forecast(days_ahead: int = 30):
    current_day_of_year = datetime.now().timetuple().tm_yday
    future_days = np.array([[current_day_of_year + i] for i in range(1, days_ahead + 1)])
    predictions = demand_model.predict(future_days)
    return {"forecast": predictions.tolist()}
    
@app.get("/analytics/summary")
def get_analytics():
    try:
        sales_df = pd.read_csv('data/sales_history.csv')
        users_df = pd.read_csv('data/users.csv')
        return {
            "total_users": len(users_df),
            "recent_sales": sales_df['sales'].tail(30).tolist(),
            "average_spend": users_df['total_spend'].mean()
        }
    except:
        return {"error": "Data not found"}

@app.get("/")
def read_root():
    return {"message": "Predictive Analytics API is running"}
