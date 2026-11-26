# TaskFlow API

A Task Management REST API built using Python and FastAPI, featuring JWT authentication and user-specific task management.

## Features

- User registration and login
- Secure password hashing
- JWT-based authentication
- Create, read, update and delete tasks
- User-specific task access
- Task filtering by status and priority
- Case-insensitive task search
- Input validation using Pydantic
- Automated testing using Pytest

## Tech Stack

- Python
- FastAPI
- SQLAlchemy
- SQLite
- Pydantic
- JWT
- Pytest

## Installation

1. Clone the repository.
2. Create a virtual environment:

   `python -m venv .venv`

3. Activate it:

   `.\.venv\Scripts\Activate.ps1`

4. Install dependencies:

   `pip install -r requirements.txt`

5. Start the application:

   `python run.py`

6. Open Swagger documentation:

   `http://127.0.0.1:8000/docs`

## Run Tests

`python -m pytest tests/ -v`

## API Documentation

Swagger UI provides interactive API documentation at `/docs`.