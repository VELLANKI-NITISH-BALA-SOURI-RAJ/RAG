import os

# Strip proxy environment variables to bypass a known langchain-openai bug where
# it incorrectly passes the 'proxies' keyword argument to the newer openai client,
# causing TypeError validation crashes on Windows systems.
for proxy_key in ["HTTP_PROXY", "HTTPS_PROXY", "http_proxy", "https_proxy"]:
    os.environ.pop(proxy_key, None)

from langchain_community.document_loaders import TextLoader, PyPDFLoader, Docx2txtLoader
from langchain.text_splitter import RecursiveCharacterTextSplitter
from langchain.schema import Document
from langchain_openai import OpenAIEmbeddings
from langchain_community.vectorstores import Chroma
import openai 
from dotenv import load_dotenv
import shutil

# Load environment variables. Assumes that project contains .env file with API keys
load_dotenv()
#---- Set OpenAI API key 
# Change environment variable name from "OPENAI_API_KEY" to the name given in 
# your .env file.
openai.api_key = os.environ['OPENAI_API_KEY']

CHROMA_PATH = "chroma"
DATA_PATH = "data/books"


def main():
    generate_data_store()


def generate_data_store():
    documents = load_documents()
    chunks = split_text(documents)
    save_to_chroma(chunks)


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
                
        # Extract tables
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
        try:
            from langchain_community.document_loaders import Docx2txtLoader
            loader = Docx2txtLoader(filepath)
            pages = loader.load()
            return "\n".join([page.page_content for page in pages])
        except Exception as ex:
            return f"Error loading Word document: {ex}"


def load_documents():
    documents = []
    if not os.path.exists(DATA_PATH):
        os.makedirs(DATA_PATH, exist_ok=True)
        return documents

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
    return documents


def split_text(documents: list[Document]):
    text_splitter = RecursiveCharacterTextSplitter(
        chunk_size=300,
        chunk_overlap=100,
        length_function=len,
        add_start_index=True,
    )
    chunks = text_splitter.split_documents(documents)
    print(f"Split {len(documents)} documents into {len(chunks)} chunks.")

    if len(chunks) > 10:
        document = chunks[10]
        print("Sample Chunk 10 page content:")
        print(document.page_content)
        print("Sample Chunk 10 metadata:")
        print(document.metadata)
    elif len(chunks) > 0:
        document = chunks[0]
        print("Sample Chunk 0 page content:")
        print(document.page_content)
        print("Sample Chunk 0 metadata:")
        print(document.metadata)

    return chunks


def save_to_chroma(chunks: list[Document]):
    if not chunks:
        print("No chunks to save to Chroma.")
        return

    # Clear out the database first.
    if os.path.exists(CHROMA_PATH):
        shutil.rmtree(CHROMA_PATH)

    # Create a new DB from the documents.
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


if __name__ == "__main__":
    main()