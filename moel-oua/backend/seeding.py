import json
import models 

def seed_database():
    models.db.connect()

    with open('./data/data.json', 'r', encoding='utf-8') as f:
        data = json.load(f)
    instance_map = {}
    model_classes = [getattr(models, name) for name in data.keys()]
    print("creating tables")
    models.db.create_tables(model_classes, safe=True)
    for model_name, records in data.items():
        ModelClass = getattr(models, model_name)
        print(f"clearing and seeding {model_name}...")
        ModelClass.delete().execute()
        for row in records:
            ref_id = row.pop('_ref', None)
            for key, value in row.items():
                if isinstance(value, str) and value in instance_map:
                    row[key] = instance_map[value]
            instance = ModelClass.create(**row)
            if ref_id:
                instance_map[ref_id] = instance

if __name__ == "__main__":
    seed_database()