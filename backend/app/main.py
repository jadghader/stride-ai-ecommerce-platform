# pylint: disable=E0401 W0612 W0718 W0613
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from api.router import api_router
from config.database import engine, Base
from config.settings import API_V1_PREFIX, FRONTEND_HOST
from shared.constants.version import version
import traceback
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

Base.metadata.create_all(bind=engine)
limiter = Limiter(key_func=get_remote_address)
app = FastAPI(
    title="Ecommerce API", description="API for ecommerce platform", version="1.0.0"
)

allowed_origins = [
    FRONTEND_HOST,
    "http://localhost",
    "http://localhost:3000",
]

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(HTTPException)
async def http_exception_handler(request: Request, exc: HTTPException):
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "message": (
                exc.detail if isinstance(exc.detail, str) else "An error occurred"
            ),
            "version": version,
        },
    )


# Global fallback error handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    error_trace = traceback.format_exc()
    print(f"Unexpected error: {exc}\n{error_trace}")

    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "cause": str(exc),
            "version": version,
        },
    )


app.state.limiter = limiter

app.add_exception_handler(RateLimitExceeded, _rate_limit_exceeded_handler)

app.include_router(api_router, prefix=API_V1_PREFIX)


@app.get("/")
def root():
    return {"message": "Welcome to Ecommerce API. Visit /docs for documentation."}


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("main:app", host="0.0.0.0", port=5000, reload=True)
