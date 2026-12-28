import uvicorn
from fastapi import FastAPI
from .users.users import router as users_router
from .apps.apps import router as apps_router
from .posts.posts import router as posts_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# cors 설정 (allow_credentials=True인 경우 와일드카드 '*'는 W3C CORS 스펙상 불허되므로 허용 도메인 명시)
origins = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
    "http://localhost:8080",
    "http://127.0.0.1:8080",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],  # 모든 HTTP 메서드 허용
    allow_headers=["*"],  # 모든 헤더 허용
)

@app.get("/")
def read_root():
    return {"message": "Welcome to the API"}

# Include the routers
app.include_router(users_router, prefix="/users", tags=["users"])
app.include_router(apps_router, prefix="/apps", tags=["apps"])
app.include_router(posts_router, prefix="/posts", tags=["posts"])

# main.py
def main() -> None:
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

if __name__ == "__main__":
    main()
