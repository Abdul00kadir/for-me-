from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone


ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")


class Todo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str
    completed: bool = False
    priority: str = "medium"
    due_date: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TodoCreate(BaseModel):
    text: str
    priority: str = "medium"
    due_date: Optional[str] = None

class TodoUpdate(BaseModel):
    text: Optional[str] = None
    completed: Optional[bool] = None
    priority: Optional[str] = None
    due_date: Optional[str] = None


class Note(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    text: str
    type: str = "quick"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class NoteCreate(BaseModel):
    text: str
    type: str = "quick"


class Habit(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    completed_dates: List[str] = []
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class HabitCreate(BaseModel):
    name: str

class HabitUpdate(BaseModel):
    completed_dates: List[str]


class Journal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    content: str
    mood: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JournalCreate(BaseModel):
    date: str
    content: str
    mood: Optional[str] = None


class Goal(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    description: str
    target_date: str
    progress: int = 0
    type: str = "weekly"
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class GoalCreate(BaseModel):
    title: str
    description: str
    target_date: str
    type: str = "weekly"

class GoalUpdate(BaseModel):
    progress: Optional[int] = None
    title: Optional[str] = None
    description: Optional[str] = None
    target_date: Optional[str] = None


class Mood(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    date: str
    mood: str
    note: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MoodCreate(BaseModel):
    date: str
    mood: str
    note: Optional[str] = None


class PomodoroSession(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    task_name: str
    duration: int
    completed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PomodoroCreate(BaseModel):
    task_name: str
    duration: int


@api_router.get("/")
async def root():
    return {"message": "Productivity Hub API"}


@api_router.post("/todos", response_model=Todo)
async def create_todo(todo: TodoCreate):
    todo_obj = Todo(**todo.model_dump())
    doc = todo_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.todos.insert_one(doc)
    return todo_obj

@api_router.get("/todos", response_model=List[Todo])
async def get_todos():
    todos = await db.todos.find({}, {"_id": 0}).to_list(1000)
    for todo in todos:
        if isinstance(todo['created_at'], str):
            todo['created_at'] = datetime.fromisoformat(todo['created_at'])
    return todos

@api_router.put("/todos/{todo_id}", response_model=Todo)
async def update_todo(todo_id: str, todo_update: TodoUpdate):
    update_data = {k: v for k, v in todo_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.todos.update_one({"id": todo_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    
    updated_todo = await db.todos.find_one({"id": todo_id}, {"_id": 0})
    if isinstance(updated_todo['created_at'], str):
        updated_todo['created_at'] = datetime.fromisoformat(updated_todo['created_at'])
    return Todo(**updated_todo)

@api_router.delete("/todos/{todo_id}")
async def delete_todo(todo_id: str):
    result = await db.todos.delete_one({"id": todo_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Todo not found")
    return {"message": "Todo deleted"}


@api_router.post("/notes", response_model=Note)
async def create_note(note: NoteCreate):
    note_obj = Note(**note.model_dump())
    doc = note_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.notes.insert_one(doc)
    return note_obj

@api_router.get("/notes", response_model=List[Note])
async def get_notes():
    notes = await db.notes.find({}, {"_id": 0}).to_list(1000)
    for note in notes:
        if isinstance(note['created_at'], str):
            note['created_at'] = datetime.fromisoformat(note['created_at'])
    return notes

@api_router.delete("/notes/{note_id}")
async def delete_note(note_id: str):
    result = await db.notes.delete_one({"id": note_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Note not found")
    return {"message": "Note deleted"}


@api_router.post("/habits", response_model=Habit)
async def create_habit(habit: HabitCreate):
    habit_obj = Habit(**habit.model_dump())
    doc = habit_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.habits.insert_one(doc)
    return habit_obj

@api_router.get("/habits", response_model=List[Habit])
async def get_habits():
    habits = await db.habits.find({}, {"_id": 0}).to_list(1000)
    for habit in habits:
        if isinstance(habit['created_at'], str):
            habit['created_at'] = datetime.fromisoformat(habit['created_at'])
    return habits

@api_router.put("/habits/{habit_id}", response_model=Habit)
async def update_habit(habit_id: str, habit_update: HabitUpdate):
    result = await db.habits.update_one(
        {"id": habit_id},
        {"$set": {"completed_dates": habit_update.completed_dates}}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Habit not found")
    
    updated_habit = await db.habits.find_one({"id": habit_id}, {"_id": 0})
    if isinstance(updated_habit['created_at'], str):
        updated_habit['created_at'] = datetime.fromisoformat(updated_habit['created_at'])
    return Habit(**updated_habit)

@api_router.delete("/habits/{habit_id}")
async def delete_habit(habit_id: str):
    result = await db.habits.delete_one({"id": habit_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Habit not found")
    return {"message": "Habit deleted"}


@api_router.post("/journal", response_model=Journal)
async def create_journal(journal: JournalCreate):
    existing = await db.journal.find_one({"date": journal.date}, {"_id": 0})
    if existing:
        result = await db.journal.update_one(
            {"date": journal.date},
            {"$set": {"content": journal.content, "mood": journal.mood}}
        )
        updated_journal = await db.journal.find_one({"date": journal.date}, {"_id": 0})
        if isinstance(updated_journal['created_at'], str):
            updated_journal['created_at'] = datetime.fromisoformat(updated_journal['created_at'])
        return Journal(**updated_journal)
    
    journal_obj = Journal(**journal.model_dump())
    doc = journal_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.journal.insert_one(doc)
    return journal_obj

@api_router.get("/journal", response_model=List[Journal])
async def get_journal():
    journals = await db.journal.find({}, {"_id": 0}).to_list(1000)
    for journal in journals:
        if isinstance(journal['created_at'], str):
            journal['created_at'] = datetime.fromisoformat(journal['created_at'])
    return journals

@api_router.get("/journal/{date}", response_model=Journal)
async def get_journal_by_date(date: str):
    journal = await db.journal.find_one({"date": date}, {"_id": 0})
    if not journal:
        raise HTTPException(status_code=404, detail="Journal not found")
    if isinstance(journal['created_at'], str):
        journal['created_at'] = datetime.fromisoformat(journal['created_at'])
    return Journal(**journal)


@api_router.post("/goals", response_model=Goal)
async def create_goal(goal: GoalCreate):
    goal_obj = Goal(**goal.model_dump())
    doc = goal_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.goals.insert_one(doc)
    return goal_obj

@api_router.get("/goals", response_model=List[Goal])
async def get_goals():
    goals = await db.goals.find({}, {"_id": 0}).to_list(1000)
    for goal in goals:
        if isinstance(goal['created_at'], str):
            goal['created_at'] = datetime.fromisoformat(goal['created_at'])
    return goals

@api_router.put("/goals/{goal_id}", response_model=Goal)
async def update_goal(goal_id: str, goal_update: GoalUpdate):
    update_data = {k: v for k, v in goal_update.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No fields to update")
    
    result = await db.goals.update_one({"id": goal_id}, {"$set": update_data})
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    
    updated_goal = await db.goals.find_one({"id": goal_id}, {"_id": 0})
    if isinstance(updated_goal['created_at'], str):
        updated_goal['created_at'] = datetime.fromisoformat(updated_goal['created_at'])
    return Goal(**updated_goal)

@api_router.delete("/goals/{goal_id}")
async def delete_goal(goal_id: str):
    result = await db.goals.delete_one({"id": goal_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Goal not found")
    return {"message": "Goal deleted"}


@api_router.post("/moods", response_model=Mood)
async def create_mood(mood: MoodCreate):
    existing = await db.moods.find_one({"date": mood.date}, {"_id": 0})
    if existing:
        result = await db.moods.update_one(
            {"date": mood.date},
            {"$set": {"mood": mood.mood, "note": mood.note}}
        )
        updated_mood = await db.moods.find_one({"date": mood.date}, {"_id": 0})
        if isinstance(updated_mood['created_at'], str):
            updated_mood['created_at'] = datetime.fromisoformat(updated_mood['created_at'])
        return Mood(**updated_mood)
    
    mood_obj = Mood(**mood.model_dump())
    doc = mood_obj.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.moods.insert_one(doc)
    return mood_obj

@api_router.get("/moods", response_model=List[Mood])
async def get_moods():
    moods = await db.moods.find({}, {"_id": 0}).to_list(1000)
    for mood in moods:
        if isinstance(mood['created_at'], str):
            mood['created_at'] = datetime.fromisoformat(mood['created_at'])
    return moods


@api_router.post("/pomodoro", response_model=PomodoroSession)
async def create_pomodoro(pomodoro: PomodoroCreate):
    pomodoro_obj = PomodoroSession(**pomodoro.model_dump())
    doc = pomodoro_obj.model_dump()
    doc['completed_at'] = doc['completed_at'].isoformat()
    await db.pomodoro.insert_one(doc)
    return pomodoro_obj

@api_router.get("/pomodoro", response_model=List[PomodoroSession])
async def get_pomodoro():
    sessions = await db.pomodoro.find({}, {"_id": 0}).to_list(1000)
    for session in sessions:
        if isinstance(session['completed_at'], str):
            session['completed_at'] = datetime.fromisoformat(session['completed_at'])
    return sessions


app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()