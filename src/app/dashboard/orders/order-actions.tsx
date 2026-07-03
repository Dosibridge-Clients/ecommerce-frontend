'use client'

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Trash2, CheckCircle, Package, Eye, AlertCircle, Plus, Minus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription,
  DialogFooter
} from "@/components/ui/dialog";
import { backendAPI } from "@/services/backendAPI";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export function OrderActions({ order: initialOrder, orderId }: { order?: any, orderId?: number }) {
  const [open, setOpen] = useState(false);
  
  const { data: fetchedOrder, isLoading } = useQuery({
    queryKey: ['order', orderId],
    queryFn: () => backendAPI.getOrderById(orderId!),
    enabled: open && !initialOrder && !!orderId
  });

  const order = initialOrder || fetchedOrder;

  const [status, setStatus] = useState(order?.status || 'Pending');
  const [isDeleting, setIsDeleting] = useState(false);
  const [isAddingItem, setIsAddingItem] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [addItemQuantity, setAddItemQuantity] = useState(1);

  const { data: products } = useQuery({
    queryKey: ['admin-products'],
    queryFn: () => backendAPI.getProducts(),
    enabled: open
  });
  
  useEffect(() => {
    if (order?.status) {
      setStatus(order.status);
    }
  }, [order?.status]);
  
  const queryClient = useQueryClient();

  const addItemMutation = useMutation({
    mutationFn: async ({ productId, quantity }: { productId: string, quantity: number }) => {
      const added = await backendAPI.addOrderItem(order.id, productId, quantity);
      try {
        const product = await backendAPI.getProductById(productId);
        if (product && product.stock !== undefined) {
          await backendAPI.updateProduct(productId, { stock: Math.max(0, product.stock - quantity) });
        }
      } catch (e) { console.error("Failed to update stock", e); }
      return added;
    },
    onMutate: async ({ productId, quantity }) => {
      await queryClient.cancelQueries({ queryKey: ['order', orderId] });
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });
      
      const previousOrder = queryClient.getQueryData(['order', orderId]);
      const previousOrders = queryClient.getQueryData(['admin-orders']);

      const productsList = Array.isArray(products) ? products : (products?.results || []);
      const product = productsList.find((p: any) => String(p.id) === String(productId));

      queryClient.setQueryData(['order', orderId], (old: any) => {
        if (!old) return old;
        const newItems = [...(old.items || [])];
        const existingItemIndex = newItems.findIndex(i => String(i.product_id) === String(productId));
        if (existingItemIndex >= 0) {
          newItems[existingItemIndex] = { ...newItems[existingItemIndex], quantity: newItems[existingItemIndex].quantity + quantity };
        } else {
          newItems.push({ id: Math.random().toString(), product_id: productId, name: product?.name || '', price: product?.price || 0, image_url: product?.image_url || null, quantity: quantity });
        }
        return { ...old, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
      });

      queryClient.setQueryData(['admin-orders'], (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((o: any) => {
          if (String(o.id) !== String(order.id)) return o;
          const newItems = [...(o.items || [])];
          const existingItemIndex = newItems.findIndex(i => String(i.product_id) === String(productId));
          if (existingItemIndex >= 0) {
            newItems[existingItemIndex] = { ...newItems[existingItemIndex], quantity: newItems[existingItemIndex].quantity + quantity };
          } else {
            newItems.push({ id: Math.random().toString(), product_id: productId, name: product?.name || '', price: product?.price || 0, image_url: product?.image_url || null, quantity: quantity });
          }
          return { ...o, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });

      return { previousOrder, previousOrders };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousOrder) queryClient.setQueryData(['order', orderId], context.previousOrder);
      if (context?.previousOrders) queryClient.setQueryData(['admin-orders'], context.previousOrders);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setIsAddingItem(false);
      setSelectedProductId("");
      setAddItemQuantity(1);
    }
  });

  const updateItemQtyMutation = useMutation({
    mutationFn: async ({ itemId, delta, productId }: { itemId: string | number, delta: number, productId: string | number }) => {
      const updated = await backendAPI.updateOrderItemQuantity(order.id, itemId, delta);
      try {
        if (productId) {
          const product = await backendAPI.getProductById(productId);
          if (product && product.stock !== undefined) {
            await backendAPI.updateProduct(productId, { stock: Math.max(0, product.stock - delta) });
          }
        }
      } catch (e) { console.error("Failed to update stock", e); }
      return updated;
    },
    onMutate: async ({ itemId, delta }) => {
      await queryClient.cancelQueries({ queryKey: ['order', orderId] });
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });

      const previousOrder = queryClient.getQueryData(['order', orderId]);
      const previousOrders = queryClient.getQueryData(['admin-orders']);

      queryClient.setQueryData(['order', orderId], (old: any) => {
        if (!old) return old;
        const newItems = old.items.map((item: any) => String(item.id) === String(itemId) ? { ...item, quantity: item.quantity + delta } : item);
        return { ...old, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
      });

      queryClient.setQueryData(['admin-orders'], (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((o: any) => {
          if (String(o.id) !== String(order.id)) return o;
          const newItems = o.items.map((item: any) => String(item.id) === String(itemId) ? { ...item, quantity: item.quantity + delta } : item);
          return { ...o, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });

      return { previousOrder, previousOrders };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousOrder) queryClient.setQueryData(['order', orderId], context.previousOrder);
      if (context?.previousOrders) queryClient.setQueryData(['admin-orders'], context.previousOrders);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
    }
  });

  const deleteItemMutation = useMutation({
    mutationFn: async ({ itemId, productId, quantity }: { itemId: string | number, productId: string | number, quantity: number }) => {
      await backendAPI.deleteOrderItem(order.id, itemId);
      try {
        if (productId) {
          const product = await backendAPI.getProductById(productId);
          if (product && product.stock !== undefined) {
            await backendAPI.updateProduct(productId, { stock: product.stock + quantity });
          }
        }
      } catch (e) { console.error("Failed to update stock", e); }
    },
    onMutate: async ({ itemId }) => {
      await queryClient.cancelQueries({ queryKey: ['order', orderId] });
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });

      const previousOrder = queryClient.getQueryData(['order', orderId]);
      const previousOrders = queryClient.getQueryData(['admin-orders']);

      queryClient.setQueryData(['order', orderId], (old: any) => {
        if (!old) return old;
        const newItems = old.items.filter((item: any) => String(item.id) !== String(itemId));
        return { ...old, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
      });

      queryClient.setQueryData(['admin-orders'], (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((o: any) => {
          if (String(o.id) !== String(order.id)) return o;
          const newItems = o.items.filter((item: any) => String(item.id) !== String(itemId));
          return { ...o, items: newItems, total_price: newItems.reduce((sum: number, item: any) => sum + (parseFloat(item.price || "0") * item.quantity), 0) };
        });
        return old.results ? { ...old, results: newOrders } : newOrders;
      });

      return { previousOrder, previousOrders };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousOrder) queryClient.setQueryData(['order', orderId], context.previousOrder);
      if (context?.previousOrders) queryClient.setQueryData(['admin-orders'], context.previousOrders);
      toast.error('Failed to delete item');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Item deleted successfully');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: () => backendAPI.deleteOrder(order?.id),
    onMutate: async () => {
      setOpen(false);
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });
      const previousOrders = queryClient.getQueryData(['admin-orders']);
      queryClient.setQueryData(['admin-orders'], (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.filter((o: any) => String(o.id) !== String(order.id));
        if (old.results) {
          return { ...old, results: newOrders, count: Math.max(0, old.count - 1) };
        }
        return newOrders;
      });
      return { previousOrders };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousOrders) queryClient.setQueryData(['admin-orders'], context.previousOrders);
      toast.error('Failed to delete order');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order deleted successfully');
    }
  });

  const statusMutation = useMutation({
    mutationFn: (newStatus: string) => backendAPI.updateOrderStatus(order.id, newStatus),
    onMutate: async (newStatus: string) => {
      setOpen(false);
      await queryClient.cancelQueries({ queryKey: ['order', orderId] });
      await queryClient.cancelQueries({ queryKey: ['admin-orders'] });

      const previousOrder = queryClient.getQueryData(['order', orderId]);
      const previousOrders = queryClient.getQueryData(['admin-orders']);

      queryClient.setQueryData(['order', orderId], (old: any) => old ? { ...old, status: newStatus } : old);

      queryClient.setQueryData(['admin-orders'], (old: any) => {
        if (!old) return old;
        const orders = old.results || old;
        if (!Array.isArray(orders)) return old;
        const newOrders = orders.map((o: any) => String(o.id) === String(order.id) ? { ...o, status: newStatus } : o);
        return old.results ? { ...old, results: newOrders } : newOrders;
      });
      return { previousOrder, previousOrders };
    },
    onError: (err, variables, context: any) => {
      if (context?.previousOrder) queryClient.setQueryData(['order', orderId], context.previousOrder);
      if (context?.previousOrders) queryClient.setQueryData(['admin-orders'], context.previousOrders);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      queryClient.invalidateQueries({ queryKey: ['order', orderId] });
    }
  });

  const handleDelete = () => {
    deleteMutation.mutate();
  };

  const handleUpdate = () => {
    statusMutation.mutate(status);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      setOpen(val);
      if (!val) setIsDeleting(false); // reset delete state when closing
    }}>
      <DialogTrigger className="h-8 w-8 rounded-md bg-white/5 text-gray-500 dark:text-neutral-400 hover:text-gray-900 dark:text-white hover:bg-white/10 flex items-center justify-center transition-colors" title="View Order">
        <Eye className="h-4 w-4" />
      </DialogTrigger>
      
      <DialogContent className="bg-white dark:bg-[#111] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white sm:max-w-4xl p-0 overflow-hidden shadow-2xl">
        {isLoading || (!order && open) ? (
          <div className="py-20 text-center text-emerald-500 font-medium">Loading order details...</div>
        ) : !order ? (
          <div className="py-20 text-center text-rose-500 font-medium">Order not found.</div>
        ) : (
          <>
            <div className="px-6 py-5 border-b border-gray-200 dark:border-white/5 bg-gray-50 dark:bg-white/[0.02]">
              <DialogHeader>
                <DialogTitle className="text-xl md:text-2xl font-semibold tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                  Manage Order <span className="text-emerald-400">#{String(order.id).slice(0, 8).padStart(4, '0')}</span>
                </DialogTitle>
                <DialogDescription className="text-gray-500 dark:text-neutral-400 mt-1">
                  Review complete order details, update the fulfillment status, or manage this record.
                </DialogDescription>
              </DialogHeader>
            </div>

            {!isDeleting ? (
              <div className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Customer Info Card */}
                    <div className="bg-gray-50 dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/5 p-5 shadow-inner">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-neutral-500 mb-4">Customer Details</h3>
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 bg-gray-200 dark:bg-white/5 rounded-full flex items-center justify-center text-lg font-bold text-gray-900 dark:text-white uppercase border border-gray-200 dark:border-white/10 shrink-0">
                          {(order.shipping_address?.full_name || order.user?.first_name || "G")[0]}
                        </div>
                        <div>
                          <p className="text-base font-bold text-gray-900 dark:text-white">
                            {order.shipping_address?.full_name || order.user?.first_name || "Guest User"}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-neutral-400">
                            {order.shipping_address?.email || order.user?.email || "No email"}
                          </p>
                        </div>
                      </div>
                      
                      {order.shipping_address?.phone && (
                        <div className="pt-3 border-t border-gray-200 dark:border-white/5">
                          <p className="text-sm text-gray-600 dark:text-neutral-300 flex items-center gap-2">
                            <span className="text-gray-500 dark:text-neutral-500">Phone:</span> {order.shipping_address.phone}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Shipping Address Card */}
                    {order.shipping_address?.address && (
                      <div className="bg-gray-50 dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/5 p-5 shadow-inner">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-neutral-500 mb-3">Shipping Address</h3>
                        <p className="text-sm text-gray-600 dark:text-neutral-300 leading-relaxed">
                          {order.shipping_address.address}<br />
                          {order.shipping_address.city ? `${order.shipping_address.city}` : ''}
                          {order.shipping_address.postal_code && order.shipping_address.postal_code !== '0000' ? ` - ${order.shipping_address.postal_code}` : ''}<br />
                          {order.shipping_address.country ? `${order.shipping_address.country}` : ''}
                        </p>
                      </div>
                    )}
                    
                    {/* Status Update */}
                    <div className="bg-gray-50 dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/5 p-5 shadow-inner">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-neutral-500 mb-3">Fulfillment Status</h3>
                      <select 
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-full bg-white dark:bg-black border border-gray-200 dark:border-white/10 rounded-lg px-4 py-3 text-gray-900 dark:text-white outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50 transition-colors cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                        <option value="Refunded">Refunded</option>
                      </select>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6 flex flex-col h-full">
                    {/* Order Items */}
                    <div className="bg-gray-50 dark:bg-[#111] rounded-xl border border-gray-200 dark:border-white/5 p-5 shadow-inner flex-grow flex flex-col min-h-[400px]">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 dark:text-neutral-500">Order Items</h3>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold bg-white/10 text-gray-900 dark:text-white px-2 py-1 rounded-md">{order.items?.length || 0}</span>
                          <button
                            onClick={() => setIsAddingItem(!isAddingItem)}
                            className="flex items-center gap-1 px-2 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20 text-[10px] font-bold uppercase tracking-widest rounded transition-colors border border-emerald-500/20"
                          >
                            <Plus size={12} /> Add
                          </button>
                        </div>
                      </div>

                      {isAddingItem && (
                        <div className="mb-4 p-3 bg-gray-100 dark:bg-black/50 rounded-lg border border-gray-200 dark:border-white/10 flex flex-wrap gap-3">
                          <div className="flex-1 min-w-[150px]">
                            <select 
                              value={selectedProductId}
                              onChange={(e) => setSelectedProductId(e.target.value)}
                              className="w-full bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded p-2 text-xs focus:border-emerald-500/50 outline-none"
                            >
                              <option value="">-- Product --</option>
                              {Array.isArray(products?.results || products) && (products?.results || products).map((p: any) => (
                                <option key={p.id} value={p.id}>{p.name} (Stock: {p.stock})</option>
                              ))}
                            </select>
                          </div>
                          <div className="w-16">
                            <input 
                              type="number" 
                              min="1"
                              value={addItemQuantity}
                              onChange={(e) => setAddItemQuantity(parseInt(e.target.value) || 1)}
                              className="w-full bg-white dark:bg-[#141414] border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white rounded p-2 text-xs focus:border-emerald-500/50 outline-none text-center"
                            />
                          </div>
                          <button
                            disabled={!selectedProductId || addItemMutation.isPending}
                            onClick={() => {
                              const productsList = Array.isArray(products) ? products : (products?.results || []);
                              const product = productsList.find((p: any) => String(p.id) === selectedProductId);
                              if (product && addItemQuantity > product.stock) {
                                alert(`Cannot add more than available stock (${product.stock})`);
                                return;
                              }
                              addItemMutation.mutate({ productId: selectedProductId, quantity: addItemQuantity });
                            }}
                            className="px-3 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded transition-colors disabled:opacity-50 text-xs shadow-[0_0_10px_rgba(16,185,129,0.2)]"
                          >
                            {addItemMutation.isPending ? '...' : 'Add'}
                          </button>
                        </div>
                      )}
                      
                      <div className="space-y-3 overflow-y-auto custom-scrollbar pr-2 flex-grow">
                        {order.items && order.items.length > 0 ? (
                          order.items.map((item: any) => (
                            <div key={item.id} className="flex gap-4 items-center bg-gray-100 dark:bg-black/50 p-3 rounded-lg border border-gray-200 dark:border-white/5">
                              {/* If image exists, show it */}
                              <div className="w-12 h-12 bg-gray-200 dark:bg-white/5 rounded-md overflow-hidden shrink-0">
                                {item.image_url ? (
                                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-gray-400 dark:text-neutral-600">
                                    <Package size={20} />
                                  </div>
                                )}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-gray-900 dark:text-white truncate">{item.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                  <button 
                                    onClick={() => updateItemQtyMutation.mutate({ itemId: item.id, delta: -1, productId: item.product_id })}
                                    disabled={item.quantity <= 1 || updateItemQtyMutation.isPending}
                                    className="p-0.5 rounded bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 text-gray-500 dark:text-neutral-400 disabled:opacity-50"
                                  >
                                    <Minus size={12} />
                                  </button>
                                  <span className="text-xs text-gray-500 dark:text-neutral-400">Qty: {item.quantity}</span>
                                  <button 
                                    onClick={() => {
                                      const productsList = Array.isArray(products) ? products : (products?.results || []);
                                      const product = productsList.find((p: any) => String(p.id) === String(item.product_id));
                                      if (product && product.stock < 1) {
                                        alert("Out of stock!");
                                        return;
                                      }
                                      updateItemQtyMutation.mutate({ itemId: item.id, delta: 1, productId: item.product_id });
                                    }}
                                    disabled={updateItemQtyMutation.isPending}
                                    className="p-0.5 rounded bg-gray-200 dark:bg-white/5 hover:bg-gray-300 dark:hover:bg-white/10 text-gray-500 dark:text-neutral-400 disabled:opacity-50"
                                  >
                                    <Plus size={12} />
                                  </button>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <p className="text-sm font-bold text-gray-900 dark:text-white">৳{(parseFloat(item.price || "0") * item.quantity).toFixed(2)}</p>
                                <button 
                                  onClick={() => {
                                    toast('Delete this item?', {
                                      description: 'This action cannot be undone.',
                                      action: {
                                        label: 'Delete',
                                        onClick: () => deleteItemMutation.mutate({ itemId: item.id, productId: item.product_id, quantity: item.quantity }),
                                      },
                                      cancel: {
                                        label: 'Cancel',
                                        onClick: () => {},
                                      },
                                    });
                                  }}
                                  disabled={deleteItemMutation.isPending}
                                  className="text-gray-500 dark:text-neutral-500 hover:text-rose-500 transition-colors mt-1 flex items-center justify-end w-full disabled:opacity-50"
                                  title="Delete Item"
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>
                          ))
                        ) : (
                          <div className="py-8 flex flex-col items-center justify-center text-gray-500 dark:text-neutral-500 border border-dashed border-gray-200 dark:border-white/10 rounded-lg h-full">
                            <Package size={32} className="mb-2 opacity-50" />
                            <p className="text-sm">No items in this order.</p>
                          </div>
                        )}
                      </div>

                      {/* Totals */}
                      <div className="mt-5 pt-4 border-t border-gray-200 dark:border-white/5 space-y-2 shrink-0">
                        {(() => {
                          const subtotal = order.items?.reduce((acc: number, item: any) => acc + (parseFloat(item.price || "0") * item.quantity), 0) || parseFloat(order.total_price || "0");
                          return (
                            <>
                              <div className="flex justify-between text-sm text-gray-500 dark:text-neutral-400">
                                <span>Subtotal</span>
                                <span>৳{subtotal.toFixed(2)}</span>
                              </div>
                              <div className="flex justify-between text-sm text-gray-500 dark:text-neutral-400">
                                <span>Shipping</span>
                                <span>৳0.00</span>
                              </div>
                              <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white pt-2 border-t border-gray-200 dark:border-white/5 mt-2">
                                <span>Total</span>
                                <span className="text-emerald-400">৳{subtotal.toFixed(2)}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-8 pt-5 border-t border-gray-200 dark:border-white/5 flex items-center justify-between">
                  <Button 
                    variant="ghost" 
                    onClick={() => setIsDeleting(true)}
                    className="text-rose-500 hover:text-rose-400 hover:bg-rose-500/10 px-4"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete Order
                  </Button>
                  <div className="flex gap-3">
                    <Button 
                      variant="outline" 
                      onClick={() => setOpen(false)}
                      className="bg-transparent border-gray-200 dark:border-white/10 text-gray-900 dark:text-white hover:bg-white/5"
                    >
                      Close
                    </Button>
                    <Button 
                      onClick={handleUpdate}
                      disabled={statusMutation.isPending}
                      className="bg-emerald-600 text-white hover:bg-emerald-500 border-none shadow-[0_0_15px_rgba(16,185,129,0.3)]"
                    >
                      {statusMutation.isPending ? "Updating..." : "Save Changes"}
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-8">
                <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-8 flex flex-col items-center text-center max-w-md mx-auto">
                  <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-5">
                    <AlertCircle className="h-10 w-10 text-rose-500" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Delete this order?</h4>
                  <p className="text-rose-400/80 mb-8">
                    This action cannot be undone. It will permanently remove order <span className="font-bold text-rose-400">#{String(order.id).slice(0, 8).padStart(4, '0')}</span> from the database.
                  </p>
                  <div className="flex gap-3 w-full">
                    <Button 
                      variant="outline" 
                      onClick={() => setIsDeleting(false)}
                      className="bg-transparent border-gray-200 dark:border-white/10 text-gray-900 dark:text-white hover:bg-white/5 flex-1 py-6"
                    >
                      Keep Order
                    </Button>
                    <Button 
                      variant="destructive" 
                      onClick={handleDelete}
                      disabled={deleteMutation.isPending}
                      className="bg-rose-600 text-white hover:bg-rose-500 flex-1 shadow-[0_0_20px_rgba(225,29,72,0.4)] py-6"
                    >
                      {deleteMutation.isPending ? "Deleting..." : "Yes, Delete"}
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
