"""localrag - a tiny, dependency-free retrieval-augmented generation (RAG) pipeline.

Modules:
    chunking  - load documents and split them into overlapping chunks
    tfidf     - tokenise text, build TF-IDF vectors, cosine similarity
    index     - build / save / load / search the on-disk index
    llm       - grounded prompt + Ollama call + honest offline fallback
    evaluate  - retrieval hit-rate on a small labelled question set
"""
