from fastapi import FastAPI, HTTPException
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from pathlib import Path

from database import get_connection, create_table

app = FastAPI()

create_table()


class Expense(BaseModel):
    name: str = Field(min_length=1)
    amount: float = Field(gt=0)
    category: str


# GET: Retrieve all expenses

@app.get("/api/expenses")
def get_expenses():

    conn = get_connection()

    rows = conn.execute(
        "SELECT * FROM expenses ORDER BY id DESC"
    ).fetchall()

    conn.close()

    return [dict(row) for row in rows]


# POST: Add a new expense

@app.post("/api/expenses", status_code=201)
def add_expense(expense: Expense):

    conn = get_connection()

    cursor = conn.execute(
        """
        INSERT INTO expenses (name, amount, category)
        VALUES (?, ?, ?)
        """,
        (expense.name, expense.amount, expense.category)
    )

    expense_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return {
        "message": "Expense added successfully",
        "id": expense_id
    }


# DELETE: Delete an expense

@app.delete("/api/expenses/{expense_id}")
def delete_expense(expense_id: int):

    conn = get_connection()

    cursor = conn.execute(
        "DELETE FROM expenses WHERE id = ?",
        (expense_id,)
    )

    deleted = cursor.rowcount

    conn.commit()
    conn.close()

    if deleted == 0:
        raise HTTPException(
            status_code=404,
            detail="Expense not found"
        )

    return {"message": "Expense deleted"}


# Serve the frontend files

FRONTEND = Path(__file__).resolve().parent.parent / "frontend"

app.mount(
    "/",
    StaticFiles(directory=FRONTEND, html=True),
    name="frontend"
)