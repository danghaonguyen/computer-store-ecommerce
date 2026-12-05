from pydantic_settings import BaseSettings, SettingsConfigDict

class Settings(BaseSettings):

    database_url: str
    secret_key: str
    algorithm: str
    access_token_expire_minutes: int


    # MoMo
    momo_partner_code: str
    momo_access_key: str
    momo_secret_key: str
    momo_endpoint: str
    momo_query_endpoint: str
    momo_redirect_url: str
    momo_ipn_url: str


    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

settings = Settings()