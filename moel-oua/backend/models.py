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



class CreatedAtModel(BaseModel):
    created_at = DateTimeField(default=datetime.datetime.now)

class TimestampedModel(CreatedAtModel):
    updated_at = DateTimeField(default=datetime.datetime.now)

UNIVERSITY_TYPE = (('PUBLIC', 'PUBLIC'), ('SEMI_PUBLIC', 'SEMI_PUBLIC'), ('PRIVATE', 'PRIVATE'))
DIPLOMA_RECOGNITION = (('RECOGNIZED', 'RECOGNIZED'), ('EVALUATION_REQUIRED', 'EVALUATION_REQUIRED'), ('NOT_RECOGNIZED', 'NOT_RECOGNIZED'))
SCHOOL_LEVEL = (('MIDDLE_SCHOOL', 'MIDDLE_SCHOOL'), ('HIGH_SCHOOL', 'HIGH_SCHOOL'))
USER_TYPE = (('SUPERADMIN', 'SUPERADMIN'), ('ADMIN', 'ADMIN'), ('USER', 'USER'))
AUTH_PROVIDER = (('LOCAL', 'LOCAL'), ('GOOGLE', 'GOOGLE'))

class Category(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    name = CharField(max_length=255)
    
    def __str__(self):
        return self.name
    
    class Meta:
        table_name = 'categories'


class JobTitle(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    title = TextField(unique=True, null=False)
    salary = IntegerField(null=False)

    def __str__(self):
        return self.title

    class Meta:
        table_name = 'job_titles'

class University(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    name = CharField(max_length=255, unique=True)
    type = CharField(choices=UNIVERSITY_TYPE)
    logo_url = TextField(null=False)
    is_approved = BooleanField(default=False)
    internat_available = BooleanField(default=False)
    bourse_available = BooleanField(default=False)
    abreviation = TextField(null=True)
    
    def __str__(self):
        return self.name
    
    class Meta:
        table_name = 'universities'

class Diploma(BaseModel):
    id = UUIDField(default=uuid.uuid4, primary_key=True)
    name = CharField(unique=True, max_length=255)
    code = CharField(unique=True, max_length=100)
    diploma_group = CharField(max_length=50)
    created_at = DateTimeField(default=datetime.now)
    
    def __str__(self):
        return f"{self.code} - {self.name}"
    class Meta:
        table_name = 'diplomas'


class Program(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    University = ForeignKeyField(University, backref='programs', on_delete='CASCADE')
    Category = ForeignKeyField(Category, backref='programs', on_delete='CASCADE')
    output_diploma = ForeignKeyField(Diploma, backref='programs_awarding', null=True, on_delete='CASCADE')
    
    title = CharField(null=False, max_length=255)
    years_of_study = SmallIntegerField()
    monthly_subscription = DecimalField(max_digits=10, decimal_places=2, null=True)
    max_age = SmallIntegerField(null=True)
    has_concours = BooleanField(default=False)
    diploma_recognition_abroad_status = CharField(choices=DIPLOMA_RECOGNITION, null=True)
    diploma_recognition_morocco_status = CharField(choices=DIPLOMA_RECOGNITION, null=True)
    is_approved = BooleanField(default=False)
    
    def __str__(self):
        return self.title
    

    @property
    def required_diplomas(self):
        return (Diploma
                .select()
                .join(ProgramRequirement)
                .where(ProgramRequirement.program == self))

    def add_required_diploma(self, diploma, min_grade=None, max_years_since_graduation=None):
        return ProgramRequirement.create(
            program=self,
            required_diploma=diploma,
            min_grade=min_grade,
            max_years_since_graduation=max_years_since_graduation
        )
    
    class Meta:
        table_name = 'programs'

class ProgramRequirement(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    Program = ForeignKeyField(Program, backref='admission_requirements', on_delete='CASCADE')
    required_diploma = ForeignKeyField(Diploma, backref='required_by_programs', on_delete='CASCADE')
    min_grade = DecimalField(max_digits=4, decimal_places=2, null=True)
    max_years_since_graduation = SmallIntegerField(null=True)

    def __str__(self):
            return f"Req: {self.required_diploma} for {self.program}"
    
    class Meta:
        table_name = 'program_requirements'
        indexes = (
            (('program', 'required_diploma'), True),
        )

class ProgramJobTitle(BaseModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    program = ForeignKeyField(Program, backref='potential_jobs', on_delete='CASCADE')
    job_title = ForeignKeyField(JobTitle, backref='qualifying_programs', on_delete='CASCADE')

    def __str__(self):
        return f"{self.job_title} via {self.program}"

    class Meta:
        table_name = 'program_job_titles'
        indexes = (
            (('program', 'job_title'), True),
        )


class User(TimestampedModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    first_name = CharField(null=True)
    last_name = CharField(null=True)
    role = CharField(choices=USER_TYPE, default='USER')
    email = CharField(unique=True, null=True)
    password_hash = CharField(null=True)
    auth_provider = CharField(choices=AUTH_PROVIDER, default='LOCAL')
    google_id = CharField(null=True)
    year_of_birth = SmallIntegerField(null=True)
    profile_pic = TextField(null=True)
    is_2fa_enabled = BooleanField(default=False)
    pending_2fa_code = CharField(null=True)
    pending_2fa_expires_at = DateTimeField(null=True)
    pending_2fa_request_count = SmallIntegerField(default=0, null=True)
    pending_2fa_attempts = SmallIntegerField(default=0, null=True)
    pending_2fa_request_reset = DateTimeField(null=True)
    toggle_2fa_attempts = SmallIntegerField(default=0, null=True)
    toggle_2fa_locked_until = DateTimeField(null=True)
    must_change_password = BooleanField(default=False, null=True)
    failed_login_attempts = SmallIntegerField(default=0, null=True)
    locked_until = DateTimeField(null=True)

    def __str__(self):
        return f"{self.first_name} {self.last_name}"

    class Meta:
        table_name = 'users'

class UserDiploma(CreatedAtModel):
    id = UUIDField(primary_key=True, default=uuid.uuid4)
    user = ForeignKeyField(User, backref='academic_history', on_delete='CASCADE')
    diploma = ForeignKeyField(Diploma, backref='awarded_to_users', on_delete='CASCADE')
    obtained_year = SmallIntegerField()
    general_grade = DecimalField(max_digits=4, decimal_places=2, null=True)

    class Meta:
        table_name = 'user_diplomas'