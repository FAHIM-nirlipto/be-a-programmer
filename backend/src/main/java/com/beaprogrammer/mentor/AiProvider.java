package com.beaprogrammer.mentor;

import java.util.List;

/** A language-model back-end (adapter). Learner input and model output are both treated as untrusted text. */
public interface AiProvider {

    record ChatMessage(String role, String content) {
    }

    /** e.g. "ollama:llama3.2" - stored with every answer so learners know who answered. */
    String label();

    /** True when configuration is present (does not mean the server is reachable). */
    boolean configured();

    /** Cheap reachability check, cached by the caller. */
    boolean reachable();

    /** Blocking chat completion. Throws {@link AiUnavailableException} on any transport/protocol failure. */
    String chat(String systemPrompt, List<ChatMessage> messages);

    class AiUnavailableException extends RuntimeException {
        public AiUnavailableException(String message, Throwable cause) {
            super(message, cause);
        }
    }
}
