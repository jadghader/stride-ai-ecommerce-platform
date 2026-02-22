# pylint: disable=all
from fastapi import APIRouter, Request, Depends, HTTPException
from services.openai_services import get_chat_completion
from middlewares.verify_api_key import get_api_key
from models.chat import ChatRequest
from slowapi import Limiter
from slowapi.util import get_remote_address

limiter = Limiter(key_func=get_remote_address)

router = APIRouter()


@router.post("/send")
@limiter.limit("3/30seconds")
async def chat_endpoint(
    request: Request, body: ChatRequest, x_api_key: str = Depends(get_api_key)
):
    try:
        result = await get_chat_completion(body.messages)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
