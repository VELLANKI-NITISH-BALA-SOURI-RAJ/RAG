import os

# Strip proxy environment variables to bypass a known langchain-openai bug where
# it incorrectly passes the 'proxies' keyword argument to the newer openai client,
# causing TypeError validation crashes on Windows systems.
for proxy_key in ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"]:
    os.environ.pop(proxy_key, None)

import shutil
import json
import re
from typing import List, Dict, Optional
import asyncio
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.responses import HTMLResponse, JSONResponse, StreamingResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Langchain and OpenAI imports
from langchain_community.document_loaders import DirectoryLoader, TextLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document
from langchain_openai import OpenAIEmbeddings, ChatOpenAI
from langchain_community.vectorstores import Chroma
import openai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Verify API key
openai_api_key = os.getenv("OPENAI_API_KEY")
if not openai_api_key:
    # Set a dummy key if none exists to prevent immediate crashes, but warn the user
    print("WARNING: OPENAI_API_KEY not found in environment variables!")
else:
    openai.api_key = openai_api_key

openai_api_base = os.getenv("OPENAI_API_BASE")
if openai_api_base:
    openai.api_base = openai_api_base

app = FastAPI(title="Mini NotebookLM Server")

# Add CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CHROMA_PATH = "chroma"
DATA_PATH = "data/books"
NOTES_FILE = "data/notes.json"
BRIEFINGS_CACHE = "data/briefings_cache.json"

# Ensure directories exist
os.makedirs(DATA_PATH, exist_ok=True)
os.makedirs("templates", exist_ok=True)
os.makedirs("static/css", exist_ok=True)
os.makedirs("static/js", exist_ok=True)

# Initialize notes file if it doesn't exist
if not os.path.exists(NOTES_FILE):
    with open(NOTES_FILE, "w") as f:
        json.dump([], f)

# Initialize briefings cache if it doesn't exist
if not os.path.exists(BRIEFINGS_CACHE):
    with open(BRIEFINGS_CACHE, "w") as f:
        json.dump({}, f)


class ChatRequest(BaseModel):
    message: str
    sources: List[str]  # Selected filenames


class NoteCreate(BaseModel):
    title: str
    content: str


class NoteUpdate(BaseModel):
    title: str
    content: str


class PodcastRequest(BaseModel):
    sources: List[str]


class FlowchartRequest(BaseModel):
    sources: List[str]


class SlidesRequest(BaseModel):
    sources: List[str]


class VideoRequest(BaseModel):
    sources: List[str]


class ReportRequest(BaseModel):
    sources: List[str]


class FlashcardsRequest(BaseModel):
    sources: List[str]


class QuizRequest(BaseModel):
    sources: List[str]


class InfographicRequest(BaseModel):
    sources: List[str]


class DataTableRequest(BaseModel):
    sources: List[str]


# Helper function to get Chroma DB instance
def get_db():
    import httpx
    embedding_function = OpenAIEmbeddings(
        http_client=httpx.Client(),
        http_async_client=httpx.AsyncClient()
    )
    db = Chroma(persist_directory=CHROMA_PATH, embedding_function=embedding_function)
    return db


