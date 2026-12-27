# moel-oua backend

this is my part of the project. it's a small flask api (port 5001) that answers one big question for the student:

> "i have this diploma, i want to work in this field, how do i get there?"

## what i do

- **path finder** (`path_finder.py`): you give me your diploma and the category you want, and you get the study paths that lead there. the real algorithm is private, so in this public version `find_paths` returns `[]`. you can see it working on [kharita.ma](https://kharita.ma).
- **universities**: list of approved universities with their location on the map, and a details page for one university with all its programs.
- **translations**: everything comes back in `EN`, `FR` or `AR` (`?locale=fr`). if a translation is missing i fall back to english so nothing comes back empty.

i don't own the database, i only read from it. the tables are made in `database/`, my `models.py` just maps them with peewee.

## endpoints

| route | what it gives you |
|---|---|
| `GET /api/paths?category_id=&diploma_id=&grade=&birth_year=&graduation_year=` | all the paths, with the checks for every step |
| `GET /api/universities` | approved universities that have coordinates (for the map) |
| `GET /api/universities/<id>` | one university, its locations and its programs |

`category_id` and `diploma_id` are required, the rest is optional. if you don't send your grade i just can't tell you if you pass, the check stays `null`.
