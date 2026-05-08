from typing import Generator
from llama_index.core.chat_engine import CondensePlusContextChatEngine
from llama_index.core.memory import ChatMemoryBuffer
from llama_index.core import VectorStoreIndex


def create_chat_engine(index: VectorStoreIndex) -> CondensePlusContextChatEngine:
    memory = ChatMemoryBuffer.from_defaults(token_limit=4096)
    retriever = index.as_retriever(similarity_top_k=5)
    return CondensePlusContextChatEngine.from_defaults(
        retriever=retriever,
        memory=memory,
        verbose=False,
    )


def stream_response(engine: CondensePlusContextChatEngine, message: str) -> Generator[str, None, None]:
    response = engine.stream_chat(message)
    for token in response.response_gen:
        yield token
