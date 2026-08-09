import os
import uuid
from datetime import datetime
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


UNIVERSITY_TYPE = (('PUBLIC', 'PUBLIC'), ('SEMI_PUBLIC', 'SEMI_PUBLIC'), ('PRIVATE', 'PRIVATE'))
DIPLOMA_RECOGNITION = (('RECOGNIZED', 'RECOGNIZED'), ('EVALUATION_REQUIRED', 'EVALUATION_REQUIRED'), ('NOT_RECOGNIZED', 'NOT_RECOGNIZED'))
SCHOOL_LEVEL = (('MIDDLE_SCHOOL', 'MIDDLE_SCHOOL'), ('HIGH_SCHOOL', 'HIGH_SCHOOL'))
USER_TYPE = (('SUPERADMIN', 'SUPERADMIN'), ('ADMIN', 'ADMIN'), ('USER', 'USER'))
AUTH_PROVIDER = (('LOCAL', 'LOCAL'), ('GOOGLE', 'GOOGLE'))
LOCALE_TYPE = (('EN', 'EN'), ('FR', 'FR'), ('AR', 'AR'))
NOTIFICATION_CATEGORY = (
    ('USER_ADD_UNIVERSITY', 'USER_ADD_UNIVERSITY'), ('USER_ADD_PROGRAM', 'USER_ADD_PROGRAM'), 
    ('USER_REPORT_ISSUE', 'USER_REPORT_ISSUE'), ('ADMIN_APPROVE_UNIVERSITY', 'ADMIN_APPROVE_UNIVERSITY'), 
    ('ADMIN_DECLINE_UNIVERSITY', 'ADMIN_DECLINE_UNIVERSITY'), ('ADMIN_APPROVE_PROGRAM', 'ADMIN_APPROVE_PROGRAM'), 
    ('ADMIN_DECLINE_PROGRAM', 'ADMIN_DECLINE_PROGRAM')
)

class Category(BaseModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    name = CharField(max_length=255)
    created_at = DateTimeField(default=datetime.now)
    updated_at = DateTimeField(default=datetime.now)
    
    def __str__(self):
        return self.name
    
    class Meta:
        table_name = 'categories'


class JobTitle(BaseModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    title = TextField(unique=True, null=False)
    salary = IntegerField(null=False)
    created_at = DateTimeField(default=datetime.now)
    updated_at = DateTimeField(default=datetime.now)
    
    def __str__(self):
        return self.title

    class Meta:
        table_name = 'job_titles'
        