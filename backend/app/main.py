import time
from contextlib import asynccontextmanager
from datetime import timezone

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session

from .database import Base, engine, get_db
from .models import Todo
from .schemas import TodoCreate, TodoResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    # MySQL接続をリトライしてテーブル作成
    for i in range(30):
        try:
            Base.metadata.create_all(bind=engine)
            break
        except Exception:
            time.sleep(1)
    yield


app = FastAPI(lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def to_response(todo: Todo) -> TodoResponse:
    created_at_utc = todo.created_at.replace(tzinfo=timezone.utc)
    return TodoResponse(
        id=todo.id,
        title=todo.title,
        completed=todo.completed,
        createdAt=int(created_at_utc.timestamp() * 1000),
    )


@app.get("/api/todos", response_model=list[TodoResponse])
def list_todos(db: Session = Depends(get_db)):
    todos = db.query(Todo).order_by(Todo.created_at).all()
    return [to_response(t) for t in todos]


@app.post("/api/todos", response_model=TodoResponse, status_code=201)
def create_todo(body: TodoCreate, db: Session = Depends(get_db)):
    title = body.title.strip()
    if not title:
        raise HTTPException(status_code=400, detail="title is required")
    todo = Todo(title=title)
    db.add(todo)
    db.commit()
    db.refresh(todo)
    return to_response(todo)


@app.patch("/api/todos/{todo_id}/toggle", response_model=TodoResponse)
def toggle_todo(todo_id: str, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="todo not found")
    todo.completed = not todo.completed
    db.commit()
    db.refresh(todo)
    return to_response(todo)


@app.delete("/api/todos/completed", status_code=204)
def clear_completed(db: Session = Depends(get_db)):
    db.query(Todo).filter(Todo.completed.is_(True)).delete()
    db.commit()


@app.delete("/api/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: str, db: Session = Depends(get_db)):
    todo = db.query(Todo).filter(Todo.id == todo_id).first()
    if not todo:
        raise HTTPException(status_code=404, detail="todo not found")
    db.delete(todo)
    db.commit()


@app.delete("/api/todos", status_code=204)
def delete_all_todos(db: Session = Depends(get_db)):
    db.query(Todo).delete()
    db.commit()
