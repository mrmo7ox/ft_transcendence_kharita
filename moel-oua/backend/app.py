from flask import Flask, request, render_template, jsonify
from path_finder import PathFinder
from flask_admin import Admin
from flask_admin.contrib.peewee import ModelView
from models import db , JobTitle, Diploma, Program, University, Category, User, ProgramJobTitle, ProgramRequirement
from admin.admin import ProgramView, RequirementView, DiplomaView, UniversityView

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
    data = Category.select()
    send = [
        {
            "id": str(item.id),
            "name": item.name
        }
        for item in data
    ]
    return jsonify(send)

@app.route("/api/diplomas")
def get_diplomas():
    data = Diploma.select()
    send = [
        {
            "id": str(item.id),
            "name": item.name
        }
        for item in data
    ]
    return jsonify(send)


@app.route("/api/find-paths", methods=["POST"])
def find_path():
    data = request.get_json(force=True)
    category_id = data.get("category_id", None)
    starting_diploma_id = data.get("starting_diploma_id", None)
    
    finder = PathFinder()
    paths = finder.find_paths(category_id, starting_diploma_id)
    if isinstance(paths, dict) and "error" in paths:
        return jsonify(paths), 400
    serialized_paths = []
    for path in paths:
        serialized_path = []
        for program in path:
            serialized_path.append({
                "id": str(program.id),
                "title": program.title,
                "years_of_study": program.years_of_study
            })
        serialized_paths.append(serialized_path)
        
    return jsonify({'data': serialized_paths})

if __name__ == "__main__":
    app.run()