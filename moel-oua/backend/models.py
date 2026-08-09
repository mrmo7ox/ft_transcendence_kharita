import os
import uuid
import datetime
from peewee import *
from dotenv import load_dotenv

load_dotenv()
SQLLITE = True

if SQLLITE:
    db = SqliteDatabase('test.db')
else :
    DB_HOST = os.getenv('DB_HOST', 'localhost')
    DB_NAME = os.getenv("POSTGRES_DB", None)
    DB_USER = os.getenv("POSTGRES_USER", None)
    DB_PASS = os.getenv("POSTGRES_PASSWORD", None)
    DB_PORT= os.getenv("PGADMIN", None)
    db = PostgresqlDatabase(
        DB_NAME,
        user=DB_USER,
        password=DB_PASS,
        host=DB_HOST,
        port=DB_PORT
    )

class BaseModel(Model):
    class Meta:
        database = db
        