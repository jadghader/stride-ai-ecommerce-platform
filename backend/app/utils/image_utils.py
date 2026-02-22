import base64
from typing import Optional


def convert_base64_to_bytes(base64_string: Optional[str]) -> Optional[bytes]:
    """Convert a base64-encoded string to bytes."""
    if base64_string:
        try:
            return base64.b64decode(base64_string)
        except Exception as e:
            raise ValueError(f"Error decoding base64 string: {str(e)}")
    return None


def convert_bytes_to_base64(image_bytes: bytes) -> str:
    """Converts bytes to Base64 string."""
    return base64.b64encode(image_bytes).decode("utf-8")
