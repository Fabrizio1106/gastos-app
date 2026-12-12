from fastapi import FastAPI
from fastapi.responses import JSONResponse

from app.db import check_db

app = FastAPI(
    title="Gastos API",
    description="API de gestión de gastos",
    version="0.1.0",
)


@app.get("/health")
def health():
    """
    Comprueba el estado de la API y de PostgreSQL.
    """
    if check_db():
        return JSONResponse(
            status_code=200,
            content={
                "api": "ok",
                "db": "ok",
            },
        )

    return JSONResponse(
        status_code=503,
        content={
            "api": "ok",
            "db": "error",
        },
    )
