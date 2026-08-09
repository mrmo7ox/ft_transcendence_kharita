from flask import Flask, request, render_template
from path_finder import PathFinder

app = Flask(__name__)



@app.route("/")
def home():
    return render_template("index.html")

@app.route("/api/find-paths", methods=["POST"])
def find_path():
    data  = request.get_json(force=True)
    category_id = data.get("category_id")
    starting_diploma_id = data.get("starting_diploma_id")
    
    finder = PathFinder()
    paths = finder.find_paths(category_id, starting_diploma_id)
    return paths

if __name__ == "__main__":
    app.run()