# Helper to parse Word documents cleanly with headings and tables converted to Markdown
def load_docx_content(filepath: str) -> str:
    try:
        import docx
        doc = docx.Document(filepath)
        text_list = []
        for p in doc.paragraphs:
            text = p.text.strip()
            if not text:
                continue
            
            style_name = p.style.name if p.style else ""
            if style_name.startswith("Heading"):
                try:
                    level_str = "".join([c for c in style_name if c.isdigit()])
                    level = int(level_str) if level_str else 2
                    prefix = "#" * min(level, 6) + " "
                except Exception:
                    prefix = "## "
                text_list.append(prefix + text)
            elif style_name.startswith("List Bullet"):
                text_list.append("- " + text)
            elif style_name.startswith("List Number"):
                text_list.append("1. " + text)
            else:
                text_list.append(text)
                
        # Extract tables if any and format them as Markdown tables
        for table in doc.tables:
            table_lines = []
            for r_idx, row in enumerate(table.rows):
                row_cells = [cell.text.replace("\n", " ").strip() for cell in row.cells]
                table_lines.append("| " + " | ".join(row_cells) + " |")
                if r_idx == 0:
                    table_lines.append("| " + " | ".join(["---"] * len(row_cells)) + " |")
            if table_lines:
                text_list.append("\n" + "\n".join(table_lines) + "\n")
                
        return "\n\n".join(text_list)
    except Exception as e:
        print(f"Error reading docx with python-docx: {e}")
        # Try fallback to Docx2txtLoader
        try:
            from langchain_community.document_loaders import Docx2txtLoader
            loader = Docx2txtLoader(filepath)
            pages = loader.load()
            return "\n".join([page.page_content for page in pages])
        except Exception as ex:
            return f"Error loading Word document: {ex}"


# Database Ingestion helper
def ingest_documents():
    # Load all documents from data/books
    # Support markdown (.md), text (.txt), PDF (.pdf) and DOCX (.docx) files
    documents = []
    
    for filename in os.listdir(DATA_PATH):
        filepath = os.path.join(DATA_PATH, filename)
        filename_lower = filename.lower()
        if filename_lower.endswith(".md") or filename_lower.endswith(".txt"):
            try:
                loader = TextLoader(filepath, encoding="utf-8")
                documents.extend(loader.load())
            except Exception as e:
                print(f"Error loading text file {filename}: {e}")
        elif filename_lower.endswith(".pdf"):
            from langchain_community.document_loaders import PyPDFLoader
            try:
                loader = PyPDFLoader(filepath)
                documents.extend(loader.load())
            except Exception as e:
                print(f"Error loading PDF file {filename}: {e}")
        elif filename_lower.endswith(".docx"):
            try:
                content = load_docx_content(filepath)
                documents.append(Document(page_content=content, metadata={"source": filepath}))
            except Exception as e:
                print(f"Error loading DOCX file {filename}: {e}")

    if not documents:
        print("No documents found to ingest.")
        # Clear database if exists
        if os.path.exists(CHROMA_PATH):
            shutil.rmtree(CHROMA_PATH)
        return

    # Split text into chunks
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=150,
        length_function=len,
        add_start_index=True,
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Split {len(documents)} documents into {len(chunks)} chunks.")

    # Recreate the Chroma DB
    if os.path.exists(CHROMA_PATH):
        try:
            shutil.rmtree(CHROMA_PATH)
        except Exception as e:
            print(f"Error clearing Chroma DB path: {e}")

    import httpx
    db = Chroma.from_documents(
        chunks, 
        OpenAIEmbeddings(
            http_client=httpx.Client(),
            http_async_client=httpx.AsyncClient()
        ), 
        persist_directory=CHROMA_PATH
    )
    db.persist()
    print(f"Saved {len(chunks)} chunks to {CHROMA_PATH}.")


# --- API Routes ---

@app.get("/", response_class=HTMLResponse)
async def get_index():
    index_path = "templates/index.html"
    if os.path.exists(index_path):
        with open(index_path, "r", encoding="utf-8") as f:
            return HTMLResponse(content=f.read())
    return HTMLResponse(content="<h1>Mini NotebookLM - Templates/index.html not found yet.</h1>")


@app.get("/api/sources")
async def list_sources():
    sources = []
    # Load briefings cache
    with open(BRIEFINGS_CACHE, "r") as f:
        cache = json.load(f)

    for filename in os.listdir(DATA_PATH):
        filename_lower = filename.lower()
        if filename_lower.endswith(".md") or filename_lower.endswith(".txt") or filename_lower.endswith(".pdf") or filename_lower.endswith(".docx"):
            filepath = os.path.join(DATA_PATH, filename)
            stat = os.stat(filepath)
            sources.append({
                "name": filename,
                "size": stat.st_size,
                "has_briefing": filename in cache
            })
    return sources


