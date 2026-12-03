
import pytest

from httpx import ASGITransport, AsyncClient

from app.main import app


@pytest.fixture
async def client():

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test"
    ) as test_client:

        yield test_client


async def mock_create_order(**kwargs):
    return {
        "returncode": 1,
        "orderurl": "https://example.com/payment",
        "qrcode": "FAKE_QR_CODE"
    }