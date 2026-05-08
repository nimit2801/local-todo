from pathlib import Path
import chromadb
from llama_index.core import (
    VectorStoreIndex,
    SimpleDirectoryReader,
    StorageContext,
    Settings,
)
from llama_index.core.node_parser import SentenceSplitter
from llama_index.vector_stores.chroma import ChromaVectorStore
from llama_index.embeddings.huggingface import HuggingFaceEmbedding
from llama_index.llms.anthropic import Anthropic

from app.config import settings as cfg


def _build_llama_settings():
    Settings.llm = Anthropic(
        model="claude-sonnet-4-6",
        api_key=cfg.anthropic_api_key,
        system_prompt=(
            "You are a helpful website assistant. Answer questions using only "
            "the provided context. If unsure, say so honestly."
        ),
    )
    Settings.embed_model = HuggingFaceEmbedding(model_name="BAAI/bge-small-en-v1.5")
    Settings.node_parser = SentenceSplitter(
        chunk_size=cfg.chunk_size, chunk_overlap=cfg.chunk_overlap
    )


def _get_vector_store() -> ChromaVectorStore:
    client = chromadb.PersistentClient(path=cfg.chroma_persist_dir)
    collection = client.get_or_create_collection(cfg.collection_name)
    return ChromaVectorStore(chroma_collection=collection)


def build_index() -> VectorStoreIndex:
    """Load documents and build (or reload) the vector index."""
    _build_llama_settings()
    docs_path = Path(cfg.documents_dir)
    if not any(docs_path.iterdir()):
        raise ValueError(f"No documents found in {docs_path}. Add .txt/.pdf/.md files.")

    documents = SimpleDirectoryReader(str(docs_path)).load_data()
    vector_store = _get_vector_store()
    storage_context = StorageContext.from_defaults(vector_store=vector_store)
    return VectorStoreIndex.from_documents(documents, storage_context=storage_context)


def load_index() -> VectorStoreIndex:
    """Load an existing persisted index without re-ingesting documents."""
    _build_llama_settings()
    vector_store = _get_vector_store()
    storage_context = StorageContext.from_defaults(vector_store=vector_store)
    return VectorStoreIndex.from_vector_store(vector_store, storage_context=storage_context)
