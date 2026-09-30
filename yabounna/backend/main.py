from fastapi import FastAPI

app = FastAPI(title="Kharita - yabounna backend")


@app.get("/")
def read_root():
    return {"message": "Kharita backend is running"}