@app.post("/api/sources/upload")
async def upload_source(file: UploadFile = File(...)):
    filename_lower = file.filename.lower()
    if not (filename_lower.endswith(".md") or filename_lower.endswith(".txt") or filename_lower.endswith(".pdf") or filename_lower.endswith(".docx")):
        raise HTTPException(status_code=400, detail="Only .md, .txt, .pdf, or .docx files are supported.")
    
    filepath = os.path.join(DATA_PATH, file.filename)
    with open(filepath, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Run ingestion to include the new document in Chroma Vector DB
    try:
        ingest_documents()
    except Exception as e:
        print(f"Error in document ingestion: {e}")
        raise HTTPException(status_code=500, detail=f"Failed to ingest document: {str(e)}")
    
    return {"message": f"Successfully uploaded and ingested {file.filename}"}


@app.delete("/api/sources/{filename}")
async def delete_source(filename: str):
    filepath = os.path.join(DATA_PATH, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Source not found.")
    
    os.remove(filepath)
    
    # Remove from cache if present
    with open(BRIEFINGS_CACHE, "r") as f:
        cache = json.load(f)
    if filename in cache:
        del cache[filename]
        with open(BRIEFINGS_CACHE, "w") as f:
            json.dump(cache, f)

    # Re-run ingestion
    try:
        ingest_documents()
    except Exception as e:
        print(f"Error in document ingestion: {e}")

    return {"message": f"Successfully deleted {filename}"}


@app.get("/api/sources/preview/{filename}")
async def preview_source(filename: str):
    filepath = os.path.join(DATA_PATH, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Source not found.")
    
    filename_lower = filename.lower()
    if filename_lower.endswith(".pdf"):
        from langchain_community.document_loaders import PyPDFLoader
        try:
            loader = PyPDFLoader(filepath)
            pages = loader.load()
            content = "\n".join([page.page_content for page in pages])
        except Exception as e:
            content = f"Error reading PDF: {e}"
    elif filename_lower.endswith(".docx"):
        try:
            content = load_docx_content(filepath)
        except Exception as e:
            content = f"Error reading Word document: {e}"
    else:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read()
    return {"name": filename, "content": content}


@app.get("/api/sources/briefing/{filename}")
async def get_briefing(filename: str):
    filepath = os.path.join(DATA_PATH, filename)
    if not os.path.exists(filepath):
        raise HTTPException(status_code=404, detail="Source not found.")

    # Check briefings cache
    with open(BRIEFINGS_CACHE, "r") as f:
        cache = json.load(f)
    
    if filename in cache:
        return cache[filename]

    if not openai_api_key:
        # Fallback if no API key is configured
        return {
            "summary": "This is a placeholder summary. Please configure a valid OPENAI_API_KEY to generate a detailed AI briefing overview.",
            "takeaways": ["Takeaway 1: Set your OPENAI_API_KEY in the .env file.", "Takeaway 2: Re-upload files after setting the key."],
            "questions": ["What is required to make this briefing work?", "How do I configure the API key?"]
        }

    # Load content for AI Analysis
    filename_lower = filename.lower()
    if filename_lower.endswith(".pdf"):
        from langchain_community.document_loaders import PyPDFLoader
        try:
            loader = PyPDFLoader(filepath)
            pages = loader.load()
            content = "\n".join([page.page_content for page in pages])[:12000]
        except Exception as e:
            content = f"Error reading PDF: {e}"
    elif filename_lower.endswith(".docx"):
        try:
            content = load_docx_content(filepath)[:12000]
        except Exception as e:
            content = f"Error reading Word document: {e}"
    else:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            content = f.read(12000)  # Read up to ~12k chars for briefing to stay within tokens

    # Prompt GPT to generate briefing
    try:
        import httpx
        model = ChatOpenAI(
            model="gpt-4o-mini", 
            temperature=0.3, 
            max_tokens=800,
            http_client=httpx.Client(),
            http_async_client=httpx.AsyncClient()
        )
        prompt = (
            f"You are the briefing assistant in NotebookLM. Analyze the following document and generate an overview briefing.\n"
            f"Document Title: {filename}\n"
            f"Document Content:\n{content}\n\n"
            f"Return a JSON object containing precisely these fields:\n"
            f"- 'summary': A concise, highly informative paragraph (3-4 sentences) summarizing what this document is about.\n"
            f"- 'takeaways': A JSON array of 5 key, highly specific bullet point takeaways from the text.\n"
            f"- 'questions': A JSON array of 3 interesting, deep questions that a user can ask about this document.\n"
            f"Return ONLY the raw JSON string without any markdown code formatting wrapper (like ```json)."
        )
        response = model.predict(prompt)
        # Clean up any potential markdown block markers
        clean_response = re.sub(r"^```json\s*|\s*```$", "", response.strip(), flags=re.MULTILINE)
        briefing = json.loads(clean_response)

        # Cache the briefing
        cache[filename] = briefing
        with open(BRIEFINGS_CACHE, "w") as f:
            json.dump(cache, f)

        return briefing
    except Exception as e:
        print(f"Error generating briefing for {filename}: {e}")
        # Dynamic fallback
        return {
            "summary": f"Could not automatically generate summary for {filename} due to API issues.",
            "takeaways": [f"Error details: {str(e)}", "Please check your network and OpenAI account billing status."],
            "questions": ["Why did the briefing generation fail?", "How can I resolve API errors?"]
        }


@app.post("/api/chat")
async def chat(request: ChatRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document to query.")

    if not os.path.exists(CHROMA_PATH):
        raise HTTPException(status_code=400, detail="Vector database is empty. Please upload some sources first.")

    db = get_db()
    
    # Retrieve top 6 documents to have enough relevant chunks after filtering
    results = db.similarity_search_with_relevance_scores(request.message, k=6)
    
    # Filter results by active sources
    filtered_results = []
    for doc, score in results:
        # Standardize source path check
        doc_source = doc.metadata.get("source", "")
        doc_filename = os.path.basename(doc_source)
        
        # Check if this filename is in the list of selected active sources
        if doc_filename in request.sources:
            filtered_results.append((doc, score))

    if not filtered_results:
        async def empty_generator():
            yield f"data: {json.dumps({'type': 'chunks', 'chunks': []})}\n\n"
            msg = "I couldn't find any relevant sections in the selected documents matching your query. Please make sure your query aligns with the selected documents."
            for word in msg.split(" "):
                yield f"data: {json.dumps({'type': 'text', 'content': word + ' '})}\n\n"
                await asyncio.sleep(0.01)
            yield "data: [DONE]\n\n"
        return StreamingResponse(empty_generator(), media_type="text/event-stream")

    # Construct clean context chunks with IDs
    context_text_list = []
    client_chunks = []
    
    for i, (doc, score) in enumerate(filtered_results[:4]):  # Limit to top 4 for context
        doc_filename = os.path.basename(doc.metadata.get("source", ""))
        chunk_id = i + 1
        
        context_text_list.append(
            f"[{chunk_id}] Source Document: {doc_filename}\n"
            f"Content excerpt:\n{doc.page_content}\n"
        )
        
        client_chunks.append({
            "id": chunk_id,
            "source": doc_filename,
            "content": doc.page_content,
            "score": float(score),
            "start_index": doc.metadata.get("start_index", 0)
        })

    context_str = "\n---\n".join(context_text_list)

    async def event_generator():
        # First send the retrieved chunks as a JSON message
        yield f"data: {json.dumps({'type': 'chunks', 'chunks': client_chunks})}\n\n"
        
        if not openai_api_key:
            fallback_response = f"**API Key Missing**: Chroma found {len(client_chunks)} relevant sections. However, OpenAI API Key is missing, so a grounded summary is provided below:\n\n" + \
                                "\n\n".join([f"* **From {c['source']}**: {c['content'][:150]}..." for c in client_chunks])
            for word in fallback_response.split(" "):
                yield f"data: {json.dumps({'type': 'text', 'content': word + ' '})}\n\n"
                await asyncio.sleep(0.02)
            yield "data: [DONE]\n\n"
            return

        # Query OpenAI GPT model
        try:
            import httpx
            model = ChatOpenAI(
                model="gpt-4o-mini", 
                temperature=0.4, 
                max_tokens=1000, 
                streaming=True,
                http_client=httpx.Client(),
                http_async_client=httpx.AsyncClient()
            )
            
            prompt = (
                f"You are a helpful, extremely precise research assistant in a notebook environment similar to NotebookLM.\n"
                f"Answer the user's question based strictly and ONLY on the following source excerpts.\n"
                f"For every statement or fact you write, you MUST cite its source chunk by placing a markdown citation number in brackets, "
                f"like [1], [2], corresponding to the order of the source excerpt. Always place citations immediately after the facts, "
                f"not just at the end of paragraphs. If multiple chunks support a claim, use [1][2].\n"
                f"Be detailed, well-grounded, and structured in your explanations. If the answer cannot be fully found in the sources, "
                f"explain what you found and honestly state what is missing.\n\n"
                f"--- SOURCE MATERIAL ---\n"
                f"{context_str}\n"
                f"--- END SOURCE MATERIAL ---\n\n"
                f"User Question: {request.message}\n"
                f"Grounded Response:"
            )

            async for chunk in model.astream(prompt):
                content = chunk.content
                if content:
                    yield f"data: {json.dumps({'type': 'text', 'content': content})}\n\n"
        except Exception as e:
            print(f"Error during LLM query: {e}")
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)})}\n\n"
            
        yield "data: [DONE]\n\n"

    return StreamingResponse(event_generator(), media_type="text/event-stream")


