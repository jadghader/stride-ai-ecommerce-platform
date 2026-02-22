import React, { useState, useEffect } from "react";
import styled from "styled-components";
import {
  getAllOrders,
  getAdminOrderById,
  updateOrderStatus,
  deleteOrder,
  addItemToOrder,
  removeOrderItem,
} from "../config/orderApi";
import { getProducts } from "../config/productsApi";
import { getAddressById } from "../config/addressesApi";
import ShoppingBagIcon from "@mui/icons-material/ShoppingBag";
import InventoryIcon from "@mui/icons-material/Inventory"; // Equivalent to "Package"
import LocalShippingIcon from "@mui/icons-material/LocalShipping"; // Equivalent to "Truck"
import CheckIcon from "@mui/icons-material/Check";
import CloseIcon from "@mui/icons-material/Close"; // Equivalent to "X"
import AddCircleIcon from "@mui/icons-material/AddCircle"; // Equivalent to "PlusCircle"
import DeleteIcon from "@mui/icons-material/Delete"; // Equivalent to "Trash2"
import EditIcon from "@mui/icons-material/Edit";
import RefreshIcon from "@mui/icons-material/Refresh"; // Equivalent to "RefreshCw"
import SearchIcon from "@mui/icons-material/Search";
import { getProductImages } from "../config/productImagesApi";
import { getProductVariants } from "../config/productVariantsApi";
import { CircularProgress } from "@mui/material";

interface ProductImages {
  image_id?: number;
  product_id?: number;
  image_base64: string;
  sort_order: number;
}
interface Product {
  product_id: number;
  name: string;
  price: number;
  is_featured: number;
  category_id: number;
  description: string;
  stock_quantity: number;
  images?: ProductImages[];
}

// Types
interface OrderItem {
  item_id: number;
  order_id: number;
  variant_id: number;
  price: number;
  product_id: number;
  quantity: number;
  productName?: string;
  productImage?: string;
  color?: string;
  size?: string;
}

interface Order {
  address_id: number;
  order_id: number;
  user_id: number;
  status: string;
  payment_method: string;
  order_date: string;
  total_amount: number;
  tracking_number: string;
}

interface OrderDetails {
  order: Order;
  order_items: OrderItem[];
}

interface Address {
  address_line1: string;
  city: string;
  state: string;
  postal_code: string;
  isDefault: boolean;
}
interface ProductImages {
  image_id?: number;
  product_id?: number;
  image_base64: string;
  sort_order: number;
}
interface Product {
  product_id: number;
  name: string;
  price: number;
  is_featured: number;
  category_id: number;
  description: string;
  stock_quantity: number;
  variant_id?: string;
  images?: ProductImages[];
  variants: [];
}

