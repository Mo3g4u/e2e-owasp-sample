from pydantic import BaseModel


class TodoCreate(BaseModel):
    title: str


class TodoResponse(BaseModel):
    id: str
    title: str
    completed: bool
    createdAt: int

    model_config = {"from_attributes": True}
