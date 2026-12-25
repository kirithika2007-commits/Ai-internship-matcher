
const internships = [
    {
        title: "Python Developer Intern",
        company: "Inetz Technologies",
        location: "Chennai",
        skills: "Python Flask SQL",
        interests: "Web Development Software Development",
        eligibility: "BTech students with programming knowledge"
    },
    {
        title: "AI and ML Intern",
        company: "Tech AI Labs",
        location: "Bangalore",
        skills: "Python Machine Learning NLP",
        interests: "Artificial Intelligence Data Science",
        eligibility: "Engineering students with Python knowledge"
    },
    {
        title: "Data Science Intern",
        company: "Data Solutions",
        location: "Chennai",
        skills: "Python SQL Pandas Machine Learning",
        interests: "Data Science Analytics",
        eligibility: "Students interested in data analysis"
    },
    {
        title: "Biotechnology Research Intern",
        company: "Biocon",
        location: "Bangalore",
        skills: "Biotechnology Microbiology Research",
        interests: "Biotechnology Life Sciences Research",
        eligibility: "BTech Biotechnology students"
    },
    {
        title: "Data Science Intern",
        company: "Tata Consultancy Services",
        location: "Chennai",
        skills: "Python SQL Machine Learning Data Analysis",
        interests: "Data Science Artificial Intelligence Analytics",
        eligibility: "Engineering students with Python knowledge"
    }
];

// Convert text into words
function tokenize(text) {
    return text.toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .trim()
        .split(/\s+/)
        .filter(word => word.length > 0);
}

// Create TF-IDF vectors for the student and internships
function calculateMatches(studentText) {
    const documents = internships.map(item =>
        `${item.title} ${item.skills} ${item.interests} ${item.eligibility} ${item.location}`
    );

    const allTexts = [...documents, studentText];
    const tokenized = allTexts.map(tokenize);

    const vocabulary = [...new Set(tokenized.flat())];

    const idf = {};

    vocabulary.forEach(word => {
        const count = tokenized.filter(words =>
            words.includes(word)
        ).length;

        idf[word] = Math.log(
            (tokenized.length + 1) / (count + 1)
        ) + 1;
    });

    function createVector(words) {
        const vector = {};

        vocabulary.forEach(word => {
            const frequency = words.filter(w => w === word).length;
            const tf = frequency / Math.max(words.length, 1);

            vector[word] = tf * idf[word];
        });

        return vector;
    }

    const vectors = tokenized.map(createVector);
    const studentVector = vectors[vectors.length - 1];

    function cosineSimilarity(a, b) {
        let dot = 0;
        let normA = 0;
        let normB = 0;

        vocabulary.forEach(word => {
            dot += a[word] * b[word];
            normA += a[word] ** 2;
            normB += b[word] ** 2;
        });

        if (normA === 0 || normB === 0) return 0;

        return dot / (Math.sqrt(normA) * Math.sqrt(normB));
    }

    return internships.map((item, index) => ({
        ...item,
        score: Math.round(
            cosineSimilarity(vectors[index], studentVector) * 100
        )
    })).sort((a, b) => b.score - a.score);
}

// Handle form submission
document.getElementById("matcherForm")
.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const department = document.getElementById("department").value;
    const skills = document.getElementById("skills").value;
    const interests = document.getElementById("interests").value;
    const eligibility = document.getElementById("eligibility").value;

    const studentText =
        department + " " + skills + " " +
        interests + " " + eligibility;

    const results = calculateMatches(studentText);

    const output = document.getElementById("results");

    output.innerHTML = `<h2>Internship Results for ${escapeHTML(name)}</h2>`;

    results.forEach(item => {
        output.innerHTML += `
            <div class="result-card">
                <h3>${escapeHTML(item.title)}</h3>
                <p><b>Company:</b> ${escapeHTML(item.company)}</p>
                <p><b>Location:</b> ${escapeHTML(item.location)}</p>
                <p><b>Required Skills:</b> ${escapeHTML(item.skills)}</p>
                <p><b>Interests:</b> ${escapeHTML(item.interests)}</p>
                <p><b>Eligibility:</b> ${escapeHTML(item.eligibility)}</p>
                <p class="score">
                    Matching Score: ${item.score}%
                </p>
            </div>
        `;
    });

    output.scrollIntoView({ behavior: "smooth" });
});

// Safely display user-entered text
function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}