const AdminOrder = () => {
  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [statusUpdate, setStatusUpdate] = useState<string | null>("");
  const [newItem, setNewItem] = useState<any>({
    productId: "",
    quantity: 1,
    price: 0,
  });
  const [isAddingItem, setIsAddingItem] = useState<boolean>(false);
  const [address, setAddress] = useState<Address | null>(null);
  const [addressLoading, setAddressLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [productsSearchResults, setProductsSearchResults] = useState<Product[]>(
    []
  );
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [searchingProducts, setSearchingProducts] = useState<boolean>(false);
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Order statuses
  const orderStatuses = [
    "pending",
    "processing",
    "shipped",
    "delivered",
    "cancelled",
  ];

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const response = await getAllOrders();
      setOrders(response || []);
      setError(null);
    } catch (err) {
      setError("Failed to fetch orders");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchOrderDetails = async (orderId: number) => {
    try {
      setLoading(true);
      const response = await getAdminOrderById(orderId);
      setSelectedOrder(response);
      setStatusUpdate(response.order.status);

      if (response.order.address_id) {
        fetchAddressInfo(response.order.address_id);
      }

      if (response.order_items && response.order_items.length > 0) {
        const enrichedItems = await Promise.all(
          response.order_items.map(async (item: any) => {
            try {
              const productInfo = await getProducts({
                product_id: item.product_id,
              });

              const images = await getProductImages(item.product_id);
              const variants = await getProductVariants(item.product_id);

              const variant = variants?.find(
                (v: any) => v.variant_id === item.variant_id
              );

              return {
                ...item,
                productName: productInfo?.name || `Product #${item.product_id}`,
                productImage: images?.[0]?.image_base64
                  ? `data:image/jpeg;base64,${images[0].image_base64}`
                  : "/api/placeholder/80/80",
                color: variant?.color || "N/A",
                size: variant?.size || "N/A",
              };
            } catch (err) {
              console.error(
                `Failed to fetch product/variant for product_id ${item.product_id}`,
                err
              );
              return item;
            }
          })
        );

        setSelectedOrder({
          ...response,
          order_items: enrichedItems,
        });
      }

      setError(null);
    } catch (err) {
      setError("Failed to fetch order details");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAddressInfo = async (addressId: number) => {
    try {
      setAddressLoading(true);
      const selectedAddress = await getAddressById(addressId);
      if (selectedAddress) {
        setAddress({
          address_line1: selectedAddress.address_line1,
          city: selectedAddress.city,
          state: selectedAddress.state,
          postal_code: selectedAddress.postal_code,
          isDefault: selectedAddress.is_default === 1,
        });
      }
    } catch (err) {
      console.error("Failed to fetch address info", err);
      setAddress(null);
    } finally {
      setAddressLoading(false);
    }
  };

  const handleUpdateStatus = async () => {
    if (!selectedOrder || !statusUpdate) return;

    try {
      await updateOrderStatus(selectedOrder.order.order_id, {
        new_status: statusUpdate,
      });

      const updatedOrderDetails = {
        ...selectedOrder,
        order: {
          ...selectedOrder.order,
          status: statusUpdate,
        },
      };

      setSelectedOrder(updatedOrderDetails);

      const updatedOrders = orders.map((order: OrderDetails) =>
        order.order.order_id === selectedOrder.order.order_id
          ? {
              ...order,
              order: {
                ...order.order,
                status: statusUpdate,
              },
            }
          : order
      );
      setOrders(updatedOrders);

      showToast("Order status updated successfully");
    } catch (err: any) {
      setError(err?.message || "Failed to update order status");
      console.error(err);
    }
  };

  const handleDeleteOrder = async (orderId: number) => {
    if (!window.confirm("Are you sure you want to delete this order?")) {
      return;
    }

    try {
      await deleteOrder(orderId);
      setOrders(
        orders.filter((order: OrderDetails) => order.order.order_id !== orderId)
      );
      if (selectedOrder && selectedOrder.order.order_id === orderId) {
        setSelectedOrder(null);
      }
      showToast("Order deleted successfully");
    } catch (err: any) {
      setError(err?.message || "Failed to delete order");
      console.error(err);
    }
  };

  const handleRemoveItem = async (orderItemId: number) => {
    if (!window.confirm("Are you sure you want to remove this item?")) {
      return;
    }

    try {
      await removeOrderItem(orderItemId);
      if (!selectedOrder) return;

      const updatedItems = selectedOrder.order_items.filter(
        (item) => item.item_id !== orderItemId
      );

      setSelectedOrder({
        ...selectedOrder,
        order_items: updatedItems,
      });

      showToast("Item removed successfully");
    } catch (err: any) {
      setError(err?.message || "Failed to remove item");
      console.error(err);
    }
  };

  const handleAddItem = async () => {
    if (!selectedOrder) return;
    if (!selectedProduct) {
      setError("Please select a product");
      return;
    }

    try {
      const itemToAdd = {
        product_id: selectedProduct.product_id,
        quantity: newItem.quantity,
        variant_id: newItem.variantId,
      };

      const response = await addItemToOrder(
        selectedOrder.order.order_id,
        itemToAdd
      );

      const productInfo = await getProducts({
        product_id: itemToAdd.product_id,
      });
      const images = await getProductImages(itemToAdd.product_id);
      const variants = await getProductVariants(itemToAdd.product_id);

      const variant = variants?.find(
        (v: any) => v.variant_id === itemToAdd.variant_id
      );

      const newOrderItem = {
        ...response.data,
        productName: productInfo?.name || `Product #${itemToAdd.product_id}`,
        productImage: images?.[0]?.image_base64
          ? `data:image/jpeg;base64,${images[0].image_base64}`
          : "",
        color: variant?.color || "N/A",
        size: variant?.size || "N/A",
      };

      const updatedItems = [...selectedOrder.order_items, newOrderItem];

      setSelectedOrder({
        ...selectedOrder,
        order_items: updatedItems,
      });

      // Reset the form
      setNewItem({ productId: "", quantity: 1, variantId: 0 });
      setSelectedProduct(null);
      setProductsSearchResults([]);
      setIsAddingItem(false);

      showToast("Item added successfully");
    } catch (err) {
      setError("Failed to add item");
      console.error(err);
    }
  };

  const searchProducts = async (query: string) => {
    if (!query.trim()) {
      setProductsSearchResults([]);
      return;
    }

    try {
      setSearchingProducts(true);
      const products = await getProducts(); // get all
      const enriched = await Promise.all(
        products.map(async (product: Product) => {
          const images = await getProductImages(product.product_id);
          const variants = await getProductVariants(product.product_id);
          return {
            ...product,
            images,
            variants,
          };
        })
      );

      const filtered = enriched.filter((p) =>
        p.name.toLowerCase().includes(query.toLowerCase())
      );

      setProductsSearchResults(filtered);
    } catch (err) {
      console.error("Error searching products", err);
    } finally {
      setSearchingProducts(false);
    }
  };

  const selectProduct = (product: any) => {
    setSelectedProduct(product);
    setNewItem({
      ...newItem,
      productId: product.product_id,
      variantId: 0, // wait for user to choose variant
    });
  };
  const calculateOrderTotal = (items: OrderItem[]) => {
    if (!items || !items.length) return 0;
    return items
      .reduce((sum, item) => sum + item.price * item.quantity, 0)
      .toFixed(2);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const showToast = (message: string) => {
    // Simple toast implementation
    const toast = document.createElement("div");
    toast.className = "toast-notification";
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => document.body.removeChild(toast), 500);
    }, 3000);
  };
  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return <InventoryIcon fontSize="small" />;
      case "processing":
        return <RefreshIcon fontSize="small" />;
      case "shipped":
        return <LocalShippingIcon fontSize="small" />;
      case "delivered":
        return <CheckIcon fontSize="small" />;
      case "cancelled":
        return <CloseIcon fontSize="small" />;
      default:
        return <ShoppingBagIcon fontSize="small" />;
    }
  };
  const filteredOrders = orders.filter((order) => {
    if (filterStatus === "all") return true;
    return order.order.status === filterStatus;
  });

  return (
    <PageContainer>
      <PageHeader>
        <PageTitle>Order Management</PageTitle>
        <RefreshButton onClick={fetchOrders}>
          <RefreshIcon fontSize="small" />
          Refresh Orders
        </RefreshButton>
      </PageHeader>

      {error && <ErrorMessage>{error}</ErrorMessage>}

      <ContentLayout>
        <OrdersListSection>
          <SectionHeader>
            <SectionTitle>All Orders</SectionTitle>
            <FilterContainer>
              <StatusFilter
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="all">default</option>
                {orderStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </StatusFilter>
            </FilterContainer>
          </SectionHeader>

          {loading && !orders.length ? (
            <LoadingIndicator>
              <CircularProgress />
            </LoadingIndicator>
          ) : (
            <OrdersList>
              {filteredOrders.map((order) => (
                <OrderItemCard
                  key={order.order.order_id}
                  onClick={() => fetchOrderDetails(order.order.order_id)}
                  isSelected={
                    selectedOrder &&
                    selectedOrder.order.order_id === order.order.order_id
                      ? true
                      : false
                  }
                >
                  <OrderItemHeader>
                    <OrderIdLabel>#{order.order.order_id}</OrderIdLabel>
                    <OrderDate>{formatDate(order.order.order_date)}</OrderDate>
                  </OrderItemHeader>

                  <OrderInfo>
                    <InfoItem>
                      <InfoLabel>User ID:</InfoLabel>
                      <InfoValue>{order.order.user_id}</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Payment:</InfoLabel>
                      <InfoValue>{order.order.payment_method}</InfoValue>
                    </InfoItem>
                    <InfoItem>
                      <InfoLabel>Amount:</InfoLabel>
                      <InfoValue>
                        ${order.order.total_amount.toFixed(2)}
                      </InfoValue>
                    </InfoItem>
                  </OrderInfo>

                  <OrderFooter>
                    <StatusBadge status={order.order.status}>
                      {getStatusIcon(order.order.status)}
                      {order.order.status}
                    </StatusBadge>
                    <DeleteButton
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteOrder(order.order.order_id);
                      }}
                    >
                      <DeleteIcon fontSize="small" />
                    </DeleteButton>
                  </OrderFooter>
                </OrderItemCard>
              ))}
              {!loading && filteredOrders.length === 0 && (
                <EmptyMessage>No orders found</EmptyMessage>
              )}
            </OrdersList>
          )}
        </OrdersListSection>

        <OrderDetailsSection>
          <SectionTitle>Order Details</SectionTitle>
          {loading && selectedOrder ? (
            <LoadingIndicator>
              <CircularProgress />
            </LoadingIndicator>
          ) : selectedOrder ? (
            <OrderDetailsContainer>
              <OrderSummary>
                <OrderHeaderCard>
                  <h3>Order #{selectedOrder.order.order_id}</h3>
                  <StatusBadge status={selectedOrder.order.status}>
                    {getStatusIcon(selectedOrder.order.status)}
                    {selectedOrder.order.status}
                  </StatusBadge>
                </OrderHeaderCard>

                <OrderMetaCard>
                  <MetaSection>
                    <MetaTitle>Order Information</MetaTitle>
                    <MetaItem>
                      <MetaLabel>User ID:</MetaLabel>
                      <MetaValue>{selectedOrder.order.user_id}</MetaValue>
                    </MetaItem>
                    <MetaItem>
                      <MetaLabel>Date:</MetaLabel>
                      <MetaValue>
                        {formatDate(selectedOrder.order.order_date)}
                      </MetaValue>
                    </MetaItem>
                    <MetaItem>
                      <MetaLabel>Payment:</MetaLabel>
                      <MetaValue>
                        {selectedOrder.order.payment_method}
                      </MetaValue>
                    </MetaItem>
                    {selectedOrder.order.tracking_number && (
                      <MetaItem>
                        <MetaLabel>Tracking:</MetaLabel>
                        <MetaValue>
                          {selectedOrder.order.tracking_number}
                        </MetaValue>
                      </MetaItem>
                    )}
                  </MetaSection>

                  <MetaSection>
                    <MetaTitle>Shipping Address</MetaTitle>
                    {addressLoading ? (
                      <LoadingText>
                        <CircularProgress />
                      </LoadingText>
                    ) : address ? (
                      <>
                        <AddressLine>{address.address_line1}</AddressLine>
                        <AddressLine>
                          {address.city}, {address.state} {address.postal_code}
                        </AddressLine>
                        {address.isDefault && (
                          <DefaultBadge>Default Address</DefaultBadge>
                        )}
                      </>
                    ) : (
                      <LoadingText>Address not available</LoadingText>
                    )}
                  </MetaSection>
                </OrderMetaCard>

                <StatusUpdateCard>
                  <StatusUpdateHeader>
                    <h4>Update Order Status</h4>
                  </StatusUpdateHeader>
                  <StatusUpdateForm>
                    <Select
                      value={statusUpdate || selectedOrder.order.status}
                      onChange={(e) => setStatusUpdate(e.target.value)}
                    >
                      {orderStatuses.map((status) => (
                        <option key={status} value={status}>
                          {status}
                        </option>
                      ))}
                    </Select>
                    <UpdateButton onClick={handleUpdateStatus}>
                      <EditIcon fontSize="small" />
                      Update Status
                    </UpdateButton>
                  </StatusUpdateForm>
                </StatusUpdateCard>
              </OrderSummary>

              <OrderItemsCard>
                <OrderItemsHeader>
                  <h4>Order Items</h4>
                  <ItemCount>
                    {selectedOrder.order_items?.length || 0} item(s)
                  </ItemCount>
                </OrderItemsHeader>

                {selectedOrder.order_items &&
                selectedOrder.order_items.length > 0 ? (
                  <ItemsTable>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Price</th>
                        <th>Quantity</th>
                        <th>Subtotal</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selectedOrder.order_items.map((item: OrderItem) => (
                        <tr key={item.item_id}>
                          <td>
                            <ProductCell>
                              {item.productImage ? (
                                <ProductImage
                                  src={item.productImage}
                                  alt={item.productName || "Product"}
                                />
                              ) : (
                                <ProductImagePlaceholder>
                                  {item.product_id}
                                </ProductImagePlaceholder>
                              )}
                              <ProductInfo>
                                <ProductName>
                                  {item.productName ||
                                    `Product ID: ${item.product_id}`}
                                </ProductName>
                                {item.variant_id && (
                                  <VariantInfo>
                                    {item.color && (
                                      <span>Color: {item.color}</span>
                                    )}
                                    {item.size && (
                                      <span>Size: {item.size}</span>
                                    )}
                                  </VariantInfo>
                                )}
                              </ProductInfo>
                            </ProductCell>
                          </td>
                          <td>${item.price.toFixed(2)}</td>
                          <td>{item.quantity}</td>
                          <td>${(item.price * item.quantity).toFixed(2)}</td>
                          <td>
                            <ActionButton
                              onClick={() => handleRemoveItem(item.item_id)}
                            >
                              <DeleteIcon fontSize="small" />
                              Remove
                            </ActionButton>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={3} align="right">
                          <strong>Total:</strong>
                        </td>
                        <td colSpan={2}>
                          <TotalAmount>
                            ${calculateOrderTotal(selectedOrder.order_items)}
                          </TotalAmount>
                        </td>
                      </tr>
                    </tfoot>
                  </ItemsTable>
                ) : (
                  <EmptyMessage>No items in this order</EmptyMessage>
                )}

                {!isAddingItem ? (
                  <AddItemButton onClick={() => setIsAddingItem(true)}>
                    <AddCircleIcon fontSize="small" />
                    Add Item
                  </AddItemButton>
                ) : (
                  <AddItemForm>
                    <AddItemHeader>Add New Item</AddItemHeader>
                    <FormGroup>
                      <label>Search for Product:</label>
                      <SearchInputContainer>
                        <SearchInput
                          type="text"
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            searchProducts(e.target.value);
                          }}
                          placeholder="Type product name..."
                        />
                        <SearchIconWrapper>
                          <SearchIcon fontSize="small" />
                        </SearchIconWrapper>
                      </SearchInputContainer>

                      {searchingProducts && (
                        <LoadingText>
                          <CircularProgress />
                        </LoadingText>
                      )}

                      {productsSearchResults.length > 0 && (
                        <SearchResults>
                          {productsSearchResults.map((product) => (
                            <SearchResultItem
                              key={product.product_id}
                              onClick={() => selectProduct(product)}
                            >
                              {product?.images?.[0]?.image_base64 && (
                                <ResultItemImage
                                  src={`data:image/jpeg;base64,${product?.images?.[0]?.image_base64}`}
                                  alt={product.name}
                                />
                              )}
                              <ResultItemDetails>
                                <ResultItemName>{product.name}</ResultItemName>
                                <ResultItemPrice>
                                  ${product.price.toFixed(2)}
                                </ResultItemPrice>
                              </ResultItemDetails>
                            </SearchResultItem>
                          ))}
                        </SearchResults>
                      )}

                      {selectedProduct && (
                        <SelectedProduct>
                          <SelectedProductInfo>
                            {selectedProduct?.images?.[0]?.image_base64 && (
                              <SelectedProductImage
                                src={`data:image/jpeg;base64,${selectedProduct?.images?.[0]?.image_base64}`}
                                alt={selectedProduct.name}
                              />
                            )}
                            <div>
                              <SelectedProductName>
                                {selectedProduct.name}
                              </SelectedProductName>
                              <SelectedProductPrice>
                                ${selectedProduct.price.toFixed(2)}
                              </SelectedProductPrice>
                            </div>
                          </SelectedProductInfo>
                          <ClearSelectionButton
                            onClick={() => setSelectedProduct(null)}
                          >
                            <CloseIcon fontSize="small" />
                          </ClearSelectionButton>
                        </SelectedProduct>
                      )}
                    </FormGroup>

                    <FormGroup>
                      <label>Quantity:</label>
                      <QuantityInput
                        type="number"
                        value={newItem.quantity}
                        onChange={(e) =>
                          setNewItem({
                            ...newItem,
                            quantity: parseInt(e.target.value) || 1,
                          })
                        }
                        min="1"
                      />
                    </FormGroup>
                    <FormGroup>
                      {selectedProduct && (
                        <VariantSelectorWrapper>
                          <VariantLabel>Select Variant:</VariantLabel>
                          <VariantSelect
                            value={newItem.variantId}
                            onChange={(e) =>
                              setNewItem({
                                ...newItem,
                                variantId: Number(e.target.value),
                              })
                            }
                          >
                            <VariantOption value={0}>
                              -- Select Variant --
                            </VariantOption>
                            {selectedProduct?.variants?.map((variant: any) => (
                              <VariantOption
                                key={variant.variant_id}
                                value={variant.variant_id}
                              >
                                {variant.color} / {variant.size}
                              </VariantOption>
                            ))}
                          </VariantSelect>
                        </VariantSelectorWrapper>
                      )}
                    </FormGroup>
                    <ButtonGroup>
                      <AddButton
                        onClick={handleAddItem}
                        disabled={!selectedProduct}
                      >
                        <AddCircleIcon fontSize="small" />
                        Add to Order
                      </AddButton>
                      <CancelButton
                        onClick={() => {
                          setIsAddingItem(false);
                          setSelectedProduct(null);
                          setProductsSearchResults([]);
                        }}
                      >
                        <CloseIcon fontSize="small" />
                        Cancel
                      </CancelButton>
                    </ButtonGroup>
                  </AddItemForm>
                )}
              </OrderItemsCard>
            </OrderDetailsContainer>
          ) : (
            <EmptyStateCard>
              <ShoppingBagIcon fontSize="small" />
              <EmptyStateText>Select an order to view details</EmptyStateText>
            </EmptyStateCard>
          )}
        </OrderDetailsSection>
      </ContentLayout>
    </PageContainer>
  );
};