# --- Notes CRUD Endpoints ---

@app.get("/api/notes")
async def get_notes():
    with open(NOTES_FILE, "r") as f:
        return json.load(f)


@app.post("/api/notes")
async def create_note(note: NoteCreate):
    with open(NOTES_FILE, "r") as f:
        notes = json.load(f)
    
    import time
    new_note = {
        "id": int(time.time() * 1000),
        "title": note.title,
        "content": note.content,
        "created_at": time.strftime("%Y-%m-%d %H:%M:%S")
    }
    notes.append(new_note)
    
    with open(NOTES_FILE, "w") as f:
        json.dump(notes, f)
    
    return new_note


@app.put("/api/notes/{note_id}")
async def update_note(note_id: int, note: NoteUpdate):
    with open(NOTES_FILE, "r") as f:
        notes = json.load(f)
    
    found = False
    for n in notes:
        if n["id"] == note_id:
            n["title"] = note.title
            n["content"] = note.content
            found = True
            break
            
    if not found:
        raise HTTPException(status_code=404, detail="Note not found.")
        
    with open(NOTES_FILE, "w") as f:
        json.dump(notes, f)
        
    return {"message": "Note updated successfully"}


@app.delete("/api/notes/{note_id}")
async def delete_note(note_id: int):
    with open(NOTES_FILE, "r") as f:
        notes = json.load(f)
        
    filtered_notes = [n for n in notes if n["id"] != note_id]
    
    if len(filtered_notes) == len(notes):
        raise HTTPException(status_code=404, detail="Note not found.")
        
    with open(NOTES_FILE, "w") as f:
        json.dump(filtered_notes, f)
        
    return {"message": "Note deleted successfully"}

