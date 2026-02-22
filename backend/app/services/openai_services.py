# pylint: disable=all
from fastapi import HTTPException
from openai import AsyncOpenAI
import json

from services.products_services import (
    get_featured_product_service_for_ai,
    get_products_by_category_name_service_for_ai,
    get_three_products_service_for_ai,
)
from config.settings import CHATBOT_PROMPT, DESCRIPTION_PROMPT, OPENAI_API_KEY

client = AsyncOpenAI(api_key=OPENAI_API_KEY)

functions = [
    {
        "type": "function",
        "name": "get_all_products",
        "description": "Returns all available products.",
        "parameters": {
            "type": "object",
            "properties": {},
            "required": [],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "get_products_by_category",
        "description": "Returns products filtered by category.",
        "parameters": {
            "type": "object",
            "properties": {"category_name": {"type": "string"}},
            "required": ["category_name"],
            "additionalProperties": False,
        },
    },
    {
        "type": "function",
        "name": "get_featured_products",
        "description": "Returns currently featured products.",
        "parameters": {
            "type": "object",
            "properties": {},
            "required": [],
            "additionalProperties": False,
        },
    },
]
functions_available = {
    "get_featured_products": get_featured_product_service_for_ai,
    "get_products_by_category": get_products_by_category_name_service_for_ai,
    "get_all_products": get_three_products_service_for_ai,
}


async def get_chat_completion(messages: list):
    try:
        print(messages)
        chat_completion_response = await client.responses.create(
            instructions=CHATBOT_PROMPT,
            model="gpt-4o-mini-2024-07-18",
            input=messages[-3:],
            tools=functions,
            tool_choice="auto",
            parallel_tool_calls=False,
            max_output_tokens=4096,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OpenAI request failed: {str(e)}")
    print(chat_completion_response.output)
    if not chat_completion_response or not chat_completion_response.output:
        raise HTTPException(status_code=502, detail="AI response was empty or failed.")

    tool_calls = []
    if chat_completion_response and chat_completion_response.output:
        for res in chat_completion_response.output:
            if res.type == "function_call":
                try:
                    function_name = res.name
                    function_args = json.loads(res.arguments)
                    function_response = await handle_function_call(
                        function_name, function_args
                    )

                    tool_calls.append(
                        {
                            "call_id": res.call_id,
                            "type": "function_call_output",
                            "output": str(function_response),
                        }
                    )
                except Exception as e:
                    raise HTTPException(
                        status_code=500, detail=f"Function call failed: {str(e)}"
                    )
        if tool_calls:
            try:
                tool_call_response = await client.responses.create(
                    instructions=CHATBOT_PROMPT,
                    model="gpt-4o-mini-2024-07-18",
                    input=tool_calls,
                    tools=functions,
                    tool_choice="auto",
                    parallel_tool_calls=False,
                    previous_response_id=chat_completion_response.id,
                    max_output_tokens=4096,
                )
                return {"content": tool_call_response.output_text}
            except Exception as e:
                raise HTTPException(
                    status_code=500, detail=f"Tool call response failed: {str(e)}"
                )

        return {"content": chat_completion_response.output_text}
    else:
        raise HTTPException(
            status_code=502, detail="AI did not return any valid output."
        )


async def handle_function_call(function_name, function_args):
    try:
        print(function_name)
        print(function_args)
        return await functions_available[function_name](**function_args)
    except KeyError:
        raise HTTPException(
            status_code=400, detail=f"Function '{function_name}' is not supported."
        )
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=f"Error running function '{function_name}': {str(e)}",
        )


async def generate_description_completion(title: str, category: str):
    try:
        title = title.strip()
        category = category.strip()
        user_message = f"Title: {title}\nCategory: {category}"

        response = await client.responses.create(
            instructions=DESCRIPTION_PROMPT,
            model="gpt-4o-mini-2024-07-18",
            input=user_message,
            max_output_tokens=750,
            temperature=0.9,
        )
        return {"content": response.output_text}

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"OpenAI request failed: {str(e)}")