// Styled Components
const PageContainer = styled.div`
  padding: 1.5rem;
  max-width: 1400px;
  margin: 0 auto;
  color: ${({ theme }) => theme.text};
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }
`;

const PageTitle = styled.h1`
  color: ${({ theme }) => theme.primary};
  margin: 0;
`;

const RefreshButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: ${({ theme }) => theme.buttonPrimary || "#f1f5f9"};
  color: white;
  border: none;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#e2e8f0"};
  }
`;

const ErrorMessage = styled.div`
  background-color: ${({ theme }) => theme.errorBackground || "#ef4444"};
  color: white;
  padding: 1rem;
  border-radius: 0.375rem;
  margin-bottom: 1rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  animation: fadeIn 0.3s ease;
`;

const ContentLayout = styled.div`
  display: grid;
  grid-template-columns: 350px 1fr;
  gap: 1.5rem;

  @media (max-width: 1024px) {
    grid-template-columns: 1fr;
  }
`;

const SectionHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 1rem;
`;

const FilterContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`;

const StatusFilter = styled.select`
  padding: 0.25rem 0.25rem;
  border-radius: 1rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  font-size: 0.875rem;
  color: ${({ theme }) => theme.text || "#1e293b"};
`;

const OrdersListSection = styled.section`
  background-color: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  height: fit-content;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const OrderDetailsSection = styled.section`
  background-color: ${({ theme }) => theme.cardBackground || "#ffffff"};
  border-radius: 0.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  padding: 1.5rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const SectionTitle = styled.h2`
  margin-bottom: 1.5rem;
  color: ${({ theme }) => theme.secondary || "#334155"};
  font-size: 1.25rem;
