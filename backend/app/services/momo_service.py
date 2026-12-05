import hashlib
import hmac
from uuid import uuid4
from typing import Any

import httpx

from app.core.config import settings


class MoMoService:

    def __init__(self):
        self.partner_code = settings.momo_partner_code
        self.access_key = settings.momo_access_key
        self.secret_key = settings.momo_secret_key
        self.endpoint = settings.momo_endpoint
        self.query_endpoint = settings.momo_query_endpoint
        self.redirect_url = settings.momo_redirect_url
        self.ipn_url = settings.momo_ipn_url

    # GENERATE SIGNATURE
    def generate_signature(self, raw_data: str) -> str:

        return hmac.new(
            self.secret_key.encode("utf-8"), raw_data.encode("utf-8"), hashlib.sha256
        ).hexdigest()

    # CREATE PAYMENT
    async def create_order(
        self,
        amount: int,
        order_id: str,
        order_info: str,
        email: str,
        user_name: str = "",
        phone_number: str = "",
    ) -> dict[str, Any]:

        request_id = str(uuid4())
        extra_data = ""

        request_data = {
            "partnerCode": self.partner_code,
            "requestId": request_id,
            "amount": amount,
            "orderId": order_id,
            "orderInfo": order_info,
            "redirectUrl": self.redirect_url,
            "ipnUrl": self.ipn_url,
            "requestType": "payWithCC",
            "extraData": extra_data,
            "userInfo": {
                "email": email,
                "name": user_name,
                "phoneNumber": phone_number,
            },
            "lang": "vi",
        }

        raw_hash = (
            f"accessKey={self.access_key}"
            f"&amount={amount}"
            f"&extraData={extra_data}"
            f"&ipnUrl={self.ipn_url}"
            f"&orderId={order_id}"
            f"&orderInfo={order_info}"
            f"&partnerCode={self.partner_code}"
            f"&redirectUrl={self.redirect_url}"
            f"&requestId={request_id}"
            f"&requestType=payWithCC"
        )

        request_data["signature"] = self.generate_signature(raw_hash)

        async with httpx.AsyncClient(timeout=30.0) as client:

            response = await client.post(self.endpoint, json=request_data)

            response.raise_for_status()

            response_data = response.json()

            print("MoMo create order response:", response_data)

            return response_data

    # QUERY PAYMENT STATUS
    async def get_payment_status(self, order_id: str) -> dict[str, Any]:

        request_id = str(uuid4())

        raw_hash = (
            f"accessKey={self.access_key}"
            f"&orderId={order_id}"
            f"&partnerCode={self.partner_code}"
            f"&requestId={request_id}"
        )

        request_data = {
            "partnerCode": self.partner_code,
            "requestId": request_id,
            "orderId": order_id,
            "lang": "vi",
            "signature": self.generate_signature(raw_hash),
        }

        async with httpx.AsyncClient(timeout=30.0) as client:

            response = await client.post(self.query_endpoint, json=request_data)

            if response.status_code != 200:
                print("MoMo Query Status:", response.status_code)
                print("MoMo Query Response:", response.text)

            response.raise_for_status()

            response_data = response.json()

            print("MoMo payment status:", response_data)

            return response_data

    # VERIFY IPN
    def verify_ipn(self, callback_data: dict) -> bool:

        required_fields = [
            "amount",
            "extraData",
            "message",
            "orderId",
            "orderInfo",
            "orderType",
            "partnerCode",
            "payType",
            "requestId",
            "responseTime",
            "resultCode",
            "transId",
            "signature",
        ]

        if any(field not in callback_data for field in required_fields):
            return False

        signature = callback_data["signature"]

        if not isinstance(signature, str) or not signature:
            return False

        raw_hash = (
            f"accessKey={self.access_key}"
            f"&amount={callback_data['amount']}"
            f"&extraData={callback_data['extraData']}"
            f"&message={callback_data['message']}"
            f"&orderId={callback_data['orderId']}"
            f"&orderInfo={callback_data['orderInfo']}"
            f"&orderType={callback_data['orderType']}"
            f"&partnerCode={callback_data['partnerCode']}"
            f"&payType={callback_data['payType']}"
            f"&requestId={callback_data['requestId']}"
            f"&responseTime={callback_data['responseTime']}"
            f"&resultCode={callback_data['resultCode']}"
            f"&transId={callback_data['transId']}"
        )

        calculated_signature = self.generate_signature(raw_hash)

        return hmac.compare_digest(calculated_signature, signature)
