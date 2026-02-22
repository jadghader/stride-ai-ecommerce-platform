# pylint: disable=all
from fastapi import Header, HTTPException

from config.settings import X_API_KEY


def get_api_key(x_api_key: str = Header(...)):
    if x_api_key != X_API_KEY:
        raise HTTPException(status_code=401, detail="Invalid API Key")
    return x_api_key