`;

const OrdersList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  max-height: 70vh;
  overflow-y: auto;
  padding-right: 0.25rem;

  &::-webkit-scrollbar {
    width: 0.375rem;
  }

  &::-webkit-scrollbar-track {
    background: "#f1f5f9";
    border-radius: 0.375rem;
  }

  &::-webkit-scrollbar-thumb {
    background: ${({ theme }) => theme.scrollbarThumb || "#cbd5e1"};
    border-radius: 0.375rem;
  }
`;

interface OrderItemInterface {
  isSelected: boolean;
}

const OrderItemCard = styled.div<OrderItemInterface>`
  display: flex;
  flex-direction: column;
  padding: 1rem;
  border-radius: 0.375rem;
  background-color: ${({ isSelected, theme }) =>
    isSelected
      ? theme.backgroundSecondary || "#f8fafc"
      : theme.background || "#ffffff"};
  cursor: pointer;
  border: 1px solid
    ${({ isSelected, theme }) =>
      isSelected ? theme.primary || "#3b82f6" : theme.border || "#e2e8f0"};
  transition: all 0.2s ease;
  box-shadow: ${({ isSelected }) =>
    isSelected
      ? "0 2px 5px rgba(0, 0, 0, 0.1)"
      : "0 1px 2px rgba(0, 0, 0, 0.05)"};

  &:hover {
    border-color: ${({ theme, isSelected }) =>
      isSelected ? theme.primary || "#3b82f6" : theme.borderHover || "#cbd5e1"};
    transform: translateY(-1px);
  }
`;

const OrderItemHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 0.5rem;
  @media (max-width: 500px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
`;

const OrderIdLabel = styled.span`
  font-weight: 600;
  color: ${({ theme }) => theme.primary || "#3b82f6"};
`;

const OrderDate = styled.span`
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
`;

const OrderInfo = styled.div`
  margin-bottom: 0.75rem;
`;

const InfoItem = styled.div`
  display: flex;
  font-size: 0.875rem;
  margin-bottom: 0.25rem;
`;

const InfoLabel = styled.span`
  color: ${({ theme }) => theme.textSecondary || "#475569"};
  width: 5rem;
`;

const InfoValue = styled.span`
  color: ${({ theme }) => theme.text || "#1e293b"};
  font-weight: 500;
`;

const OrderFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 0.5rem;
`;

interface StatusBadgeProps {
  status: string;
}

const StatusBadge = styled.span<StatusBadgeProps>`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  padding: 0.25rem 0.5rem;
  border-radius: 0.25rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: capitalize;
  background-color: ${({ status, theme }) => {
    switch (status.toLowerCase()) {
      case "pending":
        return theme.backgroundTertiary || "#fef3c7";
      case "processing":
        return theme.infoBackground || "#e0f2fe";
      case "shipped":
        return theme.successBackground || "#dbeafe";
      case "delivered":
        return theme.successBackground || "#dcfce7";
      case "cancelled":
        return theme.errorBackground || "#fee2e2";
      default:
        return theme.backgroundSecondary || "#f8fafc";
    }
  }};
  color: ${({ status, theme }) => {
    switch (status.toLowerCase()) {
      case "pending":
        return theme.textSecondary || "#d97706";
      case "processing":
        return theme.warningText || "#0369a1";
      case "shipped":
        return theme.successText || "#2563eb";
      case "delivered":
        return theme.successText || "#16a34a";
      case "cancelled":
        return theme.errorText || "#dc2626";
      default:
        return theme.textSecondary || "#475569";
    }
  }};
`;

const DeleteButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  border: none;
  border-radius: 0.25rem;
  padding: 0.25rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.errorText || "#ef4444"};
    background-color: ${({ theme }) => theme.errorBackground || "#fee2e2"};
  }
