import pandas as pd
import os
import joblib
from flask import Blueprint, request, jsonify

# create blueprint
recommender_bp = Blueprint("recommender", __name__)

# base folder path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# load dataset
df = pd.read_csv(
    os.path.join(BASE_DIR, "data", "ecopackai_materials_frozen1.csv")
)

# load models
rf_cost = joblib.load(
    os.path.join(BASE_DIR, "models", "rf_cost.pkl")
)

xgb_co2 = joblib.load(
    os.path.join(BASE_DIR, "models", "xgb_co2.pkl")
)

scaler = joblib.load(
    os.path.join(BASE_DIR, "models", "scaler.pkl")
)


# recommendation logic
def recommend_materials(category):

    # safety check
    if category is None or category == "":
        return None

    # filter data
    filtered = df[
        df["category"].str.lower() == category.lower()
    ].copy()

    if filtered.empty:
        return None

    features = [
        'strength',
        'weight_capacity',
        'recyclability_percentage',
        'biodegradability_score'
    ]

    X = filtered[features]

    # scale input
    X_scaled = scaler.transform(X)

    # predict
    filtered["predicted_cost"] = rf_cost.predict(X_scaled)
    filtered["predicted_co2"] = xgb_co2.predict(X_scaled)

    # eco score
    filtered["eco_score"] = (
        filtered["predicted_cost"] * 0.4 +
        filtered["predicted_co2"] * 0.6
    )

    # best materials
    result = filtered.sort_values("eco_score")

    return result.head(5)


# API route
@recommender_bp.route("/recommend", methods=["POST"])
def recommend():

    # ensure JSON received
    if not request.is_json:
        return jsonify({
            "error": "Content-Type must be application/json"
        }), 415

    data = request.get_json()

    category = data.get("category")

    if category is None:
        return jsonify({
            "error": "category is required"
        }), 400

    result = recommend_materials(category)

    if result is None:
        return jsonify({
            "error": "No material found"
        }), 404

    return jsonify(
        result.to_dict(orient="records")
    )
