
from pydantic import BaseModel, ConfigDict


# Data required to create a Todo
class TodoCreate(BaseModel):
    title: str


# Data required to update a Todo
class TodoUpdate(BaseModel):
    title: str
    completed: bool


# Data returned by API
class TodoResponse(BaseModel):
    id: int
    title: str
    completed: bool

    model_config = ConfigDict(from_attributes=True)
