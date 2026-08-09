from flask import Flask
from path_finder import PathFinder

app = Flask(__name__)


def find_path():
    return "working"

if __name__ == "__main__":
    app.run();