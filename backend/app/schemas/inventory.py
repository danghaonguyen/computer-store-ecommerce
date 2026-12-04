
from pydantic import BaseModel, Field, model_validator
from datetime import datetime


# CREATE INVENTORY
class InventoryCreate(BaseModel):

    warehouse_id: int = Field(gt=0)
    product_variant_id: int = Field(gt=0)


# OUTPUT INVENTORY
class InventoryResponse(BaseModel):

    id: int

    warehouse_id: int
    warehouse_name: str

    product_variant_id: int
    product_name: str
    variant_name: str
    sku: str

    quantity: int
    reserved_quantity: int
    updated_at: datetime

    model_config = {"from_attributes": True}

    @model_validator(mode="before")
    @classmethod
    def get_related_data(cls, data):
        if isinstance(data, dict):
            return data

        return {
            "id": data.id,
            "warehouse_id": data.warehouse_id,
            "warehouse_name": data.warehouse.name,
            "product_variant_id": data.product_variant_id,
            "product_name": data.product_variant.product.name,
            "variant_name": data.product_variant.variant_name,
            "sku": data.product_variant.sku,
            "quantity": data.quantity,
            "reserved_quantity": data.reserved_quantity,
            "updated_at": data.updated_at
        }
