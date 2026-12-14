
from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

import models
import schemas
from database import engine, get_db

# Create database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Todo App API")

# Allow React frontend connections
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {"message": "Todo API is running"}


# CREATE TODO
@app.post("/todos", response_model=schemas.TodoResponse)
def create_todo(todo: schemas.TodoCreate, db: Session = Depends(get_db)):
    new_todo = models.Todo(title=todo.title)

    db.add(new_todo)
    db.commit()
    db.refresh(new_todo)

    return new_todo


# READ ALL TODOS
@app.get("/todos", response_model=list[schemas.TodoResponse])
def get_todos(db: Session = Depends(get_db)):
    return db.query(models.Todo).all()


# UPDATE TODO
@app.put("/todos/{todo_id}", response_model=schemas.TodoResponse)
def update_todo(
    todo_id: int,
    todo: schemas.TodoUpdate,
    db: Session = Depends(get_db)
):
    existing = db.query(models.Todo).filter(
        models.Todo.id == todo_id
    ).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Todo not found")

    existing.title = todo.title
    existing.completed = todo.completed

    db.commit()
    db.refresh(existing)

    return existing


# DELETE TODO
@app.delete("/todos/{todo_id}")
def delete_todo(todo_id: int, db: Session = Depends(get_db)):
    existing = db.query(models.Todo).filter(
        models.Todo.id == todo_id
    ).first()

    if not existing:
        raise HTTPException(status_code=404, detail="Todo not found")

    db.delete(existing)
    db.commit()

    return {"message": "Todo deleted successfully"}
