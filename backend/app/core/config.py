from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    database_url: str
    secret_key: str
    algorithm: str
    access_token_expire_minutes: int


   # ZaloPay API v2
    zalopay_app_id: str
    zalopay_key1: str
    zalopay_key2: str
    zalopay_create_url: str = "https://sb-openapi.zalopay.vn/v2/create"
    zalopay_query_url: str = "https://sb-openapi.zalopay.vn/v2/query"
    zalopay_callback_url: str
    zalopay_redirect_url: str

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()