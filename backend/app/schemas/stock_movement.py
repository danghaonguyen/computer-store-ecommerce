from pydantic import BaseModel, Field
from datetime import datetime
from typing import Literal


# CREATE
class StockMovementCreate(BaseModel):
    inventory_id: int
    supplier_id: int | None = None
    movement_type: Literal[
        "IN",
        "OUT",
        "ADJUSTMENT_IN",
        "ADJUSTMENT_OUT"
    ]
    quantity: int = Field(gt=0)
    note: str | None = None


# NESTED RESPONSE
class StockMovementWarehouseResponse(BaseModel):
    
    name: str

    model_config = {"from_attributes": True}


class StockMovementInventoryResponse(BaseModel):

    warehouse: StockMovementWarehouseResponse

    model_config = {"from_attributes": True}


class StockMovementSupplierResponse(BaseModel):

    name: str

    model_config = {"from_attributes": True}


# OUTPUT
class StockMovementResponse(BaseModel):
    id: int
    inventory_id: int
    supplier_id: int | None
    movement_type: str
    quantity: int
    note: str | None
    created_at: datetime

    inventory: StockMovementInventoryResponse
    supplier: StockMovementSupplierResponse | None = None

    model_config = {"from_attributes": True}