import uuid
from sqlalchemy.orm import Session
import models, schemas

def get_vendor(db: Session, vendor_id: int):
    return db.query(models.Vendor).filter(models.Vendor.id == vendor_id).first()

def get_vendors(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Vendor).offset(skip).limit(limit).all()

def create_vendor(db: Session, vendor: schemas.VendorCreate):
    db_vendor = models.Vendor(**vendor.dict())
    db.add(db_vendor)
    db.commit()
    db.refresh(db_vendor)
    return db_vendor

def get_product(db: Session, product_id: int):
    return db.query(models.Product).filter(models.Product.id == product_id).first()

def get_products(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.Product).offset(skip).limit(limit).all()

def create_product(db: Session, product: schemas.ProductCreate):
    db_product = models.Product(**product.dict())
    db.add(db_product)
    db.commit()
    db.refresh(db_product)
    return db_product

def create_purchase_order(db: Session, po: schemas.PurchaseOrderCreate):
    reference_no = f"PO-{uuid.uuid4().hex[:8].upper()}"
    
    vendor = db.query(models.Vendor).filter(models.Vendor.id == po.vendor_id).first()
    if not vendor:
        raise ValueError("Vendor not found")
        
    subtotal = 0.0
    po_items = []
    
    for item in po.items:
        product = db.query(models.Product).filter(models.Product.id == item.product_id).first()
        if not product:
            raise ValueError(f"Product ID {item.product_id} not found")
            
        price = product.unit_price
        subtotal += price * item.quantity
        
        po_item_model = models.PurchaseOrderItem(
            product_id=product.id,
            quantity=item.quantity,
            price_at_purchase=price
        )
        po_items.append(po_item_model)
        
    tax_rate = 0.05
    total_amount = subtotal * (1 + tax_rate)
    
    db_po = models.PurchaseOrder(
        reference_no=reference_no,
        vendor_id=po.vendor_id,
        total_amount=total_amount,
        status="Pending"
    )
    
    db.add(db_po)
    db.commit()
    db.refresh(db_po)
    
    for po_item in po_items:
        po_item.po_id = db_po.id
        db.add(po_item)
        
    db.commit()
    db.refresh(db_po)
    
    return db_po

def get_purchase_orders(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.PurchaseOrder).offset(skip).limit(limit).all()
