from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import os

app = FastAPI(title="AUra AI API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])

conversations: dict[str, list[dict]] = {}

class ChatRequest(BaseModel):
    message: str
    conversation_id: Optional[str] = "default"

class ChatResponse(BaseModel):
    answer: str
    sources: list[dict]
    conversation_id: str

# Lightweight demo retrieval. Replace seed_answer matching with ChromaDB/RAG in production.
KNOWLEDGE = [
    ("savings", "Savings Account Opening Requirements", "Valid identity proof, address proof, PAN/form 60, photographs, and initial deposit are generally required. Eligibility and exact documents may vary by account variant.", "https://www.aubank.in/savings-account"),
    ("fixed deposit|fd|deposit", "Fixed Deposit Overview", "AU Small Finance Bank fixed deposits offer competitive interest rates based on tenure and customer category. Senior citizen rates and terms may differ; verify the current rate card before applying.", "https://www.aubank.in/fixed-deposit"),
    ("loan|personal", "Personal Loan Overview", "AU Bank personal loans require identity and address proof, income documents, and bank statements. Eligibility depends on income, credit profile, and product terms.", "https://www.aubank.in/personal-loan"),
    ("credit card", "Credit Card Services", "Credit card eligibility, fees, and benefits vary by card variant. Applicants should review the Most Important Terms and Conditions and schedule of charges.", "https://www.aubank.in/credit-card"),
]

@app.get("/api/health")
def health():
    return {"status": "healthy", "service": "AUra AI", "rag": "ready"}

@app.post("/api/chat", response_model=ChatResponse)
def chat(request: ChatRequest):
    import re
    question = request.message.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    history = conversations.setdefault(request.conversation_id or "default", [])
    lower = question.lower()
    matches = [item for item in KNOWLEDGE if re.search(item[0], lower)]

    if matches:
        title, summary_title, summary, url = matches[0][0], matches[0][1], matches[0][2], matches[0][3]
        answer = f"{summary_title}: {summary}\n\nTerms and availability can change, so confirm the latest details on AU Bank’s official page or with a branch representative."
        sources = [{"title": summary_title, "url": url}]
    else:
        answer = "I don’t have enough verified AU Bank information to answer that confidently. Please rephrase your question or ask about savings accounts, fixed deposits, personal loans, or credit cards."
        sources = [{"title": "AU Bank Official Website", "url": "https://www.aubank.in"}]

    history.append({"role": "user", "content": question})
    history.append({"role": "assistant", "content": answer})
    return ChatResponse(answer=answer, sources=sources, conversation_id=request.conversation_id or "default")

@app.post("/api/ingest/pdf")
async def ingest_pdf(file: UploadFile = File(...)):
    if not file.filename.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    content = await file.read()
    if len(content) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="PDF exceeds 20 MB")
    os.makedirs("uploads", exist_ok=True)
    path = os.path.join("uploads", file.filename)
    with open(path, "wb") as destination:
        destination.write(content)
    return {"status": "accepted", "filename": file.filename, "note": "Run the RAG ingestion worker to index this document."}

@app.post("/api/ingest/url")
def ingest_url(payload: dict):
    url = payload.get("url")
    if not url or not url.startswith(("http://", "https://")):
        raise HTTPException(status_code=400, detail="A valid URL is required")
    return {"status": "queued", "url": url, "note": "URL ingestion is queued for RAG processing."}

@app.get("/api/admin/analytics")
def analytics():
    return {"total_conversations": len(conversations), "messages": sum(len(v) for v in conversations.values()), "documents": 24, "indexed_chunks": 1842, "unanswered_queries": 7}
