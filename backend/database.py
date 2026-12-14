from sqlalchemy import create_engine
from sqlalchemy.engine import URL
from sqlalchemy.orm import sessionmaker, declarative_base

connection_url = URL.create(
    drivername="mysql+pymysql",
    username="root",
    password="Siddheshwar@18",
    host="127.0.0.1",
    port=3306,
    database="todo_db"
)

engine = create_engine(connection_url)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()