`;

const EmptyMessage = styled.div`
  text-align: center;
  padding: 2rem;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-style: italic;
`;

const LoadingIndicator = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 2rem;
  color: ${({ theme }) => theme.textSecondary || "#475569"};
`;

const OrderDetailsContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;

const OrderSummary = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
`;

const OrderHeaderCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  padding: 1rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};

  h3 {
    margin: 0;
    color: ${({ theme }) => theme.text || "#1e293b"};
    font-size: 1.125rem;
  }
  @media (max-width: 600px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const OrderMetaCard = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  padding: 1rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const MetaSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`;

const MetaTitle = styled.h4`
  margin: 0 0 0.5rem 0;
  color: ${({ theme }) => theme.textSecondary || "#475569"};
  font-size: 0.875rem;
  font-weight: 600;
`;

const MetaItem = styled.div`
  display: flex;
  font-size: 0.875rem;
`;

const MetaLabel = styled.span`
  color: ${({ theme }) => theme.textSecondary || "#475569"};
  width: 5rem;
`;

const MetaValue = styled.span`
  color: ${({ theme }) => theme.text || "#1e293b"};
  font-weight: 500;
`;

const LoadingText = styled.p`
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-style: italic;
  font-size: 0.875rem;
  margin: 0.5rem 0;
`;