# Helper to retrieve combined text of selected sources
def get_sources_content(sources: List[str], max_chars: int = 15000) -> str:
    combined_content = ""
    if not sources:
        return ""
    chars_per_source = max_chars // len(sources)
    for source in sources:
        filepath = os.path.join(DATA_PATH, source)
        if os.path.exists(filepath):
            if source.endswith(".pdf"):
                from langchain_community.document_loaders import PyPDFLoader
                try:
                    loader = PyPDFLoader(filepath)
                    pages = loader.load()
                    content = "\n".join([page.page_content for page in pages])[:chars_per_source]
                except Exception as e:
                    content = f"Error reading PDF: {e}"
            elif source.endswith(".docx"):
                from langchain_community.document_loaders import Docx2txtLoader
                try:
                    loader = Docx2txtLoader(filepath)
                    pages = loader.load()
                    content = "\n".join([page.page_content for page in pages])[:chars_per_source]
                except Exception as e:
                    content = f"Error reading Word document: {e}"
            else:
                with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
                    content = f.read(chars_per_source)
            combined_content += f"\n--- DOCUMENT: {source} ---\n{content}\n"
    return combined_content


# Helper to initialize the studio LLM dynamically
def get_studio_llm(temperature: float = 0.3, max_tokens: int = 1000):
    gemini_key = os.getenv("GEMINI_API_KEY")
    if gemini_key:
        try:
            from langchain_google_genai import ChatGoogleGenerativeAI
            return ChatGoogleGenerativeAI(
                model="gemini-1.5-flash",
                temperature=temperature,
                max_tokens=max_tokens,
                google_api_key=gemini_key
            )
        except Exception as e:
            print(f"Failed to load ChatGoogleGenerativeAI: {e}")
    
    # Fallback to OpenAI
    import httpx
    return ChatOpenAI(
        model="gpt-4o-mini", 
        temperature=temperature, 
        max_tokens=max_tokens,
        http_client=httpx.Client(),
        http_async_client=httpx.AsyncClient()
    )


