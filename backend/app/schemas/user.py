from pydantic import EmailStr, BaseModel, Field, field_validator

# REGISTER USER
class UserCreate(BaseModel):

    username: str = Field(min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(min_length=5, max_length=20)
    full_name: str = Field(min_length=1, max_length=50)
    phone: str | None = Field(default=None, max_length=20)

# OUTPUT USER
class UserResponse(BaseModel):

    id: int
    username: str
    email: EmailStr
    full_name: str
    phone: str | None
    is_active: bool
    is_verified: bool
    roles: list[str]

    @field_validator("roles", mode="before")
    @classmethod
    def extract_role_names(cls, value):
        return [role.name for role in value]

    model_config = {"from_attributes": True}


# LOGIN USER
class UserLogin(BaseModel):

    email: EmailStr
    password: str



# UPDATE USER
class UserUpdate(BaseModel):

    username: str | None = Field(default=None, min_length=3, max_length=50)
    email: EmailStr | None = None
    full_name: str | None = Field(default=None, min_length=1, max_length=150)
    phone: str | None = Field(default=None, max_length=20)

    @field_validator("username", "email", "full_name")
    @classmethod
    def validate_required_fields(cls, value):
        if value is None:
            raise ValueError("Field cannot be null")
        return value


# UPDATE STATUS USER
class UserStatusUpdate(BaseModel):

    is_active: bool


# UPDATE ROLES USER
class UserRolesUpdate(BaseModel):

    roles: list[str]
    