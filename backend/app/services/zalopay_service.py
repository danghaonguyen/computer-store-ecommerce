
import json
import time
import hmac
import hashlib

from datetime import datetime
from zoneinfo import ZoneInfo
from typing import Any

import httpx

from app.core.config import settings


class ZaloPayService:

    def __init__(self):
        self.app_id = int(settings.zalopay_appid)
        self.key1 = settings.zalopay_key1
        self.key2 = settings.zalopay_key2

        self.endpoint = settings.zalopay_endpoint
        self.redirect_url = settings.zalopay_redirect_url
        self.callback_url = settings.zalopay_callback_url

        self.query_endpoint = (
            "https://sb-openapi.zalopay.vn/v2/query"
        )

    @staticmethod
    def get_app_trans_id(order_id: int) -> str:
        now = datetime.now(ZoneInfo("Asia/Ho_Chi_Minh"))

        timestamp = int(time.time() * 1000)

        return f"{now:%y%m%d}_{order_id}_{timestamp}"

    @staticmethod
    def generate_mac(key: str, data: str) -> str:
        return hmac.new(
            key.encode("utf-8"),
            data.encode("utf-8"),
            hashlib.sha256
        ).hexdigest()

    # CREATE ORDER
    async def create_order(
        self,
        amount: int,
        app_user: str,
        app_trans_id: str,
        description: str,
        items: list[dict[str, Any]]
    ) -> dict:

        app_time = int(time.time() * 1000)

        item_data = json.dumps(
            items,
            ensure_ascii=False,
            separators=(",", ":")
        )

        embed_data = json.dumps(
            {
                "redirecturl": self.redirect_url,
                "preferred_payment_method": []
            },
            ensure_ascii=False,
            separators=(",", ":")
        )

        order_data = {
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

        mac_data = "|".join([
            str(order_data["app_id"]),
            order_data["app_trans_id"],
            order_data["app_user"],
            str(order_data["amount"]),
            str(order_data["app_time"]),
            order_data["embed_data"],
            order_data["item"],
        ])

        order_data["mac"] = self.generate_mac(
            self.key1,
            mac_data
        )

        async with httpx.AsyncClient(timeout=30.0) as client:

            response = await client.post(
                self.endpoint,
                json=order_data,
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            )

            response.raise_for_status()

            result = response.json()

            print("ZALOPAY CREATE RESPONSE:", result)

            return result

    # VERIFY CALLBACK
    def verify_callback(self, callback_data: dict) -> dict | None:

        data = callback_data.get("data")
        mac = callback_data.get("mac")

        if not isinstance(data, str) or not isinstance(mac, str):
            return None

        calculated_mac = self.generate_mac(
            self.key2,
            data
        )

        if not hmac.compare_digest(calculated_mac, mac):
            return None

        try:
            decoded_data = json.loads(data)
        except (json.JSONDecodeError, TypeError):
            return None

        if not isinstance(decoded_data, dict):
            return None

        return decoded_data

    # QUERY PAYMENT STATUS
    async def get_payment_status(
        self,
        app_trans_id: str
    ) -> dict:

        mac_data = (
            f"{self.app_id}|{app_trans_id}|{self.key1}"
        )

        params = {
            "app_id": self.app_id,
            "app_trans_id": app_trans_id,
            "mac": self.generate_mac(
                self.key1,
                mac_data
            )
        }

        async with httpx.AsyncClient(timeout=30.0) as client:

            response = await client.post(
                self.query_endpoint,
                json=params,
                headers={
                    "Content-Type": "application/json",
                    "Accept": "application/json"
                }
            )

            response.raise_for_status()

            result = response.json()

            print("ZALOPAY QUERY RESPONSE:", result)

            return result