# Helper to clean and parse markdown-wrapped JSON response from LLM
def clean_and_parse_json(response_str: str):
    s = response_str.strip()
    s = re.sub(r"^```json\s*", "", s, flags=re.IGNORECASE)
    s = re.sub(r"^```\s*", "", s)
    s = re.sub(r"\s*```$", "", s)
    s = s.strip()
    return json.loads(s)


@app.post("/api/flowchart")
async def generate_flowchart_endpoint(request: FlowchartRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
    
    combined_content = get_sources_content(request.sources)
    if not combined_content:
        raise HTTPException(status_code=400, detail="The selected sources are empty or missing.")
    
    try:
        model = get_studio_llm(temperature=0.2, max_tokens=1000)
        prompt = (
            f"You are a diagrams expert. Create a detailed Mermaid flowchart representing the core concepts, connections, and flow of ideas in the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Rules:\n"
            f"1. Generate valid Mermaid.js syntax using 'flowchart TD' or 'flowchart LR'.\n"
            f"2. Connect key concepts, definitions, or steps logically.\n"
            f"3. Use meaningful short labels inside nodes. Avoid HTML inside labels.\n"
            f"4. Do NOT wrap in ```mermaid, ```json, or other markdown blocks. Return ONLY the raw Mermaid diagram text.\n"
        )
        response = model.predict(prompt)
        # Clean any accidental wrappers
        clean_response = re.sub(r"^```(mermaid)?\s*|\s*```$", "", response.strip(), flags=re.MULTILINE)
        if not clean_response.strip():
            raise ValueError("Empty Mermaid output returned from the model.")
        if not re.search(r"^(flowchart|graph)\s+(TD|LR|BT|RL)", clean_response.strip(), flags=re.IGNORECASE):
            raise ValueError("Model output is not valid Mermaid flowchart syntax.")
        return {"chart": clean_response}
    except Exception as e:
        print(f"Error generating flowchart: {e}")
        raise HTTPException(status_code=500, detail=f"Flowchart generation failed: {str(e)}")


@app.post("/api/podcast")
async def generate_podcast_endpoint(request: PodcastRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
    
    combined_content = get_sources_content(request.sources)
    if not combined_content:
        raise HTTPException(status_code=400, detail="The selected sources are empty or missing.")
        
    try:
        model = get_studio_llm(temperature=0.5, max_tokens=1200)
        prompt = (
            f"You are an expert audio script writer. Generate an engaging Audio Overview podcast conversation between 'Host A' (male, intellectual, curious) and 'Host B' (female, clear, energetic, practical).\n"
            f"They should discuss and explain the key findings, concepts, and nuances from the following documents in an informal, engaging, and clear conversational tone.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON array of objects. Each object must have exactly these keys:\n"
            f"- 'speaker': Either 'Host A' or 'Host B'\n"
            f"- 'text': The speech text for that host.\n"
            f"Provide around 10-15 turn-taking segments in total.\n"
            f"Return ONLY the raw JSON string without any markdown code block formatting (like ```json)."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating podcast: {e}")
        # Return fallback dialog
        return [
            {"speaker": "Host A", "text": f"Hey everyone, welcome back. We had an issue compiling the automated overview script, but let's summarize the documents."},
            {"speaker": "Host B", "text": f"Yes! The selected documents are uploaded in the sidebar, and you can chat with them directly or ask questions anytime."}
        ]


@app.post("/api/slides")
async def generate_slides_endpoint(request: SlidesRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.3, max_tokens=1200)
        prompt = (
            f"You are a presentation designer. Create a slide deck based on the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object containing a 'slides' key, which is a list of slides. Each slide must contain:\n"
            f"- 'title': A short slide title.\n"
            f"- 'content': An array of 3-4 bullet points summarizing the core points of the slide.\n"
            f"- 'notes': Presenter speaking notes explaining this slide.\n"
            f"Generate 5 high-quality slides. Return ONLY the raw JSON string without markdown markers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating slides: {e}")
        return {"slides": [{"title": "Grounded Overview", "content": ["Error compiling slide deck.", "Please check your network connectivity."], "notes": "Speaking notes placeholder."}]}


@app.post("/api/video")
async def generate_video_endpoint(request: VideoRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.4, max_tokens=1200)
        prompt = (
            f"You are a video editor and script writer. Create a visual presentation video script overview based on the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object containing a 'scenes' key, which is a list of scenes. Each scene must contain:\n"
            f"- 'scene_number': Integer scene number.\n"
            f"- 'visual_description': A brief description of what is displayed on the screen (e.g., animations, graphics, speaker avatars).\n"
            f"- 'speaker': Either 'Host A' or 'Host B'\n"
            f"- 'dialogue': The audio dialogue spoken by the host.\n"
            f"Generate 5-6 scenes in total. Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating video: {e}")
        return {"scenes": [{"scene_number": 1, "visual_description": "Title card showing error.", "speaker": "Host A", "dialogue": "We had an issue generating the interactive video overview."}]}


@app.post("/api/reports")
async def generate_reports_endpoint(request: ReportRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources, max_chars=18000)
    try:
        model = get_studio_llm(temperature=0.3, max_tokens=1500) # Give more tokens for reports
        prompt = (
            f"You are an academic researcher. Compile a highly structured, thorough study report summarizing the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object containing a 'report' key, which contains a beautiful, comprehensive Markdown formatted string. Include an executive summary, key themes, detailed explanations, and a concluding synthesis. Use clear headings (h2, h3), lists, and bold text for accentuation.\n"
            f"Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating report: {e}")
        return {"report": "## Grounded Study Report\n\nError compiling detailed report. Please check API settings."}


@app.post("/api/flashcards")
async def generate_flashcards_endpoint(request: FlashcardsRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.3, max_tokens=1200)
        prompt = (
            f"You are a study tutor. Create a list of flashcards to help students memorize concepts from the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object with a 'flashcards' key containing a list of objects. Each object must have:\n"
            f"- 'front': A concise, challenging question or concept term.\n"
            f"- 'back': A clear, detailed answer or definition.\n"
            f"Generate 6-8 flashcards. Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating flashcards: {e}")
        return {"flashcards": [{"front": "Error Generating Flashcards", "back": "Verify your key or selected sources."}]}


@app.post("/api/quiz")
async def generate_quiz_endpoint(request: QuizRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.3, max_tokens=1500)
        prompt = (
            f"You are a testing coordinator. Create a dynamic multiple choice quiz based on the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object with a 'quiz' key containing a list of 5 multiple choice questions. Each question must contain:\n"
            f"- 'question': The question text.\n"
            f"- 'options': An array of 4 choices.\n"
            f"- 'answer': The index (0 to 3) of the correct option in the options array.\n"
            f"- 'explanation': A detailed explanation of why the correct option is correct and why the others are wrong.\n"
            f"Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating quiz: {e}")
        return {"quiz": [{"question": "Error Generating Quiz", "options": ["Error", "Failed", "Check Network", "Missing Key"], "answer": 0, "explanation": "Failed to compile quiz questions."}]}


@app.post("/api/infographic")
async def generate_infographic_endpoint(request: InfographicRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.3, max_tokens=1200)
        prompt = (
            f"You are a data visualizer. Extract core metrics, concept highlights, and comparison stats from the following documents to represent them on a visual infographic dashboard.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object with an 'infographic' key containing a list of objects. Each object represents a dashboard metric or card and must have:\n"
            f"- 'title': The metric name or card title.\n"
            f"- 'value': A short key stat or metric (e.g. '98%', '10x', '3 Layers', or a single key word).\n"
            f"- 'description': A brief explanation of what this metric represents.\n"
            f"Generate 6 high-impact infographics dashboard cards. Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating infographic: {e}")
        return {"infographic": [{"title": "Grounded Metrics", "value": "N/A", "description": "Failed to compile infographic statistics."}]}


@app.post("/api/datatable")
async def generate_datatable_endpoint(request: DataTableRequest):
    if not request.sources:
        raise HTTPException(status_code=400, detail="Please select at least one source document.")
        
    combined_content = get_sources_content(request.sources)
    try:
        model = get_studio_llm(temperature=0.2, max_tokens=1500)
        prompt = (
            f"You are a data analyst. Extract a structured data table of key parameters, formulas, definitions, or findings from the following documents.\n"
            f"Document content:\n{combined_content}\n\n"
            f"Format guidelines:\n"
            f"Return a JSON object containing:\n"
            f"- 'headers': An array of column header names (exactly 3 or 4 headers, e.g., ['Concept', 'Definition', 'Example/Formula']).\n"
            f"- 'rows': A list of lists, where each list is a row corresponding to the headers.\n"
            f"Generate 6-8 rows of detailed parameters. Return ONLY the raw JSON string without markdown wrappers."
        )
        response = model.predict(prompt)
        parsed = clean_and_parse_json(response)
        return parsed
    except Exception as e:
        print(f"Error generating datatable: {e}")
        return {"headers": ["Error", "Detail"], "rows": [["DataTable Generation", "Failed to compile tabular insights."]]}


# Mount static directories
app.mount("/static", StaticFiles(directory="static"), name="static")

if __name__ == "__main__":
    import uvicorn
    # Trigger primary ingestion of alice if it exists
    try:
        print("Running initial document ingestion...")
        ingest_documents()
    except Exception as e:
        print(f"Initial ingestion warning (Verify your .env key): {e}")
    uvicorn.run("app:app", host="127.0.0.1", port=8000, reload=True)
