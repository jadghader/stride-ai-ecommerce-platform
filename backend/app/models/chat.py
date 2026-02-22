from pydantic import BaseModel, Field, validator
from typing import List, Literal


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str


class ChatRequest(BaseModel):
    messages: List[ChatMessage]

    @validator("messages")
    def validate_messages(cls, value):
        if len(value) < 1:
            raise ValueError("At least one message is required.")
        return value