const AddressLine = styled.p`
  margin: 0.25rem 0;
  font-size: 0.875rem;
  color: ${({ theme }) => theme.text || "#1e293b"};
`;

const DefaultBadge = styled.span`
  display: inline-block;
  font-size: 0.75rem;
  padding: 0.125rem 0.375rem;
  width: fit-content;
  background-color: ${({ theme }) => theme.infoBackground || "#dbeafe"};
  color: ${({ theme }) => theme.infoText || "#2563eb"};
  border-radius: 0.25rem;
  margin-top: 0.5rem;
`;

const StatusUpdateCard = styled.div`
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  padding: 1rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const StatusUpdateHeader = styled.div`
  margin-bottom: 1rem;

  h4 {
    margin: 0;
    color: ${({ theme }) => theme.textSecondary || "#475569"};
    font-size: 0.875rem;
    font-weight: 600;
  }
`;

const StatusUpdateForm = styled.div`
  display: flex;
  gap: 1rem;

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const Select = styled.select`
  flex: 1;
  padding: 0.5rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  color: ${({ theme }) => theme.text || "#1e293b"};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
    box-shadow: 0 0 0 2px
      ${({ theme }) => theme.buttonHoverPrimary || "rgba(59, 130, 246, 0.2)"};
  }
`;

const UpdateButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
  color: white;
  border: none;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
  }
`;

const OrderItemsCard = styled.div`
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  padding: 1rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const OrderItemsHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;

  h4 {
    margin: 0;
    color: ${({ theme }) => theme.textSecondary || "#475569"};
    font-size: 0.875rem;
    font-weight: 600;
  }
`;

const ItemCount = styled.span`
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-size: 0.875rem;
`;

const ItemsTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-bottom: 1rem;
  overflow-x: auto;

  table {
    min-width: 600px; /* prevent squishing */
  }
  th {
    text-align: left;
    padding: 0.75rem 0.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
    color: ${({ theme }) => theme.textSecondary || "#475569"};
    font-size: 0.875rem;
    font-weight: 600;
  }

  td {
    padding: 0.75rem 0.5rem;
    border-bottom: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
    color: ${({ theme }) => theme.text || "#1e293b"};
    font-size: 0.875rem;
  }

  tfoot td {
    padding: 0.75rem 0.5rem;
    border-bottom: none;
    font-weight: 500;
  }
`;

const ProductCell = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
  }
`;

const ProductImage = styled.img`
  width: 3rem;
  height: 3rem;
  object-fit: cover;
  border-radius: 0.25rem;
  border: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
`;

const ProductImagePlaceholder = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 3rem;
  height: 3rem;
  border-radius: 0.25rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-weight: 500;
  border: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
`;

const ProductInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const ProductName = styled.span`
  font-weight: 500;
  color: ${({ theme }) => theme.text || "#1e293b"};
`;

const VariantInfo = styled.div`
  display: flex;
  gap: 0.75rem;
  margin-top: 0.25rem;
  font-size: 0.75rem;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
`;

const ActionButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.375rem;
  background-color: transparent;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  border: none;
  border-radius: 0.25rem;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.errorText || "#ef4444"};
    background-color: ${({ theme }) => theme.errorBackground || "#fee2e2"};
  }
`;

const TotalAmount = styled.span`
  font-weight: 600;
  color: ${({ theme }) => theme.primary || "#3b82f6"};
`;

const AddItemButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  width: 100%;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  color: ${({ theme }) => theme.textSecondary || "#475569"};
  border: 1px dashed ${({ theme }) => theme.border || "#e2e8f0"};
  border-radius: 0.375rem;
  padding: 0.75rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.primary || "#3b82f6"};
    color: white;
    border-style: solid;
  }
`;

const AddItemForm = styled.div`
  margin-top: 1rem;
  padding: 1rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
`;

const AddItemHeader = styled.h4`
  margin: 0 0 1rem 0;
  color: ${({ theme }) => theme.textSecondary || "#475569"};
  font-size: 0.875rem;
  font-weight: 600;
`;

const FormGroup = styled.div`
  margin-bottom: 1rem;

  label {
    display: block;
    margin-bottom: 0.5rem;
    font-size: 0.875rem;
    color: ${({ theme }) => theme.textSecondary || "#475569"};
  }
`;

const SearchInputContainer = styled.div`
  position: relative;
  margin-bottom: 0.5rem;
`;

const SearchInput = styled.input`
  width: 100%;
  padding: 0.5rem 2.5rem 0.5rem 0.75rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  color: ${({ theme }) => theme.text || "#1e293b"};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
    box-shadow: 0 0 0 2px
      ${({ theme }) => theme.buttonHoverPrimary || "rgba(59, 130, 246, 0.2)"};
  }
`;

