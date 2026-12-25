from flask import Flask, render_template, request
import json

from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity

app = Flask(__name__)

# Load internship data
with open("internship.json", "r") as file:
    internships = json.load(file)


@app.route("/", methods=["GET", "POST"])
def home():

    if request.method == "POST":

        # Get student details
        name = request.form["name"]
        department = request.form["department"]
        skills = request.form["skills"]
        interests = request.form["interests"]
        eligibility = request.form["eligibility"]

        # Create student information
        student = department + " " + skills + " " + interests

        # Store internship information
        internship_data = []

        for item in internships:

            text = (
                item["skills"] + " " +
                item["interests"] + " " +
                item["eligibility"]
            )

            internship_data.append(text)

        # Compare student and internship details
        all_data = [student] + internship_data

        vectorizer = TfidfVectorizer()
        matrix = vectorizer.fit_transform(all_data)

        similarity = cosine_similarity(
            matrix[0:1],
            matrix[1:]
        )

        # Calculate matching percentage
        results = []

        for i in range(len(internships)):

            internship = internships[i].copy()

            score = similarity[0][i] * 100

            internship["score"] = round(score, 2)

            results.append(internship)

        # Arrange results from highest score
        results.sort(
            key=lambda x: x["score"],
            reverse=True
        )

        # Check eligibility
        if "btech" in eligibility.lower() or "engineering" in eligibility.lower():
            status = "Eligible"
        else:
            status = "Check Eligibility"

        return render_template(
            "results.html",
            name=name,
            department=department,
            results=results,
            eligibility_status=status
        )

    return render_template("index.html")


if __name__ == "__main__":
    app.run(debug=True)
