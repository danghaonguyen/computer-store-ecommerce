
import hashlib
import hmac
import logging
from typing import Any
from uuid import uuid4

import httpx

from app.core.config import settings


logger = logging.getLogger(__name__)


class MoMoService:
    REQUEST_TYPE = "payWithMethod"
    LANGUAGE = "vi"
    TIMEOUT = 30.0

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
            self.secret_key.encode("utf-8"),
            raw_data.encode("utf-8"),
            hashlib.sha256,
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

        if amount <= 0:
            raise ValueError("Payment amount must be greater than zero.")

        if not order_id:
            raise ValueError("Order ID is required.")

        request_id = str(uuid4())
        extra_data = ""

        request_data = {
            "partnerCode": self.partner_code,
            "requestId": request_id,
            "amount": int(amount),
            "orderId": order_id,
            "orderInfo": order_info,
            "redirectUrl": self.redirect_url,
            "ipnUrl": self.ipn_url,
            "requestType": self.REQUEST_TYPE,
            "extraData": extra_data,
            "userInfo": {
                "email": email,
                "name": user_name,
                "phoneNumber": phone_number,
            },
            "autoCapture": True,
            "lang": self.LANGUAGE,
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
            f"&requestType={self.REQUEST_TYPE}"
        )

        request_data["signature"] = self.generate_signature(raw_hash)

        try:
            async with httpx.AsyncClient(timeout=self.TIMEOUT) as client:
                response = await client.post(
                    self.endpoint,
                    json=request_data,
                )

                response.raise_for_status()

                response_data = response.json()

                if not isinstance(response_data, dict):
                    raise ValueError("Invalid response from MoMo.")

                logger.info(
                    "MoMo create payment response: order_id=%s, "
                    "result_code=%s, message=%s",
                    order_id,
                    response_data.get("resultCode"),
                    response_data.get("message"),
                )

                return response_data

        except httpx.HTTPStatusError as exc:
            logger.error(
                "MoMo create payment HTTP error: status=%s, response=%s",
                exc.response.status_code,
                exc.response.text,
            )
            raise

        except httpx.RequestError:
            logger.exception("MoMo create payment request failed.")
            raise

    # QUERY PAYMENT STATUS
    async def get_payment_status(
        self,
        order_id: str,
    ) -> dict[str, Any]:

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
            "lang": self.LANGUAGE,
            "signature": self.generate_signature(raw_hash),
        }

        try:
            async with httpx.AsyncClient(timeout=self.TIMEOUT) as client:
                response = await client.post(
                    self.query_endpoint,
                    json=request_data,
                )

                response.raise_for_status()

                response_data = response.json()

                if not isinstance(response_data, dict):
                    raise ValueError("Invalid response from MoMo.")

                logger.info(
                    "MoMo query payment response: order_id=%s, "
                    "result_code=%s, message=%s",
                    order_id,
                    response_data.get("resultCode"),
                    response_data.get("message"),
                )

                return response_data

        except httpx.HTTPStatusError as exc:
            logger.error(
                "MoMo query payment HTTP error: status=%s, response=%s",
                exc.response.status_code,
                exc.response.text,
            )
            raise

        except httpx.RequestError:
            logger.exception("MoMo query payment request failed.")
            raise

    # VERIFY IPN
    def verify_ipn(self, callback_data: dict[str, Any]) -> bool:

        if not isinstance(callback_data, dict):
            return False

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

        if any(
            field not in callback_data or callback_data[field] is None
            for field in required_fields
        ):
            return False

        signature = callback_data.get("signature")

        if not isinstance(signature, str) or not signature:
            return False

        # Ensure the callback belongs to this merchant.
        if callback_data["partnerCode"] != self.partner_code:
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

        return hmac.compare_digest(
            calculated_signature,
            signature,
        )


momo_service = MoMoService()
