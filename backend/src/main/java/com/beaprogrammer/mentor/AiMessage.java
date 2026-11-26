package com.beaprogrammer.mentor;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
@Entity
@Table(name = "ai_messages")
@Getter
@Setter
@NoArgsConstructor
public class AiMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "conversation_id", nullable = false)
    private Long conversationId;

    /** user or assistant. */
    @Column(nullable = false)
    private String role;

    @Column(nullable = false)
    private String content;

    /** Which provider produced an assistant message: rule-based, ollama:model, openai:model. */
    private String provider;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;
}