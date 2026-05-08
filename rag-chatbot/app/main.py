from contextlib import asynccontextmanager
from pathlib import Path
from typing import AsyncGenerator

from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.responses import StreamingResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from app.rag_engine import build_index, load_index
from app.chat import create_chat_engine, stream_response
from app.config import settings

# Shared state
_index = None
_chat_engines: dict[str, object] = {}  # session_id -> chat engine


@asynccontextmanager
async def lifespan(app: FastAPI):
    global _index
    try:
        _index = load_index()
    except Exception:
        # No persisted index yet — will be built on first /ingest call
        pass
    yield


app = FastAPI(title="RAG Chatbot", lifespan=lifespan)
app.mount("/static", StaticFiles(directory="static"), name="static")


# ── Models ────────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    session_id: str
    message: str


# ── Routes ────────────────────────────────────────────────────────────────────

@app.get("/", response_class=HTMLResponse)
async def root():
    html = Path("static/index.html").read_text()
    return HTMLResponse(content=html)


@app.post("/ingest")
async def ingest_documents(files: list[UploadFile] = File(...)):
    """Upload documents and rebuild the vector index."""
    docs_dir = Path(settings.documents_dir)
    docs_dir.mkdir(exist_ok=True)

    saved = []
    for file in files:
        dest = docs_dir / file.filename
        dest.write_bytes(await file.read())
        saved.append(file.filename)

    global _index, _chat_engines
    _index = build_index()
    _chat_engines.clear()  # invalidate existing sessions after re-index

    return {"ingested": saved, "status": "index rebuilt"}


@app.post("/chat")
async def chat(req: ChatRequest):
    """Stream a chat response for the given session."""
    if _index is None:
        raise HTTPException(status_code=400, detail="No documents indexed yet. POST to /ingest first.")

    if req.session_id not in _chat_engines:
        _chat_engines[req.session_id] = create_chat_engine(_index)

    engine = _chat_engines[req.session_id]

    def token_stream():
        for token in stream_response(engine, req.message):
            yield token

    return StreamingResponse(token_stream(), media_type="text/plain")


@app.delete("/session/{session_id}")
async def clear_session(session_id: str):
    """Reset chat history for a session."""
    _chat_engines.pop(session_id, None)
    return {"cleared": session_id}


@app.get("/health")
async def health():
    return {"status": "ok", "index_loaded": _index is not None}