const SearchIconWrapper = styled.div`
  position: absolute;
  right: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: ${({ theme }) => theme.textMuted || "#64748b"};
`;

const SearchResults = styled.div`
  max-height: 15rem;
  overflow-y: auto;
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  border-radius: 0.375rem;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1),
    0 2px 4px -1px rgba(0, 0, 0, 0.06);
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  margin-bottom: 1rem;
`;

const SearchResultItem = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  cursor: pointer;
  border-bottom: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
  transition: background-color 0.2s ease;

  &:last-child {
    border-bottom: none;
  }

  &:hover {
    background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  }
`;

const ResultItemImage = styled.img`
  width: 2.5rem;
  height: 2.5rem;
  object-fit: cover;
  border-radius: 0.25rem;
  border: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
`;

const ResultItemDetails = styled.div`
  display: flex;
  flex-direction: column;
`;

const ResultItemName = styled.span`
  font-weight: 500;
  color: ${({ theme }) => theme.text || "#1e293b"};
  font-size: 0.875rem;
`;

const ResultItemPrice = styled.span`
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-size: 0.75rem;
`;

const SelectedProduct = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.primary || "#3b82f6"};
`;

const SelectedProductInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;
`;

const SelectedProductImage = styled.img`
  width: 2.5rem;
  height: 2.5rem;
  object-fit: cover;
  border-radius: 0.25rem;
  border: 1px solid ${({ theme }) => theme.border || "#f1f5f9"};
`;

const SelectedProductName = styled.div`
  font-weight: 500;
  color: ${({ theme }) => theme.text || "#1e293b"};
  font-size: 0.875rem;
`;

const SelectedProductPrice = styled.div`
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  font-size: 0.75rem;
`;

const ClearSelectionButton = styled.button`
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: transparent;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  border: none;
  border-radius: 0.25rem;
  padding: 0.25rem;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    color: ${({ theme }) => theme.errorText || "#ef4444"};
    background-color: ${({ theme }) => theme.errorBackground || "#fee2e2"};
  }
`;

const QuantityInput = styled.input`
  width: 5rem;
  padding: 0.5rem 0.75rem;
  border-radius: 0.375rem;
  border: 1px solid ${({ theme }) => theme.border || "#e2e8f0"};
  background-color: ${({ theme }) => theme.background || "#ffffff"};
  color: ${({ theme }) => theme.text || "#1e293b"};

  &:focus {
    outline: none;
    border-color: ${({ theme }) => theme.buttonPrimary || "#3b82f6"};
    box-shadow: 0 0 0 2px
      ${({ theme }) => theme.buttonHoverPrimary || "rgba(59, 130, 246, 0.2)"};
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: 0.75rem;
`;

const AddButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: ${({ theme, disabled }) =>
    disabled
      ? theme.disabledBackground || "#e2e8f0"
      : theme.primary || "#3b82f6"};
  color: ${({ disabled }) => (disabled ? "#94a3b8" : "white")};
  border: none;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: ${({ disabled }) => (disabled ? "not-allowed" : "pointer")};
  transition: all 0.2s ease;

  &:hover:not(:disabled) {
    background-color: ${({ theme }) => theme.buttonHoverPrimary || "#2563eb"};
  }
`;

const CancelButton = styled.button`
  display: flex;
  align-items: center;
  gap: 0.5rem;
  background-color: ${({ theme }) => theme.errorBackground || "#f1f5f9"};
  color: ${({ theme }) => theme.errorText || "#475569"};
  border: none;
  border-radius: 0.375rem;
  padding: 0.5rem 1rem;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background-color: ${({ theme }) => theme.errorHoverBackground || "#e2e8f0"};
  }
`;

const EmptyStateCard = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem;
  background-color: ${({ theme }) => theme.backgroundSecondary || "#f8fafc"};
  border-radius: 0.5rem;
  color: ${({ theme }) => theme.textMuted || "#64748b"};
  border: 1px dashed ${({ theme }) => theme.border || "#e2e8f0"};
`;

const EmptyStateText = styled.p`
  margin-top: 1rem;
  font-size: 0.875rem;
  text-align: center;
`;
const VariantSelectorWrapper = styled.div`
  display: flex;
  flex-direction: column;
  margin-top: 1rem;
`;

const VariantLabel = styled.label`
  font-weight: 500;
  margin-bottom: 0.5rem;
`;

const VariantSelect = styled.select`
  padding: 0.5rem;
  border-radius: 8px;
  border: 1px solid #ccc;
  background-color: #fff;
  font-size: 0.95rem;
  outline: none;
  transition: border-color 0.2s;

  &:focus {
    border-color: #888;
  }
`;

const VariantOption = styled.option`
  font-size: 0.95rem;
`;
export default AdminOrder;
