from flask import Flask, request, render_template, jsonify
from path_finder import PathFinder
from flask_admin import Admin
from flask_admin.contrib.peewee import ModelView
from flask_cors import CORS
from models import (
    db, JobTitle, Diploma, Program, University, Category, User, 
    ProgramJobTitle, ProgramRequirement, CategoryTranslation, 
    DiplomaTranslation, UniversityTranslation, ProgramTranslation
)
from admin.admin import ProgramView, RequirementView, DiplomaView, UniversityView
import random

app = Flask(__name__)
app.config['SECRET_KEY'] = 'testing'

admin = Admin(app, name='Admin')

admin.add_view(ModelView(Category))
admin.add_view(ModelView(JobTitle))
admin.add_view(UniversityView(University))
admin.add_view(DiplomaView(Diploma))
admin.add_view(ModelView(User))
admin.add_view(ProgramView(Program))
admin.add_view(RequirementView(ProgramRequirement))
admin.add_view(ModelView(CategoryTranslation))
admin.add_view(ModelView(DiplomaTranslation))
admin.add_view(ModelView(UniversityTranslation))
admin.add_view(ModelView(ProgramTranslation))

@app.before_request
def before_request():
    db.connect()

@app.teardown_request
def teardown_request(exc):
    if not db.is_closed():
        db.close()


@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/categories")
def get_categories():
    locale = request.args.get('locale', 'EN').upper()    
    query = (Category
             .select(Category.id, CategoryTranslation.name)
             .join(CategoryTranslation)
             .where(CategoryTranslation.locale == locale)
             .dicts())
             
    send = [
        {
            "id": str(item["id"]),
            "name": item["name"]
        }
        for item in query
    ]
    return jsonify(send)

@app.route("/api/diplomas")
def get_diplomas():
    locale = request.args.get('locale', 'EN').upper()    
    query = (Diploma
             .select(Diploma.id, DiplomaTranslation.name)
             .join(DiplomaTranslation)
             .where(DiplomaTranslation.locale == locale)
             .dicts())
             
    send = [
        {
            "id": str(item["id"]),
            "name": item["name"]
        }
        for item in query
    ]
    return jsonify(send)

def get_color_pair(program_id):
    NEO_COLORS = [
            {"color1": "#FF6B6B", "color2": "#4ECDC4"},
            {"color1": "#F9CA24", "color2": "#6C5CE7"},
            {"color1": "#FF9F43", "color2": "#00D2D3"},
            {"color1": "#A29BFE", "color2": "#FD79A8"},
            {"color1": "#55E6C1", "color2": "#58B19F"},
            {"color1": "#F8A5C2", "color2": "#F190B7"},
            {"color1": "#E15F41", "color2": "#F6B93B"},
            {"color1": "#4A69BD", "color2": "#B8E994"},
            {"color1": "#F97F51", "color2": "#1B9CFC"},
            {"color1": "#BDC581", "color2": "#82589F"},
            {"color1": "#EAB543", "color2": "#2C3A47"},
            {"color1": "#FC427B", "color2": "#0BE881"},
        ]
    return random.choice(NEO_COLORS)


@app.route("/api/job-titles")
def get_job_titles():
    jobs = JobTitle.select(JobTitle.id, JobTitle.title, JobTitle.salary).dicts()
    return jsonify([{"id": str(j["id"]), "title": j["title"], "salary": j["salary"]} for j in jobs])


@app.route("/api/find-paths", methods=["POST"])
def find_path():
   
    data = request.get_json(force=True)
    local_lang = data.get("local", None)
    category_id = data.get("category_id", None)
    starting_diploma_id = data.get("starting_diploma_id", None)
    job_title_id = data.get("job_title_id", None)
    finder = PathFinder()
    paths = finder.find_paths(category_id, starting_diploma_id)
    if isinstance(paths, dict) and "error" in paths:
        return jsonify({'data': []}), 200

    serialized_paths = []
    for path in paths:
        serialized_path = []
        path_job_ids = set()
        for program in path:
            for pjt in program.potential_jobs:
                path_job_ids.add(str(pjt.job_title.id))
        if job_title_id and job_title_id not in path_job_ids:
            continue
        for program in path:
            uni_translation = program.university.translations.filter(locale='EN').first()
            uni_name = uni_translation.name if uni_translation else program.university.abreviation or 'Unknown'
            uni_abrv = program.university.abreviation or uni_name[:4].upper()
            colors = get_color_pair(program.id)
            job_titles = [
                {"id": str(pjt.job_title.id), "title": pjt.job_title.title, "salary": pjt.job_title.salary}
                for pjt in program.potential_jobs
            ]
            serialized_path.append({
                "id": str(program.id),
                "uni_name": uni_name,
                "uni_abrv": uni_abrv,
                "prog_name": program.title,
                "years_of_study": program.years_of_study,
                "color1": colors["color1"],
                "color2": colors["color2"],
                "job_titles": job_titles,
            })
        serialized_paths.append(serialized_path)
    return jsonify({'data': serialized_paths})

if __name__ == "__main__":

    CORS(app, origins=["http://localhost:3000"])
    app.run(debug=True)