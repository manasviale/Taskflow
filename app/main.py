
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates

from app.database import engine, Base
from app.routes import tasks, users
import app.models


# Create database tables
Base.metadata.create_all(bind=engine)

# Project directories
BASE_DIR = Path(__file__).resolve().parent

app = FastAPI(
    title="TaskFlow API",
    description="A Task Management API with JWT Authentication",
    version="1.0.0"
)

# Serve CSS and JavaScript
app.mount(
    "/static",
    StaticFiles(directory=BASE_DIR / "static"),
    name="static"
)

# Configure HTML templates
templates = Jinja2Templates(
    directory=BASE_DIR / "templates"
)

# API routers
app.include_router(users.router)
app.include_router(tasks.router)


# Frontend routes
@app.get("/login")
def login_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="login.html",
        context={}
    )


@app.get("/register")
def register_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="register.html",
        context={}
    )


@app.get("/dashboard")
def dashboard_page(request: Request):
    return templates.TemplateResponse(
        request=request,
        name="dashboard.html",
        context={}
    )


# API home
@app.get("/")
def home():
    return {"message": "Welcome to TaskFlow API"}
