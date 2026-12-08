import hashlib
import hmac
import json
import time
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

import httpx

from app.core.config import settings


class ZaloPayService:
    def __init__(self) -> None:
        self.app_id = int(settings.zalopay_app_id)
        self.key1 = settings.zalopay_key1
        self.key2 = settings.zalopay_key2

        self.create_url = settings.zalopay_create_url
        self.query_url = settings.zalopay_query_url
        self.redirect_url = settings.zalopay_redirect_url
        self.callback_url = settings.zalopay_callback_url

    @staticmethod
    def get_app_trans_id(order_id: int) -> str:
        now = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))
        timestamp_ms = int(time.time() * 1000)
        return f"{now:%y%m%d}_{order_id}_{timestamp_ms}"

    @staticmethod
    def generate_mac(key: str, data: str) -> str:
        return hmac.new(
            key.encode("utf-8"),
            data.encode("utf-8"),
            hashlib.sha256,
        ).hexdigest()

    async def create_order(
        self,
        amount: int,
        app_user: str,
        app_trans_id: str,
        description: str,
        items: list[dict[str, Any]],
    ) -> dict[str, Any]:
        app_time = int(time.time() * 1000)

        item_data = json.dumps(items, ensure_ascii=False, separators=(",", ":"))
        embed_data = json.dumps(
            {
                "redirecturl": self.redirect_url,
                "preferred_payment_method": [],
            },
            ensure_ascii=False,
            separators=(",", ":"),
        )

        order_data: dict[str, Any] = {
            "app_id": self.app_id,
            "app_user": str(app_user),
            "app_trans_id": app_trans_id,
            "app_time": app_time,
            "amount": amount,
            "description": description[:256],
            "bank_code": "",
            "item": item_data,
            "embed_data": embed_data,
            "callback_url": self.callback_url,
        }

        mac_data = "|".join(
            [
                str(order_data["app_id"]),
                order_data["app_trans_id"],
                order_data["app_user"],
                str(order_data["amount"]),
                str(order_data["app_time"]),
                order_data["embed_data"],
                order_data["item"],
            ]
        )
        order_data["mac"] = self.generate_mac(self.key1, mac_data)

        print("CALLBACK URL SENT TO ZALOPAY:", order_data["callback_url"])

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                self.create_url,
                json=order_data,
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            )
            response.raise_for_status()
            result = response.json()
            # print("ZALOPAY CREATE RESPONSE:", result)
            # print("CALLBACK URL:", order_data["callback_url"])
            # print("APP TRANS ID:", app_trans_id)
            return result

    def verify_callback(self, callback_data: dict[str, Any]) -> dict[str, Any] | None:
        data = callback_data.get("data")
        mac = callback_data.get("mac")

        if not isinstance(data, str) or not isinstance(mac, str):
            return None

        calculated_mac = self.generate_mac(self.key2, data)
        if not hmac.compare_digest(calculated_mac, mac):
            return None

        try:
            decoded_data = json.loads(data)
        except (json.JSONDecodeError, TypeError):
            return None

        if not isinstance(decoded_data, dict):
            return None

        return decoded_data

    async def get_payment_status(self, app_trans_id: str) -> dict[str, Any]:
        mac_data = f"{self.app_id}|{app_trans_id}|{self.key1}"
        payload = {
            "app_id": self.app_id,
            "app_trans_id": app_trans_id,
            "mac": self.generate_mac(self.key1, mac_data),
        }

        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                self.query_url,
                json=payload,
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json",
                },
            )
            response.raise_for_status()
            result = response.json()
            print("ZALOPAY QUERY RESPONSE:", result)
            return result