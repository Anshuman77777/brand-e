from datetime import datetime
from typing import Any, Dict, List, Optional

from pydantic import BaseModel, Field


class ComparableProduct(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=100)
    price: float = Field(..., gt=0)


class ProductSuggestionRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=2000)
    categories: List[str] = Field(..., min_length=1, max_length=100)
    existing_products: List[ComparableProduct] = Field(default_factory=list, max_length=200)
    pricing_instructions: str = Field(default="", max_length=500)


class ProductSuggestionResponse(BaseModel):
    is_product_valid: bool
    message: str = Field(..., min_length=1, max_length=500)
    category: Optional[str] = None
    category_exists: bool = False
    suggested_category: Optional[str] = None
    suggested_price: Optional[float] = Field(default=None, gt=0)
    rationale: str = Field(default="", max_length=500)


class ProductCategoryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)


class ProductCreate(BaseModel):
    category_id: str = Field(..., min_length=1)
    name: str = Field(..., min_length=1, max_length=200)
    description: str = Field(default="", max_length=5000)
    price: float = Field(..., ge=0)
    currency: str = Field(default="INR", pattern=r"^[A-Z]{3}$")
    image_url: Optional[str] = None
    attributes: Dict[str, Any] = Field(default_factory=dict)
    stock_quantity: int = Field(default=0, ge=0)
    low_stock_threshold: int = Field(default=3, ge=0)


class ProductBulkCreateRequest(BaseModel):
    products: List[ProductCreate] = Field(..., min_length=1, max_length=500)


class ProductUpdate(BaseModel):
    category_id: Optional[str] = Field(default=None, min_length=1)
    name: Optional[str] = Field(default=None, min_length=1, max_length=200)
    description: Optional[str] = Field(default=None, max_length=5000)
    price: Optional[float] = Field(default=None, ge=0)
    currency: Optional[str] = Field(default=None, pattern=r"^[A-Z]{3}$")
    image_url: Optional[str] = None
    attributes: Optional[Dict[str, Any]] = None
    stock_quantity: Optional[int] = Field(default=None, ge=0)
    low_stock_threshold: Optional[int] = Field(default=None, ge=0)
    in_stock: Optional[bool] = None


class ProductStockUpdate(BaseModel):
    stock_quantity: int = Field(..., ge=0)
    low_stock_threshold: Optional[int] = Field(default=None, ge=0)


class ProductCategoryResponse(BaseModel):
    id: str
    user_id: str
    name: str
    slug: str
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ProductResponse(BaseModel):
    id: str
    user_id: str
    category_id: str
    name: str
    description: str
    price: float
    currency: str
    image_url: Optional[str] = None
    attributes: Dict[str, Any] = Field(default_factory=dict)
    stock_quantity: int = 0
    low_stock_threshold: int = 3
    in_stock: bool = True
    is_active: bool
    embedding_status: str
    category: Optional[str] = None
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None


class ProductSearchRequest(BaseModel):
    query: str = Field(..., min_length=1, max_length=500)
    limit: int = Field(default=5, ge=1, le=20)


class ProductSearchResult(BaseModel):
    id: str
    name: str
    description: str
    price: Optional[float] = None
    currency: str = "INR"
    category: str = ""
    image_url: Optional[str] = None
    stock_quantity: Optional[int] = None
    in_stock: Optional[bool] = None
    similarity: float
