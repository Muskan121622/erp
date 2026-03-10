from pydantic import BaseModel
from typing import List, Optional
import datetime

class VendorBase(BaseModel):
    name: str
    contact: str
    rating: float = 0.0

class VendorCreate(VendorBase):
    pass

class Vendor(VendorBase):
    id: int

    class Config:
        orm_mode = True

class ProductBase(BaseModel):
    name: str
    sku: str
    unit_price: float
    stock_level: int = 0
    category: str = "General"
    description: Optional[str] = None

class ProductCreate(ProductBase):
    pass

class Product(ProductBase):
    id: int

    class Config:
        orm_mode = True

class PurchaseOrderItemBase(BaseModel):
    product_id: int
    quantity: int

class PurchaseOrderItemCreate(PurchaseOrderItemBase):
    pass

class PurchaseOrderItem(PurchaseOrderItemBase):
    id: int
    po_id: int
    price_at_purchase: float

    class Config:
        orm_mode = True

class PurchaseOrderCreate(BaseModel):
    vendor_id: int
    items: List[PurchaseOrderItemCreate]

class PurchaseOrder(BaseModel):
    id: int
    reference_no: str
    vendor_id: int
    total_amount: float
    status: str
    created_at: datetime.datetime
    items: List[PurchaseOrderItem] = []

    class Config:
        orm_mode = True
