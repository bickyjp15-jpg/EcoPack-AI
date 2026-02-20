from flask import Flask, render_template
from utils.recommender import recommender_bp

app = Flask(__name__)

app.register_blueprint(recommender_bp)

@app.route("/")
def home():
    return render_template("dashboard.html")

if __name__ == "__main__":
    app.run(debug=True)
