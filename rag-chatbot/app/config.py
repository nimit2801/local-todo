from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    anthropic_api_key: str
    chroma_persist_dir: str = "./chroma_db"
    documents_dir: str = "./documents"
    collection_name: str = "website_docs"
    chunk_size: int = 512
    chunk_overlap: int = 50
    top_k: int = 5

    class Config:
        env_file = ".env"

settings = Settings()
